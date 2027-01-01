# The year of the bird

A 30-second animated short for Stacky Bird. It uses the game's artwork and stages its own action. The six-lane rescue board is a trailer set. The separate Open sesame video remains a recording of the playable game.

## Render

Run from the repository root. Install the project's npm dependencies for the Bootstrap SVG icons. The renderer uses Python 3, Pycairo, PyGObject, librsvg and FFmpeg with libx264 and AAC. On Debian the corresponding packages are `python3-cairo python3-gi python3-gi-cairo gir1.2-rsvg-2.0 ffmpeg`. Use the system Python with these packages. The render uses Impact for titles and Lato for labels. Cairo picks a system fallback if they aren't available.

```sh
# Inspect a still in trailer/preview.png
python3 trailer/render.py --at 15.6 --width 960

# Cut one scene with its part of the score in trailer/jump.mp4
python3 trailer/render.py --shot jump --width 640 --fps 30

# Render a draft into trailer/stacky-bird-trailer.mp4
python3 trailer/render.py --width 960 --fps 30

# Replace the finished web trailer at 1920 × 1080 and 60 fps
python3 trailer/render.py -o public/stacky-bird-trailer.mp4
```

The renderer overwrites the selected output. Set `--jobs 1` for lower peak memory. A width divisible by 32 gives an even 16:9 frame. Only the MP4 in public is served with the game.

## Edit

Change the shot starts, flash strength and shake in [render.py](render.py). Each entry in `CUTS` runs until the next cut. `HITS` adds accents at absolute times within shots. The stereo music in [score.flac](score.flac) is an original instrumental made with Sound, saved losslessly. The score starts at zero and plays continuously. To change the duration, update `END` and supply a matching score.

Edit the copy, camera paths and timing inside the corresponding function in [shots.py](shots.py). The time argument starts at zero for each shot. The coordinates on the board count from one. The camera scale is the width of one square in a 1920-pixel frame. Text and effects use a 1920 × 1080 canvas, with the top and bottom 99 pixels masked.

| Start | Shot | Action |
| --- | --- | --- |
| 0 | intro | A lone bird at dawn |
| 2 | missing | Five ghosts take the kids |
| 3.6 | serious | The bird scowls on the 4-second hit |
| 6 | chase | Jump over the ghosts |
| 7.5 | yolo | A scripted turn through the YOLO puzzle |
| 10 | phone | READ, CALL and PICK pass a 3 across the wall |
| 14 | flock | Six birds fly on one field |
| 17.5 | jump | Slow down over the wall and land at 20.56 |
| 21.35 | home | Fly home together |
| 23.5 | year | Reveal the year and tagline |
| 27 | play | Logo, call to action and URL |

[art.py](art.py) draws the shared scenery, sprites, blocks and effects. The wing and the angry expression are derived from [pip.svg](../src/assets/pip.svg) at render time. If you redraw that file, check the wing group and the beak paths used by `feathers()`. Particle positions use a fixed seed so preview frames match the final cut.
