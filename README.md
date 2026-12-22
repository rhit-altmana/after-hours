# After Hours · MH2

[Play in your browser](https://rhit-altmana.github.io/after-hours/) · [Game and LAN helper](https://github.com/rhit-altmana/after-hours/raw/refs/heads/main/AfterHours.zip)

Collect five keys, restore exit power and reach an exit before the hunter catches you. Choose Main House + East Wing, Cold Storage, The Labyrinth, or Lockdown. Explore mode removes the hunter. Other modes include sudden sounds, jumpscares, and flickering lights.

## Install on a phone

Open [After Hours](https://rhit-altmana.github.io/after-hours/) directly in your phone browser. You can play straight away or add it to your home screen for a standalone window.

- **iPhone** — In Safari, choose Share → Add to Home Screen, enable Open as Web App if shown, then tap Add.
- **Android** — In Chrome, tap Install app in the game. You can also install from the browser menu under Install and create shortcut or Add to Home screen.

Start the game from its icon while online. Wait for **Solo ready offline** before disconnecting. Clearing site data removes the offline copy. For a four-player game, keep everyone online on the same Wi-Fi, open LAN co-op and share a room code. Keep the host in the foreground throughout the round.

Turn the phone sideways. Move with the left stick and push it to the edge to sprint. Swipe the scene to aim. Tap the crouch icon to stay low or stand up. Use picks up keys, opens gates and starts puzzles. Fire shoots the taser. Tap reload or press Fire again when unloaded. The class button spends one ability charge. Tap the minimap to expand or close it. Settings includes the other gestures, sensitivity and volume.

## Lockdown

Start in Intake and search for the sector key. Press E near the key, then E at the numbered gate. Opening the gate reveals another sector on the map. Restore power in Boilers (sector 2). Keep opening gates through Archive, Surgery and Relay, then leave through the north exit. The gates stay open for everyone, including the hunter.

## Controls

Select **Settings → Keyboard only** or use the default **Trackpad + keys**. If swiping stops while you hold a key, use the arrow keys to look around. After a puzzle, click the scene to capture the pointer again.

| Action | Control |
| --- | --- |
| Move and look | WASD and the four arrow keys |
| Turn around or level your view | Q or X |
| Sprint or crouch | Hold Shift or C |
| Interact with a key, gate, relay or case | E |
| Flashlight | F |
| Toggle minimap or full map | M or Tab |
| Choose gear | V, point or press an arrow, then V or click |
| Equip directly | 1 taser, 2 torch, 3 class tool |
| Use equipped item | Space or left click |
| Reload | R or 4 |
| Dance | G, then G again or move to stop |
| Music and pause | B and Esc |

## Classes

Choose a class before each run. Press **3** and then **Space** or click to use your tool. Charges are per player and reset at the start of a new run. Multiple friends can choose the same class.

| Class | Starting shots | Exclusive ability | Uses |
| --- | --- | --- | --- |
| Runner | 2 | Drop a 12-second noise beacon. Run away from it before the hunter closes in. | 3 |
| Miner | 2 | Get a direction and distance to the nearest available key for 12 seconds. | 4 |
| Scout | 2 | Track the hunter for 12 seconds and reveal his red dot on the whole crew’s maps. | 4 |
| Alpine | 5 | Boost a loaded taser for a six-second stun. Your next shot spends the charge even if you miss. | 2 |

The white dot is you. Colored dots mark your crew. Both maps hide keys. After losing sight and sound, the hunter searches your last known position and returns to patrol. He can hear sprinting. A stun breaks pursuit and buys a few extra seconds to hide after he wakes up. He can still catch you at close range.

Each taser reaches 23 feet. A standard hit stuns for about three seconds. Walls and furniture can block a shot. Aim lower when he crawls. Every shot spends a round. Press **R** to load the next cartridge in five seconds. The ammo count includes your loaded round. Waiting and reloading never replenish ammo.

## Tasks

On every map, press E at the teal **R** relay to restore exit power. Use left and right to align the white pin with the lit channel. Three orange **+** supply cases offer optional arrow sequences. Each case can be opened once and gives its solver up to two rounds, capped at the starting amount. If the taser is empty, reload after restocking.

Complete four cycles of 2.7 seconds each. Use the arrows, WASD or the on-screen controls. Failed cycles make noise. One player works at a station while the others can draw the hunter away. Press **E** to leave early and keep completed cycles. A teammate can take over. Every class can complete both tasks solo.

## Two to four players

1. Open the game on each computer. Use the same Wi-Fi. Each player can choose Runner, Miner, Scout or Alpine on the main menu.
2. Choose **LAN co-op**. One person clicks **Host room** and privately shares the seven-character room code.
3. Each guest enters the code and clicks **Join room**. Wait for the confirmation. The host selects **Back → Start run** once everyone has joined. Keep the host tab open and in the foreground.
4. Keys are shared. Every connected player must reach an unlocked exit. Players can take different exits at different times. After leaving, you watch a remaining teammate. A single capture ends the round. Anyone can pause and resume.
5. The host can choose another map after a win or loss, or press **Esc → Back to lobby** to end the current run. Pick a level and start again with the same party and code.

GitHub Pages serves the game files. PeerJS Cloud handles room codes and can relay WebRTC traffic. The host browser runs the simulation. Play with friends you trust. Local audio files stay on each computer.

### Direct LAN pairing

For a local WebRTC connection without a room service, open **Direct LAN pairing** on both computers. The host clicks **New invite**, then **Copy text**. The guest pastes it into the pairing box and clicks **Use invite**. The guest copies the resulting reply back to the host. The host replaces the box contents with the reply and clicks **Apply reply**. Wait for confirmation before making the next invite. Pairing text can contain local network addresses. Only share it privately.

### Backup if browser pairing fails

On one computer with Node.js 20 or newer, extract the game ZIP. In the folder containing host.cjs run this command in a terminal.

```sh
node host.cjs
```

Everyone, including the host, opens the printed HTTP address on the same trusted private network. Use **LAN co-op → Host room** and **Join room** there. This version exchanges game data through the host computer without PeerJS Cloud or a separate hosting account. The helper serves only the game files and room messages. Keep the terminal running and press Ctrl+C to stop. If several adapters appear, use the Wi-Fi address as the argument to the command. An address starting with 127 works only on the host computer.

If a school or guest network isolates devices, try a private Wi-Fi network that permits device-to-device connections. The local helper uses unencrypted HTTP and is intended for a trusted LAN only.

## Player screams

Choose **Settings → Add screams** to select one or more local recordings. Select a player before starting a run. Without a recording, the game plays a built-in synthesized scream. The static web version also supports shared recordings through players.js. Only publish recordings with permission.

Three.js and PeerJS are distributed under their respective MIT licenses in LICENSE and PEER-LICENSE. These licenses exclude the portrait.
