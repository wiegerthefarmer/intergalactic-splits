# Neon Lanes

A ten-frame bowling game for one to four players, rendered in Three.js. WebGL 2 enables the 3D alley, first-person approach, reflections and tracking camera. Browsers without WebGL 2 use the simpler canvas view. Download `index.html` and open it in a browser to play offline.

Each game starts by entering the players, with a throwing hand and bumpers for each. Names and settings are saved in the browser on that device. The last group is filled in next time, and tapping a name under **Previous players** adds or removes that bowler. Select **Edit** to forget one.

Choose **Classic** for a one-handed throw or **Granny** for a slower two-handed roll between your legs with less hook. Press **G** to switch styles between rolls. Both use a first-person view.

Slide sideways to move the bowler. Swipe upward on the lane to throw. The first half sets the aim, and curving the end left or right adds spin in that direction. A faster swipe gives more power. Every throw strays slightly from your line, spin and speed, so repeating a shot does not guarantee the same result. Watch the dotted path and live spin and power readings as you drag.

For precise shots, adjust the sliders and select **Roll** or press **Space**. Use the left and right arrow keys to aim and **A** or **D** to change spin.

## Choosing a ball

Each player picks a ball skin on the start screen. Skins only change the look. Every ball weighs the same. After each shot, watch the pinsetter sweep the lane and replace the standing pins or set up a new rack. The camera then moves to the ball return. Drag to look around and select **Find return** to recenter the view.

Tap a ball on the rails, tap its name, or press **1–4** in rack order to face the lane again. Picking another ball makes it yours for the rest of the game.

## Around the alley

- **Look around** or **L** opens the view toward the ball return. Drag or use the arrow keys to watch bowlers on the eight neighboring lanes. Tap **Face the lane** or press Escape to bowl again. These features require WebGL 2.
- **Bumpers** or **B** toggles the gutter rails between shots. The dotted guide previews bank shots.
- Strikes, spares and hits of eight or more pins get music, an announcer and a neon burst. Strikes and spares also replay in slow motion. Tap to skip. The replay needs WebGL 2, and the bursts and replay are off when the device asks for reduced motion.
- Three games: Classic, Pin Pile-Up (one more row each frame, from 10 to 91 pins) and Mega Rack (105 pins, one throw per frame). The lane widens so every rack is a full triangle. `game/modes.js` sets the pins per frame.
- Six alleys: Neon, Diner, Space, Beach, Haunted and Winter. Each game gets a random one unless you pick on the start screen. They live in `game/themes.js` and need WebGL 2.
- Twelve ball skins, chosen per player on the start screen and remembered. All balls roll the same. They live in `game/skins.js`.
- The speaker button mutes all sound effects, including nearby lanes. Audio starts after the first interaction.

## Build

Edit the files in `game/`. The pin simulation uses Cannon ES in `game/physics.js`. From the repository root, run the following with npm and Python 3 installed.

```sh
npm ci
python3 build.py
```

To change the announcer's lines, edit and run `tools/announcer.py`.

Commit the regenerated `index.html` alongside the source changes. The page embeds Barlow and Barlow Condensed with their SIL Open Font License.
