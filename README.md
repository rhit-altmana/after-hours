# After Hours · MH2

[Play in your browser](https://rhit-altmana.github.io/after-hours/) · [Game and LAN helper](https://github.com/rhit-altmana/after-hours/raw/refs/heads/main/AfterHours.zip)

Collect five keys and reach an exit before the hunter catches you. Choose Main House + East Wing, Cold Storage, or The Labyrinth. Explore mode removes the hunter. Other modes include sudden sounds, jumpscares, and flickering lights.

## Playing without a mouse

Select **Settings → Keyboard only** or use the default **Trackpad + keys**. If swiping stops while you hold a key, use the arrow keys to look around. Click the scene to capture the cursor after joining a game.

| Action | Control |
| --- | --- |
| Move and look | WASD and the four arrow keys |
| Turn around or level your view | Q or R |
| Sprint or crouch | Hold Shift or C |
| Collect a nearby key | E |
| Flashlight and map | F and M |
| Stun a nearby hunter | Space |
| Music and pause | B and Esc |

Running nearby draws the hunter. When the entire crew crouches out of view behind walls, his pursuit slows. Listen for footfalls and watch your stamina.

## Two to four players

1. Open the game on each computer. Use the same Wi-Fi and select the same map.
2. Choose **LAN co-op**. One person clicks **Host room** and privately shares the seven-character room code.
3. Each guest enters the code and clicks **Join room**. Wait for the confirmation. The host selects **Back → Start run** once everyone has joined. Keep the host tab open and in the foreground.
4. Players share a hunter, keys and stun cooldown. Colored figures and dots on the map identify teammates. One escape wins for the crew. A single capture ends the round. Anyone can pause and resume. Leave the room to change maps.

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
