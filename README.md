Stacky Bird
====

Stacky Bird is a game where you learn to program using low level commands and a stack without realizing that you're actually learning it.

This game was inspired by:
- [2048](https://play2048.co/)
- [Flappy Bird](https://flappybird.io/)
- [SpaceChem](http://www.zachtronics.com/spacechem/)
- [Universal Paperclips](http://www.decisionproblem.com/paperclips/index2.html)
- my trusty old [HP 49G+](https://en.wikipedia.org/wiki/HP_49/50_series) calculator on which I used to program UserRPL

I started this game in 2014 when my son was just born. Every few years I do some work on it.

Made for kids (and their parents)
----

Stacky Bird is made for **kids 4+**. They’ll likely get stuck once the levels become more advanced — that’s normal. The fun part is coming back **a year later** and suddenly crushing the puzzles that used to feel impossible.

<a href="https://github.com/jtwaleson/stacky-bird" title="View on GitHub">
  <img alt="GitHub" src="https://cdn.simpleicons.org/github/181717" width="20" height="20" />
</a>
<a href="https://github.com/jtwaleson/stacky-bird">github.com/jtwaleson/stacky-bird</a>

See it in action!
----

[game.stackybird.com](https://game.stackybird.com/)

The year of the bird
----

[Watch the 30-second trailer](public/stacky-bird-trailer.mp4) · [Edit or render the trailer](trailer/README.md)

Demo video
----

Watch a three-star run of **Open sesame**. The walkthrough shows how to place blocks, step through a route, and rewind a move using the flight history.

<video src="public/stacky-bird-demo.mp4" controls preload="metadata">
  Your browser does not support the video tag.
</video>

Direct link: [`public/stacky-bird-demo.mp4`](public/stacky-bird-demo.mp4)

Usage
----

Use Node.js 24.15 or later in the 24.x line with npm 10 or later. See `package.json` for other supported Node.js versions.

Run `npm ci` to install dependencies, then `npm run dev` to try it locally.

Run `npm test` for the puzzle, score and drag checks. Run `npm run build` for type checking and the production bundle.

Playing and debugging
----

- Choose Start or Continue, or pick a puzzle on the flight map. The first flight needs no blocks. The last bird to land on FINI ends the run automatically.
- Each puzzle opens with a guide. Use the book button to read it again. New controls and blocks get their own pages on the next board, including after a trip to the map. The light bulb shows a separate puzzle hint.
- Pick a block and tap multiple cells, or drag a block onto the board. Drag a placed block to move it. Hold Ctrl or Command to copy it. Right-click a placed block or tap it with the eraser to remove it.
- Tap an empty cell with no block selected to search by code or description. Use the arrow keys and Enter to choose. Escape clears a placement tool.
- Use Step or Space for your first two flights. Completing 0002 unlocks Play on all levels. Fast unlocks after The Wall (0009) and Turbo after Sum I (2011). Then use Space to play or pause, `]` to step and `[` to step back. Press B on a highlighted square to toggle a breakpoint. History keeps the last 256 cycles. Choose a row to rewind to the state before that cycle.
- After a crash, inspect the route and rewind or edit the solution. Stop resets the run and keeps your blocks.

Scores and unlocks
----

Finishing earns one star. Meeting the placed-block limit earns another. Meeting both the cycle and peak bird limits earns the third. Only player-placed blocks count, including unused ones. Cycles cover all test cases and include the final FINI instruction in each case. The map keeps the most stars earned in any one run per level. Open **My birds** on the home screen to choose a color.

Next and Continue use the chapter order in [progression.ts](src/progression.ts). The map also lets you choose other unlocked puzzles. Completing 0008 gives you JMP1 for The Wall, followed by two puzzles that use jumps in different ways.

Each level starts with an author benchmark in `bestStats`. Optional `targets` specify the instructions required for other routes. The game checks those requirements against the blocks unlocked at launch. A faster route can trade more blocks for fewer cycles. Three stars require a single run to meet all limits of one eligible target.

Records are stored locally per metric, both overall and for the same set of unlocked instructions. Each metric can come from a different run. Targets are design goals, with example solutions in [the level tests](tests/levels.test.mjs). Finding the mathematical optimum for every set of blocks is still open.

Design Principles
---
- Players unlock more instruction blocks as they progress.
- Players can go back to previous levels to create better solutions using new instructions.


This is what kids said about Stacky Bird
----

My grades were pretty bad and I didn't really understand Maths. With Stacky Bird, I invented my own Maths with blackjack and hookers!
(Heinrich, Germany, 10)

I used to be lonely and sad, but since I discovered Stacky Bird, I just stopped caring.
(Tim, UK, 11)

My father didn't respect me because he's a programmer and I used to enjoy sports. Everything is better now that we've discovered Stacky Bird!
(Suzanne, The Netherlands, 8)

My girlfriend left me, I lost my job and my parents would't pick me up from school anymore. Since I've started using Stacky Bird I got a new girlfriend, I had a dozen job offers at top technology firms and I can pay a taxi to bring me home.
(George, USA, 13)
