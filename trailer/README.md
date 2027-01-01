# The year of the bird

A 50-second animated short for Stacky Bird. It uses the game's artwork and stages its own action. The six-lane rescue board is a trailer set. The separate Open sesame video remains a recording of the playable game.

## Render

Run from the repository root. Install the project's npm dependencies for the Bootstrap SVG icons. The renderer uses Python 3, Pycairo, PyGObject, librsvg and FFmpeg with libx264 and AAC. On Debian the corresponding packages are `python3-cairo python3-gi python3-gi-cairo gir1.2-rsvg-2.0 ffmpeg`. Use the system Python with these packages. The render uses Impact for titles and Lato for labels. Cairo picks a system fallback if they aren't available.

```sh
# Inspect a still in trailer/preview.png
python3 trailer/render.py --at 14.3 --width 960

# Cut one scene with its part of the score in trailer/jump.mp4
python3 trailer/render.py --shot jump --width 640 --fps 30

# Render a draft into trailer/stacky-bird-trailer.mp4
python3 trailer/render.py --width 960 --fps 30

# Replace the finished web trailer at 1920 × 1080 and 60 fps
python3 trailer/render.py -o public/stacky-bird-trailer.mp4
```

The renderer overwrites the selected output. Set `--jobs 1` for lower peak memory. A width divisible by 32 gives an even 16:9 frame. Only the MP4 in public is served with the game.

## Edit

[render.py](render.py) holds the timeline and soundtrack. Each entry in `CUTS` runs until the next cut. `HITS` adds flashes and camera shake at specific times. The first bubble closes at `CAPTURE`, the close-up starts at `REACTION`, and `ACTION_OFFSET` keeps the chase and its music in sync.

The instrumental cues [morning.flac](morning.flac) and [score.flac](score.flac) were created with Sound. In `soundtrack()`, each row gives the source index, in and out times, start time in the trailer and FFmpeg filters. The two plucked phrases accompany the twig and nest shots. A rising string note leads into a [metallic slam](slam.flac) at the capture. The [violins and ticking percussion](bridge.flac) start on the same beat, carry the music through the empty nest and the gasp, then drop in volume under the three title hits. The challenge reprises the final fanfare before the logo.

The three title hits use progressively slower versions of [impact.flac](impact.flac), a whoosh and bass hit created with Sound. Change `TITLE_BEATS` in [shots.py](shots.py) to move the text, facial poses, camera impacts and sounds together. The renderer makes the same mix for a single scene and the full trailer.

Sound also supplied the slam, the string bridge and the [spoken greeting](hello.flac). The chicks sing out “Hello!” together, with “Hello, world!” in the speech bubble. The mix layers the same greeting at five pitches. Move `GREETING` to change when the beaks and audio start. The last scene before the logo follows `STACK_BEATS` for the two READs, PLUS and the sum.

Edit the copy, camera paths and timing inside the corresponding function in [shots.py](shots.py). The time argument starts at zero for each shot. The coordinates on the board count from one. The camera scale is the width of one square in a 1920-pixel frame. Text and effects use a 1920 × 1080 canvas, with the top and bottom 99 pixels masked.

| Start | Shot | Action |
| --- | --- | --- |
| 0 | intro | Pick up a twig at sunrise |
| 3.6 | nest | Weave in the twig, say goodbye and fetch another one |
| 6.21 | nest | The five chicks greet the world |
| 11.6 | nest | The ghosts lift the chicks away. Dad returns and drops his twig |
| 15.6 | serious | Hold the gasp, then narrow the eyes, clench the beak and glare at 17.2, 18 and 18.8 |
| 20.8 | chase | Jump over the ghosts |
| 22.3 | yolo | A scripted turn through the YOLO puzzle |
| 24.8 | phone | READ, CALL and PICK pass a 3 across the wall to free the green chick |
| 28.8 | flock | The signal bursts the remaining bubbles and all six birds line up |
| 32.3 | jump | Take off together at 32.8, track the middle lanes and land at 35.36 |
| 36.15 | home | Fly home together |
| 38.3 | year | Reveal the year and tagline |
| 41.8 | challenge | Save the world with stack-based programming. READ pushes 2, then 3. PLUS pops both and pushes 5 |
| 47 | play | Logo, call to action and URL |

The nest plays as a continuous shot. The flock and jump previews share one board and one clock in `rescue()`. Keep `RUN_UP` equal to the duration of the flock preview if you move the cut.

[art.py](art.py) draws the shared scenery, sprites, blocks and effects. The `resolve` argument to `bird()` animates the brows, eyes and beak from surprise (0) to determination (1). The wing and the angry expression are derived from [pip.svg](../src/assets/pip.svg) at render time. If you redraw that file, check the wing group and the beak paths used by `feathers()`. Particle positions use a fixed seed so preview frames match the final cut.
