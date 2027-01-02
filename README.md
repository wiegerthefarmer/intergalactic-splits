# Intergalactic Splits

A ten-frame bowling game for one to four players, or up to four teams online, rendered in Three.js. WebGL 2 enables the 3D alley, first-person approach, reflections and tracking camera. Browsers without WebGL 2 use the simpler canvas view. After the first visit the game also opens without a connection.

Choose **Go Bowling** for **Solo**, **Alley Tour** or **Play Together**. With friends, choose **Share this device**, **Host game**, **Join game** or **TV mode**. A note on Go Bowling tells you when you can resume a local game or rejoin an online room.

Choose **Walk around the alley** to explore the 3D lobby. **Learn to Bowl** opens Rollanda’s practice lane and **Controls & rules**. **My bowler** has your look, ball, throwing hand and throw style in one place (`game/mybowler.js`). The gear opens **Settings** on every screen. **Stats & scores** has your stats, the high scores and the season, and **Daily challenge** opens the day's game mode.

In **Game setup**, pick the players and a game mode. Expand **Bots**, **Alley & lighting**, **Assist & Pro lanes** or **Online play** for more options. The section headings show your current choices. Each player can pick a look, ball, throwing hand, throw style and bumpers. Whoever leaves the name empty goes by a nickname, the same one every time. Names and settings are saved in the browser on that device. **Solo** starts with one player and no bots. **Share this device** brings back your last lineup with at least two players. Tap a name under **Previous players** to add or remove that bowler. Select **Edit** to forget one.

Choose **Standard** for a one-handed throw, **2 hands** for a bigger hook or **Granny** for a slower two-handed roll between your legs with less hook. Pick each player's style in game setup, and press **G** or tap the throw style beside **Menu** to switch before any ball, also between the first and the second of a frame. The game remembers the last one each player used.

With **2 hands** both hands stay on the ball until the line. The same bend hooks about half as much again, and the ball spins harder, so the pins fly further. The price is that it strays half as much again from your line and hook, which shows on spares. Bowl the first ball with two hands and the spare with one if you like.

The game starts at its front doors, where the Intergalactic Splits sign hangs, bent out of glass tubes and still dark. The line under it, like “It’s Bowling Night.” or “Gravity not included.”, changes with every visit. A bar fills while the game loads, and then turns into **Enter the alley**. A tap, click, key (except **M** for mute) or controller selection switches the sign on: the tubes catch one after the other with a buzz, and then the doors open. A second tap opens them at once. The sign at the top of the screen comes on when a game starts. With **Animations** off the tubes brighten one after the other without flickering, and the doors fade away instead of sliding.

The **Menu** button at the bottom of the screen, the one with three lines, unfolds **Players**, **Change ball**, the black light, the bumpers, the aim sliders and, on a touch screen, the **Swipe guide**. The sliders set the position, angle, hook and power. Another ball does not interrupt the game. In a room the others keep seeing the ball the game started with, so **Change ball** is not there. It folds away on a tap anywhere else. Beside it are quick buttons for the throw style, the view and **Look**.

Set up the shot, then throw:

1. Slide the ball sideways to choose where you stand.
2. Slide sideways on the lane, beyond the foul line, to set the angle. The dotted line and ring show the path.
3. Swipe up to throw. A faster swipe gives more power, and its shape makes the shot. The speed counts, not the length. With a finger it is the speed of the fastest half of the swipe, so a slow start or end does not hold it back. A small bar on the left shows the power until the ball is done (`swipePower` in `game/shots.js`).

With a mouse or touchpad you can drag the same way, or use single clicks. Click the ball to pick it up, slide sideways to move, then flick up. The ball goes when the flick ends. Click the lane to aim and click again to set the angle. A click or **Escape** puts the ball down.

The name of the shot shows while you drag:

| Shot | Drag |
| --- | --- |
| Straight ball | Straight up |
| Hook | Bend toward your other hand |
| Backup ball | Bend far toward your throwing hand |
| Late hook | Straight, then flick sideways at the end |
| Curve | Bend early, then finish straight |
| Loft | Pull the ball well back first, then swipe up |
| Spinner | Swipe an S |

Slow balls hook more than fast ones. `game/shots.js` reads the drags and shapes the paths, and lists the styles.

With fewer than five pins standing, each pin that is hit knocks by itself instead of the strike recording. See `knock` in `game/effects.js`.

A thumb turns around the corner of the phone, so a swipe that feels straight bends toward the throwing hand. On a touch screen a bend of that size counts as a straight ball. `tools/swipe-test.mjs` checks it.

You choose what you see of your own bowler. The view button beside **Menu**, **V**, or a press on the right stick of a controller switches the view, and the choice is kept on the device:

- **1st person**, where everyone starts: your turn begins with you taking your ball off the return, also after someone else has bowled. When you throw you take the ball in both hands, walk up to the line and swing it past your hip. Everyone looks from the same height, whoever they bowl as.
- **3rd person**: when you throw you see your bowler from behind, taking the steps and letting go, and then in the corner, steering the ball.

Lining up looks exactly the same in both, and the same swipe makes the same throw. The TV, bots and people on other phones keep their own cameras. Browsers without WebGL 2 have no choice. The cameras are in `draw` in `game/alley.js`, and `grips` there says how each hand sits on the ball.

Nobody throws a ball they did not get first. After each throw, if you are up again, you pick it up from the return as the pins are set, with your own hands or, in third person, as your bowler. At the start of a game or of a turn, the next bowler walks up from the bench for theirs. A tap skips this. With **Animations** off the ball is just there.

Choose **Learn to Bowl → Controls & rules** or **?** during a game. Scroll past the game basics to see every throw demonstrated with swipes, keyboard or controller. Adding `?learn` to the address opens it directly. The demos run through the game's own swipe reading and pin physics. The lessons are in `game/lessons.js` and the page in `game/school.js`.

Hold the finger or the mouse button at the end of a swipe and the throw stays as it is on screen. Let go to throw it, or pull back down past the middle of the swipe to cancel, and swipe up again. Each drag does one of these, decided by its first movement. Every throw strays slightly from your line, hook and speed, so repeating a shot does not guarantee the same result.

With a keyboard, press **Enter** to play and again to start. Use **Tab** or **Shift + Tab** to navigate and **Enter** to select. On the lane, **← →** move the bowler. Press **Enter** to aim with those arrows, then **Enter** again to return to moving. **↑ ↓** adjust power in either step. Press **Space** to bowl or **Esc** to reset the shot. If a button or slider has focus, **Esc** returns control to the lane.

Use **A / D** for hook, **Q / E** to break earlier or later, **F** for loft and **X** for a spinner. **G** goes through the three styles, **B** toggles bumpers, **C** switches the black light on or off, **V** changes the view and **L** lets you look around using the arrows. **P** opens players or the room, **M** toggles sound, **H** opens help and **Home** returns to the main menu after confirmation.

With a game controller, push the left stick sideways to move, then press **A** and use the same stick for the angle (left and right) and the power (up and down). **A** or **B** goes back to moving. Pull the right stick back and flick it forward to throw. It reads curves the way a swipe does, and the power stays as you set it. The bumpers add hook, the left trigger adds loft and the right trigger makes a spinner. **X** toggles the lane bumpers, **Y** goes through the three styles and **View** looks around. The D-pad, **A** and **B** work the menus. The buttons are in `game/pad.js`.

## Bots

Under **Bots** in game setup, pick **Easy**, **Normal** or **Hard** and bowl against up to three of the regulars. Tap a face to swap that bot for another regular. In test games easy bots averaged about 90 points, normal ones about 145 and hard ones about 200. Bots bowl in all three games, also when several people share the device. The TV cameras film their turns, and **Skip** or the space bar jumps to the result. Their throws run through the same pin physics as yours.

A game with bots counts for your stats and the leaderboard like any other, and the bots' scores go nowhere. Beating every bot in a Classic game earns an achievement, and beating three hard ones another. Bots play on one device only, not in online rooms. `game/bots.js` holds how well each level aims and how each regular throws, and `game/rivals.js` the choices in game setup.

## Alley Tour

Choose **Go Bowling → Alley Tour** for a match of five frames against the champion of an alley, by a house rule that changes how you bowl there:

| Alley | Champion | Rule |
| --- | --- | --- |
| Space | Glorp | Low gravity. The pins float when they are hit. |
| Haunted | Boolinda | Fading pins. What a first ball leaves standing vanishes, but the lamps over the pins still show it. |
| Winter | Brrnard | Black ice. The ball slides straight and a hook bites late and hard, and the pins skate. |
| Diner | Duke | Greasy lane. A hook hardly bites. |
| Beach | Biscuit | Sea breeze. The wind blows every ball to the right. |
| Deep Sea | Octavia | Under water. The pins are slow and stop early. |
| Candy Shop | Gumbo | Bouncy pins. They bounce off the lane, the walls and each other. |
| Wild West | Slim Bones | Cannonball. The ball is four times as heavy, and the pins cannot turn it. |
| Tokyo Nights | Bolt | Bullet train. Every ball runs 60% faster than it was thrown. |
| Neon | Disco Ray | Blown fuse. Most of the aim line is out. |
| Jungle Temple | Wrecks | Stone pins. They are more than twice as heavy and push the ball aside. |
| Cosmic Bowling | Kingpin | Black hole. Every ball is pulled to the middle, so corner pins are hard to reach. |

Every alley has three goals. A goal stays reached and earns two stars for the pro shop, and one goal opens the next alley. The champions get harder along the way. The tour is for one person on one device, and it stays out of the stats, the leaderboard, the daily challenge and the seasons, so the usual games are as they were.

A stop is an entry in `game/tour.js`: the alley, the champion, what is different about the lane and the goals. A new alley needs one, and the check fails without it. `game/champions.js` shows the board. The checks are in `tools/tour-test.mjs`.

## Lessons with a pro

Choose **Learn to Bowl** on the title screen for a training lane with Rollanda, who bowls for a living. She has 24 short lessons:

| Chapter | Lessons |
| --- | --- |
| Throws | Straight ball, hook, late hook, curve, backup ball, loft, spinner and granny |
| Two hands | Two-handed hook, a spare with two hands (2-4-5), and changing hands between two balls to pick off the 10 |
| Spares | Ten pin, seven pin, the sleeper (2-8), the right rail (3-6-10), the bucket (2-4-5-8) and the washout (1-2-10) |
| Splits | Baby 3-10, baby 2-7, 5-7, 5-10, 6-7-10, the Big Four (4-6-7-10) and the 7-10 |

Under **Your own pins** you choose which pins stand, and she works out a line for them.

In a lesson the way the ball should go is a gold line on the lane, with a ring where you stand that turns green once you are there. The movement to make is drawn on screen for the way you play: the swipe under your finger, the flick for a mouse, the keys to press or the sticks to push. She follows whatever you use, and the four buttons on her card show the other ways. With a mouse, gold marks on the sliders show the same shot. Left-handed bowlers get every throw mirrored, and the names of the pins stay the same.

**Show me** lets her bowl it first. After every ball she says what happened and what to change, such as that you were three boards too far right. Two good balls finish a lesson. A throw is good when it has the right shape, whatever it hits. A layout is good when all its pins fall, except that three are enough for the Big Four and one for the 7-10, because no straight ball clears those here. For the 6-7-10 and the Big Four a hard ball along the right edge brushes the 6, which slides across to the other side.

Throws do not stray from your line in a lesson, so the same movement always makes the same shot. Nothing there counts for the scores, the stats, the daily challenge, the leaderboard or stars, and an unfinished game is still there afterwards. Which lessons you finished is kept on the device.

The lessons, their lines and what she says are in `game/training.js`, and `game/pro.js` shows her card, the board and the movements. `tools/training-test.mjs` bowls every lesson the way she explains it, with either hand, and checks that it works.

## Assist

**Assist** in game setup brings the pro's advice to a normal game. Before every ball a gold ring marks where to stand, a gold line shows the angle, and the movement is drawn where you make it, step by step, for a finger, a mouse, the keyboard or a controller. Close to the ring or the line is good enough, and the ball snaps into place. You still make every throw yourself, and it strays as much as any other.

For a full rack she asks for her strike ball, in the style you already hold the ball: a hook, a two-handed hook or a granny roll. For what is left she picks the line for exactly those pins. It is there for everyone on this device, but not for bots, and it goes with every kind of game except rooms on separate phones and Pro lanes, which are bowled without help.

These games count for everything a normal game does. A high score made with Assist gets a * on the boards until you beat or equal it without.

`game/assist.js` picks the throw. It knows the lines of the lessons and those in `game/leaves.js`, which `node tools/leaves.mjs` finds in a few minutes by bowling at the most common leaves the way people throw. For anything else she tries a few balls out of sight while the pins are being set. `tools/assist-test.mjs` checks the throws and the *.

## Coach and pro lanes

New bowlers get a coach. The aim line turns green once it points at the pocket, the gap beside the head pin where strikes come from, and a line of text says what to do next, also while a swipe is held at its end. It leaves after three strikes, or switch it on and off in the [settings](#settings). `game/coach.js` decides what it says.

Without Assist, a Classic game is bowled by eye. Once the coach has left, the aim line ends at the arrows. After each ball a line of text says how many boards it finished from its line, and its path stays faintly on the lane. For the next full rack the bowler stands where they stood for the last one, with the same angle and hook, so a good shot can be thrown again and moved a little at a time. **Esc** goes back to the middle. The oil there is a mild one that wears by about a board over a game.

**Pro lanes** in game setup are for people who want it harder, and Classic games on them are [ranked](#ranked-seasons). They start switched off. There is no coach, throws are a little less exact, and the oil is a different one each week. They are only for games on one device.

There are seven oils, and everyone in the world bowls on the same one, bots included. It changes on the 1st, 8th, 15th and 22nd of the month at midnight Pacific time. They work like the oil in a real alley, with more in the middle than near the gutters: a hook that is thrown too wide finds the dry boards and turns back, and one that is pulled inside slides on. Play wears the oil away or carries it down the lane, which moves an ordinary hook by less than two boards from the first frame to the tenth. A straight ball hardly notices. `game/oil.js` has the oils.

Every throw strays a little, and by the same amount whether it comes from a finger, a mouse, a controller, the keys or the buttons. A straight ball ends up within 0.4 boards of its line two times out of three with Assist, 0.5 on the usual lanes and 0.6 on Pro lanes. `levels` in `game/throw.js` sets this.

### The pins

`game/physics.js` bowls with a ball and pins close to regulation size, pins of 3 lb 8 oz, and a lane that pulls the ball back on course after a pin has knocked it aside. In January 2027 the leaves were compared with [those of 1.39 million real frames without a strike](https://www.bscbowling.com/en/posts/spare-conversion-rate). The 10, the 7, the 4 and the 6-10 are the most common in both. Some rare splits, such as the 7-10, still turn up more often than in real life. After a change to the physics, run `tools/leaves.mjs` and deploy the server, which bowls ranked games again with the same pins.

## Walk around the alley

Choose **Walk around the alley** on the title screen. Tap the floor to walk and drag to look around, use the arrow keys or WASD, or use a controller's sticks. You see the alley through your bowler's eyes. The view button at the top right shows a hand in first person and a bowler in third person. Tap it, press **V** or use **Y** on a controller to switch views. The game remembers the choice on this device. On an upright phone the first person view is wider and stops further from each thing, so that all of it fits. In first person the left and right arrows turn, and **A** and **D** step sideways. The buttons along the bottom walk to each place: the High Scores and My Stats signs, the Friends board, the pro shop for shoes and outfits, the ball rack, the jukebox, the claw machine, the arcade, the snack bar and the lanes. **Change alley** next to them swaps the alley, or its black light, while you walk around in it (**Menu** on a controller), and the next game is played there. Tap any arcade machine to walk up to it. Changes in the shop are saved for the first bowler in the last lineup, who is also the one walking.

Behind the lanes is one open hall. The arcade is on the left, the boards and the pro shop are along the back, and the jukebox, the dance floor and the snack bar are on the right. Gloop, a see-through blob, sits on the counter of the pro shop with shoes, a ball and a pin afloat inside, and grows arms to polish a shoe. Webster, a fuzzy spider, runs the snack bar with all eight legs: it tosses a pizza, shakes a milkshake and wipes the counter all at once. Both look up when you come near. Pick something from the menu at the snack bar and your bowler carries it around. **Take a bite** or **Take a sip**, **E**, or **X** on a controller eats it, and four of them finish it. The bulbs around the boards and along the canopy of the front doors chase each other, and so do the ones in the arrows of the diner. With **Animations** off they breathe slowly. The Intergalactic Splits sign stands on the canopy, and the planet has a loose wire. `game/marquee.js` has these lights. `game/lounge.js` makes the floors, seats and ceiling of the hall for each alley, and `game/wings.js` the arcade, the jukebox and the snack bar. The snacks and the hand that holds them are in `game/snacks.js`, and Gloop and Webster, with everything they say, in `game/staff.js`.

Local bots bowl on the sixteen side lanes while you walk around. Other visitors check the boards, try on outfits and use the claw machine. The claw demonstration leaves your goes and the prize pile untouched.

The claw machine gives away things from the pro shop that the bowler does not have yet. A bowler starts with three free goes and gets one more every day and one for each finished game, with room for five. Each device counts its own. The claw hangs on a cable and swings, so let it settle before you drop it. The line at the top names what the ring is on. A green ring means the capsule will hold, and one caught by the edge may slip. Gold capsules hold the dearest things and need the best aim. Once there is little left to win, some capsules hold two stars. **Wear it now** puts a prize on straight away. Move with the arrow keys, WASD, the buttons or a stick, and drop with **Space**, **Enter** or **A**. The lobby is the same room that sits behind the lanes while you bowl: `game/lobby.js` builds the walls and furniture for both, and walking around in it is in `game/hall.js`. The machine and its pile of capsules are in `game/claw.js`, and the goes are counted in `game/progress.js`.

## Arcade

Every machine in the arcade is a game. Tap one, or walk up to it, to play. The Arcade button lists them all, with the three mini games.

- **Pin Invaders**: bowl over the marching pins before they reach the foul line.
- **Gobble**: eat the maze clean and stay away from the pins.
- **Pin Breaker**: break the rack brick by brick.
- **Stack**: drop shoe boxes into a tower.
- **Knock Out**: dodge, then punch. There are four rivals.
- **Strike 3000**: bowl at a rack that will not stand still.
- **Turbo 85**: race to the next checkpoint before the time runs out.
- **Dance!**: step to any song of the jukebox, on an easy or a hard level.
- **Ramp Roll**: roll nine balls up the ramp into the rings.
- **Air Hockey**: first to seven goals. On a touch screen a friend can play from the far side.

They work with touch, a keyboard or a controller. Each machine has a world top ten behind its **Scores** button, which it also shows while it waits for a player. A score goes out under the name of the bowler who walked up, or another one picked under **Playing as**, and only while **Share my scores online** is on. The device keeps its own best as well. `game/arcade.js` is the cabinet around each game: the screen, the buttons, the clock and the scores. The games are in `game/cabinets.js` and `game/rides.js`, and `game/pixels.js` draws their letters and pins. To add a game, add an object with the same parts to `machines` in `game/arcade.js`, and its name, its highest possible score and the steps its points come in to `game/highs.js`, which the server checks scores against.

## Jukebox

Walk up to the jukebox, press the music button on the title screen or in a game, or press **J** while you bowl. Pick one of forty songs of about three minutes on five shelves: dance floor, reggae, carnival, rock and late night. The tabs jump to a shelf. The slider sets the volume of the music alone, and the button next to it opens the [settings](#settings) for everything else. The music carries on while you walk around and bowl, and goes to the next song by itself. The song goes down while the PA speaks.

**Shuffle** mixes up the order. Every song comes by once before any of them repeats, and a song you pick yourself counts too. The device remembers the switch. `game/shuffle.js` draws the songs, and `node tools/shuffle-test.mjs` checks it.

**Your own music**, the first strip on the wall, is for bowling to music from another app. It stops the jukebox and the title music, and asks an iPhone to mix the game with the app that is playing instead of stopping it (`session()` in `game/effects.js`). In that mode the ring and silent switch of the iPhone also silences the game. A web page cannot change the volume of another app, so the slider then sets how loud the whole game is against the music. Under the strip you choose YouTube Music or Spotify, which the device remembers, and the box opens a search there: in the app, or in a new tab on a computer. The game plays neither of them itself: Spotify's developer rules do not allow games, YouTube Music has no way in for other apps, and YouTube only allows its own player, in sight and with nothing in front of it. Picking a song from the jukebox goes back to the house music.

The songs are separate files in `songs/`, which the page loads when they are picked. `game/songs.js` has the list and the player, and `game/jukebox.js` the picker.

The music is original. `songs.py`, `reggae.py`, `more.py`, `island.py` and `encore.py` in `tools/jukebox/` hold the notes, `book.py` lists them, `band.py` has the instruments and the mix, and `python3 tools/jukebox/play.py` records the songs with FluidSynth and the MuseScore General soundfont, whose licence is in `songs/SOUNDFONT.txt`. After a change to a song, run `python3 tools/jukebox/steps.py` to write the dance steps in `game/steps.js` again.

## Settings

Open Settings with the gear on the main menu or in the alley, the Settings button in game setup, or the speaker during a game or in the jukebox. On desktop, sound and gameplay controls sit side by side. Each part of the alley has a volume from 0 to 10.

- **Jukebox**: the songs and the title music.
- **PA announcer**: the announcements, the names and the calls for strikes and spares.
- **Your ball and pins**: everything on your own lane.
- **Ambient**: the crowd and the other lanes.
- **Chimes and arcade**: fanfares, buttons, the arcade and the claw machine.

At 5 a part is as loud as the game was mixed. Moving a slider plays a sample of that part, and the jukebox plays a few bars when no music is on. The switch at the top turns all sound off, and so does **M** from anywhere. The device remembers the volumes. `game/mixer.js` runs the volumes, and `game/effects.js` sends every sound out through the volume of its part, so a new sound only has to name its part.

The Playing section includes **Share my scores online**, **Share the alley**, **Animations**, **Coach**, **PA on screen** and **Reactions**. **Animations** covers the flicker of the neon, moving lights, dances, camera moves and replays. On a first visit it follows the device’s reduced motion setting. Once you change it, the game remembers your choice. Code asks `calm` in `game/motion.js`, and the style sheet has `.still`. **PA on screen** shows the words of each announcement on a sign over the lanes, also when the sound is off. It is off until you turn it on. They are in `game/settings.js`, and the sign is in `game/captions.js`. `privacy.html`, linked under them, says what the game stores and who can see it. Update it when that changes.

Names that strangers see go through `game/names.js`. A rude one shows as a nickname on the lanes, in rooms and to friends, and as Bowler on the boards, and cannot be used for a bowling card. Whoever typed it still sees it on their own device. The server checks names with the same file once it is deployed. `nameLimit` there is the longest name, 15 characters. Deploy the server before publishing a longer one, or it cuts names short.

## What's new

Whoever comes back finds a chalkboard behind the front doors with what changed since their last visit. It comes out once, and not if nothing changed or on a first visit. **What's new** in the settings shows the whole list at any time. Someone who played before there was a board gets what changed since their last finished game, or the latest five lines if the records do not say when that was.

The lines are in `game/news.js`. Add one on top of the list in the same pull request as a change that players notice, so that it goes live together with it. The device remembers the ids it has shown. `node tools/news-test.mjs` checks who sees what.

## Unlocks

Every bowler and character is open from the start, in their own clothes and with their own victory move. Bodies, faces, hair and four house balls are free too. Everything else in the pro shop has to be earned: 134 shirts, pants, patterns, dyes, hats, glasses, shoes, moves and balls. What a bowler comes with stays with that bowler, so Kingpin's crown does not fit Maya until you earn one. Stars are the money. Finishing a game earns one, plus one for each strike in it. Each achievement is worth two, and so is each goal of the [Alley Tour](#alley-tour). Things of one kind cost about the same, from 1 star for a plain dye to 8 for the space suit, and each has a one in six chance of being on sale on any day. The [claw machine](#walk-around-the-alley) gives the same things away for nothing. Tapping something with a price tries it on. One dye does for shirts, pants and stripes. Anyone who played before these things had a price keeps what they were wearing and what is in the bowlers they made, unless they started over since. `tools/shop-test.mjs` checks all of this. Prices and sales are in `game/unlocks.js`.

## Making a bowling card

A new player gets a random nickname, such as Cosmic Waffle, when they leave their name blank, and scores under it show as a guest's. The game offers a card on the rewards screen after the first finished game, and later only after a personal best. **High Scores** has a **Claim your name** button. Both are there only until the device has a card.

The games, stars, achievements, look and saved bowlers come along to the new card. Scores that are already on the online leaderboard stay under the name they were bowled with. `node tools/card-test.mjs` checks the move.

## Resetting your bowling card

To start over, open **Me & Friends**, then **My Card**, then **More options** at the bottom, and choose **Reset my progress**. It shows only on a card that owns its name, and you must be online. Type the bowler's exact name to confirm. Cancel or type anything else and nothing changes. A reset cannot be undone.

- **Cleared:** scores, achievements, daily progress, stars, purchases, claw machine prizes and goes, the bowler's look and ball, the unfinished solo game and the card's scores on the online leaderboard.
- **Kept:** the card and its name, friends, shared games and the other bowlers on the device. Bowlers under **Made by you** stay too, and get each thing back once it is earned again.

Linked devices reset the next time they are online with the game open. Let each one catch up before playing on it, because games it finished before the reset no longer count.

The device side is in `game/card.js` and `game/progress.js`, and the server side in `server/club.js` and `server/board.js`.

## Stats and daily challenges

Every screen leads back to the main menu. After a game, **Main menu** is on the results and on the rewards, also in a shared room, which you leave that way. An invite can be turned down with **Main menu** too.

After a solo game, the Stats button shows your high score, average and stars to spend. It shows Classic if you have a Classic score, then Pin Pile-Up or Mega Rack. The **Daily challenge** button shows your best effort today, or how many of your group have finished the challenge. Select it to set up the featured mode.

Select the trophy under **Stats & scores** or your welcome message to open your records. The tabs at the top go to **My Stats**, **High Scores** and the [ranked **Season**](#ranked-seasons). High Scores ranks bowlers by best score. Choose **All time**, **Weekly** or **This device** for the selected mode. When your own place is further down, or outside the top 50, your row also stands above the list. With more than one player the scorecard at the top has a line for everyone, with their frames and total, and the player who is up also sees the running score. Finished games are sent with the bowler's name unless **Share my scores online** is switched off, which also removes the scores already sent. Games bowled with bumpers count for your stats but stay off the leaderboard. My Stats shows one bowler's games, average, personal best and achievements. Classic counts strikes per fresh rack and spares per opportunity, including tenth-frame bonus balls. Pin Pile-Up and Mega Rack track rack clears and total pins separately.

Every day at midnight Pacific time the goal changes for everyone. Play the featured mode normally or use the button on the challenge card. Each bowler’s best effort in a single completed game counts for that day, with one completion per bowler per day. The results screen highlights new achievements and personal bests.

### Streaks

The first finished game of a day keeps a bowler's streak going, in any mode and also on the Alley Tour. The days are those of the daily challenge. Six days earn 1, 1, 2, 2, 3 and 3 extra stars, the seventh brings a present from the pro shop, and then the week starts again. The first seven days in a row win the Supernova ball and thirty win the Black Hole. No stars can buy those two, and neither the claw machine nor the bots have them. Whoever already has everything gets five stars for a present. After a missed day the streak starts over, but nothing that was earned goes away. Linked devices share one streak. The title screen says when today's game is still to come, and My Stats has the current and the longest streak. The rules are in `game/streak.js`, and `tools/streak-test.mjs` checks them.

Records start with games finished on this version. They are saved by bowler name on this browser, and shared between devices linked to the same bowling card, including your own bowlers in shared rooms. Use distinct names and the same browser to keep your records. Clearing site data clears your stats.

## Weekly Top 3

Open **High Scores → Weekly** and pick Classic, Pin Pile-Up or Mega Rack. One shared game without bumpers is enough. Your highest game on House or Pro lanes sets your place. The game count and average beside your portrait are for that week and mode. The totals below the sign include everyone who posted a qualifying score in that mode.

Scores must reach the server before Monday at midnight Pacific time. The arrows switch between this week and last week. A tie shares a place and the sign includes all tied winners. The previous podium is frozen at rollover. You can see your career medal counts below the sign. The three lightboxes above the pro shop each show up to three of last week’s winners. The Bowler of the Month wall stays separate.

The all-time board still shows 50 rows. **Jump to me** shows your global place with up to five bowlers on either side. Select a bowler in My Stats first to switch profiles.

## How far games get

The server counts, per UTC day, how many games start, throw a first ball, complete three and six frames, and finish. It splits them by game mode and by how they are played: solo, against bots, shared on one device, in a room or on the alley tour. A room's lane counts once, by the phone of its first bowler. Slow games, lessons and the live event are left out, and so are devices with **Share my scores online** off and games bowled without a connection. The counts hold no names, scores or device keys. They are one number per day, in `game/counts.js` and the `counts` table in `server/board.js`, and the Worker has to be deployed before anything is counted.

`node tools/counts.mjs` shows the last 90 days. Like the high scores, anyone who asks the server can read them. `tools/counts-test.mjs` checks the counting.

## Feedback

**Send feedback** in the [settings](#settings) takes a few words from a player, and the browser and screen size if they leave the box ticked. It carries no name and nobody else can read it. The server keeps the latest 2,000 notes. To read them, set a key of your own once with `npx wrangler secret put FEEDBACK_KEY` in `server/`, then run `FEEDBACK_KEY=… node tools/feedback.mjs`. It needs the updated Worker. `game/feedback.js` is the player's side.

## Ranked seasons

Every month is a ranked season, starting on the 1st at midnight Pacific time, the same clock as the daily challenge. Season 1 is January 2027. Everyone starts over each season, and earlier ones can still be looked up with **Previous season**.

The title screen introduces each new season once per browser with the costume, victory move, qualifying rules and local end time. **Play ranked** sets up Classic on Pro lanes with bumpers and Assist off. If sharing is off, **Score sharing** opens the setting instead. The first five games all count. The Season tab shows your provisional average and individual best scores, then your rating and place. Qualifying earns a tier ribbon after review. A new season also shows the previous result, provisional during review. The calendar uses America/Los_Angeles including daylight saving changes. Only the 48-hour submission allowance uses elapsed time.

There is nothing to sign up for. Every finished Classic game on [Pro lanes](#coach-and-pro-lanes) counts, alone or with bots, as long as the bumpers stay down and **Share my scores online** is on. Classic games on the usual lanes go on the High Scores board but not in the season, so nobody has to play the harder game. **Play a ranked game** on the season board switches the Pro lanes on. The game remembers them for the next visit, and game setup and the rewards screen say when a Classic game is not ranked. The rating is the average of a bowler's five best games of the month, so another game never lowers it. A rank comes with the fifth game:

| Rank | Rating from |
| --- | --- |
| Bronze | 0 |
| Silver | 120 |
| Gold | 150 |
| Platinum | 180 |
| Diamond | 210 |
| Legend | 240 |

A ranked game sends its throws along with the scorecard. The server bowls the games at the top again through the same pin physics, one at a time, and takes a score out of the season if the pins do not fall the way the card says. Nobody gets a prize before that is done. The throws are deleted once the season is closed. This is in `server/replay.js`.

Every throw style counts in ranked games, **2 hands** too. Before the first ranked game on a device without a bowling card, the game offers to make one.

The rewards screen shows the bowler's rank, rating and place after each game. A game finished without a connection counts for the month it was bowled in if it arrives within two days of the end. Resetting a bowling card, linking a device and switching sharing off treat the seasons like the other scores.

### Costume of the month

The three best places of every season win that month's costume and its victory move, with three routines, for good. Bowlers who share a place all win. Prizes are handed out two days after the season ends, once late games are in, and the game tells the winner on the title screen. They cannot be bought or won from the claw machine.

| Month | Costume | Move | Month | Costume | Move |
| --- | --- | --- | --- | --- | --- |
| January | Frost Monarch | Blizzard | July | Firecracker | Lift-off |
| February | Heartbreaker | Bullseye | August | Shark Attack | Feeding time |
| March | Lucky Charm | Lucky jig | September | Drum Major | Big parade |
| April | Cloudburst | Puddle jump | October | Count Strikeula | Bat flight |
| May | Royal Bee | Waggle dance | November | Turkey Legend | Turkey trot |
| June | Solstice | Sunrise | December | Evergreen | Jingle hop |

The same twelve come around every year. Anyone can try them on in the pro shop under **Prizes**, and this month's stands on a plinth beside the balls in the lobby. A costume goes over the bowler's own clothes, and picking other clothes takes it off.

### Bowler of the Month

The season board opens with a photo of last month's best bowler, in the costume they won, beside this month's prize. Below it, and above the signs in the lobby, hang twelve frames, one for each month. They are empty until a month has its winner. The photo shows the bowler as they looked in their last ranked game. It comes down if they switch sharing off or reset their card, and nobody else's prize changes.

The costumes are listed in `game/costumes.js`. Their hats, capes, wings and tails are made in `game/regalia.js`, their moves are in `game/seasonal.js`, and the photos and frames are in `game/fame.js`.

The rules are in `game/season.js`, which the server reads too. The server keeps the lines of the boards in memory, because every row it reads counts against Cloudflare's daily limit. The server side is in `server/board.js`, so the seasons, prizes and photos appear once the updated Worker is deployed. The checks are in `tools/season-test.mjs`. Run `node tools/season-test.mjs` and `node tools/hockey-test.mjs` after installing dependencies. Deploy the Worker before publishing the game. The season response includes aggregate participation, qualification, games beyond five for qualified players, rating distribution and weekly returning bowlers. Weekly participation uses Pacific calendar days for the latest twelve completed seasons and any open seasons. Bowler resets and removal of shared scores clear these records.

## Phone as controller

Open **Go Bowling → TV mode** on the TV or computer. Scan its QR code on up to four phones. The first bowler chooses the game and alley, then starts the match. The TV only displays the game. All four seats stay available for phones, and the TV cannot take over a disconnected player’s turn. The existing online room service carries aim, throws and scores. The TV also shows the nearby bowlers that the phone sees. It follows the first phone in its room that shares the alley, takes no lane itself and nobody else sees it. This needs the updated Worker, and **Share the alley** has to be on for both the phone and the TV.

Swipe up to throw, swipe faster for power, or curve your swipe to hook. Tap the sliders for manual adjustments. Vibration on release and pin contact depends on browser support.

On TV, the camera shows the bowler in third person for every style of throw. While nobody is moving the shot it cuts to the bowler’s face, a low side angle, the whole alley and the bench, where the others take turns showing off. Once the ball is away it cuts between a tracking shot, the rail, a crane, the far end of the lane and close views of the pins, in a different order from roll to roll, with the bowler leaning and reacting in a corner picture. The shots are picked in `game/director.js`. After a strike or spare the bowler does their victory move in the corner picture, through the replay. A good throw, a miss and a gutter ball each get a reaction there too, with the people on the bench behind them joining in. Before each roll the bowler collects the ball from the return, and a player whose turn is over walks back to the bench. These walks are in `game/errand.js`. TVs without WebGL 2 show the player on a simpler stage. With **Animations** off, the TV shows the same people and replays from cameras that hold still.

## Live event

Choose **Watch** under the gear on the main menu to see who is bowling right now. The same broadcast starts after 45 seconds of inactivity. Real players always come first, under a red **LIVE · REAL PLAYER** sign with their name. You join their game where it is, with their alley, score and bowler, and see every throw the way it went, a few seconds after they threw it. When somebody takes a break, the cameras cut to another player who has just thrown, and **Next player** switches whenever you like. Friends come first when nobody has a throw to show.

After you choose **Watch** you can **Cheer**, give a **Slow clap**, **Flex** or throw a **Napkin**. The player sees a small bubble with the emoji and your name just above the instructions at the bottom, without a sound. A player gets at most about one a second, and **Reactions** in the settings turns them off.

Both the player and the viewer need **Share the alley** and the updated Worker. In a room on separate phones, each phone sends only its own bowlers. Leagues, lessons and the Alley Tour are not broadcast. A viewer takes no lane and sees the alley where most people bowl, so at most twelve players and their friends. Watching costs the server one message for each viewer, because the score sheets travel with the messages players send anyway. `game/air.js` writes and reads the sheets and picks whom to follow, `webSocketMessage` in `server/club.js` passes them on, and `tools/air-test.mjs` checks it.

Nobody real there, or no throw for a minute and a half? Then the sign says **BOTS** until somebody bowls. Two to four of the regulars bowl a match with the real physics and scoring, shown with the TV cameras, live scores and a caption for every ball. After the winner is crowned another match comes on. Tap, click, press a key or press a controller button to return to the menu. Moving the mouse also ends an automatic broadcast. When you choose Watch, you can move the pointer out of the way. Your stats and paused game stay intact. Adding `?live` to the address opens it directly. The match, the bowlers' aim and the captions are in `game/attract.js`.

## Match highlights

The 3D game rotates among three replay cameras. After a strike or spare the bowler celebrates in a corner picture during the replay, then collects the ball from the return if they are up again. The end-of-game reel shows up to three highlights recorded on this device since loading the match. Tap or press Space to skip. Turning **Animations** off disables autoplay, except on a TV display.

The podium celebrates your first finished game, personal bests and completed daily challenges. **See your rewards** opens a screen where every new badge spins in, the streak moves on and the stars fly to their total. A tap shows all of it at once. Below it is something in the pro shop to spend them on, and one thing to go for next. **Play again** skips it. It is in `game/rewards.js`. The sparks there, on the tour board, at the claw machine and in the pro shop come from `game/sparkle.js`, which draws only while something is in the air and thins out on a slow device. With **Animations** off there are none.

Choose **Scorecard** at the results screen to save a PNG or share it on supported devices. In 3D, **Photo booth** lets you choose a backdrop, pose and winning bowlers or the full group.

## Joining from inside the game

Select **Go Bowling → Join game** on the main menu or open **Players → Online play → Join game** between local throws. Scan the host’s QR code, enter the room code including the TV- prefix when shown, or paste the invitation link. Camera frames are decoded on the device. You can resume a local match with completed throws under **Go Bowling**. Once an online match starts, new arrivals watch until the next match.

## Playing on separate phones

Select **Go Bowling → Host game** on the title screen or **Online play → Host game on separate phones** in game setup to open a room, then have friends scan the QR code or send them the link. Up to four players can join, on any mix of devices, and each device can bring more than one. The host starts the game. Everyone sees each other aim and throw. Reloading or losing signal keeps your place, and if someone drops out the host can bowl for them or remove them. After closing the game, open it again and tap **Go Bowling → Rejoin your game**. A room lasts a day.

To quit while the others carry on, tap **Room** and then **Quit** beside your name. The others skip your turns and your score stays on the board. In a game on one device, the same choice is under **Players**, and an unfinished game can be picked up with **Resume game**.

After a game everyone returns to the room, and the host starts the next one. Phones that went to sleep in the last three minutes are still included.

The online leaderboard is in `server/board.js` and `game/leaderboard.js`. It accepts scores only from the published page, works out each score from the scorecard itself, and shows them under the name typed in. Arcade scores have no scorecard, so the server can only refuse impossible ones. Resetting a bowling card, linking a device and switching sharing off treat them like the other scores. Until the server knows about the arcade, scores wait on the device. Games with Assist are sent to a path of their own, `/scores/assisted`, so that a server from before it cannot show them without their *. They wait on the device until the server knows it.

Rooms run on a small Cloudflare Worker in `server/`, which passes messages between the phones and forgets a room a day after its last use. The game connects to it from `game/online.js`. To deploy a change, run `npm ci` in the repository root, because the server uses the pin physics too, and then `npx wrangler deploy` in `server/`. The bowler's phone decides which pins fell, and the others follow it.

While someone on another phone or a bot bowls you can look around freely, wipe your ball with a towel or play one of three mini games. They close when your turn comes. The arcade has the same games in its list. They live in `game/waiting.js`, and best scores stay on the device.

While you wait for someone on another phone you can also **Cheer**, give a **Slow clap**, **Flex** or throw a **Napkin**. Your bowler does it in a small picture on every screen in the room, and gets up from the bench. A reaction never shows while a finger is on the ball. Turn them off with **Reactions** in the [settings](#settings). They are in `game/react.js`, and they need the updated Worker.

### Team league

In a room the host can pick two, three or four teams. Everyone taps **Join** on a team of up to four, and bowlers who share a phone are always on the same team. At least two teams are needed to start.

Each team has its own lane, and all lanes bowl at once. Teammates take turns and everyone bowls a full game, so stats and the leaderboard count as usual. A team scores the average of its bowlers, so teams of different sizes can meet. Someone who quits before their last frame does not count. The lanes beside yours show only the other teams, and the scores of all teams stay on screen. Tap one to look over at its lane.

A team that is done first can watch the others or play a mini game. When the last lane has finished, a team gets two points for each team it beat and one for a tie. The points add up in the room until the host goes back to **No teams**. If a phone drops out, a teammate can bowl for it. If a whole team is gone, the host can finish without it. Late arrivals watch, and bowl in the next game.

The rules are in `server/league.js`, and what people see of it is in `game/league.js`. To a phone, its own lane is simply the room's game. The team choice appears once the updated Worker is deployed. The checks for the rooms are in `tools/league-test.mjs`.

## Friends and slow games

Choose **Go Bowling → Me & Friends** or walk up to the corkboard in the lobby. **My Card** has your name, look and stats, and **Friends** has your games, friends and friend code. It opens on **Friends** once you have a friend or a game. Making a bowling card takes a name and no account. The first card to take a name owns it, however it is typed, until that card changes name. **Change name** keeps the friends, stars and prizes, and the card's lines on High Scores move to the new name. On the leaderboard ✓ marks a name's owner, and everyone else is a guest. Send your invite link, QR code or friend code, and whoever accepts becomes your friend. Tap up to three friends to challenge them, bowl one frame, and the next player bowls theirs whenever they like. Opening a game first plays back what the others bowled since your last frame. Each friend's tag shows how many games you have won against each other. After six hours you can remind someone, and after three days you can remove them so the rest can carry on.

**Notify me when it's my turn** sends a notification on phones and computers that support web push. On iPhone and iPad the game must first be added to the Home Screen, which starts with empty storage, so link the card there. **Send a test notification** sends one to the device in hand and shows the code if its push service refuses it. The worker logs every answer as `Push accepted` or `Push refused`.

**Link a device** shows a code that works once, for 15 minutes. Linked devices share the card, its friends and slow games, the bowler's look, ball and throwing settings, and their line on the leaderboard. Stats, achievements, unlocks and prizes of the bowler named on the card are added together. Other bowlers' stats stay on each device. There is no way to recover a card if every linked device is lost.

**Walk Around → Social** shows nearby players. Each alley holds twelve connections and mutual friends can see one another across alleys. The game draws friends first and limits the number of visible walkers on slower devices. Local visitors and bowlers fill the room when it is quiet. Turn off **Share the alley** in Settings or on the Friends board to disconnect. No card is needed.

Wave, clap, cheer or dance. Sit by the lanes or select a bowler to walk over and watch. A star marks a Classic player with at least seven consecutive strikes from the opening frame. Hosts can also select **Go Bowling → Host game**, then **Invite nearby players** in the waiting room to list its code. Withdrawing the listing does not revoke an already shared code.

### Open challenges

Choose **Social → Post an open challenge** while you walk around, or **Go Bowling → Open challenge**, and pick a game. Then carry on bowling, roaming or playing the arcade. Everyone online sees the challenge in those two places, not only the players in your alley, and whoever walks around also gets a line of text when a new one goes up. A gold VS badge hangs over the challenger's name when they roam or bowl in your alley, and a tap on them while you walk around opens the challenge. When somebody accepts, a call comes up over whatever you are doing. **Start game** brings you both into a room, where the game starts by itself, and **Not now** takes the challenge down. A ball that is rolling is bowled first, and a solo game waits under **Resume game**.

A challenge stays up for an hour, and one player can have one. It is hidden while the game is closed or in the background, unless notifications are on in **Me & Friends**. Then a notification comes when somebody accepts, and tapping it starts the game. Whoever accepted waits up to 15 minutes. If they leave before that, the challenge goes up again. Hosting or joining another room takes it down. It needs **Share the alley** and the updated Worker.

`game/duels.js` has the board and the call, and `server/duels.js` keeps the challenges. The checks are in `tools/duel-test.mjs`.

An arcade challenge takes you to the same cabinet for independent runs with a live score comparison. Score sharing controls whether points go out. The Worker forwards live actions without saving movement history. It must be deployed for online walking, invitations and challenges. Older servers still support bowling and local emotes. Run `node tools/social-test.mjs` with Node 24 to check the message handler, isolation and throw conversion.

On the device, `game/card.js` holds the card and talks to the server, `game/friends.js` is the corkboard and `game/slow.js` presents a slow game to the lane as a room. On the server, `server/club.js` keeps the cards and games, `server/turns.js` works out whose turn it is and `server/push.js` sends notifications. The server makes its own signing keys the first time it runs. Finished games are kept for two weeks and abandoned ones for a month. `sw.js` shows the notifications. It also keeps a copy of the page and of the sounds you have heard, for playing without a connection. With one, the page always comes from the network.

## Choosing a ball

Each player picks a ball skin in game setup and keeps it for the game. The picker, which the ball rack in the alley also opens, shows the ball large on a stand, drilled and polished. Drag it, or use the arrow keys or a controller's right stick, to turn it. A ball with a price can be looked at before buying it. The stand is in `game/showpiece.js`. Skins only change the look. Every ball weighs the same.

Every ball return also has a few house balls, different ones each game. On your own return they take the places the players leave free: three when you bowl alone, two for two players and one for three. A ball that comes back knocks into the ones that wait, with a clunk and a nudge. Both are in `game/house.js`.

## Choosing a bowler

Tap a player's picture in game setup to open the character designer. You can also visit the **Pro shop** while walking around the alley. Start from one of eight everyday people or twenty characters, or change the character, build, face, hair, hat, shirt, pants, pattern, colors, shoes and victory move. Twelve pairs of shoes go beyond the bowling shoes, from sandals to disco boots, and each keeps its own color unless you pick one. High heels, platforms and skates make the bowler taller. Shirts and pants have their own tabs and go together in any way, overalls included. Drag the bowler to turn them around. Pinch, scroll or press **+** and **−** to zoom in on the details, and drag up or down to look around up close. The buttons go to the part that the open tab is about. With a controller, the right stick turns the bowler. **Save** keeps the look, with the player on that device, and **Cancel** goes back to what the bowler had on. What you bought stays yours either way.

A bowler you change is saved under **Made by you**, up to twelve for each player. Tap one to wear it, and to **Edit** or **Delete** it. If you change one without tapping Edit, the shop asks if it should change that one or save a new one. It also asks before a character you haven't saved makes way for another. `game/closet.js` keeps them.

Your bowler's sleeves and glove show while you throw. Strikes and spares play the victory move, one of twelve with three variations each, while the pins reset. Eight or nine pins on the first ball get a fist pump, fewer than half of them or a missed spare gets despair, and a gutter ball gets a sulk. Every mood has its own way of showing it, and even the fierce ones smile when it goes well. `reaction` in `game/moves.js` decides which it is. During the game the players on the bench clap or wince, and the whole team celebrates on the podium at the end. These need WebGL 2, and the reactions are off when **Animations** is. The regulars nobody plays bowl on the lanes next door.

The options and regulars live in `game/looks.js`, the models in `game/figure.js`, and the walk and throws in `game/moves.js`. `game/dances.js` has the celebrations: every victory move is a set of three routines, and each celebration does the next one. `game/pelt.js` makes the fleece of the skin, the fur and the light on the hair, and `game/hair.js` combs each hairstyle into soft clumps of strands. `game/footwear.js` has the shoes, and how far each pair lifts the ankle. The puppet heads are sculpted by `tools/sculpt/sculpt.py`, which needs Blender's `bpy` Python package and writes `game/sculpts.js`. `game/faces.js` holds the expressions for each mood and how bowlers react to a throw. `game/limbs.js` keeps planted feet still and bends the back, neck and shoulders. `game/trousers.js` sews the pants in one piece from the waist into both legs, and `game/skirt.js` drapes skirts and dresses over the legs.

Eight of the characters have a trick of their own:

| Character | Trick |
| --- | --- |
| Octavia, an octopus | Bowls with one tentacle and claps with four others |
| Wrecks, a dinosaur | Has tiny arms, balances with a big tail and roars at a strike |
| Wrapunzel, a mummy | Comes unwrapped in a celebration and winds itself up again |
| Ribbert, a frog | Puffs up its throat and hops for joy |
| Gumbo, a gumball machine | Its gumballs rattle around in the globe with every throw |
| Ember, a dragon | Breathes fire at a strike and puffs smoke at a gutter ball |
| Finley, a fish in a fishbowl | The water sloshes, and the fish swims laps when it goes well |
| Boolinda, a ghost under a sheet | Drifts above the floor, with no feet under the sheet, and twirls where others do a backflip. Never touches the ball: it floats around the ghost and down the lane, also in first person, where the hands under the sheet only point |

Their heads, hands, tails and tricks are in `game/creatures.js`. `game/mind.js` moves the ghost's ball and snacks, `game/sheet.js` drapes its sheet, `game/cords.js` swings tails, tentacles and loose wrappings, and `game/breath.js` has the fire and smoke. Their roars, croaks and rattles are made in `game/cries.js` when they are first needed.

## Around the alley

- **Look** or **L** opens the view toward the ball return. Drag or use the arrow keys to watch bowlers on the sixteen neighboring lanes. During someone else’s turn you see all of it from there: the ball comes back, the bowler picks it up, throws, reacts and walks back to the bench, and the next one gets up. Tap **Face the lane** or press Escape to bowl again. These features require WebGL 2.
- **Bumpers** or **B** toggles the gutter rails between shots. The dotted guide previews bank shots.
- Strikes, spares and hits of eight or more pins get music and a neon show. The harder the shot, the bigger it is. Strikes rotate among five effects and plain spares among three. A split lights up the pins that stood, with lightning between them, and has its name on screen, like Baby Split or Big Four. The 7-10 and other splits that almost never fall darken the alley for golden pins and fireworks. Strikes in a row grow from Double to Six Pack and beyond, and a last pin that wobbles, a Brooklyn, a spinner, a loft, a backup ball and all ten with the second ball have their own. The PA has calls for them. `game/feats.js` decides what a shot is and `game/flair.js` draws it. `node tools/feats-test.mjs` checks them.
- Strikes and spares also replay in slow motion. Tap to skip. The replay needs WebGL 2, and the effects and replay are off when **Animations** is.
- With more than one player, the next bowler steps up and waves before their turn. In 1st person you don't see yourself do that: you pick up your ball instead. Tap to skip. The PA calls them by name on the device they bowl from. Any username works, because `game/caller.js` reads the names on the device with the SVOX Pico speech engine and gives them the tone of the recorded announcements. Names in camel case, or with numbers and underscores, are read as separate words.
- Three games: Classic, Pin Pile-Up (one more row each frame, from 10 to 91 pins) and Mega Rack (105 pins, each more than twice as heavy as usual). Those two give one throw per frame and count one point per pin. The lane widens so every rack is a full triangle. `game/modes.js` sets the pins per frame.
- Twelve alleys: Neon, Diner, Space, Beach, Haunted, Winter, Deep Sea, Jungle Temple, Wild West, Tokyo Nights, Candy Shop and Cosmic Bowling. Each has its own building, machines, light and back wall. Each game gets a random one unless you pick one in game setup. They need WebGL 2.
- **Black light** makes any alley glow in the dark: dark walls, glowing pins, clothes and carpet, moving beams, a mirror ball and luminous trails. Switch it on under **Alley & lighting** in game setup, or with the star button or **C** in the middle of a game. The choice stays on the device. A shared game starts with the host's choice.
- The pin setters really work. After a roll the table picks up the standing pins, the rake clears the rest and the table sets them back down. For a new frame the rake sweeps everything and a fresh rack comes down. Ten lamps over each lane show which pins are standing, and the ball rolls home beside the lane and comes up in the hood of the ball return.
- Thirty ball skins, seven of them clear resin, chosen per player in game setup and remembered. All balls roll the same. They live in `game/skins.js`, and the busier ones in `game/designs.js`: faces, yarn, and the skull, the die and the lightning that sit inside the resin. `game/glass.js` turns those into 3D shapes. Every design is painted in code.
- The house button quits to the main menu, after asking. A game on one device can be resumed from there. In a shared game it takes your players out and the others carry on.
- The gear and speaker buttons open [Settings](#settings), and **M** turns all sound off and on. Audio starts after the first interaction.

## How the alley is drawn

`game/plan.js` holds the floor plan: 17 lanes, with yours in the middle. `game/kit.js` builds scenery out of simple colored shapes and merges it, so a whole building takes a few draw calls. `game/building.js` raises the hall of each theme with it, `game/machines.js` the pin setters and ball returns, and `game/surfaces.js` the floor with its lamps and reflections, the back wall and the lane numbers. The colors, floors and painted back walls are in `game/themes.js`. To add an alley, add an entry there and a hall with the same name to `styles` in `game/building.js`.

The Intergalactic Splits sign is drawn once, as the paths under `tubing` in `game/template.html`. `game/sign.js` lights it on the page and hands the same tubes to `game/marquee.js` for the one in the hall. The colors and the order in which the tubes catch are in `gas` there. The other neon words, on the walls of the hall and at the top of the pages, come from `game/letters.js`. Its script letters are single lines that run on into the next letter, so each word is bent out of one tube. The script on the sign is made of the same letters. `bendText` turns a heading into neon and `neonWord` paints a word on a wall.

`game/glow.js` makes neon and lamps bloom. The four lanes on each side of yours have full pin physics. On the four beyond those the pins fall by a simple rule, and the bowlers only appear when the camera looks that way. If a device cannot keep up, the game lowers the resolution first, then leaves out the far bowlers and finally the bloom.

## Build

Edit the files in `game/`. The pin simulation uses Cannon ES in `game/physics.js`. From the repository root, run the following with npm and Python 3 installed.

```sh
npm ci
python3 build.py
```

The PA's announcements are listed in `game/pa.js`, with the welcomes at the front doors, one for each tagline. Its calls for strikes, spares and perfect games are in `game/calls.js`. To add one, write it in `tools/pa/lines.py`, record it with `tools/pa/record.py` and add it to the list in `game/pa.js` with the words for the sign, or raise its number in `game/calls.js`. The recorder imitates the voice of the older announcements with the ZipVoice speech model. The speech engine that says the names is packed into `game/audio/voice/` by `tools/voice/build.sh`. The original intro song is written in `tools/song.js`, and `tools/song.mjs` renders it into `game/audio/original.mp3`.

The page loads the music, the announcements and the voice from `game/audio/` after the title is up, through `game/sounds.js`. That keeps the first download at about 1.6 MB instead of 6.3. The build marks their addresses with a hash of the whole folder, so a changed sound is fetched again. A copy of `index.html` opened as a file gets them from the live game.

The front doors, `#entrance` in `game/template.html`, are also the loading screen. `game/doors.js` is a small script of its own that runs before the game arrives. It puts one of the taglines under the sign, never the same one twice in a row, so add new ones to the list in `game/taglines.js` and record a welcome for each. It also moves the bar with the part of the game's script that has arrived, and calls `playGame`, which holds the whole bundle, once the last stretch of the bar is on its way. Links that go straight to a room or a page skip the doors when loading is done.

The menus look like a neon sign shop: black metal plates on a brick wall, headings in script tubes and a thin tube around every button. `game/neon.css` holds that finish, and `build.py` puts it after the styles in `game/template.html`. `--g` is the colour of a tube. What is chosen is lit, and other choices are grey glass. The boards, the corkboard, the jukebox and the arcade are objects of their own and keep their look. Each place on the buttons in the alley has a picture (`spot-…` in the template) and a colour, so no two look alike. `game/bricks.txt` and `game/bolts.txt` are the wall and the bolts.

The picture that shows when somebody shares the link is `icons/preview.jpg`.

The game was called Neon Lanes until the end of 2026, and some names behind the scenes stay that way. Saves in the browser keep their `neon-lanes.` keys, because a new name would lose them, and so do the Worker, the offline copy, the icons and the theme song's file. The old address, `/neon-lanes/`, forwards here from the `wiegerthefarmer.github.io` repository. Its room links are still accepted in `game/join.js`.

Run the checks that cover what you changed. The reset check needs Node 22.15 or newer.

```sh
# How bowlers move
npx esbuild tools/motion-test.mjs --bundle --platform=node --format=esm --outfile=/tmp/motion-test.mjs && node /tmp/motion-test.mjs
# The tricks of the octopus, dinosaur, mummy, frog, gumball machine, dragon, fishbowl and ghost
npx esbuild tools/creatures-test.mjs --bundle --platform=node --format=esm --outfile=/tmp/creatures-test.mjs && node /tmp/creatures-test.mjs
# Gloop and Webster behind their counters
npx esbuild tools/staff-test.mjs --bundle --platform=node --format=esm --outfile=/tmp/staff-test.mjs && node /tmp/staff-test.mjs
# The propeller hat with every hairstyle
node tools/propeller-test.mjs
# Pants are one piece, and shirts keep hanging over them.
node tools/trousers-test.mjs
# Bowlers made in the pro shop
node tools/closet-test.mjs
# Resetting a bowling card, against the server code
node --experimental-sqlite tools/reset-test.mjs
# Ranked seasons, the oils and the server's second look at a game
node --experimental-sqlite tools/season-test.mjs
# The anonymous counts of how far games get
node --experimental-sqlite tools/counts-test.mjs
# Team league rooms
node tools/league-test.mjs
# What's new since the last visit
node tools/news-test.mjs
# Title, milestones, first throw and reduced motion
node tools/welcome-test.mjs
# Bots, the coach's green line and the name filter
node tools/bots-test.mjs
# The claw machine's free goes and prizes
node tools/claw-test.mjs
# Gobble brings its ball back after a lost life
node tools/arcade-test.mjs
# What is free in the pro shop, and what has to be earned
node tools/shop-test.mjs
# Every pair of shoes stands on the floor, and every haircut can be drawn
node tools/shoes-test.mjs
# The streak of days and what it earns
node tools/streak-test.mjs
# How a slow device gets a lighter picture
node tools/pace-test.mjs
# How swipes are read
node tools/swipe-test.mjs
# The alley tour
node tools/tour-test.mjs
# The pro's lessons, bowled the way she explains them
node tools/training-test.mjs
node --experimental-sqlite tools/assist-test.mjs
# Every screen, opened in Chromium on a phone-sized page, leads back to the main menu. It needs Playwright.
NODE_PATH=$(npm root -g) node tools/ways-out-test.mjs
# The PA's announcements and their words
node tools/pa-test.mjs
# Fur, hair and skin that stay under the clothes
npx esbuild tools/cover-test.mjs --bundle --platform=node --format=esm --outfile=/tmp/cover-test.mjs && node /tmp/cover-test.mjs
```

Commit the regenerated `index.html` and `version.txt` alongside the source changes. The online title screen checks for a newer build on launch and when the window regains focus. The page embeds Barlow and Barlow Condensed with their SIL Open Font License.

A device that falls behind gets a lighter picture: first without the beams of the black light, then with fewer pixels, then with less scenery. If fewer pixels do not help, everything comes back and it tries again later. `game/pace.js` decides.

## Title music and alley sounds

The first tap or key press starts one intro. Each page load rotates through Disco Double, Orbit Lanes, Diner Jump and the original theme. Use `?intro=disco`, `?intro=orbit`, `?intro=diner` or `?intro=original` to audition a particular track without changing the rotation.

The alley starts on the first interaction, 1.2 seconds before the music. The same room continues under the song and comes forward as the song fades over 3.5 seconds. Starting a game early shortens the fade to 1.2 seconds. The room stays quieter during play and the song stays off when returning to the menu. As the front doors open, the PA welcomes you with the tagline that hangs there, and the title song waits in the background until it is done. After that it shuffles 74 announcements and saves the remaining rotation locally between visits. Subsequent calls are spaced 150–225 seconds apart and wait for a break in play. A call to the bowlers cuts an announcement short. Only real games call bowlers by name. The speaker button controls everything.

`game/soundtrack.js` manages playback. The additional music, crowd, bowling effects and first 27 announcements were generated with Sound and mixed for this game.
