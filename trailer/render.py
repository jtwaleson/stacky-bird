"""Render one frame or pipe the animated cut straight to FFmpeg."""

import argparse
import concurrent.futures
import math
from pathlib import Path
import subprocess
import cairo
import shots
from art import rect, clamp, WHITE

HERE = Path(__file__).parent
# Start (seconds), scene, incoming flash intensity, camera shake (pixels).
# Timings follow the hits in score.flac. Each scene starts at local t=0.
CUTS = [
    (0, shots.intro, 0, 0),
    (2, shots.missing, 0.65, 20),
    (3.6, shots.serious, 0.2, 7),
    (6, shots.chase, 0.68, 19),
    (7.5, shots.yolo, 0.37, 12),
    (10, shots.phone, 0.56, 16),
    (14, shots.flock, 0.55, 19),
    (17.5, shots.jump, 0.35, 10),
    (21.35, shots.home, 0.85, 15),
    (23.5, shots.year, 0.3, 14),
    (27, shots.play, 0.86, 23),
]
END = 30
# Mid-shot accents for the scowl, jump and landing.
HITS = [
    (4, 0.54, 20),
    (8.05, 0.26, 15),
    (11.5, 0.28, 9),
    (12.95, 0.28, 9),
    (18, 0.45, 21),
    (20.56, 0.95, 30),
]


def frame(time, width):
    height = width * 9 // 16
    img = cairo.ImageSurface(cairo.FORMAT_RGB24, width, height)
    c = cairo.Context(img)
    c.scale(width / 1920, width / 1920)
    # Disable size-dependent text hinting during zooms.
    fonts = cairo.FontOptions()
    fonts.set_hint_metrics(cairo.HINT_METRICS_OFF)
    fonts.set_hint_style(cairo.HINT_STYLE_NONE)
    c.set_font_options(fonts)
    start, scene, flash, shake = next(s for s in reversed(CUTS) if time >= s[0])
    t = time - start
    pulse = flash * clamp(1 - t / 0.19) ** 2
    rumble = shake * clamp(1 - t / 0.32) ** 2
    for hit, bright, impact in HITS:
        if time >= hit:
            pulse += bright * clamp(1 - (time - hit) / 0.25) ** 2
            rumble += impact * clamp(1 - (time - hit) / 0.36) ** 2
    c.save()
    c.translate(rumble * math.sin(126 * time), rumble * math.cos(141 * time))
    scene(c, t)
    c.restore()
    if pulse:
        rect(c, 0, 0, 1920, 1080, WHITE, pulse)
    for y in (0, 981):
        rect(c, 0, y, 1920, 99, "01040b")
    return img


def encode_part(start, stop, width, fps, path):
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "bgr0",
        "-s",
        f"{width}x{width*9//16}",
        "-r",
        str(fps),
        "-i",
        "-",
        "-an",
        "-vcodec",
        "libx264",
        "-preset",
        "veryfast",
        "-threads",
        "2",
        "-crf",
        "19",
        "-maxrate",
        "4800k",
        "-bufsize",
        "4800k",
        "-vf",
        "scale=out_color_matrix=bt709,format=yuv420p",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        str(path),
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        for i in range(start, stop):
            image = frame(i / fps, width)
            encoder.stdin.write(image.get_data())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError("FFmpeg failed")
    print(f"Finished {start/fps:.2f} to {stop/fps:.2f}s", flush=True)


def main():
    import tempfile

    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--width", type=int, default=1920)
    p.add_argument("--fps", type=int, default=60)
    p.add_argument("--jobs", type=int, default=4)
    p.add_argument("--at", type=float, help="still frame at time, in seconds")
    p.add_argument("--shot", choices=[s[1].__name__ for s in CUTS])
    p.add_argument("-o", "--output", type=Path)
    args = p.parse_args()
    if args.width % 32 or min(args.width, args.fps, args.jobs) <= 0:
        p.error("use a positive width divisible by 32, fps and job count")
    if args.at is not None:
        if not 0 <= args.at < END:
            p.error("frame outside trailer")
        frame(args.at, args.width).write_to_png(
            str(args.output or HERE / "preview.png")
        )
        return
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        segments = []
        fps = args.fps
        with concurrent.futures.ProcessPoolExecutor(args.jobs) as pool:
            jobs = []
            for n, (start, scene, *_) in enumerate(CUTS):
                if args.shot and scene.__name__ != args.shot:
                    continue
                end = CUTS[n + 1][0] if n + 1 < len(CUTS) else END
                part = folder / f"{n}.mp4"
                segments.append((start, end, part))
                jobs.append(
                    pool.submit(
                        encode_part,
                        round(start * fps),
                        round(end * fps),
                        args.width,
                        fps,
                        part,
                    )
                )
            for job in jobs:
                job.result()
        (folder / "parts.txt").write_text(
            "".join(f"file '{path.name}'\n" for _, _, path in segments)
        )
        out = args.output or HERE / ((args.shot or "stacky-bird-trailer") + ".mp4")
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-f",
                "concat",
                "-i",
                str(folder / "parts.txt"),
                "-ss",
                str(segments[0][0]),
                "-i",
                str(HERE / "score.flac"),
                "-t",
                str(segments[-1][1] - segments[0][0]),
                "-map",
                "0:v",
                "-map",
                "1:a",
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "256k",
                "-movflags",
                "+faststart",
                str(out),
            ],
            check=True,
        )
        print(out)


if __name__ == "__main__":
    main()
