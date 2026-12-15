# Local Player

**Play the music already on your device, right in the browser.** Point Local Player at a folder on your laptop or phone and play any song in it. It has playlists, favorites, a play queue, audio visualizers and optional AI-made playlists. Nothing is uploaded.

**[Open the player](https://peterdykstra.com/player)** · **[Project page](https://petedykstra.github.io/local-player/)**

![Local Player library view](docs/img/library.jpg)

## Features

- **Connect folders or files.** Pick a folder (subfolders included) or individual songs. Chrome and Edge remember connected folders between visits.
- **Scan device.** Search Music, Downloads, Desktop, Documents or any folder for every song. System folders and short clips are skipped.
- **Plays almost anything.** MP3, M4A/AAC, FLAC, WAV, OGG, Opus, WebM: whatever the browser can decode. Titles, artists, albums, genres and cover art are read from ID3 and FLAC tags, with `cover.jpg` / `folder.jpg` as a fallback.
- **Library table** with Title, Artist and Album columns. Click a header to sort; search as you type.
- **Favorites and playlists.** Playlists page with cover-art thumbnails, reordering, and "add the current song" from the player bar.
- **Play queue.** See what's next, jump, remove, Play next / Add to queue, clear upcoming, save the queue as a playlist.
- **Visualizers.** Equalizer, 3D particle sphere, pixel mosaic and wave ring, driven by the player, a microphone, or tab/system audio.
- **Cast to speakers.** Play on Google Nest / Home speakers, Chromecast and Cast-enabled speakers on your Wi-Fi (Chrome or Edge on a computer or Android). Songs stream straight from your device to the speaker.
- **Installable PWA.** Own window, media keys, lock-screen controls and home-screen shortcuts.
- **Backup and restore.** One JSON file with folder locations, song details, audio-scan results, favorites and playlists. API keys are never included.
- **Keyboard shortcuts.** Space play/pause · ←/→ seek · Shift+←/→ previous/next · Q queue · V visualizer.

### ✨ AI playlists and song radio (optional)

Bring your own **Google Gemini**, **Anthropic Claude** or **OpenAI** API key in Settings.

- The player first measures each song's tempo, loudness, brightness, bass and beat strength **in the browser** with the Web Audio API.
- **Generate playlists:** pick theme chips (Late night, Road trip, Workout, By decade…) and/or describe what you want. The AI groups your songs into themed playlists and names each one.
- **Song radio:** from any song's menu, start a radio of ~25 similar songs and artists. If the AI call fails, it falls back to matching by sound alone.
- Scan results are saved, included in backups, and matched by title and artist, so a restored backup or a moved folder doesn't need rescanning.

| Screens | |
|---|---|
| ![Playlists](docs/img/playlists.jpg) | ![Queue](docs/img/queue.jpg) |
| ![Particle sphere](docs/img/viz-sphere.jpg) | ![Generate playlists](docs/img/generate.jpg) |

## Casting (Google Cast)

Cast speakers can't open files on your laptop or phone, so Local Player streams each song's bytes to its own receiver page, `public/cast-receiver.html`, over the Cast connection. The receiver rebuilds the file in memory and plays it. It also keeps the next song ready so it can move on by itself. Nothing passes through a server.

- Works from Chrome or Edge on desktop and Android. Safari, Firefox and iOS have no Cast support.
- Keep the player open while casting: it sends each song as the previous one plays.
- Volume in the player bar controls the speaker's volume. The visualizer doesn't react while casting.
- Very large files (over 120 MB) aren't cast. Formats depend on the speaker; MP3, AAC/M4A, FLAC, WAV and Ogg are widely supported.

### Setting up the receiver (one time, for whoever hosts the app)

Every custom Cast receiver needs an app ID from Google:

1. Sign in to the [Google Cast SDK Developer Console](https://cast.google.com/publish) and pay the one-time registration fee.
2. **Add new application → Custom Receiver.** Use the receiver URL where you host it, for example `https://player-3d550.web.app/cast-receiver`. Tick **Supports casting to audio-only devices**.
3. Put the app ID in `DEFAULT_APP_ID` in `public/player.html`, or paste it in **Settings → Cast to speakers → Advanced** for just your browser.
4. Before you publish the app in the console, it only shows up on devices you register under **Devices** (by serial number; restart the speaker afterwards). Publish it to make casting available to everyone.

To test without a speaker, open `player.html?casttest` and `cast-receiver.html?test` in two tabs of the same browser. A simulated "Test Speaker" appears and plays through the second tab.

## Privacy

There is no backend. Everything runs in your browser.

- Audio files are read locally and never uploaded.
- Library, favorites, playlists and scan results are stored in `localStorage` and IndexedDB.
- An AI key is stored only in this browser and sent only to the provider it belongs to, directly from the browser.
- When you generate, only song titles, artists, albums, genres, years, folder names and the measured numbers are sent to the provider you chose.

## Browser support

| | Chrome / Edge (desktop) | Safari, Firefox, mobile |
|---|---|---|
| Play local songs | ✅ | ✅ |
| Remember folders | ✅ (File System Access API) | Pick again each visit |
| Tab / system audio in visualizer | ✅ | Microphone only |
| Install | ✅ | Safari: Share → Add to Home Screen / Dock |

## Run it yourself

No build step and no dependencies: just static files in `public/`.

```bash
git clone https://github.com/petedykstra/local-player.git
cd local-player/public
python3 -m http.server 8080
```

Then open <http://localhost:8080/player.html>.

The app is set up to live at **`/player`** on its host. The manifest `start_url`/`scope` and the service-worker scope are `/player`, and assets use absolute paths (`/player-sw.js`, `/player.webmanifest`, `/player-icons/`). To deploy:

- **Firebase Hosting:** `firebase.json` is included (it also serves `/cast-receiver`) (`cleanUrls`, `/` → `/player`). Add your own `.firebaserc`, then run `firebase deploy --only hosting`.
- **Apache or any static host:** copy `player.html`, `player-sw.js`, `player.webmanifest` and `player-icons/` to the site root and make `/player` serve `player.html` (for example `RewriteRule ^player$ player.html [L]`).

It must be served over HTTPS (or localhost) for folder access, the microphone and installing.

## Project layout

```
public/
  player.html          the whole app (HTML, CSS, JS)
  cast-receiver.html   Google Cast receiver that runs on the speaker
  player-sw.js         service worker (offline shell, install)
  player.webmanifest   PWA manifest
  player-icons/        app icons
docs/                  project page (GitHub Pages)
firebase.json          Firebase Hosting config
```

## License

[MIT](LICENSE)
