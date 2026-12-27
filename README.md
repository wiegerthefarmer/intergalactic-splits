# Neon Lanes

A ten-frame bowling game for one to four players, rendered in Three.js. WebGL 2 enables the 3D alley, first-person approach, reflections and tracking camera. Browsers without WebGL 2 use the simpler canvas view. Download `index.html` and open it in a browser to play offline.

Each game starts by entering the players, with a look, ball, throwing hand and bumpers for each. Names and settings are saved in the browser on that device. The last group is filled in next time, and tapping a name under **Previous players** adds or removes that bowler. Select **Edit** to forget one.

Choose **Classic** for a one-handed throw or **Granny** for a slower two-handed roll between your legs with less hook. Press **G** to switch styles between rolls. Both use a first-person view.

Set up the shot, then throw:

1. Slide the ball sideways to choose where you stand.
2. Slide sideways on the lane, beyond the foul line, to set the angle. The dotted line and ring show the path.
3. Swipe up to throw. A faster swipe gives more power, and bending it left or right hooks the ball.

Each drag does one of these, decided by its first movement. Every throw strays slightly from your line, hook and speed, so repeating a shot does not guarantee the same result.

For precise shots, adjust the sliders and select **Roll** or press **Space**. Use the left and right arrow keys for the angle, hold **Shift** with them to move, and press **A** or **D** to change the hook.

## Playing on separate phones

Select **Play on separate phones** on the title screen or the player screen to open a room, then have friends scan the QR code or send them the link. Up to four players can join, on any mix of devices, and the host starts the game. Everyone sees each other aim and throw. Reloading or losing signal keeps your place, and if someone drops out the host can bowl for them.

Rooms run on a small Cloudflare Worker in `server/`, which passes messages between the phones and forgets a room a day after its last use. The game connects to it from `game/online.js`. To deploy a change, run `npx wrangler deploy` in `server/`. The bowler's phone decides which pins fell, and the others follow it.

## Choosing a ball

Each player picks a ball skin on the start screen and keeps it for the game. Skins only change the look. Every ball weighs the same. The ball return holds only the players' balls.

## Choosing a bowler

Tap a player's picture on the start screen to open the locker room. Start from one of eight everyday people or twelve characters, or change the character, build, face, hair, hat, outfit, pattern, colors and victory move. Drag the bowler to turn them around. Looks are saved with the player on that device.

Your bowler's sleeves and glove show while you throw. Strikes and spares play the victory move while the pins reset, a gutter ball gets a sulk, and everyone stands on the podium at the end. These need WebGL 2, and the reactions are off when the device asks for reduced motion. The regulars nobody plays bowl on the lanes next door.

The options and regulars live in `game/looks.js`, the models in `game/figure.js` and the dances in `game/moves.js`.

## Around the alley

- **Look around** or **L** opens the view toward the ball return. Drag or use the arrow keys to watch bowlers on the eight neighboring lanes. Tap **Face the lane** or press Escape to bowl again. These features require WebGL 2.
- **Bumpers** or **B** toggles the gutter rails between shots. The dotted guide previews bank shots.
- Strikes, spares and hits of eight or more pins get music, an announcer and a neon burst. Strikes and spares also replay in slow motion. Tap to skip. The replay needs WebGL 2, and the bursts and replay are off when the device asks for reduced motion.
- Three games: Classic, Pin Pile-Up (one more row each frame, from 10 to 91 pins) and Mega Rack (105 pins). Those two give one throw per frame and count one point per pin. The lane widens so every rack is a full triangle. `game/modes.js` sets the pins per frame.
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
