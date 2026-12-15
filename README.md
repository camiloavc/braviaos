# BraviaOS

**An Apple TV 4K (`tvOS 26` Liquid Glass) home screen launcher, AI discovery assistant, framed 4K art gallery, and live weather window — built for Sony Bravia & Android TV.**

Zero ads. Zero tracking. Zero extra streaming box required.

![BraviaOS Home — tvOS 26 Liquid Glass Dock & Giant Top Shelf](docs/screenshots/01_home_liquid_glass.png)

---

## Why I Built This

Modern smart TVs turn a $2,000+ 85-inch display into a cluttered ad billboard. Apple TV 4K fixes the UI — but paying for another box on every TV in the house felt unnecessary when Android TV already sits underneath with full hardware acceleration.

**BraviaOS** replaces the default Google TV home screen with a fast, serene, privacy-first living-room OS tuned specifically for large 4K Sony Bravia (MediaTek Android TV 12) hardware.

---

## Highlights & Modes

### 1. Pure `tvOS 26` Liquid Glass Home & Top Shelf
- Luminous frosted-glass dock dynamically tinted by the blurred ambient color field of the active poster.
- Cinema-scale `746×420` 16:9 Top Shelf cards with physical elevation focus (no harsh Android wireframe boxes, no cluttered overlay pills).
- **Apple TV 4K Brand Hero for non-show apps:** When you place a Live News app (e.g., ABC7 Chicago), VPN (NordVPN), Music app (Spotify / YouTube Music), Play Store, or utility in the Top Dock, BraviaOS renders a clean frosted Brand Hero stage with the app's official artwork, category, and ambient brand glow — never fake cross-platform TV recommendations.
- **Crisp HD/4K Background Trailer Previews:** Desktop Chrome User-Agent + `112%` minimal-crop layout + YouTube IFrame API quality negotiation unlock full `1080p`/`4K` AV1 & VP9 studio trailers with captions disabled cleanly.
- Whisper-quiet top-right clock & temperature pill that only expands when you navigate up to it.

![Liquid Glass Home — Netflix](docs/screenshots/02_home_custom_dock.png)

![Apple TV 4K Brand Hero for Non-Show Apps](docs/screenshots/08_brand_hero.png)

### 2. Remote Drag-and-Drop App Reordering
- **Long-press `OK`** (~0.6 s) on any app in the Top Dock or lower rows — or open **Control Center → Rearrange Apps**.
- Move freely with the D-pad arrows (`←` `→` `↑` `↓`), swap any Row 2 app straight into the Top Dock (and vice-versa), and press `OK` to save persistently on-device.

![Remote Reorder Mode](docs/screenshots/03_remote_reorder.png)

### 3. Nova AI + Live Trending Discovery (Auto-Refreshes Every 6 Hours)
- Built-in voice & genre assistant powered by Gemini (`gemini-3.5-flash-lite` + `gemini-4-neon` fallback) with **live Google Search grounding** so recommendations reflect what is actually trending *right now* across Netflix, Apple TV+, HBO Max, Hulu, Disney+, and Prime Video — never stale 2000s classics.
- Autonomous background scheduler refreshes the Top Shelf every 6 hours with full 1080p HD backdrops and optional muted 1080p YouTube trailers when pausing inside the Top Shelf.
- **Privacy-first architecture:** Viewing history (`MediaSession` / `NotificationListenerService`) stays strictly on-device in isolated household profiles (`store: false`, zero cloud history upload, zero API keys baked into the APK).

![Nova AI Live Trending Discovery](docs/screenshots/04_nova_ai_trending.png)

### 4. Framed 4K Art Gallery & Screensaver (`ArtDreamService`)
- Press `INFO` (or pick **Start Ambient Now** in Control Center) to turn your TV into a full-bleed 4K art wall — press `OK` to toggle a museum passe-partout mat frame.
- Supports local high-res sRGB collections as well as live LAN sync from `~/BraviaArt` on your companion Mac/Linux host.

![Framed Museum Art Mode](docs/screenshots/05_art_mode_framed.png)

### 5. Interactive Living Sky Weather
- Real-time weather powered by Open-Meteo with photorealistic cloud layers, animated optical effects, 5-day outlook, and an interactive **12-hour sky scrubber** controlled with `←` / `→`.

![Interactive Living Sky Weather](docs/screenshots/06_living_sky_weather.png)

### 6. Liquid Glass Control Center
- Press `Menu` anytime for instant household profile switching, TV Sleep Timer, Ambient screensaver switcher (Art Gallery vs. Living Sky), Bluetooth/AirPods settings, HDMI 1 quick-switch, and App Rearrange / Reset.

![Control Center Drawer](docs/screenshots/07_control_center.png)

---

## Architecture

```
Sony Bravia / Android TV (com.braviaos.launcher)
├── MainActivity.java                 WebView host (strict CSP, https://braviaos.app/, remote long-press OK, 6h trending scheduler)
├── GeminiClient.java                 Live Google Search trending engine + parallel TVMaze/YouTube 1080p art & trailer cache
├── WatchHistoryListenerService.java  On-device MediaSession Continue Watching + 16:9 cover resolver (zero cloud upload)
├── ArtDreamService.java              Native Android TV Daydream screensaver with bitmap recycling & Ken Burns
├── Mini.java                         TLS-pinned local pairing client (no cloud secrets on TV)
└── assets/
    ├── index.html                    tvOS 26 Liquid Glass UI (zero framework overhead)
    ├── home.js                       Zero-flash persistent DOM engine, remote move mode, weather canvas, Control Center
    └── local-picks.js                Deterministic on-device ranking engine

Companion Host (optional, e.g. Mac mini / Raspberry Pi on LAN)
└── scripts/nova_tv_agent.py          TLS + paired-token proxy for Gemini Interactions API, neural TTS, TV sleep & ~/BraviaArt sync
```

## Security & MediaTek Hardware Guardrails

- **Strict WebView CSP:** `default-src 'none'; script-src 'self'; img-src 'self' data:; frame-src https://www.youtube-nocookie.com`.
- **Zero credentials in the APK:** Gemini API keys remain on the optional LAN companion (`scripts/nova_tv_agent.py`), authenticated via a one-time pairing window and SHA-256 token digest over TLS 1.2+.
- **MediaTek HWC Safety (Sony Bravia VH2 / Android TV 12):**
  - Never enable `android:colorMode="wideColorGamut"` or `SurfaceView.setFixedSize(3840, 2160)` — on Sony MediaTek HWC this desynchronizes the 4K hardware scaler to a quarter-screen quadrant until reboot. Keep standard `mActiveColorMode=0` and sRGB assets.
  - Persistent DOM updates (no `innerHTML` teardown on D-pad presses) keep RAM around ~80–130 MB PSS with zero WebView tile-memory overflows.

---

## Quick Start

### Prerequisites
- Android SDK Build-Tools 34 (`aapt2`, `d8`, `zipalign`, `apksigner`) + JDK 11+
- ADB enabled on your Sony Bravia / Android TV (`Settings → System → About → Build` × 7 → `Developer options → USB/Network debugging`)
- *(Optional, for Nova AI voice/trending & Sleep Timer)* Python 3.9+ on a local Mac/Linux host with `GEMINI_API_KEY` and a self-signed TLS cert (`~/.config/braviaos-v30/{cert.pem,key.pem}`)

### Build & Install

```bash
# 1. Configure your companion host IP (optional) in:
#    android-app/app/src/main/res/values/mini.xml
#    android-app/app/src/main/res/xml/network_security_config.xml
#    and place your self-signed CA certificate at android-app/app/src/main/res/raw/nova_cert.pem

# 2. Build & sign the APK
export BRAVIA_TOOLS=/path/to/tools   # contains jdk/ and android-sdk/
export BRAVIA_KEYSTORE=/path/to/release.keystore
export KS_SECRET="your-keystore-password"
bash scripts/build_apk.sh

# 3. Install on your TV via ADB
adb connect <YOUR_TV_IP>:5555
adb -s <YOUR_TV_IP>:5555 install -r BraviaOS-30.apk

# 4. Run automated tests
node tests/ranking.cjs
python3 -B tests/privacy.py
node tests/ui.cjs
```

### Run the Optional Local Companion Proxy

```bash
export GEMINI_API_KEY="your-gemini-api-key"
export NOVA_TV_HOST="<YOUR_TV_IP>"
python3 scripts/nova_tv_agent.py
```

---

## Credits & License

- Built by **Camilo Vlies** ([@CamiloVlies](https://x.com/CamiloVlies)).
- Urban art mode screenshots feature real street mural photography by Colombian artist **Ceroker** ([@ceroker](https://www.instagram.com/ceroker) / `@atresmanosestudio`, Medellín).
- Licensed under the [MIT License](LICENSE).
