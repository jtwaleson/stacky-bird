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
# A metallic crash interrupts the morning. The original chase and all its hits
# slide together so the landing stays locked to the brass fanfare.
NEST = 3.6
CAPTURE = NEST + 8
REACTION = NEST + 12
BEATS = [REACTION + t for t in shots.TITLE_BEATS]
ACTION_OFFSET = BEATS[-1] - 4
CHALLENGE = ACTION_OFFSET + 27
CODA = 5.2
CUTS = [
    (0, shots.intro, 0, 0),
    (NEST, shots.nest, 0, 0),
    (REACTION, shots.serious, 0, 0),
    (ACTION_OFFSET + 6, shots.chase, 0.68, 19),
    (ACTION_OFFSET + 7.5, shots.yolo, 0.37, 12),
    (ACTION_OFFSET + 10, shots.phone, 0.56, 16),
    (ACTION_OFFSET + 14, shots.flock, 0.55, 19),
    (ACTION_OFFSET + 17.5, shots.jump, 0, 0),
    (ACTION_OFFSET + 21.35, shots.home, 0.85, 15),
    (ACTION_OFFSET + 23.5, shots.year, 0.3, 14),
    (CHALLENGE, shots.challenge, 0.52, 16),
    (CHALLENGE + CODA, shots.play, 0.86, 23),
]
END = CHALLENGE + CODA + 3
HITS = [
    (CAPTURE, 0.24, 11),
    (BEATS[0], 0.18, 9),
    (BEATS[1], 0.26, 14),
    (BEATS[2], 0.38, 21),
    (ACTION_OFFSET + 8.05, 0.26, 15),
    (ACTION_OFFSET + 11.5, 0.28, 9),
    (ACTION_OFFSET + 12.95, 0.28, 9),
    (ACTION_OFFSET + 18, 0.24, 10),
    (ACTION_OFFSET + 20.56, 0.56, 16),
    (CHALLENGE + shots.STACK_BEATS[-1], 0.34, 11),
]


def soundtrack(output):
    """Mix the score and effects on the same clock used for shot previews."""
    # The twig pickup and the cut to the nest each get a plucked phrase.
    # Reuse the bass drop from the jump under the startled close-up.
    tracks = [
        (
            0,
            0,
            5,
            0,
            "asetrate=36000,aresample=48000,volume=9dB,afade=t=out:st=3.6:d=1.6",
        ),
        (0, 0, 6, NEST - 0.05, "atempo=0.82,volume=9dB,afade=t=out:st=4.4:d=2.2"),
        # Keep the rising strings before the original horn. The slam's
        # attack hits 170 ms into the sample, on the first closing bubble.
        (
            1,
            0,
            1.94,
            CAPTURE - 3.3,
            "asetrate=28200,aresample=48000,volume=8dB,afade=t=out:st=3.08:d=0.21",
        ),
        (5, 0, 3.1, CAPTURE - 0.17, "volume=-1.5dB"),
        # Stretch the violin phrase to land on NICE BIRD. Keep the pulse
        # clear on small speakers without piling bass onto the impacts.
        (
            3,
            0,
            8.2,
            CAPTURE,
            "asetrate=42000,aresample=48000,highpass=f=85,highshelf=f=470:g=4,"
            "volume=9dB,afade=t=in:d=0.62,volume='1-0.42*clip((t-5.0)/0.52,0,1)':eval=frame,"
            "afade=t=out:st=7.1:d=1.05",
        ),
        (
            1,
            17.96,
            19.65,
            REACTION - 0.04,
            "volume=-13dB,afade=t=in:d=0.04,afade=t=out:st=0.72:d=0.97",
        ),
        (
            1,
            3.25,
            27.42,
            ACTION_OFFSET + 3.25,
            "afade=t=in:d=1.39,afade=t=out:st=23.68:d=0.48",
        ),
        (1, 27 - CODA, 30, CHALLENGE, "afade=t=in:d=0.38"),
    ]
    # Layer the unison greeting at five pitches, following the chicks' beaks.
    for i, rate in enumerate((57120, 60600, 64800, 59040, 62400)):
        tracks.append(
            (
                4,
                0.13,
                1.16,
                NEST + shots.GREETING + i * 0.024,
                f"asetrate={rate},aresample=48000,volume=-7dB",
            )
        )
    for i, beat in enumerate(shots.STACK_BEATS):
        rate = (84000, 96000, 72000, 54000)[i]
        lead = 0.49 * 48000 / rate
        tracks.append(
            (
                2,
                0,
                1.3,
                CHALLENGE + beat - lead,
                f"asetrate={rate},aresample=48000,volume=-9dB,afade=t=out:st={lead}:d=0.28",
            )
        )
    # The whoosh peaks in a bass hit at 0.49s. Lower the pitch and let
    # the tail ring out a little longer with every line of the title.
    for beat, rate, gain, tail in zip(
        BEATS, (62400, 50400, 41760), (0, 1, 2), (0.27, 0.36, 0.73)
    ):
        lead = 0.49 * 48000 / rate
        tracks.append(
            (
                2,
                0,
                2,
                beat - lead,
                f"asetrate={rate},aresample=48000,volume={gain}dB,"
                f"afade=t=out:st={lead + 0.1}:d={tail}",
            )
        )
    filters = []
    for i, (source, start, stop, at, effects) in enumerate(tracks):
        filters.append(
            f"[{source}:a]atrim=start={start}:end={stop},asetpts=PTS-STARTPTS,"
            f"{effects},adelay={round(1000*at)}:all=1[a{i}]"
        )
    channels = "".join(f"[a{i}]" for i in range(len(tracks)))
    filters.append(
        f"{channels}amix=inputs={len(tracks)}:normalize=0,alimiter=limit=0.85:level=0:latency=1"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-i",
            str(HERE / "morning.flac"),
            "-i",
            str(HERE / "score.flac"),
            "-i",
            str(HERE / "impact.flac"),
            "-i",
            str(HERE / "bridge.flac"),
            "-i",
            str(HERE / "hello.flac"),
            "-i",
            str(HERE / "slam.flac"),
            "-filter_complex",
            ";".join(filters),
            "-c:a",
            "pcm_s24le",
            str(output),
        ],
        check=True,
    )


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
        "3700k",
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
        soundtrack(folder / "mix.wav")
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
                str(folder / "mix.wav"),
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
