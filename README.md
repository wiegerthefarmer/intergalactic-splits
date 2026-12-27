# Neon Lanes

A single-player, ten-frame bowling game. Download `index.html` and open it in a browser to play offline.

Drag sideways to position the ball. Adjust aim and spin using the dotted guide, then select **Roll** or press **Space**. You can also swipe up to bowl. Faster swipes add power.

Use the left and right arrow keys to aim and **A** or **D** to change spin.

## Build

Edit `game/template.html` and `game/game.js`. From the repository root, run the following with npm and Python 3 installed.

```sh
npm ci
python3 build.py
```

Commit the regenerated `index.html` alongside the source changes. The page embeds Barlow and Barlow Condensed with their SIL Open Font License.
