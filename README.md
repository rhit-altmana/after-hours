# After Hours · MH2

[Play in your browser](https://rhit-altmana.github.io/after-hours/) · [Game and LAN helper](https://github.com/rhit-altmana/after-hours/raw/refs/heads/main/AfterHours.zip)

Collect five keys and reach an exit before the hunter catches you. Choose Main House + East Wing, Cold Storage, The Labyrinth, or Lockdown. Explore mode removes the hunter. Other modes include sudden sounds, jumpscares, and flickering lights.

## Lockdown

Start in Intake and search for the sector key. Press E near the key, then E at the numbered gate. Opening the gate reveals another sector on the map. Repeat through Boilers, Archive, Surgery and Relay, then leave through the north exit. The gates stay open for everyone, including the hunter.

## Controls

Select **Settings → Keyboard only** or use the default **Trackpad + keys**. If swiping stops while you hold a key, use the arrow keys to look around. A click in the scene captures the pointer and uses the equipped item.

| Action | Control |
| --- | --- |
| Move and look | WASD and the four arrow keys |
| Turn around or level your view | Q or R |
| Sprint or crouch | Hold Shift or C |
| Collect a key or unlock a nearby gate | E |
| Flashlight | F |
| Toggle minimap or full map | M or Tab |
| Choose gear | V, point or press an arrow, then V or click |
| Equip directly | 1 taser, 2 torch, 3 tracker, 4 decoy |
| Use equipped item | Space or left click |
| Dance | G, then G again or move to stop |
| Music and pause | B and Esc |

The white dot is you. Colored dots mark your crew and red marks the hunter. Both maps hide keys. Listen for footsteps, breathing and cries. The hunter patrols, investigates running and accelerates up close. If he drops to all fours, aim lower.

Each taser reaches 23 feet, stuns for about three seconds and recharges for ten seconds even on a miss. Walls and furniture can block a shot. The tracker pulses faster as he approaches. The crew can drop a six-second decoy every 22 seconds. It draws him away unless he is already close enough to strike.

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
