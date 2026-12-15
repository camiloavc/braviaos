# Custom Artwork & App Tiles

Third-party show posters, streaming brand logos, and copyrighted photography are intentionally excluded from this public repository.

BraviaOS works out of the box with live online show artwork (TVMaze / YouTube) and automatically loads official Android TV app banners via `PackageManager`. To customize your own tiles or offline ambient art gallery:

- **`art/` & `art_thumbs/`** — Drop your own `2048×1152` sRGB JPEGs (`art/`) and `480×270` thumbnails (`art_thumbs/`), or drop 4K photos into `~/BraviaArt/` on your local companion host for live LAN sync.
- **`tv_tiles/`** — Optional `1200×720` (`5:3`) custom app icons (includes original `nova.png` and `nova_orb.png`).
- **`shows/`** — Optional offline `1920×1080` fallback backdrops (`apple_1.jpg`, `netflix_1.jpg`, etc.).
- **`weather/`** — Included atmospheric sky backgrounds used by the Interactive Living Sky weather mode.
