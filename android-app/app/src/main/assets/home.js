    const isRealTv = !!window.BraviaBridge;
    if (isRealTv) {
      const vp = document.querySelector('meta[name="viewport"]');
      if (vp) vp.setAttribute('content', 'width=1920, initial-scale=0.5, minimum-scale=0.5, maximum-scale=0.5, user-scalable=no');
      document.body.classList.add('tv-mode');
    }

    const Bridge = window.BraviaBridge || {
      isInstalled() { return true; },
      getAppBanner() { return ''; },
      openAppleTvBox() {},
      launchShowDeepLink() {},
      launchApp() {},
      openSettings() {},
      openInputs() {},
      getHdmiInputsJson() { return '[{"id":"HDMI1","name":"Apple TV 4K · HDMI 1"},{"id":"HDMI2","name":"HDMI 2"}]'; },
      switchHdmiInput() {},
      refreshOtherAppsAsync() {},
      hasGeminiKey() { return true; },
      setTtsEnabled() {},
      stopSpeaking() {},
      speakText() {},
      startGeminiVoice() {},
      stopGeminiVoice() {},
      askGemini() {},
      getOtherAppsJson() {
        return JSON.stringify([
          { name: 'NordVPN', pkg: 'com.nordvpn.android', banner: '' },
          { name: 'YouTube Music', pkg: 'com.google.android.youtube.tvmusic', banner: '' },
          { name: 'Google Play Store', pkg: 'com.android.vending', banner: '' }
        ]);
      }
    };

    const OFFICIAL_TILES = {
      gemini_app: 'tv_tiles/nova.png',
      appletvbox: 'tv_tiles/appletvbox.png',
      appletv: 'tv_tiles/appletv.png',
      netflix: 'tv_tiles/netflix.png',
      youtube: 'tv_tiles/youtube.png',
      hulu: 'tv_tiles/hulu.png',
      hbomax: 'tv_tiles/hbomax.png',
      disneyplus: 'tv_tiles/disneyplus.png',
      primevideo: 'tv_tiles/primevideo.png',
      spotify: 'tv_tiles/spotify.png',
      'com.google.android.youtube.tvmusic': 'tv_tiles/ytmusic.png',
      'com.nordvpn.android': 'tv_tiles/nordvpn.png',
      'com.google.android.play.games': 'tv_tiles/playgames.png',
      'com.sony.dtv.tvx': 'tv_tiles/livetv.png'
    };

    const ARTWORKS = [
      { src: 'art/u01_ceroker_perpetuo_socorro.jpg', thumb: 'art_thumbs/u01_ceroker_perpetuo_socorro.jpg', title: 'Barrio Creativo · Perpetuo Socorro', style: 'Ceroker · A Tres Manos (@atresmanosestudio) · Medellín' },
      { src: 'art/u03_ceroker_felicidad_zorro.jpg', thumb: 'art_thumbs/u03_ceroker_felicidad_zorro.jpg', title: 'La Felicidad del Zorro', style: 'Ceroker & Laura Arenas (@ceroker · @lauraarenask) · Bogotá' },
      { src: 'art/u05_ceroker_cafe_color.jpg', thumb: 'art_thumbs/u05_ceroker_cafe_color.jpg', title: 'Café y Color · Perpetuo Socorro', style: 'Ceroker (@ceroker) · Medellín' },
      { src: 'art/u06_ceroker_camino_guerrero.jpg', thumb: 'art_thumbs/u06_ceroker_camino_guerrero.jpg', title: 'El Camino del Guerrero', style: 'Ceroker (@ceroker) · El Cubo, 2013' },
      { src: 'art/u07_ceroker_pintaramanga.jpg', thumb: 'art_thumbs/u07_ceroker_pintaramanga.jpg', title: 'Pintaramanga', style: 'Ceroker · A Tres Manos (@atresmanosestudio) · Bucaramanga' },
      { src: 'art/u08_chicago_brick_mural.jpg', thumb: 'art_thumbs/u08_chicago_brick_mural.jpg', title: 'Chicago Geometric Brick Mural', style: 'Chicago Street Art · Photo by Erik Cooper (CC BY 2.0)' },
      { src: 'art/u09_chicago_chromatic_wall.jpg', thumb: 'art_thumbs/u09_chicago_chromatic_wall.jpg', title: 'Chromatic Graffiti Wall', style: 'Chicago Street Art · Photo by Erik Cooper (CC BY 2.0)' },
      { src: 'art/u11_shoreditch_jimmyc.jpg', thumb: 'art_thumbs/u11_shoreditch_jimmyc.jpg', title: 'The Whitby Street Lady', style: 'JimmyC · James Cochran (@akajimmyc) · Shoreditch, London' }
    ];

    // Nova leads Slot #1 of the main Dock so your multi-app AI picks greet you first!
    const DOCK_APPS = [
      {
        id: 'gemini_app', name: 'Nova', shortName: 'Nova · Picked for You', action: 'gemini_app',
        shows: []
      },
      {
        id: 'appletvbox', name: 'Apple TV 4K · HDMI 1', shortName: 'Apple TV', action: 'hdmi1',
        pkg: 'com.apple.atve.sony.appletv',
        rssChannel: 'UC1Myj674wRVXB9I4c6Hm5zA',
        shows: [
          { title: 'Severance', stats: 'Psychological Thriller · Season 2', bg: 'shows/apple_1.jpg', thumb: 'shows/apple_1_t.jpg', ytId: '_UXKlYvLGJY', deepLink: 'https://tv.apple.com/us/show/severance/umc.cmc.1srk2goyh2q2zdxcx605w8vtx' },
          { title: 'Silo', stats: 'Sci-Fi · Mystery', bg: 'shows/apple_2.jpg', thumb: 'shows/apple_2_t.jpg', ytId: '8ZYhuvIv1pA', deepLink: 'https://tv.apple.com/us/show/silo/umc.cmc.3yksgc857px0k0rqe5zd4jice' },
          { title: 'The Morning Show', stats: 'Drama · Apple TV', bg: 'shows/apple_3.jpg', thumb: 'shows/apple_3_t.jpg', ytId: 'BeXtt2X6nDk', deepLink: 'https://tv.apple.com/us/show/the-morning-show/umc.cmc.25tn3v8ku4b39tr6ccgb8nl6m' }
        ]
      },
      {
        id: 'netflix', name: 'Netflix', shortName: 'Netflix', pkg: 'com.netflix.ninja',
        rssChannel: 'UCWOA1ZGywLbqmigxE4Qlvuw',
        shows: [
          { title: 'Black Mirror', stats: 'Sci-Fi · Thriller · 8.4 / 10', bg: 'shows/netflix_1.jpg', thumb: 'shows/netflix_1_t.jpg', ytId: '1iqra1ojEvM', deepLink: 'https://www.netflix.com/title/70264888' },
          { title: 'Stranger Things', stats: 'Mystery · Sci-Fi · 8.4 / 10', bg: 'shows/netflix_2.jpg', thumb: 'shows/netflix_2_t.jpg', ytId: 'b9EkMc79ZSU', deepLink: 'https://www.netflix.com/title/80057281' },
          { title: 'The Crown', stats: 'Drama · History · 8.3 / 10', bg: 'shows/netflix_3.jpg', thumb: 'shows/netflix_3_t.jpg', ytId: 'JWtnJjn6ng0', deepLink: 'https://www.netflix.com/title/80025678' }
        ]
      },
      {
        id: 'hulu', name: 'Hulu', shortName: 'Hulu', pkg: 'com.hulu.livingroomplus',
        rssChannel: 'UCE5mQnNl8Q4H2qcv4ikaXeA,UC2dIDJBf9W88PxGm-uHZPaQ',
        shows: [
          { title: 'The Bear', stats: 'Drama · Comedy · 7.3 / 10', bg: 'shows/hulu_1.jpg', thumb: 'shows/hulu_1_t.jpg', ytId: 'ojjCvICC86c', deepLink: 'https://www.hulu.com/series/the-bear-05eb6a8e-90ed-4947-8c0b-e6536cbddd5f' },
          { title: 'Shōgun', stats: 'Historical Epic · 8.5 / 10', bg: 'shows/hulu_2.jpg', thumb: 'shows/hulu_2_t.jpg', ytId: 'yAN5uspO_hk', deepLink: 'https://www.hulu.com/series/shogun-5422a5f9-e4f1-475e-9217-65e8249388d0' },
          { title: 'Fargo', stats: 'Crime · Thriller · 8.7 / 10', bg: 'shows/hulu_3.jpg', thumb: 'shows/hulu_3_t.jpg', ytId: 'gKs8DzjPDMU', deepLink: 'https://www.hulu.com/series/fargo-203cda1b-7919-40fb-ab36-1e45b3ed2a50' }
        ]
      },
      {
        id: 'hbomax', name: 'HBO Max', shortName: 'HBO Max', pkg: 'com.wbd.stream',
        rssChannel: 'UCx-KWLTKlB83hDI6UKECtJQ,UCVTQuK2CaWaTgSsoNkn5AiQ',
        shows: [
          { title: 'The Last of Us', stats: 'Drama · Survival · 8.0 / 10', bg: 'shows/hbo_1.jpg', thumb: 'shows/hbo_1_t.jpg', ytId: 'uLtkt8BonwM', deepLink: 'https://play.hbomax.com/show/93ba22b1-833e-47ba-ae94-8ee7b9eefa9a' },
          { title: 'The White Lotus', stats: 'Drama · Satire · 7.5 / 10', bg: 'shows/hbo_2.jpg', thumb: 'shows/hbo_2_t.jpg', ytId: 'TGLq7_MonZ4', deepLink: 'https://play.hbomax.com/show/14f9834d-bc23-41a8-ab61-5c8abdbea505' },
          { title: 'House of the Dragon', stats: 'Fantasy · Drama · 7.9 / 10', bg: 'shows/hbo_3.jpg', thumb: 'shows/hbo_3_t.jpg', ytId: 'DotnJ7tTA34', deepLink: 'https://play.hbomax.com/show/c68e69d7-9317-428a-a615-cdf8fe5a2e06' }
        ]
      },
      {
        id: 'disneyplus', name: 'Disney+', shortName: 'Disney+', pkg: 'com.disney.disneyplus',
        rssChannel: 'UCIrgJInjLS2BhlHOMDW7v0g',
        shows: [
          { title: 'Loki', stats: 'Marvel · Sci-Fi · 8.2 / 10', bg: 'shows/disney_3.jpg', thumb: 'shows/disney_3_t.jpg', ytId: 'nW948Va-l10', deepLink: 'https://www.disneyplus.com/browse/entity-8f8c5cbb-e5ba-4285-9e2c-86abcac9fd50' },
          { title: 'Andor', stats: 'Sci-Fi · Thriller · 8.4 / 10', bg: 'shows/disney_2.jpg', thumb: 'shows/disney_2_t.jpg', ytId: 'cKOegEuCcfw', deepLink: 'https://www.disneyplus.com/browse/entity-faba988a-a9f5-45f2-a074-0775a7d6f67a' },
          { title: 'The Mandalorian', stats: 'Adventure · Sci-Fi · 8.5 / 10', bg: 'shows/disney_1.jpg', thumb: 'shows/disney_1_t.jpg', ytId: 'IHWlvwu8t1w', deepLink: 'https://www.disneyplus.com/browse/entity-422f6dcc-226f-44e7-98d4-22de69b31cf3' }
        ]
      }
    ];

    // YouTube moves cleanly to Row 2 right below the Dock alongside Prime Video, Spotify & Apple TV App
    const FEATURED_ROW2 = [
      { id: 'youtube', name: 'YouTube', pkg: 'com.google.android.youtube.tv' },
      { id: 'primevideo', name: 'Prime Video', pkg: 'com.amazon.amazonvideo.livingroom' },
      { id: 'spotify', name: 'Spotify', pkg: 'com.spotify.tv.android' },
      { id: 'appletv', name: 'Apple TV App', pkg: 'com.apple.atve.sony.appletv' }
    ];

    const APP_ORDER_KEY = 'bravia_app_order_v31';
    const DEFAULT_DOCK_SNAPSHOT = DOCK_APPS.slice();
    const DEFAULT_ROW2_SNAPSHOT = FEATURED_ROW2.slice();
    let dynamicOtherApps = [];
    let orderedLowerApps = FEATURED_ROW2.slice();

    function appKey(a) {
      if (!a) return '';
      return a.id || a.pkg || a.name || '';
    }

    function allKnownAppsMap() {
      const map = new Map();
      for (const a of DEFAULT_DOCK_SNAPSHOT) map.set(appKey(a), a);
      for (const a of DEFAULT_ROW2_SNAPSHOT) if (!map.has(appKey(a))) map.set(appKey(a), a);
      const basePkgs = new Set(
        [...DEFAULT_DOCK_SNAPSHOT, ...DEFAULT_ROW2_SNAPSHOT].filter(a => a.pkg).map(a => a.pkg)
      );
      for (const a of dynamicOtherApps) {
        if (!a || !a.pkg || basePkgs.has(a.pkg)) continue;
        const k = appKey(a);
        if (k && !map.has(k)) map.set(k, a);
      }
      return map;
    }

    function loadSavedAppOrder() {
      try {
        const raw = JSON.parse(localStorage.getItem(APP_ORDER_KEY) || 'null');
        if (raw && Array.isArray(raw.dock) && Array.isArray(raw.lower)) return raw;
      } catch (e) {}
      return null;
    }

    function saveAppOrder() {
      try {
        localStorage.setItem(APP_ORDER_KEY, JSON.stringify({
          dock: DOCK_APPS.map(appKey),
          lower: orderedLowerApps.map(appKey)
        }));
      } catch (e) {}
    }

    function applySavedAppOrder() {
      const map = allKnownAppsMap();
      const saved = loadSavedAppOrder();
      const used = new Set();
      const nextDock = [];
      if (saved && saved.dock.length) {
        for (const k of saved.dock) {
          const item = map.get(k);
          if (item && !used.has(k) && nextDock.length < 6) {
            used.add(k);
            nextDock.push(item);
          }
        }
      }
      for (const a of DEFAULT_DOCK_SNAPSHOT) {
        const k = appKey(a);
        if (!used.has(k) && nextDock.length < 6) {
          used.add(k);
          nextDock.push(a);
        }
      }
      const nextLower = [];
      if (saved && saved.lower.length) {
        for (const k of saved.lower) {
          const item = map.get(k);
          if (item && !used.has(k)) {
            used.add(k);
            nextLower.push(item);
          }
        }
      }
      for (const a of DEFAULT_ROW2_SNAPSHOT) {
        const k = appKey(a);
        if (!used.has(k)) { used.add(k); nextLower.push(a); }
      }
      for (const [k, item] of map.entries()) {
        if (!used.has(k)) { used.add(k); nextLower.push(item); }
      }
      DOCK_APPS.splice(0, DOCK_APPS.length, ...nextDock);
      orderedLowerApps = nextLower;
    }

    function resetAppOrder() {
      try { localStorage.removeItem(APP_ORDER_KEY); } catch (e) {}
      applySavedAppOrder();
      state.dockIndex = Math.min(state.dockIndex, DOCK_APPS.length - 1);
      state.lowerIndex = Math.min(state.lowerIndex, Math.max(0, orderedLowerApps.length - 1));
      state.shelfIndex = 0;
      loadContinueWatching();
      render();
      showToast('App layout reset to default');
    }

    function getLowerApps() {
      return orderedLowerApps;
    }

    const moveMode = { active: false };

    function enterMoveMode(fromMenu) {
      if (fromMenu && state.zone !== 'dock' && state.zone !== 'lower') {
        state.zone = 'dock';
        state.dockIndex = 0;
      }
      if (state.zone !== 'dock' && state.zone !== 'lower') return;
      moveMode.active = true;
      stopVideo();
      playNavTick();
      render();
    }

    function exitMoveMode() {
      if (!moveMode.active) return;
      moveMode.active = false;
      saveAppOrder();
      loadContinueWatching();
      render();
      showToast('App order saved');
    }

    function moveActiveApp(dir) {
      if (!moveMode.active) return;
      const lower = orderedLowerApps;
      let moved = false;
      if (state.zone === 'dock') {
        const i = state.dockIndex;
        if (dir === 'ArrowLeft' && i > 0) {
          const tmp = DOCK_APPS[i - 1];
          DOCK_APPS[i - 1] = DOCK_APPS[i];
          DOCK_APPS[i] = tmp;
          state.dockIndex = i - 1;
          moved = true;
        } else if (dir === 'ArrowRight' && i < DOCK_APPS.length - 1) {
          const tmp = DOCK_APPS[i + 1];
          DOCK_APPS[i + 1] = DOCK_APPS[i];
          DOCK_APPS[i] = tmp;
          state.dockIndex = i + 1;
          moved = true;
        } else if (dir === 'ArrowDown' && lower.length > 0) {
          const targetLower = Math.min(i, lower.length - 1);
          const tmp = lower[targetLower];
          lower[targetLower] = DOCK_APPS[i];
          DOCK_APPS[i] = tmp;
          state.zone = 'lower';
          state.lowerIndex = targetLower;
          moved = true;
        }
      } else if (state.zone === 'lower' && lower.length > 0) {
        const i = state.lowerIndex;
        if (dir === 'ArrowLeft' && i > 0) {
          const tmp = lower[i - 1];
          lower[i - 1] = lower[i];
          lower[i] = tmp;
          state.lowerIndex = i - 1;
          moved = true;
        } else if (dir === 'ArrowRight' && i < lower.length - 1) {
          const tmp = lower[i + 1];
          lower[i + 1] = lower[i];
          lower[i] = tmp;
          state.lowerIndex = i + 1;
          moved = true;
        } else if (dir === 'ArrowDown' && i + 6 < lower.length) {
          const dest = i + 6;
          const [item] = lower.splice(i, 1);
          lower.splice(dest, 0, item);
          state.lowerIndex = dest;
          moved = true;
        } else if (dir === 'ArrowUp') {
          if (i >= 6) {
            const dest = i - 6;
            const [item] = lower.splice(i, 1);
            lower.splice(dest, 0, item);
            state.lowerIndex = dest;
            moved = true;
          } else {
            const targetDock = Math.min(DOCK_APPS.length - 1, i);
            const tmp = DOCK_APPS[targetDock];
            DOCK_APPS[targetDock] = lower[i];
            lower[i] = tmp;
            state.zone = 'dock';
            state.dockIndex = targetDock;
            moved = true;
          }
        }
      }
      if (moved) {
        state.shelfIndex = 0;
        saveAppOrder();
        loadContinueWatching();
        render();
      }
    }

    let state = {
      zone: 'dock',
      dockIndex: 0,
      shelfIndex: 0,
      topIndex: 0,
      lowerIndex: 0,
      cwIndex: 0,
      artIndex: 0,
      bgUseA: true,
      currentBgSrc: '',
      videoEnabled: true,
      activeYtId: '',
      isYtPlaying: false,
      artOnly: false,
      artFramed: false,
      overlayKind: null,
      overlayIndex: 0,
      overlayItems: []
    };

    let idleTimer = null;
    let plaqueTimer = null;
    let artRotateTimer = null;
    let videoDelayTimer = null;
    let ytListenTimer = null;
    let ytRevealTimer = null;

    let ytQualityFallbackTimer = null;
    let ytLockedHd = false;
    let ytPlaying = false;
    let ytCurrentTime = 0;
    let ytLastLoggedQuality = '';

    const ytContainer = document.getElementById('ytContainer');

    function isHdYtQuality(q) {
      return q === 'hd1080' || q === 'hd1440' || q === 'hd2160' || q === 'highres';
    }

    function requestMaxYtQuality(fr, avail) {
      if (!fr || !fr.contentWindow) return;
      const pref = ['highres', 'hd2160', 'hd1440', 'hd1080'];
      let best = 'hd2160';
      if (Array.isArray(avail) && avail.length) {
        best = pref.find(q => avail.includes(q)) || avail[0] || 'hd1080';
      }
      try {
        fr.contentWindow.postMessage('{"event":"command","func":"setPlaybackQualityRange","args":["hd1080","highres"]}', 'https://www.youtube-nocookie.com');
        fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'setPlaybackQuality', args: [best] }), 'https://www.youtube-nocookie.com');
        fr.contentWindow.postMessage('{"event":"command","func":"unloadModule","args":["captions"]}', 'https://www.youtube-nocookie.com');
        fr.contentWindow.postMessage('{"event":"command","func":"unloadModule","args":["cc"]}', 'https://www.youtube-nocookie.com');
      } catch (e) {}
    }

    function hideTrailerSurfaceOnly() {
      clearTimeout(ytRevealTimer);
      clearTimeout(ytQualityFallbackTimer);
      state.isYtPlaying = false;
      document.getElementById('stage')?.classList.remove('trailer-live');
      if (ytContainer) ytContainer.classList.remove('playing');
    }

    function maybeRevealCleanTrailer() {
      if (!ytPlaying || state.isYtPlaying || !state.activeYtId) return;
      // Wait until video has actually progressed past YouTube's play button & initial controls fade-out (>= 1.8s)
      if (ytCurrentTime >= 1.8 && (ytLockedHd || ytCurrentTime >= 2.6)) {
        revealTrailer();
      }
    }

    window.addEventListener('message', (e) => {
      if (e.origin !== 'https://www.youtube-nocookie.com' || !e.data || typeof e.data !== 'string') return;
      try {
        const msg = JSON.parse(e.data);
        const fr = document.getElementById('ytFrame');
        if (msg.event === 'onReady') {
          clearInterval(ytListenTimer);
          if (fr && fr.contentWindow) {
            fr.contentWindow.postMessage('{"event":"command","func":"mute","args":""}', 'https://www.youtube-nocookie.com');
            requestMaxYtQuality(fr);
            fr.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', 'https://www.youtube-nocookie.com');
          }
        }
        if (msg.event === 'onError') {
          clearInterval(ytListenTimer);
          hideTrailerSurfaceOnly();
        }
        if (msg.event === 'infoDelivery' && msg.info) {
          if (Array.isArray(msg.info.availableQualityLevels) && msg.info.availableQualityLevels.length) {
            requestMaxYtQuality(fr, msg.info.availableQualityLevels);
          }
          if (typeof msg.info.currentTime === 'number' && Number.isFinite(msg.info.currentTime)) {
            ytCurrentTime = msg.info.currentTime;
          }
          if (typeof msg.info.playbackQuality === 'string' && msg.info.playbackQuality) {
            const q = msg.info.playbackQuality;
            if (q !== ytLastLoggedQuality) {
              ytLastLoggedQuality = q;
              Bridge.logTrailerQuality?.(state.activeYtId, q);
            }
            if (isHdYtQuality(q)) ytLockedHd = true;
          }
        }
        if (msg.event === 'onPlaybackQualityChange' && typeof msg.info === 'string') {
          const q = msg.info;
          if (q !== ytLastLoggedQuality) {
            ytLastLoggedQuality = q;
            Bridge.logTrailerQuality?.(state.activeYtId, q);
          }
          if (isHdYtQuality(q)) ytLockedHd = true;
        }
        const ps = (msg.event === 'infoDelivery' && msg.info && typeof msg.info.playerState === 'number')
          ? msg.info.playerState
          : (msg.event === 'onStateChange' ? msg.info : null);
        if (ps === 1) {
          ytPlaying = true;
          clearInterval(ytListenTimer);
          requestMaxYtQuality(fr);
          if (!state.isYtPlaying) {
            maybeRevealCleanTrailer();
            if (!state.isYtPlaying && !ytQualityFallbackTimer) {
              ytQualityFallbackTimer = setTimeout(() => {
                ytQualityFallbackTimer = null;
                if (ytPlaying) revealTrailer();
              }, 2400);
            }
          }
        } else if (ps === 0 || ps === 2 || ps === 3 || ps === -1) {
          // Hide cleanly back to the crisp 1080p poster during buffering, loop boundary, or pause (zero spinner/play icon!)
          ytPlaying = false;
          if (ps === 0 || ps === -1) ytCurrentTime = 0;
          hideTrailerSurfaceOnly();
        } else if (ytPlaying && !state.isYtPlaying) {
          maybeRevealCleanTrailer();
        }
      } catch (err) {}
    });

    function revealTrailer() {
      const isLower = state.zone === 'lower' || state.zone === 'continue' || state.zone === 'weather';
      if (!ytPlaying || !state.videoEnabled || state.artOnly || state.overlayKind || weatherFull.open || controlCenter.open || isLower || state.zone !== 'shelf' || !state.activeYtId) return;
      clearTimeout(ytRevealTimer);
      clearTimeout(ytQualityFallbackTimer);
      ytQualityFallbackTimer = null;
      state.isYtPlaying = true;
      document.getElementById('stage')?.classList.add('trailer-live');
      if (ytContainer) ytContainer.classList.add('playing');
    }

    function stopVideo() {
      clearTimeout(videoDelayTimer);
      clearInterval(ytListenTimer);
      clearTimeout(ytRevealTimer);
      clearTimeout(ytQualityFallbackTimer);
      ytQualityFallbackTimer = null;
      ytLockedHd = false;
      ytPlaying = false;
      ytCurrentTime = 0;
      ytLastLoggedQuality = '';
      state.activeYtId = '';
      state.isYtPlaying = false;
      document.getElementById('stage')?.classList.remove('trailer-live');
      if (ytContainer) {
        ytContainer.classList.remove('playing');
        ytContainer.innerHTML = '';
      }
    }

    function scheduleTrailer(ytId) {
      const isLower = state.zone === 'lower' || state.zone === 'continue' || state.zone === 'weather';
      const validId = /^[\w-]{11}$/.test(ytId || '') ? ytId : '';
      if (!isRealTv || !state.videoEnabled || state.artOnly || state.overlayKind || weatherFull.open || controlCenter.open || isLower || !validId) {
        stopVideo();
        return;
      }
      if (validId === state.activeYtId) return;
      stopVideo();
      videoDelayTimer = setTimeout(() => {
        const nowLower = state.zone === 'lower' || state.zone === 'continue' || state.zone === 'weather';
        if (!state.videoEnabled || state.artOnly || state.overlayKind || weatherFull.open || controlCenter.open || nowLower || !ytContainer) return;
        state.activeYtId = validId;
        const src = `https://www.youtube-nocookie.com/embed/${validId}?autoplay=1&mute=1&controls=0&rel=0&modestbranding=1&iv_load_policy=3&cc_load_policy=0&fs=0&disablekb=1&playsinline=1&loop=1&playlist=${validId}&vq=hd2160&enablejsapi=1&origin=https%3A%2F%2Fbraviaos.app`;
        ytContainer.innerHTML = `<iframe id="ytFrame" src="${src}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
        const fr = document.getElementById('ytFrame');
        if (fr) {
          fr.onload = () => {
            let tries = 0;
            const ping = () => {
              tries++;
              try {
                if (fr.contentWindow) {
                  fr.contentWindow.postMessage('{"event":"listening","id":1}', 'https://www.youtube-nocookie.com');
                  fr.contentWindow.postMessage('{"event":"command","func":"mute","args":""}', 'https://www.youtube-nocookie.com');
                  requestMaxYtQuality(fr);
                  fr.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', 'https://www.youtube-nocookie.com');
                }
              } catch (e) {}
              if (tries >= 6) clearInterval(ytListenTimer);
            };
            ping();
            clearInterval(ytListenTimer);
            ytListenTimer = setInterval(ping, 550);
          };
        }
      }, 900);
    }
    window.braviaOnOtherApps = function(list) {
      if (Array.isArray(list)) {
        dynamicOtherApps = list;
        applySavedAppOrder();
        loadContinueWatching();
        render();
      }
    };

    function hydrateApps(asyncOnly) {
      for (const app of DEFAULT_DOCK_SNAPSHOT) {
        app.installed = app.action ? true : (Bridge.isInstalled ? Bridge.isInstalled(app.pkg) : true);
      }
      for (const app of DEFAULT_ROW2_SNAPSHOT) {
        app.installed = app.action ? true : (Bridge.isInstalled ? Bridge.isInstalled(app.pkg) : true);
      }
      if (!asyncOnly) {
        try {
          const cached = JSON.parse(Bridge.getOtherAppsJson() || '[]');
          if (cached.length) dynamicOtherApps = cached;
        } catch (e) {}
      }
      applySavedAppOrder();
      if (isRealTv && Bridge.refreshOtherAppsAsync) {
        Bridge.refreshOtherAppsAsync();
      }
    }

    function updateClockAndAtmosphere() {
      const now = new Date();
      const txt = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      document.getElementById('clock').textContent = txt;
      const pc = document.getElementById('pureClock');
      if (pc) pc.textContent = txt;
      const wfc = document.getElementById('wfAmbientClock');
      if (wfc) wfc.textContent = txt;
      const ccc = document.getElementById('ccClock');
      if (ccc) ccc.textContent = txt;

      const hr = now.getHours();
      const isDay = hr >= 7 && hr < 19;
      const st = document.getElementById('stage');
      st.classList.toggle('day-mode', isDay);
      st.classList.toggle('night-mode', !isDay);
    }
    updateClockAndAtmosphere();
    setInterval(updateClockAndAtmosphere, 15000);

    let heroTimer=null;
    function setBackdrop(src, fallbackSrc) {
      clearTimeout(heroTimer);
      if (!src || src === state.currentBgSrc) return;
      state.currentBgSrc = src;
      const a = document.getElementById('bgA');
      const b = document.getElementById('bgB');
      const incoming = state.bgUseA ? a : b;
      const outgoing = state.bgUseA ? b : a;
      // Only swap roles after a successful load. Key repeats can cancel a decode.
      incoming.decoding='async';

      incoming.onload=null;
      incoming.onerror = () => {
        incoming.onerror=null;
        if (fallbackSrc && incoming.getAttribute('src')!==fallbackSrc) incoming.src=fallbackSrc;
      };
      incoming.src = src;
      const reveal = () => {
        if(state.currentBgSrc!==src)return;
        incoming.onload=null;
        state.bgUseA = incoming!==a;
        if(state.artOnly){
          incoming.style.animation='none';
          void incoming.offsetWidth;
          incoming.style.animation='';
        }
        incoming.classList.add('visible');
        outgoing.classList.remove('visible');
      };
      if (incoming.complete && incoming.naturalWidth > 0) reveal();
      else incoming.onload = reveal;
    }

    function flashPurePlaque() {
      const p = document.getElementById('purePlaque');
      p.classList.add('show');
      clearTimeout(plaqueTimer);
      plaqueTimer = setTimeout(() => p.classList.remove('show'), 4800);
    }

    function showArtPiece(idx) {
      state.artIndex = ((idx % ARTWORKS.length) + ARTWORKS.length) % ARTWORKS.length;
      const art = ARTWORKS[state.artIndex];
      setBackdrop(art.src);
      document.getElementById('pureTitle').textContent = art.title;
      document.getElementById('pureStyle').textContent = art.style;
      flashPurePlaque();
    }

    function enterArtOnly(idx) {
      if (typeof idx === 'number') state.artIndex = idx;

      closeOverlay();
      state.artOnly = true;
      clearTimeout(idleTimer);
      const st = document.getElementById('stage');
      st.classList.remove('scrolled');
      st.classList.add('art-only');
      showArtPiece(state.artIndex);
      clearInterval(artRotateTimer);
      artRotateTimer = setInterval(() => showArtPiece(state.artIndex + 1), 45000);
    }

    function exitArtOnly() {
      state.artOnly = false;
      state.artFramed = false;
      clearInterval(artRotateTimer);
      const st = document.getElementById('stage');
      st.classList.remove('art-only', 'framed');
      document.getElementById('purePlaque').classList.remove('show');
      render();
      resetIdleTimer();
    }

    function enterAmbientMode() {
      if (tvPrefs.ambientMode === 'sky') {
        openWeatherFull(true);
      } else {
        enterArtOnly();
      }
    }

    function resetIdleTimer() {
      clearTimeout(idleTimer);
      if (!isRealTv || state.artOnly || state.overlayKind || weatherFull.open || controlCenter.open) return;
      idleTimer = setTimeout(() => {
        if (!state.overlayKind && !state.artOnly && !weatherFull.open && !controlCenter.open) enterAmbientMode();
      }, 90000);
    }

    function resolveOfficialTile(item) {
      if (!item) return '';
      if (OFFICIAL_TILES[item.id]) return OFFICIAL_TILES[item.id];
      if (OFFICIAL_TILES[item.pkg]) return OFFICIAL_TILES[item.pkg];
      const low = String(item.name || '').toLowerCase();
      if (low.includes('pictures core') || low.includes('bravia core')) return 'tv_tiles/sonypictures.png';
      if (low === 'tv' || low === 'live tv') return 'tv_tiles/livetv.png';
      if (low.includes('play games')) return 'tv_tiles/playgames.png';
      if (low.includes('nordvpn')) return 'tv_tiles/nordvpn.png';
      if (low.includes('youtube music')) return 'tv_tiles/ytmusic.png';
      return '';
    }

    /* ── TOP-35 STREAMING APP REGISTRY (MIRRORED IN StreamingRegistry.java) ── */
    const STREAMING_REGISTRY = [
      // Core 6 default Home Dock / Row 2 streaming platforms
      { id: 'netflix', name: 'Netflix', pkgs: ['com.netflix.ninja', 'com.netflix.mediaclient'], hasShows: true,
        hero: { category: 'Streaming · Netflix', tagline: 'Series, films & originals on Netflix', glowA: 'rgba(229, 9, 20, 0.54)', glowB: 'rgba(185, 28, 28, 0.28)', base: '#1a0709' } },
      { id: 'appletv', name: 'Apple TV', pkgs: ['com.apple.atve.sony.appletv', 'com.apple.atve.androidtv.appletv', 'com.apple.atve.amazon.appletv'], hasShows: true,
        hero: { category: 'Streaming · Apple TV', tagline: 'Apple Originals, films & MLS on Apple TV', glowA: 'rgba(148, 163, 184, 0.44)', glowB: 'rgba(59, 130, 246, 0.26)', base: '#0c1018' } },
      { id: 'hbomax', name: 'HBO Max', pkgs: ['com.wbd.stream', 'com.hbo.hbonow', 'com.hbo.hbomax'], hasShows: true,
        hero: { category: 'Streaming · HBO Max', tagline: 'HBO Originals, Max series & Warner Bros. films', glowA: 'rgba(99, 102, 241, 0.54)', glowB: 'rgba(59, 130, 246, 0.30)', base: '#090d22' } },
      { id: 'hulu', name: 'Hulu', pkgs: ['com.hulu.livingroomplus', 'com.hulu.plus'], hasShows: true,
        hero: { category: 'Streaming · Hulu', tagline: 'FX originals, next-day TV & Hulu hits', glowA: 'rgba(28, 231, 131, 0.50)', glowB: 'rgba(16, 185, 129, 0.26)', base: '#071a13' } },
      { id: 'disneyplus', name: 'Disney+', pkgs: ['com.disney.disneyplus', 'com.disney.disneyplus.androidtv'], hasShows: true,
        hero: { category: 'Streaming · Disney+', tagline: 'Disney, Pixar, Marvel, Star Wars & Nat Geo', glowA: 'rgba(37, 99, 235, 0.56)', glowB: 'rgba(14, 165, 233, 0.30)', base: '#071128' } },
      { id: 'primevideo', name: 'Prime Video', pkgs: ['com.amazon.amazonvideo.livingroom', 'com.amazon.avod.thirdpartyclient'], hasShows: true,
        hero: { category: 'Streaming · Prime Video', tagline: 'Originals, films & live channels on Prime Video', glowA: 'rgba(0, 168, 225, 0.54)', glowB: 'rgba(30, 64, 175, 0.28)', base: '#071426' } },

      // Top 29 additional on-demand series/film/anime streaming services (auto-enabled when installed)
      { id: 'peacock', name: 'Peacock', pkgs: ['com.peacocktv.peacockandroid'], hasShows: true,
        hero: { category: 'Streaming · Peacock', tagline: 'Peacock Originals, NBC hits, films & live sports', glowA: 'rgba(59, 130, 246, 0.54)', glowB: 'rgba(234, 179, 8, 0.30)', base: '#091124' } },
      { id: 'paramount', name: 'Paramount+', pkgs: ['com.cbs.ott', 'com.cbs.ca', 'com.cbs.app'], hasShows: true,
        hero: { category: 'Streaming · Paramount+', tagline: 'Paramount+ Originals, Showtime, CBS & films', glowA: 'rgba(0, 100, 255, 0.56)', glowB: 'rgba(56, 189, 248, 0.30)', base: '#061229' } },
      { id: 'crunchyroll', name: 'Crunchyroll', pkgs: ['com.crunchyroll.crunchyroid'], hasShows: true,
        hero: { category: 'Anime · Crunchyroll', tagline: 'Simulcasts, anime series & films in HD', glowA: 'rgba(244, 117, 33, 0.56)', glowB: 'rgba(245, 158, 11, 0.28)', base: '#1e1007' } },
      { id: 'tubi', name: 'Tubi', pkgs: ['com.tubitv'], hasShows: true,
        hero: { category: 'Free Streaming · Tubi', tagline: 'Free movies, series & Tubi Originals', glowA: 'rgba(139, 92, 246, 0.54)', glowB: 'rgba(236, 72, 153, 0.28)', base: '#140924' } },
      { id: 'plutotv', name: 'Pluto TV', pkgs: ['tv.pluto.android'], hasShows: true,
        hero: { category: 'Free Streaming · Pluto TV', tagline: 'Free live channels & on-demand movies', glowA: 'rgba(250, 204, 21, 0.48)', glowB: 'rgba(59, 130, 246, 0.26)', base: '#161409' } },
      { id: 'plex', name: 'Plex', pkgs: ['com.plexapp.android'], hasShows: true,
        hero: { category: 'Streaming & Library · Plex', tagline: 'Personal media library, free movies & series', glowA: 'rgba(229, 160, 13, 0.54)', glowB: 'rgba(249, 115, 22, 0.24)', base: '#191308' } },
      { id: 'starz', name: 'STARZ', pkgs: ['com.bydeluxe.d3.android.program.starz', 'com.starz.starzplay.android'], hasShows: true,
        hero: { category: 'Streaming · STARZ', tagline: 'Bold original dramas & blockbuster movies', glowA: 'rgba(14, 165, 233, 0.52)', glowB: 'rgba(99, 102, 241, 0.26)', base: '#071422' } },
      { id: 'amcplus', name: 'AMC+', pkgs: ['com.amcnetworks.amcplus', 'com.amcplus.amcfullepisodes'], hasShows: true,
        hero: { category: 'Streaming · AMC+', tagline: 'AMC Originals, IFC, Sundance & Shudder', glowA: 'rgba(34, 211, 238, 0.48)', glowB: 'rgba(37, 99, 235, 0.28)', base: '#071620' } },
      { id: 'mgmplus', name: 'MGM+', pkgs: ['com.epix.epix.livingroom', 'com.epix.epix'], hasShows: true,
        hero: { category: 'Streaming · MGM+', tagline: 'MGM Originals & classic studio cinema', glowA: 'rgba(234, 179, 8, 0.50)', glowB: 'rgba(180, 83, 9, 0.26)', base: '#181207' } },
      { id: 'discoveryplus', name: 'discovery+', pkgs: ['com.discovery.discoveryplus.androidtv', 'com.discovery.discoveryplus.mobile'], hasShows: true,
        hero: { category: 'Streaming · discovery+', tagline: 'Real-life documentaries, HGTV, Food & Science', glowA: 'rgba(37, 99, 235, 0.54)', glowB: 'rgba(16, 185, 129, 0.26)', base: '#071426' } },
      { id: 'britbox', name: 'BritBox', pkgs: ['com.britbox.us', 'com.britbox.android', 'com.bbc.britbox'], hasShows: true,
        hero: { category: 'Streaming · BritBox', tagline: 'British mysteries, dramas & BBC/ITV classics', glowA: 'rgba(56, 189, 248, 0.52)', glowB: 'rgba(239, 68, 68, 0.24)', base: '#081524' } },
      { id: 'shudder', name: 'Shudder', pkgs: ['com.dramafever.shudder', 'com.amcnetworks.shudder'], hasShows: true,
        hero: { category: 'Horror & Thriller · Shudder', tagline: 'Curated horror, thrillers & suspense originals', glowA: 'rgba(220, 38, 38, 0.54)', glowB: 'rgba(127, 29, 29, 0.30)', base: '#1a0707' } },
      { id: 'mubi', name: 'MUBI', pkgs: ['com.mubi'], hasShows: true,
        hero: { category: 'Cinema · MUBI', tagline: 'Hand-picked festival cinema & auteur films', glowA: 'rgba(59, 130, 246, 0.50)', glowB: 'rgba(99, 102, 241, 0.28)', base: '#090e20' } },
      { id: 'criterion', name: 'The Criterion Channel', pkgs: ['com.criterionchannel'], hasShows: true,
        hero: { category: 'Cinema · Criterion', tagline: 'Restored classics, world cinema & director cuts', glowA: 'rgba(226, 232, 240, 0.36)', glowB: 'rgba(148, 163, 184, 0.22)', base: '#0e1116' } },
      { id: 'vix', name: 'ViX', pkgs: ['com.univision.prendetv', 'com.televisaunivision.vix', 'com.blim.tv'], hasShows: true,
        hero: { category: 'Streaming · ViX', tagline: 'Series originales, cine y deportes en español', glowA: 'rgba(249, 115, 22, 0.56)', glowB: 'rgba(234, 88, 12, 0.28)', base: '#1d0d06' } },
      { id: 'viki', name: 'Rakuten Viki', pkgs: ['com.viki.android'], hasShows: true,
        hero: { category: 'Asian Dramas · Viki', tagline: 'K-Dramas, C-Dramas & Asian entertainment', glowA: 'rgba(14, 165, 233, 0.52)', glowB: 'rgba(99, 102, 241, 0.26)', base: '#081524' } },
      { id: 'rokuchannel', name: 'The Roku Channel', pkgs: ['com.roku.web.trc'], hasShows: true,
        hero: { category: 'Free Streaming · Roku', tagline: 'Roku Originals, free movies & live TV', glowA: 'rgba(147, 51, 234, 0.54)', glowB: 'rgba(168, 85, 247, 0.28)', base: '#150924' } },
      { id: 'pbs', name: 'PBS', pkgs: ['com.pbs.video'], hasShows: true,
        hero: { category: 'Streaming · PBS', tagline: 'MASTERPIECE dramas, NOVA, Frontline & documentaries', glowA: 'rgba(37, 99, 235, 0.52)', glowB: 'rgba(56, 189, 248, 0.26)', base: '#081426' } },
      { id: 'kanopy', name: 'Kanopy', pkgs: ['com.kanopy'], hasShows: true,
        hero: { category: 'Cinema · Kanopy', tagline: 'Thoughtful cinema & indie films through your library', glowA: 'rgba(249, 115, 22, 0.50)', glowB: 'rgba(234, 179, 8, 0.24)', base: '#191008' } },
      { id: 'acorn', name: 'Acorn TV', pkgs: ['com.acorn.tv', 'com.rljentertainment.acorntv'], hasShows: true,
        hero: { category: 'Streaming · Acorn TV', tagline: 'World-class mysteries & international dramas', glowA: 'rgba(217, 119, 6, 0.50)', glowB: 'rgba(16, 185, 129, 0.24)', base: '#171107' } },
      { id: 'betplus', name: 'BET+', pkgs: ['com.bet.plus', 'com.viacom.betplus'], hasShows: true,
        hero: { category: 'Streaming · BET+', tagline: 'Original series, films & culture on BET+', glowA: 'rgba(168, 85, 247, 0.52)', glowB: 'rgba(59, 130, 246, 0.26)', base: '#140922' } },
      { id: 'hallmark', name: 'Hallmark+', pkgs: ['com.hallmark.moviesnow', 'com.crownmedia.hallmark'], hasShows: true,
        hero: { category: 'Streaming · Hallmark+', tagline: 'Feel-good series, mysteries & holiday films', glowA: 'rgba(168, 85, 247, 0.48)', glowB: 'rgba(236, 72, 153, 0.24)', base: '#170a22' } },
      { id: 'dropout', name: 'Dropout', pkgs: ['com.vhx.dropout'], hasShows: true,
        hero: { category: 'Comedy · Dropout', tagline: 'Original comedy, improv & tabletop series', glowA: 'rgba(250, 204, 21, 0.52)', glowB: 'rgba(249, 115, 22, 0.24)', base: '#1a1507' } },
      { id: 'curiositystream', name: 'Curiosity Stream', pkgs: ['com.curiosity.curiositystream'], hasShows: true,
        hero: { category: 'Documentaries · Curiosity', tagline: 'Science, history, nature & 4K documentaries', glowA: 'rgba(245, 158, 11, 0.52)', glowB: 'rgba(14, 165, 233, 0.24)', base: '#181208' } },
      { id: 'kocowa', name: 'KOCOWA+', pkgs: ['com.wavve.kocowa', 'com.kwa.kocowa'], hasShows: true,
        hero: { category: 'K-Dramas · KOCOWA+', tagline: 'Korean dramas, K-Pop & variety shows', glowA: 'rgba(99, 102, 241, 0.54)', glowB: 'rgba(236, 72, 153, 0.26)', base: '#100c24' } },
      { id: 'hidive', name: 'HIDIVE', pkgs: ['com.hidive.android', 'com.sentaifilmworks.hidive'], hasShows: true,
        hero: { category: 'Anime · HIDIVE', tagline: 'Exclusive anime simulcasts & dubs', glowA: 'rgba(14, 165, 233, 0.54)', glowB: 'rgba(59, 130, 246, 0.28)', base: '#071624' } },
      { id: 'cw', name: 'The CW', pkgs: ['com.cw.fullepisodes.android', 'com.cw.tv'], hasShows: true,
        hero: { category: 'Streaming · The CW', tagline: 'CW series, dramas & live sports', glowA: 'rgba(249, 115, 22, 0.52)', glowB: 'rgba(239, 68, 68, 0.24)', base: '#1a0d07' } },
      { id: 'sundancenow', name: 'Sundance Now', pkgs: ['com.amcnetworks.sundancenow', 'com.dramafever.sundancenow'], hasShows: true,
        hero: { category: 'Streaming · Sundance Now', tagline: 'True crime, prestige thrillers & indie cinema', glowA: 'rgba(56, 189, 248, 0.48)', glowB: 'rgba(16, 185, 129, 0.26)', base: '#08161f' } },
      { id: 'nebula', name: 'Nebula', pkgs: ['tv.nebula.androidtv', 'tv.nebula.android'], hasShows: true,
        hero: { category: 'Creators · Nebula', tagline: 'Creator-owned documentaries, essays & originals', glowA: 'rgba(56, 189, 248, 0.52)', glowB: 'rgba(99, 102, 241, 0.28)', base: '#081326' } },

      // Video / Live TV / Sports / Audio / Utilities (Brand Hero — never fake series recommendations)
      { id: 'youtube', name: 'YouTube', pkgs: ['com.google.android.youtube.tv'], hasShows: false },
      { id: 'espn', name: 'ESPN', pkgs: ['com.espn.score_center', 'com.espn.gtv'], hasShows: false,
        hero: { category: 'Live Sports · ESPN', tagline: 'Live games, scores, highlights & ESPN+', glowA: 'rgba(220, 38, 38, 0.56)', glowB: 'rgba(245, 158, 11, 0.24)', base: '#1c0808' } },
      { id: 'youtubetv', name: 'YouTube TV', pkgs: ['com.google.android.youtube.tvunplugged'], hasShows: false,
        hero: { category: 'Live TV · YouTube TV', tagline: 'Live channels, sports & cloud DVR', glowA: 'rgba(239, 68, 68, 0.54)', glowB: 'rgba(59, 130, 246, 0.22)', base: '#1b090b' } },
      { id: 'fubo', name: 'Fubo', pkgs: ['tv.fubo.mobile', 'com.fubo.firetv.screen'], hasShows: false,
        hero: { category: 'Live TV & Sports · Fubo', tagline: 'Live sports, broadcast networks & DVR', glowA: 'rgba(249, 115, 22, 0.54)', glowB: 'rgba(59, 130, 246, 0.26)', base: '#1b0e07' } },
      { id: 'sling', name: 'Sling TV', pkgs: ['com.sling'], hasShows: false,
        hero: { category: 'Live TV · Sling TV', tagline: 'Live cable channels, news & sports', glowA: 'rgba(14, 165, 233, 0.52)', glowB: 'rgba(249, 115, 22, 0.26)', base: '#081524' } },
      { id: 'directv', name: 'DIRECTV', pkgs: ['com.att.tv'], hasShows: false,
        hero: { category: 'Live TV · DIRECTV', tagline: 'Live channels, regional sports & on-demand', glowA: 'rgba(37, 99, 235, 0.52)', glowB: 'rgba(56, 189, 248, 0.28)', base: '#081326' } },
      { id: 'spotify', name: 'Spotify', pkgs: ['com.spotify.tv.android'], hasShows: false },
      { id: 'nordvpn', name: 'NordVPN', pkgs: ['com.nordvpn.android'], hasShows: false },
      { id: 'ytmusic', name: 'YouTube Music', pkgs: ['com.google.android.youtube.tvmusic'], hasShows: false },
      { id: 'playstore', name: 'Google Play Store', pkgs: ['com.android.vending'], hasShows: false }
    ];

    const REGISTRY_BY_ID = Object.create(null);
    const PKG_TO_PROVIDER_ID = Object.create(null);
    const APP_PKG_MAP = {};
    const SHOW_SHELF_IDS = new Set(['gemini_app', 'appletvbox']);
    for (const p of STREAMING_REGISTRY) {
      REGISTRY_BY_ID[p.id] = p;
      APP_PKG_MAP[p.id] = { pkg: p.pkgs[0], pkgs: p.pkgs, name: p.name, hasShows: !!p.hasShows };
      for (const pkg of p.pkgs) PKG_TO_PROVIDER_ID[pkg] = p.id;
      if (p.hasShows) SHOW_SHELF_IDS.add(p.id);
    }

    function resolveProviderId(item) {
      if (!item) return '';
      if (item.id === 'appletvbox') return 'appletv';
      if (item.id && REGISTRY_BY_ID[item.id]) return item.id;
      if (item.pkg && PKG_TO_PROVIDER_ID[item.pkg]) return PKG_TO_PROVIDER_ID[item.pkg];
      return item.id || '';
    }

    function findInstalledPkg(appId) {
      const reg = REGISTRY_BY_ID[appId];
      if (!reg) return APP_PKG_MAP[appId]?.pkg || '';
      const dyn = dynamicOtherApps.find(a => a && a.pkg && reg.pkgs.includes(a.pkg));
      if (dyn) return dyn.pkg;
      if (Bridge.isInstalled) {
        const inst = reg.pkgs.find(pkg => { try { return Bridge.isInstalled(pkg); } catch (e) { return false; } });
        if (inst) return inst;
      }
      return reg.pkgs[0];
    }

    function findAppBanner(appId) {
      const reg = REGISTRY_BY_ID[appId];
      if (!reg) return '';
      const dyn = dynamicOtherApps.find(a => a && a.pkg && reg.pkgs.includes(a.pkg) && a.banner && a.banner.length > 40);
      return dyn ? dyn.banner : '';
    }

    function resolveBrandHero(item) {
      const pid = resolveProviderId(item);
      const reg = pid ? REGISTRY_BY_ID[pid] : null;
      if (reg && reg.hero) return reg.hero;
      const pkg = String(item?.pkg || '').toLowerCase();
      const name = String(item?.name || 'App');
      const low = name.toLowerCase();
      if (pkg === 'com.abclocal.wls.news' || (low.includes('abc') && low.includes('chicago'))) {
        return {
          category: 'Live News · Chicago',
          tagline: 'Local headlines, breaking news & live broadcasts',
          glowA: 'rgba(37, 99, 235, 0.56)',
          glowB: 'rgba(217, 119, 6, 0.30)',
          base: '#081326'
        };
      }
      if (pkg.includes('.news') || /\b(abc\s*\d|nbc|cbs|fox\s*news|cnn|msnbc|bbc|news|noticias|telemundo|univision|weather)\b/i.test(low)) {
        return {
          category: 'Live News',
          tagline: 'Live broadcasts, local updates & breaking stories',
          glowA: 'rgba(37, 99, 235, 0.52)',
          glowB: 'rgba(14, 165, 233, 0.28)',
          base: '#081324'
        };
      }
      if (pkg === 'com.nordvpn.android' || /\b(vpn|wireguard|tailscale|mullvad|proton|surfshark|expressvpn)\b/i.test(low + ' ' + pkg)) {
        return {
          category: 'Privacy & Security',
          tagline: 'Encrypted VPN connection for your living room TV',
          glowA: 'rgba(56, 118, 255, 0.58)',
          glowB: 'rgba(14, 165, 233, 0.32)',
          base: '#08132b'
        };
      }
      if (pkg === 'com.spotify.tv.android' || low.includes('spotify')) {
        return {
          category: 'Music & Podcasts',
          tagline: 'Playlists, albums & living-room listening',
          glowA: 'rgba(29, 185, 84, 0.50)',
          glowB: 'rgba(16, 185, 129, 0.24)',
          base: '#071c12'
        };
      }
      if (pkg === 'com.google.android.youtube.tvmusic' || low.includes('youtube music')) {
        return {
          category: 'Music & Concerts',
          tagline: 'Albums, live performances & music videos',
          glowA: 'rgba(225, 29, 72, 0.52)',
          glowB: 'rgba(249, 115, 22, 0.22)',
          base: '#1c090e'
        };
      }
      if (pkg === 'com.amazon.amazonvideo.livingroom' || item?.id === 'primevideo') {
        return {
          category: 'Streaming · Prime Video',
          tagline: 'Originals, films & live channels on Prime Video',
          glowA: 'rgba(0, 168, 225, 0.54)',
          glowB: 'rgba(30, 64, 175, 0.28)',
          base: '#071426'
        };
      }
      if (pkg === 'com.google.android.youtube.tv' || item?.id === 'youtube') {
        return {
          category: 'Video & Live Streams',
          tagline: 'Channels, 4K concerts & subscriptions',
          glowA: 'rgba(239, 68, 68, 0.50)',
          glowB: 'rgba(245, 158, 11, 0.20)',
          base: '#1b0a0c'
        };
      }
      if (pkg === 'com.android.vending' || low.includes('play store')) {
        return {
          category: 'Apps & Updates',
          tagline: 'Install and update Android TV apps',
          glowA: 'rgba(59, 130, 246, 0.46)',
          glowB: 'rgba(16, 185, 129, 0.28)',
          base: '#0a1524'
        };
      }
      if (pkg === 'com.google.android.play.games' || /\b(game|games|xbox|steam|geforce|moonlight)\b/i.test(low)) {
        return {
          category: 'Games',
          tagline: 'Living-room gaming & achievements',
          glowA: 'rgba(34, 197, 94, 0.46)',
          glowB: 'rgba(59, 130, 246, 0.24)',
          base: '#081912'
        };
      }
      if (pkg === 'com.sony.dtv.tvx' || low === 'tv' || low === 'live tv') {
        return {
          category: 'Broadcast & Inputs',
          tagline: 'Over-the-air channels & Sony Bravia tuner',
          glowA: 'rgba(99, 102, 241, 0.46)',
          glowB: 'rgba(56, 189, 248, 0.26)',
          base: '#0c1224'
        };
      }
      if (pkg === 'com.sonypicturescore' || low.includes('pictures core') || low.includes('bravia core')) {
        return {
          category: '4K IMAX Enhanced',
          tagline: 'Pure Stream cinema built for Sony Bravia',
          glowA: 'rgba(96, 165, 250, 0.44)',
          glowB: 'rgba(234, 179, 8, 0.24)',
          base: '#0c1322'
        };
      }
      if (/\b(music|radio|podcast|tidal|pandora|deezer|iheart|sirius|soundcloud)\b/i.test(low)) {
        return {
          category: 'Music & Audio',
          tagline: 'Listening on your living room speakers',
          glowA: 'rgba(168, 85, 247, 0.46)',
          glowB: 'rgba(59, 130, 246, 0.26)',
          base: '#140c24'
        };
      }
      return {
        category: 'App',
        tagline: 'Installed on Sony Bravia · Ready to open',
        glowA: 'rgba(148, 163, 184, 0.36)',
        glowB: 'rgba(59, 130, 246, 0.26)',
        base: '#0d121d'
      };
    }

    function renderTileContent(item, isHero) {
      const officialImg = resolveOfficialTile(item);
      let tileInner = '';
      let tileCls = '';
      if (officialImg) {
        // Pixel-exact 300x180 Lanczos+sharpened tiles for Dock/rows (1:1 with the 1080p UI buffer); full-res for Brand Hero
        const tileSrc = (!isHero && officialImg.startsWith('tv_tiles/')) ? officialImg.replace('tv_tiles/', 'tv_tiles_1x/') : officialImg;
        tileInner = `<img class="official-tile-img" src="${tileSrc}" alt="${esc(item.name)}" ${isHero ? '' : 'decoding="async"'} />`;
      } else if (item.pkg === 'com.android.vending') {
        tileCls = 'tile-playstore';
        const svgW = isHero ? 64 : 40;
        const svgH = isHero ? 70 : 44;
        const fontSz = isHero ? 36 : 23;
        tileInner = `
          <div style="display:flex;align-items:center;gap:${isHero ? 18 : 12}px;">
            <svg width="${svgW}" height="${svgH}" viewBox="0 0 48 52" fill="none" aria-hidden="true">
              <path d="M4 3 L32 26 L4 49 Z" fill="#4285F4"/>
              <path d="M4 3 L38 20 L32 26 Z" fill="#34A853"/>
              <path d="M4 49 L32 26 L38 32 Z" fill="#EA4335"/>
              <path d="M32 26 L38 20 L46 26 L38 32 Z" fill="#FBBC05"/>
            </svg>
            <span style="font-size:${fontSz}px;font-weight:600;letter-spacing:-0.02em;color:#f5f6f8;">Play Store</span>
          </div>`;
      } else if (item.banner && item.banner.length > 40) {
        tileInner = `<img class="banner-img" src="${esc(item.banner)}" alt="${esc(item.name)}" ${isHero ? '' : 'decoding="async"'} />`;
      } else {
        tileInner = `<div class="fallback-icon-inner">${esc(item.name)}</div>`;
      }
      return { tileCls, tileInner };
    }

    function renderTileMarkup(item, focused, attrName, idx) {
      const { tileCls, tileInner } = renderTileContent(item, false);
      return `
        <div class="tile-col ${focused ? 'focused' : ''}" ${attrName}="${idx}">
          <div class="tv-tile ${tileCls}">${tileInner}</div>
          <div class="focus-caption">${esc(item.name)}</div>
        </div>`;
    }

    const TOP_COUNT = 7;
    const TOP_LABELS = () => [
      'Nova · Picks & Voice Control',
      state.videoEnabled ? 'Trailer Previews · On' : 'Trailer Previews · Off',
      tvPrefs.ambientMode === 'sky' ? 'Ambient · Live Chicago Sky' : 'Ambient · 4K Street Art',
      `Street Art Gallery · ${ARTWORKS.length} Murals`,
      'HDMI Inputs',
      'Chicago Live Sky · Full Screen',
      `Control Center · ${activeProfileMeta().label}`
    ];

    /* ── HOUSEHOLD PROFILES (PROFILE 1 · PROFILE 2 · TOGETHER) + TV PREFS + SLEEP TIMER ── */
    const PROFILE_DEFS = [
      { id: 'profile1', label: 'Profile 1', avatar: 'P1', defaultLikes: ['Black Mirror', 'Marvel', 'Sci-Fi Thrillers', 'Netflix', 'Apple TV'] },
      { id: 'profile2', label: 'Profile 2', avatar: 'P2', defaultLikes: ['Prestige Drama', 'HBO Max', 'Apple TV', 'Comedy'] },
      { id: 'together', label: 'Together', avatar: 'All', defaultLikes: ['Severance', 'The Gilded Age', 'HBO Max', 'Apple TV', 'Netflix'] }
    ];

    function loadTvPrefs() {
      try {
        const raw = JSON.parse(localStorage.getItem('bravia_prefs_v25') || '{}');
        return {
          profileId: PROFILE_DEFS.some(p=>p.id===raw.profileId)?raw.profileId:'profile1',
          ambientMode: raw.ambientMode === 'sky' ? 'sky' : 'art',
          navSounds: !!raw.navSounds
        };
      } catch (e) {
        return { profileId: 'profile1', ambientMode: 'art', navSounds: false };
      }
    }
    let tvPrefs = loadTvPrefs();
    function saveTvPrefs() {
      try { localStorage.setItem('bravia_prefs_v25', JSON.stringify(tvPrefs)); } catch (e) {}
    }

    function activeProfileMeta() {
      return PROFILE_DEFS.find(p => p.id === tvPrefs.profileId) || PROFILE_DEFS[0];
    }

    let braviaToastTimer = 0;
    function showToast(msg, ms) {
      const el = document.getElementById('braviaToast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(braviaToastTimer);
      braviaToastTimer = setTimeout(() => el.classList.remove('show'), ms || 3400);
    }

    let navAudioCtx = null;
    function playNavTick() {
      if (!tvPrefs.navSounds) return;
      try {
        if (!navAudioCtx) navAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = navAudioCtx.createOscillator();
        const g = navAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, navAudioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(220, navAudioCtx.currentTime + 0.028);
        g.gain.setValueAtTime(0.035, navAudioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, navAudioCtx.currentTime + 0.032);
        osc.connect(g); g.connect(navAudioCtx.destination);
        osc.start(); osc.stop(navAudioCtx.currentTime + 0.035);
      } catch (e) {}
    }

    const sleepState = { minutes: 0, targetTs: 0, timerId: 0, warned: false };
    function setSleepTimer(mins) {
      clearInterval(sleepState.timerId);
      sleepState.timerId = 0;
      sleepState.minutes = mins;
      sleepState.warned = false;
      const dot = document.getElementById('topSleepDot');
      if (!mins) {
        sleepState.targetTs = 0;
        if (dot) dot.classList.remove('on');
        showToast('Sleep Timer Off');
        return;
      }
      sleepState.targetTs = Date.now() + mins * 60 * 1000;
      if (dot) dot.classList.add('on');
      showToast(`Sleep Timer set for ${mins} minutes`);
      sleepState.timerId = setInterval(() => {
        const rem = sleepState.targetTs - Date.now();
        if (rem <= 30000 && rem > 0 && !sleepState.warned) {
          sleepState.warned = true;
          showToast('TV sleeping in 30s — press any remote key to cancel', 8000);
        } else if (rem <= 0) {
          clearInterval(sleepState.timerId);
          sleepState.timerId = 0;
          sleepState.minutes = 0;
          sleepState.targetTs = 0;
          if (dot) dot.classList.remove('on');
          if (Bridge.triggerTvSleep) Bridge.triggerTvSleep();
        }
        if (controlCenter.open) renderControlCenter();
      }, 5000);
    }

    function sleepRemainingLabel() {
      if (!sleepState.targetTs) return 'Off';
      const mins = Math.max(1, Math.ceil((sleepState.targetTs - Date.now()) / 60000));
      return `${mins}m left`;
    }

    // APP_PKG_MAP is auto-derived above from STREAMING_REGISTRY (Top 35+ streaming apps + utilities).

    function tasteBadgeText() {
      const p = loadTasteProfile();
      const preview = [...p.likes.slice(0, 4)].join(' · ');
      return preview ? `Nova · ${preview}` : 'Nova · Private local profile';
    }

    function daypartGreeting() {
      const hr = new Date().getHours();
      if (hr >= 5 && hr < 12) return 'Good morning — what would you like to watch?';
      if (hr >= 12 && hr < 17) return 'Good afternoon — what are you in the mood for?';
      return 'Good evening — what would you like to watch tonight?';
    }

    let geminiState = {
      listening: false,
      thinking: false,
      speaking: false,
      ttsOn: true,
      hasLoadedInitialPicks: false,
      query: '',
      answer: daypartGreeting(),
      cards: [],
      status: tasteBadgeText()
    };

    function getGeminiNavItems() {
      const items = [];
      for (const c of geminiState.cards) items.push({ type: 'card', card: c });
      items.push({ type: 'mic' });
      items.push({ type: 'refresh' });
      items.push({ type: 'tts' });
      items.push({ type: 'art' });
      items.push({ type: 'history' });
      return items;
    }

    window.braviaOnGeminiSpeaking = function(active) {
      geminiState.speaking = !!active;
      if (state.overlayKind === 'gemini') renderOverlayBody();
    };

    function sendGeminiPrompt(prompt, voice) {
      if (!prompt || state.overlayKind!=='gemini')return;
      geminiState.listening=false;
      if(voice && /recommend|what (to|should .*?) watch|suggest|recom[i]?end|qué ver/i.test(prompt)){
        openOverlay('genres');return;
      }
      geminiState.thinking=true;
      geminiState.wasVoice=voice;
      lastDiscoverLabel=voice?'Recommended':String(prompt||'Trending Now');
      geminiState.cards=[];
      state.overlayIndex=0;
      renderOverlayBody();
      Bridge.askGemini(prompt,voice?'voice':'genre',++requestId);
    }
    function executeGeminiAction(res) {
      const target=String(res.target||'').toLowerCase(), app=APP_PKG_MAP[target];
      const pkg=app ? (findInstalledPkg(target) || app.pkg) : '';
      if(res.action==='open_hdmi1'){closeOverlay(); Bridge.openAppleTvBox();}
      else if(res.action==='art_mode') enterArtOnly();
      else if(pkg && (res.action==='open_app'||res.action==='agent_play')){
        closeOverlay();
        if(res.action==='agent_play')Bridge.requestHelp(pkg);
        else openProvider(pkg,app.name);
      }
    }
    window.braviaOpenGeminiVoice = function() {
      openOverlay('gemini', true);
    };

    window.braviaOnGeminiListening = function(active) {
      geminiState.listening = !!active;
      geminiState.status = active ? 'Listening…' : (geminiState.thinking ? 'Asking Gemini 4…' : tasteBadgeText());
      if (state.overlayKind === 'gemini') renderOverlayBody();
    };

    window.braviaOnGeminiPartial = function(text) {
      geminiState.query = text || '';
      if (state.overlayKind === 'gemini') renderOverlayBody();
    };

    window.braviaOnGeminiSpoken = function(text) {
      if(text && state.overlayKind==='gemini')sendGeminiPrompt(text,true);
    };

    window.braviaOnGeminiVoiceError = function(msg) {
      geminiState.listening = false;
      geminiState.status = tasteBadgeText();
      geminiState.answer = msg || 'Microphone unavailable — pick a quick prompt below.';
      if (state.overlayKind === 'gemini') renderOverlayBody();
    };

    // Text-free ambient art ONLY as offline emergency backdrop — NEVER another show's poster!
    const ABSTRACT_FALLBACKS = [
      { bg: 'art/u01_ceroker_perpetuo_socorro.jpg', thumb: 'art_thumbs/u01_ceroker_perpetuo_socorro.jpg' },
      { bg: 'art/u03_ceroker_felicidad_zorro.jpg', thumb: 'art_thumbs/u03_ceroker_felicidad_zorro.jpg' },
      { bg: 'art/u05_ceroker_cafe_color.jpg', thumb: 'art_thumbs/u05_ceroker_cafe_color.jpg' },
      { bg: 'art/u06_ceroker_camino_guerrero.jpg', thumb: 'art_thumbs/u06_ceroker_camino_guerrero.jpg' },
      { bg: 'art/u08_chicago_brick_mural.jpg', thumb: 'art_thumbs/u08_chicago_brick_mural.jpg' },
      { bg: 'art/u09_chicago_chromatic_wall.jpg', thumb: 'art_thumbs/u09_chicago_chromatic_wall.jpg' }
    ];

    // Keep JavaScript selections distinct from Android-confirmed playback.
    const CATALOG = DOCK_APPS.slice(1).flatMap(a => a.shows.map(s => ({
      ...s, appId:a.id==='appletvbox'?'appletv':a.id, targetPkg:a.pkg,
      platform:a.shortName, platformName:a.shortName
    })));
    const GENRES = ['Drama','Comedy','Sci-Fi','Mystery','Thriller','Fantasy','History','Action','Adventure','Trending Now','New Releases','Limited Series'];
    let cwLastSig='', cwItems=[], requestId=0;
    let liveTrendingItems=[], liveNovaItems=[], liveNovaLabel='', lastDiscoverLabel='', lastTrendingUpdatedAt=0;
    function isSafeArtPath(u){
      return typeof u==='string' && /^(trending_art\/[a-z0-9_]+\.jpg(\?v=\d+)?|data:image\/jpeg;base64,[\w+/=]+)$/.test(u);
    }
    function toHomeShelfShow(c){
      if(!c || !Object.hasOwnProperty.call(APP_PKG_MAP,c.appId) || typeof c.title!=='string' || !c.title.trim())return null;
      const info=APP_PKG_MAP[c.appId], m=match(c);
      const fallbackArt = m?.thumb || OFFICIAL_TILES[c.appId] || findAppBanner(c.appId) || '';
      const thumb=isSafeArtPath(c.thumbUrl)?c.thumbUrl:fallbackArt;
      const bg=isSafeArtPath(c.bgUrl)?c.bgUrl:(isSafeArtPath(c.thumbUrl)?c.thumbUrl:(m?.bg||fallbackArt));
      if(!thumb && !bg)return null;
      const ytId=/^[\w-]{11}$/.test(c.ytId||'')?c.ytId:(m?.ytId||'');
      const meta=String(c.metaLine||'').trim();
      const note=String(c.note||'').trim();
      const stats=meta || (note ? note.slice(0,68) : 'Trending Now');
      return {
        title:c.title.trim().slice(0,140),
        appId:c.appId,
        platform:info.name,
        platformName:info.name,
        targetPkg:findInstalledPkg(c.appId)||info.pkg,
        stats:stats.slice(0,145),
        bg,thumb,ytId,
        deepLink:m?.deepLink||'',
        trending:true
      };
    }
    const storageKey = () => 'bravia_opened_30_'+tvPrefs.profileId;
    function esc(v) {
      return String(v??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }
    function readRows(s) {
      try {
        const list = JSON.parse(s || '[]');
        if(Array.isArray(list)) return list.filter(r=>r && typeof r.title==='string' &&
          LocalPicks.norm(r.title) && Object.hasOwnProperty.call(APP_PKG_MAP,r.appId) && Number.isFinite(r.ts));
      } catch(e) {}
      return [];
    }
    function opened() {
      try {return readRows(localStorage.getItem(storageKey()));}catch(e){return [];}
    }
    function same(a,b){return a.appId===b.appId && LocalPicks.norm(a.title)===LocalPicks.norm(b.title);}
    function match(r){return CATALOG.find(c=>same(r,c));}
    function rememberSelection(r) {
      const row={appId:r.appId,title:r.title,ts:Date.now(),played:false,appOnly:!!r.appOnly};
      try {localStorage.setItem(storageKey(), JSON.stringify([row,...opened().filter(x=>!same(x,r))].slice(0,25)));}catch(e){}
    }
    function openProvider(pkg,name){
      const appId=PKG_TO_PROVIDER_ID[pkg] || Object.keys(APP_PKG_MAP).find(k=>APP_PKG_MAP[k].pkg===pkg);
      if(appId && !['nordvpn','playstore'].includes(appId) && (!Bridge.isInstalled || Bridge.isInstalled(pkg))){
        rememberSelection({appId,title:APP_PKG_MAP[appId].name,appOnly:true});
      }
      Bridge.launchApp(pkg,name);
    }
    function loadTasteProfile() {
      const defaults=activeProfileMeta().defaultLikes;
      try {
        const v = JSON.parse(localStorage.getItem('bravia_profiles_v25') || '{}')[tvPrefs.profileId];
        if(v) return {likes:Array.isArray(v.likes)?v.likes:defaults,dislikes:Array.isArray(v.dislikes)?v.dislikes:[]};
      }catch(e){}
      return {likes:defaults,dislikes:[]};
    }
    function decorate(row){
      const m=match(row), info=APP_PKG_MAP[row.appId];
      const banner=findAppBanner(row.appId);
      const pkg=findInstalledPkg(row.appId)||info.pkg;
      if(row.appOnly)return {...row,thumb:OFFICIAL_TILES[row.appId]||OFFICIAL_TILES[info.pkg]||banner||ABSTRACT_FALLBACKS[1].thumb,
        platform:info.name,stats:'App opened · No title shared'};
      const art=isSafeArtPath(row.thumb) ? row.thumb : '';
      const bgArt=isSafeArtPath(row.bg) ? row.bg : art;
      const yt=row.appId==='youtube' && /^[\w-]{11}$/.test(row.video||'');
      const link=yt?'https://www.youtube.com/watch?v='+row.video:m?.deepLink;
      const status=row.played?'Recently played':'Opened recently';
      return {appId:row.appId,title:row.title,ts:row.ts,played:row.played===true,recent:true,
        platform:info.name,platformName:info.name,targetPkg:pkg,
        thumb:art||m?.thumb||OFFICIAL_TILES[row.appId]||OFFICIAL_TILES[info.pkg]||banner||ABSTRACT_FALLBACKS[1].thumb,
        bg:bgArt||m?.bg||OFFICIAL_TILES[row.appId]||OFFICIAL_TILES[info.pkg]||banner||ABSTRACT_FALLBACKS[1].bg,
        progress:row.progress>0&&row.progress<100?Number(row.progress):0,
        stats:status+' · '+(link?'Open title':'Open '+info.name),deepLink:link,ytId:row.played?'':m?.ytId};
    }
    function loadContinueWatching(){
      const id=tvPrefs.profileId;
      let played=[];
      try {
        Bridge.selectProfile?.(id);
        played=readRows(Bridge.getLocalSessions?.(id)).filter(r=>r.played===true);
      }catch(e){}
      const selected=opened().filter(o=>!o.appOnly && !played.some(r=>same(o,r)));
      const named=played.concat(selected);
      const records=named.concat(opened().filter(o=>o.appOnly && !named.some(r=>r.appId===o.appId)));
      // A confirmed play always leads. Never infer progress from opening an app.
      cwItems=records.map(decorate);
      const prefs=loadTasteProfile();
      const localAll=LocalPicks.rank(CATALOG,records,prefs).picks.slice(0,6);
      const novaCross=[];
      if(liveTrendingItems.length){
        const seenPlat=new Set();
        for(const t of liveTrendingItems){
          if(!seenPlat.has(t.appId)){seenPlat.add(t.appId);novaCross.push(t);}
          if(novaCross.length>=6)break;
        }
        for(const t of liveTrendingItems){
          if(novaCross.length>=6)break;
          if(!novaCross.some(x=>same(x,t)))novaCross.push(t);
        }
      }
      for(const a of DOCK_APPS){
        if(a.id==='gemini_app'){
          a.brandHero=null;
          if(liveNovaItems.length){
            a.shortName='Nova · '+(liveNovaLabel||'Trending Now');
            a.shows=liveNovaItems.slice(0,6).map(c=>({...c,stats:c.platform+' · '+c.stats}));
          }else if(novaCross.length){
            a.shortName='Nova · Trending Now';
            a.shows=novaCross.map(c=>({...c,stats:c.platform+' · '+c.stats}));
          }else{
            a.shortName='Nova · Picked for You';
            a.shows=localAll.length?localAll.map(c=>({...c,stats:c.platform+' · '+c.stats})):cwItems.filter(c=>!c.appOnly).slice(0,6);
          }
          if(!a.shows.length)a.shows=CATALOG.slice(0,3);
          continue;
        }
        const provider=resolveProviderId(a);
        if(SHOW_SHELF_IDS.has(a.id) || SHOW_SHELF_IDS.has(provider)){
          a.brandHero=null;
          const {recent,picks}=provider ? LocalPicks.rank(CATALOG,records,prefs,provider) : {recent:[],picks:[]};
          const recentShows=recent.filter(r=>!r.appOnly).slice(0,4).map(decorate);
          const livePlat=provider ? liveTrendingItems.filter(t=>t.appId===provider && !recentShows.some(r=>same(r,t))) : [];
          const fallbackPicks=picks.filter(p=>!livePlat.some(t=>same(t,p)));
          a.shows=recentShows.concat(livePlat,fallbackPicks).slice(0,6);
          if(!a.shows.length && provider)a.shows=CATALOG.filter(c=>c.appId===provider);
          if(!a.shows.length)a.brandHero=resolveBrandHero(a);
        }else if(provider==='youtube'){
          const {recent}=LocalPicks.rank(CATALOG,records,prefs,'youtube');
          const recentShows=recent.filter(r=>!r.appOnly).slice(0,6).map(decorate);
          a.shows=recentShows;
          a.brandHero=recentShows.length ? null : resolveBrandHero(a);
        }else{
          // Non-show apps (Live News like ABC7 Chicago, Live Sports/TV, VPN like NordVPN, Music, Play Store, Games, Utilities)
          // render an Apple TV 4K Brand Hero stage — NEVER fake cross-platform TV recommendations.
          a.shows=[];
          a.brandHero=resolveBrandHero(a);
        }
      }
      state.cwIndex=Math.min(state.cwIndex,getCwRenderList().length-1);
      state.shelfIndex=Math.min(state.shelfIndex,Math.max(0,(DOCK_APPS[state.dockIndex]?.shows?.length||1)-1));
      lastMetaKey=lastShelfSig=cwLastSig='';
    }
    function getCwRenderList(){
      const a=state.zone==='lower'?getLowerApps()[state.lowerIndex]:null;
      const id=resolveProviderId(a);
      const filtered=cwItems.filter(c=>c.appId===id);
      const list=filtered.length?filtered:cwItems;
      if(list.length<=3)return list.concat(list.length<3?[{isAdd:true,title:'Discover by genre',sub:'Choose what to share'}]:[]);
      return [list[0],list[1],{isAdd:true,title:'All recent titles',sub:list.length+' on this TV'}];
    }
    function launchContinueWatchingItem(item){
      if(!item)return;
      if(item.isAdd){openOverlay(item.title==='All recent titles'?'recents':'genres');return;}
      const meta=APP_PKG_MAP[item.appId];
      if(!meta)return;
      const pkg=item.targetPkg || findInstalledPkg(item.appId) || meta.pkg;
      const link=match(item)?.deepLink || (item.appId==='youtube' && /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(item.deepLink||'') ? item.deepLink : '');
      if(link&&Bridge.launchShowDeepLink){
        if(!item.played) rememberSelection(item);
        Bridge.launchShowDeepLink(pkg,link,item.title);
      }else{
        // A generic launch does not establish which title the viewer played.
        openProvider(pkg,meta.name);
      }
    }
    function resetNova(){
      ++requestId;
      Object.assign(geminiState,{cards:[],answer:daypartGreeting(),thinking:false,query:'',listening:false,speaking:false,status:tasteBadgeText()});
    }
    window.braviaOnTrendingFeed=function(data){
      if(!data || !Array.isArray(data.items) || !data.items.length)return;
      const parsed=data.items.map(toHomeShelfShow).filter(Boolean);
      if(!parsed.length)return;
      const updated=Number(data.updatedAt)||0;
      if(updated>lastTrendingUpdatedAt){
        lastTrendingUpdatedAt=updated;
        liveNovaItems=[];
        liveNovaLabel='';
      }
      liveTrendingItems=parsed;
      loadContinueWatching();
      render();
    };
    window.braviaOnGeminiResult=function(res,serial){
      if(serial!==requestId || state.overlayKind!=='gemini')return;
      geminiState.thinking=false;
      geminiState.answer=String(res?.answer||'Nova is offline. Your local picks are still available.');
      const cards=Array.isArray(res?.cards)?res.cards:[];
      geminiState.cards=cards.filter(c=>c && Object.hasOwnProperty.call(APP_PKG_MAP,c.appId) && typeof c.title==='string')
        .slice(0,6).map(c=>({
          title:c.title.slice(0,140),
          platform:APP_PKG_MAP[c.appId].name,
          appId:c.appId,
          note:String(c.note||'').slice(0,150),
          metaLine:String(c.metaLine||'').slice(0,80),
          thumbUrl:isSafeArtPath(c.thumbUrl)?c.thumbUrl:'',
          bgUrl:isSafeArtPath(c.bgUrl)?c.bgUrl:'',
          ytId:/^[\w-]{11}$/.test(c.ytId||'')?c.ytId:'',
          fallbackThumb:match(c)?.thumb||OFFICIAL_TILES[c.appId]||''
        }));
      if(geminiState.cards.length){
        const mirrored=geminiState.cards.map(toHomeShelfShow).filter(Boolean);
        if(mirrored.length){
          liveNovaItems=mirrored;
          liveNovaLabel=lastDiscoverLabel||'Trending Now';
          loadContinueWatching();
        }
      }
      state.overlayIndex=0;
      renderOverlayBody();
      if(geminiState.wasVoice && res?.action && res.action!=='none')executeGeminiAction(res);
      else if(geminiState.wasVoice && geminiState.ttsOn && res?.answer) Bridge.speakText?.(res.answer,res.lang||'en');
    };
    /* ── PERSONAL ART SYNC FROM MAC MINI (~/BraviaArt) ── */
    let personalArtLoaded = false;
    window.braviaOnPersonalArt = function(data) {
      if (!data || !data.ok || !Array.isArray(data.items) || !data.items.length) return;
      let added = 0;
      for (const it of data.items) {
        const src = 'personal_art/' + encodeURIComponent(it.name);
        if (!ARTWORKS.some(a => a.src === src)) {
          ARTWORKS.push({
            src,
            thumb: src,
            title: it.title || it.name,
            style: 'Personal 4K Collection · Mac mini'
          });
          added++;
        }
      }
      if (added > 0) {
        personalArtLoaded = true;
        render();
      }
    };

    /* ── ZERO-FLASH PERSISTENT DOM RENDER ENGINE (NO INNERHTML TEARDOWN ON ARROWS) ── */
    let lastDockSig = '';
    let lastLowerSig = '';
    let lastShelfSig = '';
    let lastMetaKey = '';

    function ensurePersistentDom(lowerApps, app) {
      const dockSig = DOCK_APPS.map(appKey).join('|');
      if (dockSig !== lastDockSig) {
        lastDockSig = dockSig;
        document.getElementById('dockGrid').innerHTML = DOCK_APPS.map((a, i) => renderTileMarkup(a, false, 'data-dock-idx', i)).join('');
      }

      const lowerSig = lowerApps.map(appKey).join('|');
      if (lowerSig !== lastLowerSig) {
        lastLowerSig = lowerSig;
        document.getElementById('lowerGrid').innerHTML = lowerApps.map((a, i) => renderTileMarkup(a, false, 'data-lower-idx', i)).join('');
      }

      const cwList = getCwRenderList();
      const cwSig = cwList.map(c => [c.appId,c.title,c.ts,c.played,c.thumb||'',c.deepLink||''].join(':')).join('|');
      if (cwSig !== cwLastSig) {
        cwLastSig = cwSig;
        document.getElementById('cwGrid').innerHTML = cwList.map((c, i) => {
          if (c.isAdd) {
            return `
              <div class="cw-card" data-cw-idx="${i}" style="background:linear-gradient(145deg,rgba(255,255,255,0.06),rgba(14,20,34,0.75));border-style:dashed;border-color:rgba(255,255,255,0.24);">
                <div class="cw-thumb" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px;text-align:center;background:transparent;">
                  <div style="width:46px;height:46px;border-radius:50%;background:rgba(96,165,250,0.22);border:1px solid rgba(147,197,253,0.45);display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:300;color:#ffffff;">+</div>
                  <div class="cw-show-title" style="font-size:16px;">${c.title}</div>
                  <div class="cw-show-sub">${c.sub}</div>
                </div>
              </div>`;
          }
          return `
            <div class="cw-card" data-cw-idx="${i}">
              <div class="cw-thumb">
                <img src="${c.thumb}" alt="" decoding="async" />
                <div class="cw-thumb-grad"></div>
                <span class="cw-plat-badge">${c.platform}</span>
                <div class="cw-meta">
                  <div class="cw-show-title">${esc(c.title)}</div>
                  <div class="cw-show-sub">${esc(c.stats)}</div>
                  ${c.progress ? `<div class="cw-prog-track"><div class="cw-prog-fill" style="width:${c.progress}%"></div></div>` : ''}
                </div>
              </div>
            </div>`;
        }).join('');
      }

      const key = appKey(app);
      const hasShows = Array.isArray(app.shows) && app.shows.length > 0;
      const shelfSig = hasShows
        ? (key + '|shows|' + app.shows.map(s => s.title + ':' + (s.bg||s.thumb||'')).join(','))
        : (key + '|brand|' + (app.brandHero?.category || '') + '|' + (app.banner ? app.banner.length : 0));
      if (shelfSig !== lastShelfSig) {
        lastShelfSig = shelfSig;
        if (hasShows) {
          document.getElementById('shelfCards').innerHTML = app.shows.map((s, i) => {
            const heroImg = s.bg || s.thumb || '';
            const sub = s.recent
              ? (s.played ? 'Continue Watching' : 'Opened recently')
              : (app.id === 'gemini_app' ? (s.platformName || '') : '');
            return `
              <div class="shelf-card" data-shelf-idx="${i}">
                <div class="shelf-card-thumb"><img src="${heroImg}" alt="" /></div>
                <div class="shelf-card-meta">
                  <div class="shelf-card-caption">${esc(s.title)}</div>
                  ${sub ? `<div class="shelf-card-sub">${esc(sub)}</div>` : ''}
                </div>
              </div>`;
          }).join('');
        } else {
          const hero = app.brandHero || resolveBrandHero(app);
          const { tileCls, tileInner } = renderTileContent(app, true);
          document.getElementById('shelfCards').innerHTML = `
            <div class="brand-hero-wrap">
              <div class="brand-hero-stage" style="--bh-glow-a:${hero.glowA};--bh-glow-b:${hero.glowB};">
                <div class="brand-hero-tile ${tileCls}">${tileInner}</div>
                <div class="brand-hero-copy">
                  <span class="brand-hero-eyebrow">${esc(hero.category)}</span>
                  <h2 class="brand-hero-title">${esc(app.name)}</h2>
                  <p class="brand-hero-tagline">${esc(hero.tagline)}</p>
                  <span class="brand-hero-cta">Press OK to open</span>
                </div>
              </div>
            </div>`;
        }
      }
    }

    function render() {
      const st = document.getElementById('stage');
      const canvas = document.getElementById('scrollCanvas');
      const lowerApps = getLowerApps();
      const isLower = state.zone === 'lower' || state.zone === 'continue' || state.zone === 'weather';
      st.classList.toggle('scrolled', isLower);

      state.lowerIndex=Math.min(state.lowerIndex,lowerApps.length-1);
      const app = DOCK_APPS[state.dockIndex];
      const hasShows = Array.isArray(app.shows) && app.shows.length > 0;
      if (!hasShows && state.zone === 'shelf') state.zone = 'dock';
      const show = hasShows ? (app.shows[state.shelfIndex] || app.shows[0]) : null;
      ensurePersistentDom(lowerApps, app);

      if (isRealTv) {
        const appRows = Math.max(1, Math.ceil(lowerApps.length / 6));
        if (state.zone === 'weather') {
          const shiftPx = 560 + (appRows - 1) * 235 + 365 + 245;
          canvas.style.transform = `translateY(-${shiftPx}px)`;
        } else if (state.zone === 'continue') {
          const shiftPx = 560 + (appRows - 1) * 235 + 285;
          canvas.style.transform = `translateY(-${shiftPx}px)`;
        } else if (state.zone === 'lower') {
          const row = Math.floor(state.lowerIndex / 6);
          const shiftPx = 560 + row * 235;
          canvas.style.transform = `translateY(-${shiftPx}px)`;
        } else {
          canvas.style.transform = 'translateY(0)';
        }
      }

      const noModal = !state.overlayKind && !state.artOnly && !weatherFull.open && !controlCenter.open;
      st.classList.toggle('top-active', noModal && state.zone === 'top');
      const isBrandHero = !hasShows && !!app.brandHero;
      st.classList.toggle('brand-hero-mode', isBrandHero && !state.artOnly && !weatherFull.open);
      if (isBrandHero) {
        const bhBg = document.getElementById('brandHeroBg');
        if (bhBg) {
          bhBg.style.setProperty('--bh-glow-a', app.brandHero.glowA);
          bhBg.style.setProperty('--bh-glow-b', app.brandHero.glowB);
          bhBg.style.setProperty('--bh-base', app.brandHero.base);
        }
      }
      const wCard = document.getElementById('weatherCard');
      if (wCard) wCard.classList.toggle('focused', noModal && state.zone === 'weather');
      if (window.updateWeatherAnimState) window.updateWeatherAnimState();

      const prof = activeProfileMeta();
      const avEl = document.getElementById('topProfileAvatar');
      if (avEl) avEl.textContent = prof.avatar;
      const cwHead = document.getElementById('cwHeading');
      if(cwHead)cwHead.textContent='Recent activity · '+prof.label;
      document.getElementById('top-1').classList.toggle('active', state.videoEnabled);
      for (let i = 0; i < TOP_COUNT; i++) {
        const btn = document.getElementById(`top-${i}`);
        if (btn) btn.classList.toggle('focused', noModal && state.zone === 'top' && state.topIndex === i);
      }
      const hintEl = document.getElementById('topHintTag');
      if (noModal && state.zone === 'top') {
        hintEl.textContent = TOP_LABELS()[state.topIndex] || '';
        hintEl.classList.add('show');
      } else {
        hintEl.classList.remove('show');
      }

      if (!state.artOnly && !weatherFull.open) {
        clearTimeout(heroTimer);
        if (show) {
          if(!state.currentBgSrc) setBackdrop(show.bg,show.thumb);
          else if(show.bg!==state.currentBgSrc) {
            // Keep the D-pad responsive during fast repeats.
            heroTimer=setTimeout(()=>{if(!state.artOnly&&!weatherFull.open)setBackdrop(show.bg,show.thumb);},110);
          }
        }
      }
      if (noModal && state.zone === 'shelf' && state.videoEnabled && show && show.ytId && !show.played) {
        scheduleTrailer(show.ytId);
      } else {
        stopVideo();
      }

      const hasRecent = hasShows && app.shows.some(s => s.recent);
      const sectionLabel = !hasShows
        ? ''
        : (app.id === 'gemini_app'
            ? (liveNovaLabel ? liveNovaLabel : (liveTrendingItems.length ? 'Trending Now' : 'Picked for You'))
            : (hasRecent ? 'Continue Watching' : (app.shows.some(s => s.trending) ? 'Trending on ' + (app.shortName || app.name) : (app.shortName || app.name))));
      const metaKey = appKey(app) + '|' + sectionLabel;
      if (metaKey !== lastMetaKey) {
        lastMetaKey = metaKey;
        document.getElementById('showMeta').innerHTML = `<h2 class="shelf-section-title">${esc(sectionLabel)}</h2>`;
      }

      const shelfEl = document.getElementById('shelfCards');
      const counterEl = document.getElementById('shelfCounter');
      const showCount = hasShows ? app.shows.length : 0;
      if (counterEl) counterEl.textContent = '';
      const maxShift = Math.max(0, showCount - 2);
      const shiftCols = hasShows ? Math.min(maxShift, Math.max(0, state.shelfIndex)) : 0;
      shelfEl.style.transform = `translateX(-${shiftCols * 782}px)`;

      // ZERO-FLASH FOCUS TOGGLES ONLY (NO DOM RECREATION!)
      if (hasShows) {
        const shelfNodes = shelfEl.children;
        for (let i = 0; i < shelfNodes.length; i++) {
          shelfNodes[i].classList.toggle('focused', noModal && state.zone === 'shelf' && state.shelfIndex === i);
          shelfNodes[i].classList.toggle('active', state.shelfIndex === i);
        }
      }

      const dockNodes = document.getElementById('dockGrid').children;
      for (let i = 0; i < dockNodes.length; i++) {
        const isFoc = noModal && state.zone === 'dock' && state.dockIndex === i;
        dockNodes[i].classList.toggle('focused', isFoc);
        dockNodes[i].classList.toggle('moving', moveMode.active && isFoc);
      }

      const lowerNodes = document.getElementById('lowerGrid').children;
      for (let i = 0; i < lowerNodes.length; i++) {
        const isFoc = noModal && state.zone === 'lower' && state.lowerIndex === i;
        lowerNodes[i].classList.toggle('focused', isFoc);
        lowerNodes[i].classList.toggle('moving', moveMode.active && isFoc);
      }

      st.classList.toggle('move-mode', moveMode.active && noModal);
      if (moveMode.active && noModal) {
        const held = state.zone === 'dock' ? DOCK_APPS[state.dockIndex] : lowerApps[state.lowerIndex];
        const mb = document.getElementById('moveBanner');
        if (mb && held) {
          mb.textContent = `Moving ${held.shortName || held.name} · Arrows to move · OK to place · Back done`;
        }
      }

      const cwNodes = document.getElementById('cwGrid').children;
      for (let i = 0; i < cwNodes.length; i++) {
        cwNodes[i].classList.toggle('focused', noModal && state.zone === 'continue' && state.cwIndex === i);
      }

      document.getElementById('lowerCount').textContent = `${lowerApps.length} apps · ${ARTWORKS.length} street art murals`;
    }

    /* ── APPLE tvOS 26 FLOATING LIQUID GLASS CONTROL CENTER ── */
    const CC_ICONS = {
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
      users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
      frame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-8 9"/></svg>',
      sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
      audio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
      sky: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
      hdmi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="2.5"/><path d="M8 21h8M12 18v3"/></svg>',
      sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
      spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
      gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
      move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg>',
      reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/></svg>'
    };

    const controlCenter = { open: false, row: 0, col: 0 };
    const CC_ROWS = [
      {
        kind: 'profiles',
        label: 'Household Profile',
        icon: 'users',
        badge: () => activeProfileMeta().label,
        items: () => PROFILE_DEFS.map((p, idx) => ({
          title: p.label,
          avatar: p.avatar,
          avIdx: idx,
          sub: p.id === 'together' ? 'Shared' : 'Personal',
          active: tvPrefs.profileId === p.id,
          run: () => {
            tvPrefs.profileId = p.id;
            saveTvPrefs();
            showToast(`Switched profile to ${p.label}`);
            resetNova();
            state.shelfIndex=state.cwIndex=0;
            loadContinueWatching();
            render();
          }
        }))
      },
      {
        kind: 'sleep',
        label: 'Sleep Timer',
        icon: 'moon',
        badge: () => sleepState.minutes ? sleepRemainingLabel() : 'Off',
        badgeOn: () => !!sleepState.minutes,
        items: () => [
          { title: 'Off', sub: sleepState.minutes ? 'Cancel' : 'Active', active: !sleepState.minutes, run: () => setSleepTimer(0) },
          { title: '15m', sub: sleepState.minutes === 15 ? sleepRemainingLabel() : 'Quick', active: sleepState.minutes === 15, run: () => setSleepTimer(15) },
          { title: '30m', sub: sleepState.minutes === 30 ? sleepRemainingLabel() : 'Episode', active: sleepState.minutes === 30, run: () => setSleepTimer(30) },
          { title: '60m', sub: sleepState.minutes === 60 ? sleepRemainingLabel() : 'Movie', active: sleepState.minutes === 60, run: () => setSleepTimer(60) }
        ]
      },
      {
        kind: 'ambient',
        label: 'Ambient Screensaver',
        icon: 'frame',
        badge: () => tvPrefs.ambientMode === 'sky' ? 'Live Sky' : 'Street Art',
        items: () => [
          { title: '4K Street Art', sub: `${ARTWORKS.length} curated murals`, ambCls: 'amb-art', active: tvPrefs.ambientMode === 'art', run: () => { tvPrefs.ambientMode = 'art'; saveTvPrefs(); showToast('Ambient mode: 4K Street Art'); } },
          { title: 'Live Chicago Sky', sub: `${weatherState.temp}° Living Window`, ambCls: 'amb-sky', active: tvPrefs.ambientMode === 'sky', run: () => { tvPrefs.ambientMode = 'sky'; saveTvPrefs(); showToast('Ambient mode: Live Chicago Sky'); } }
        ]
      },
      {
        kind: 'controls',
        label: 'Living Room Controls',
        icon: 'sliders',
        badge: () => '',
        items: () => [
          { title: 'AirPods & Audio', sub: 'Bluetooth devices', icon: 'audio', tintBg: 'rgba(56,189,248,0.18)', tintFg: '#7dd3fc', tintSolid: '#0284c7', active: false, run: () => { closeControlCenter(); if (Bridge.openBluetoothSettings) Bridge.openBluetoothSettings(); } },
          { title: 'Interactive Sky', sub: `${weatherState.temp}° Chicago`, icon: 'sky', tintBg: 'rgba(251,191,36,0.18)', tintFg: '#fde68a', tintSolid: '#d97706', active: false, run: () => { closeControlCenter(); openWeatherFull(false); } },
          { title: 'HDMI Inputs', sub: 'Apple TV 4K · HDMI 1', icon: 'hdmi', tintBg: 'rgba(99,102,241,0.20)', tintFg: '#a5b4fc', tintSolid: '#4f46e5', active: false, run: () => { closeControlCenter(); openOverlay('hdmi'); } },
          { title: 'Nav Sound', sub: tvPrefs.navSounds ? 'Soft click on' : 'Muted', icon: 'sound', tintBg: 'rgba(52,211,153,0.18)', tintFg: '#6ee7b7', tintSolid: '#059669', active: tvPrefs.navSounds, run: () => { tvPrefs.navSounds = !tvPrefs.navSounds; saveTvPrefs(); if (tvPrefs.navSounds) playNavTick(); showToast(tvPrefs.navSounds ? 'Soft navigation sound on' : 'Navigation sound off'); } },
          { title: 'Start Ambient', sub: tvPrefs.ambientMode === 'sky' ? 'Live Sky now' : 'Gallery wall now', icon: 'spark', tintBg: 'rgba(168,85,247,0.20)', tintFg: '#d8b4fe', tintSolid: '#7c3aed', active: false, run: () => { closeControlCenter(); enterAmbientMode(); } },
          { title: 'TV Settings', sub: 'Sony Bravia', icon: 'gear', tintBg: 'rgba(148,163,184,0.18)', tintFg: '#cbd5e1', tintSolid: '#475569', active: false, run: () => { closeControlCenter(); Bridge.openSettings(); } },
          { title: 'Rearrange Apps', sub: 'Move Dock & Rows', icon: 'move', tintBg: 'rgba(45,212,191,0.18)', tintFg: '#5eead4', tintSolid: '#0d9488', active: moveMode.active, run: () => { closeControlCenter(); enterMoveMode(true); } },
          { title: 'Reset Layout', sub: 'Default Dock order', icon: 'reset', tintBg: 'rgba(251,113,133,0.16)', tintFg: '#fda4af', tintSolid: '#e11d48', active: false, run: () => { closeControlCenter(); resetAppOrder(); } }
        ]
      }
    ];

    function openControlCenter() {
      closeOverlay();
      controlCenter.open = true;
      controlCenter.row = 0;
      controlCenter.col = Math.max(0, PROFILE_DEFS.findIndex(p => p.id === tvPrefs.profileId));
      document.getElementById('controlCenter').classList.add('open');
      render();
      renderControlCenter();
      window.updateWeatherAnimState && window.updateWeatherAnimState();
    }

    function closeControlCenter() {
      controlCenter.open = false;
      document.getElementById('controlCenter').classList.remove('open');
      render();
      resetIdleTimer();
    }

    function renderControlCenter() {
      const ck = document.getElementById('ccClock');
      const liveClk = document.getElementById('clock');
      if (ck && liveClk) ck.textContent = liveClk.textContent;
      const dtEl = document.getElementById('ccDate');
      if (dtEl) {
        const dStr = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        dtEl.textContent = `${dStr} · Sony Bravia`;
      }
      const wcEl = document.getElementById('ccWeatherChip');
      if (wcEl) {
        wcEl.innerHTML = `${weatherSvgIcon(weatherState.code, weatherState.isDay)}<span class="cc-weather-temp">${weatherState.temp}°</span><span class="cc-weather-city">Chicago</span>`;
      }
      const body = document.getElementById('ccBody');
      body.innerHTML = CC_ROWS.map((sec, rIdx) => {
        const items = sec.items();
        const badgeText = sec.badge ? sec.badge() : '';
        const badgeOn = sec.badgeOn ? sec.badgeOn() : false;
        let inner = '';
        if (sec.kind === 'profiles') {
          inner = `<div class="cc-row-profiles">${items.map((it, cIdx) => {
            const isFoc = controlCenter.row === rIdx && controlCenter.col === cIdx;
            return `<div class="cc-profile-card${it.active ? ' active' : ''}${isFoc ? ' focused' : ''}">
              <span class="cc-active-dot">${CC_ICONS.check}</span>
              <div class="cc-avatar av-${it.avIdx}">${esc(it.avatar)}</div>
              <span class="cc-profile-name">${esc(it.title)}</span>
              <span class="cc-profile-sub">${esc(it.sub)}</span>
            </div>`;
          }).join('')}</div>`;
        } else if (sec.kind === 'sleep') {
          inner = `<div class="cc-sleep-rail">${items.map((it, cIdx) => {
            const isFoc = controlCenter.row === rIdx && controlCenter.col === cIdx;
            return `<div class="cc-sleep-seg${it.active ? ' active' : ''}${isFoc ? ' focused' : ''}">
              <span class="cc-sleep-val">${esc(it.title)}</span>
              <span class="cc-sleep-sub">${esc(it.sub)}</span>
            </div>`;
          }).join('')}</div>`;
        } else if (sec.kind === 'ambient') {
          inner = `<div class="cc-row-ambient">${items.map((it, cIdx) => {
            const isFoc = controlCenter.row === rIdx && controlCenter.col === cIdx;
            return `<div class="cc-ambient-card ${it.ambCls}${it.active ? ' active' : ''}${isFoc ? ' focused' : ''}">
              <span class="cc-active-dot">${CC_ICONS.check}</span>
              <span class="cc-ambient-title">${esc(it.title)}</span>
              <span class="cc-ambient-sub">${esc(it.sub)}</span>
            </div>`;
          }).join('')}</div>`;
        } else {
          inner = `<div class="cc-row-controls">${items.map((it, cIdx) => {
            const isFoc = controlCenter.row === rIdx && controlCenter.col === cIdx;
            return `<div class="cc-tile${it.active ? ' active' : ''}${isFoc ? ' focused' : ''}" style="--cc-tint-bg:${it.tintBg};--cc-tint-fg:${it.tintFg};--cc-tint-solid:${it.tintSolid};">
              <span class="cc-icon-medallion">${CC_ICONS[it.icon] || ''}</span>
              <span class="cc-tile-text">
                <span class="cc-tile-title">${esc(it.title)}</span>
                <span class="cc-tile-sub">${esc(it.sub)}</span>
              </span>
            </div>`;
          }).join('')}</div>`;
        }
        return `
          <div class="cc-section">
            <div class="cc-sec-head">
              <span class="cc-sec-label">${CC_ICONS[sec.icon] || ''}${esc(sec.label)}</span>
              ${badgeText ? `<span class="cc-sec-badge${badgeOn ? ' on' : ''}">${esc(badgeText)}</span>` : ''}
            </div>
            ${inner}
          </div>`;
      }).join('');
    }

    function handleControlCenterKey(key) {
      if (key === 'Escape' || key === 'ControlCenter') { closeControlCenter(); return; }
      const curItems = CC_ROWS[controlCenter.row].items();
      if (key === 'ArrowRight') {
        controlCenter.col = (controlCenter.col + 1) % curItems.length;
      } else if (key === 'ArrowLeft') {
        controlCenter.col = (controlCenter.col - 1 + curItems.length) % curItems.length;
      } else if (key === 'ArrowDown') {
        if (controlCenter.row === 3 && controlCenter.col + 2 < curItems.length) {
          controlCenter.col += 2;
        } else if (controlCenter.row < CC_ROWS.length - 1) {
          controlCenter.row++;
          controlCenter.col = Math.min(controlCenter.col, CC_ROWS[controlCenter.row].items().length - 1);
        }
      } else if (key === 'ArrowUp') {
        if (controlCenter.row === 3 && controlCenter.col >= 2) {
          controlCenter.col -= 2;
        } else if (controlCenter.row > 0) {
          controlCenter.row--;
          controlCenter.col = Math.min(controlCenter.col, CC_ROWS[controlCenter.row].items().length - 1);
        }
      } else if (key === 'Enter') {
        const picked = curItems[controlCenter.col];
        if (picked && picked.run) picked.run();
      }
      if (controlCenter.open) renderControlCenter();
    }

    function renderOverlayBody() {
      const body = document.getElementById('overlayBody');
      if (state.overlayKind === 'gemini') {
        state.overlayItems = getGeminiNavItems();
        if (state.overlayIndex >= state.overlayItems.length) state.overlayIndex = 0;

        const cardCount = geminiState.cards.length;
        const pillsOffset = cardCount;
        const focusedItem = state.overlayItems[state.overlayIndex];
        const focusedCard = (focusedItem && focusedItem.type === 'card') ? focusedItem.card : null;

        // Clean spoken headline: live speech while listening, focused show reason while browsing posters, or Gemini's reply
        let mainLine = geminiState.answer || 'How can I help?';
        let subLine = '';
        if (geminiState.listening) {
          mainLine = geminiState.query ? `“${geminiState.query}”` : 'Listening…';
          subLine = 'Ask for a mood, show, app, or Art Mode';
        } else if (geminiState.thinking) {
          mainLine = 'Finding the best picks for you…';
          subLine = 'Your viewing history stays on this TV';
        } else if (focusedCard) {
          mainLine = `${focusedCard.title} — ${focusedCard.note || 'Picked for you'}`;
          subLine = `${focusedCard.platform || 'Streaming'}${focusedCard.metaLine ? ' · ' + focusedCard.metaLine : ''} · Press OK to open`;
        }

        const visiblePosters = 5;
        const maxShift = Math.max(0, cardCount - visiblePosters);
        const activePosterIdx = focusedCard ? state.overlayIndex : 0;
        const shiftCols = cardCount > visiblePosters
          ? Math.min(maxShift, Math.max(0, activePosterIdx - (visiblePosters - 2)))
          : 0;

        const railHtml = cardCount ? `
          <div class="voice-rail-wrap">
            <div class="voice-rail ${cardCount > visiblePosters ? 'scroll-left' : ''}" style="transform:translateX(-${shiftCols * 300}px)">
              ${geminiState.cards.map((c, idx) => {
                const abs = ABSTRACT_FALLBACKS[idx % ABSTRACT_FALLBACKS.length];
                const artSrc = c.thumbUrl || c.bgUrl || c.fallbackThumb || OFFICIAL_TILES[c.appId] || abs.thumb;
                const artFb = c.fallbackThumb || OFFICIAL_TILES[c.appId] || abs.thumb;
                return `
                  <div class="voice-poster ${state.overlayIndex === idx ? 'focused' : ''}" data-ov-idx="${idx}">
                    <div class="voice-poster-img">
                      <img src="${artSrc}" alt="" />
                      <span class="voice-poster-pill">${esc(c.platform)}</span>
                    </div>
                    <div class="voice-poster-title">${esc(c.title)}</div>
                    <div class="voice-poster-meta">${esc(c.platform)}</div>
                  </div>`;
              }).join('')}
            </div>
          </div>` : '';

        const orbStateCls = geminiState.listening ? 'listening' : (geminiState.speaking ? 'speaking' : (geminiState.thinking ? 'thinking' : ''));
        const wavesActive = geminiState.listening || geminiState.speaking || geminiState.thinking;

        body.innerHTML = `
          <div class="voice-stage">
            ${railHtml}
            <div class="voice-core">
              <div class="voice-caption">${esc(mainLine)}</div>
              <div class="voice-subcaption">${esc(subLine || 'Local picks · Use Discover for new suggestions from Gemini')}</div>
              <div class="voice-orb-row">
                <div class="voice-waves ${wavesActive ? 'active' : ''}">
                  <span class="voice-wave-bar"></span>
                  <span class="voice-wave-bar"></span>
                  <span class="voice-wave-bar"></span>
                  <span class="voice-wave-bar"></span>
                  <span class="voice-wave-bar"></span>
                </div>
                <div class="voice-orb ${orbStateCls}" aria-hidden="true">
                  <img src="tv_tiles/nova_orb.png" alt="Nova" />
                </div>
                <div class="voice-waves ${wavesActive ? 'active' : ''}">
                  <span class="voice-wave-bar"></span>
                  <span class="voice-wave-bar"></span>
                  <span class="voice-wave-bar"></span>
                  <span class="voice-wave-bar"></span>
                  <span class="voice-wave-bar"></span>
                </div>
              </div>
              <div class="voice-pills">
                <div class="voice-pill-btn ${state.overlayIndex === pillsOffset ? 'focused' : ''} ${geminiState.listening ? 'listening' : ''}" data-ov-idx="${pillsOffset}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
                  <span>${geminiState.listening ? 'Listening…' : 'Speak'}</span>
                </div>
                <div class="voice-pill-btn ${state.overlayIndex === pillsOffset + 1 ? 'focused' : ''}" data-ov-idx="${pillsOffset + 1}">
                  <span>Discover by genre</span>
                </div>
                <div class="voice-pill-btn ${state.overlayIndex === pillsOffset + 2 ? 'focused' : ''}" data-ov-idx="${pillsOffset + 2}">
                  <span>${geminiState.ttsOn ? 'Voice On' : 'Muted'}</span>
                </div>
                <div class="voice-pill-btn ${state.overlayIndex === pillsOffset + 3 ? 'focused' : ''}" data-ov-idx="${pillsOffset + 3}">
                  <span>Art Mode</span>
                </div>
                <div class="voice-pill-btn ${state.overlayIndex===pillsOffset+4?'focused':''}" data-ov-idx="${pillsOffset+4}">
                  <span>History</span>
                </div>
              </div>
            </div>
          </div>`;
      } else if (['hdmi','genres','recents','clear'].includes(state.overlayKind)) {
        body.innerHTML = `<div class="sheet-grid recent-grid">${state.overlayItems.map((it, i) => `
          <div class="sheet-item ${state.overlayIndex === i ? 'focused' : ''}" data-ov-idx="${i}">
            ${esc(it.name || it.title)}
            <div class="sheet-item-sub">${esc(it.stats || (state.overlayKind==='genres'?'Trending now · Live search':'HDMI Input'))}</div>
          </div>`).join('')}</div>`;
      } else if (state.overlayKind === 'obras') {
        body.innerHTML = `<div class="sheet-grid art-grid">${ARTWORKS.map((art, i) => `
          <div class="sheet-art-card ${state.overlayIndex === i ? 'focused' : ''}" data-ov-idx="${i}">
            <div class="sheet-art-thumb"><img src="${art.thumb}" alt="${esc(art.title)}" /></div>
            <div class="sheet-art-meta">
              <div class="sheet-art-title">${esc(art.title)}</div>
              <div class="sheet-art-credit">${art.style}</div>
            </div>
          </div>`).join('')}</div>`;
      }
      if(state.overlayKind==='recents')body.querySelector('.focused')?.scrollIntoView({block:'nearest'});
    }

    function openOverlay(kind, autoVoice) {

      if(state.overlayKind==='gemini' && kind!=='gemini')Bridge.stopSpeaking?.();
      state.overlayKind = kind;
      state.overlayIndex = 0;
      clearTimeout(idleTimer);
      const ov = document.getElementById('overlay');
      const sheet = document.getElementById('overlaySheet');
      ov.classList.toggle('gemini-voice-mode', kind === 'gemini');
      sheet.classList.toggle('gemini-app-mode', kind === 'gemini');

      if (kind === 'gemini') {
        geminiState.status = tasteBadgeText();
        state.overlayItems = getGeminiNavItems();
        state.overlayIndex = (autoVoice || !geminiState.cards.length) ? geminiState.cards.length : 0;
        renderOverlayBody();
        ov.classList.add('open');
        render();
        if (autoVoice && Bridge.startGeminiVoice) {
          geminiState.status = 'Listening…';
          renderOverlayBody();
          Bridge.startGeminiVoice();
        }
        return;
      } else if(kind==='clear'){
        state.overlayItems=[{name:'Cancel',stats:'Keep history'},{name:'Clear this profile',stats:'Remove recent activity on this TV',remove:true}];
        document.getElementById('overlayTitle').textContent='Clear history for '+activeProfileMeta().label+'?';
        document.getElementById('overlaySub').textContent='Other profiles and streaming apps will keep their history.';
      } else if (kind==='genres'||kind==='recents') {
        const genres=kind==='genres';
        if(geminiState.listening) Bridge.stopGeminiVoice?.();
        resetNova();
        state.overlayItems=genres ? GENRES.map(name=>({name})) : cwItems.map(c=>({...c,stats:c.platform+' · '+c.stats}));
        document.getElementById('overlayTitle').textContent=genres?'Discover by genre':'Recent activity · '+activeProfileMeta().label;
        document.getElementById('overlaySub').textContent=genres?'OK searches what is trending right now. History stays on this TV.':'Select a title to open it in the app.';
      } else if (kind === 'hdmi') {
        const list = JSON.parse(Bridge.getHdmiInputsJson() || '[]');
        if (!list.length) {
          state.overlayKind = null;
          Bridge.openInputs();
          return;
        }
        state.overlayItems = list;
        document.getElementById('overlayTitle').textContent = 'HDMI Inputs';
        document.getElementById('overlaySub').textContent = 'Select an input';
      } else if (kind === 'obras') {
        state.overlayItems = ARTWORKS;
        state.overlayIndex = state.artIndex;
        document.getElementById('overlayTitle').textContent = '4K Street Art Gallery';
        document.getElementById('overlaySub').textContent = `${ARTWORKS.length} murals · Press OK for full screen`;
      }
      renderOverlayBody();
      document.getElementById('overlay').classList.add('open');
      render();
    }

    function closeOverlay() {
      if (state.overlayKind === 'gemini') {
        resetNova();
        geminiState.speaking = false;
        if (Bridge.stopGeminiVoice) Bridge.stopGeminiVoice();
        if (Bridge.stopSpeaking) Bridge.stopSpeaking();
      }
      state.overlayKind = null;
      document.getElementById('overlay').classList.remove('open', 'gemini-voice-mode');
      render();
      resetIdleTimer();
    }

    function activateTop(i) {
      if (i === 0) { openOverlay('gemini', false); return; }
      if (i === 1) {
        state.videoEnabled = !state.videoEnabled;
        if (!state.videoEnabled) stopVideo();
        showToast(state.videoEnabled ? 'Trailer previews On' : 'Trailer previews Off');
        render();
        return;
      }
      if (i === 2) { enterAmbientMode(); return; }
      if (i === 3) { openOverlay('obras'); return; }
      if (i === 4) { openOverlay('hdmi'); return; }
      if (i === 5) { openWeatherFull(false); return; }
      if (i === 6) { openControlCenter(); return; }
    }

    function handleKey(key) {
      if (sleepState.warned && sleepState.minutes) {
        setSleepTimer(0);
      }
      if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
        playNavTick();
      }
      if (state.artOnly) {
        if (key === 'ArrowRight') { showArtPiece(state.artIndex + 1); return; }
        if (key === 'ArrowLeft') { showArtPiece(state.artIndex - 1); return; }
        if (key === 'Enter') {
          state.artFramed = !state.artFramed;
          document.getElementById('stage').classList.toggle('framed', state.artFramed);
          flashPurePlaque();
          return;
        }
        exitArtOnly();
        return;
      }

      resetIdleTimer();
      if (key === 'ControlCenter') {
        if (moveMode.active) exitMoveMode();
        if (weatherFull && weatherFull.open) closeWeatherFull();
        if (controlCenter.open) closeControlCenter();
        else openControlCenter();
        return;
      }
      if (key === 'Art') {
        if (moveMode.active) exitMoveMode();
        if (controlCenter.open) closeControlCenter();
        if (weatherFull && weatherFull.open) closeWeatherFull();
        enterAmbientMode();
        return;
      }
      if (key === 'Gemini') {
        if (moveMode.active) exitMoveMode();
        if (controlCenter.open) closeControlCenter();
        if (weatherFull && weatherFull.open) closeWeatherFull();
        openOverlay('gemini', false);
        return;
      }
      if (key === 'GeminiVoice') {
        if (moveMode.active) exitMoveMode();
        if (controlCenter.open) closeControlCenter();
        if (weatherFull && weatherFull.open) closeWeatherFull();
        openOverlay('gemini', true);
        return;
      }

      if (controlCenter && controlCenter.open) {
        handleControlCenterKey(key);
        return;
      }

      if (weatherFull && weatherFull.open) {
        handleWeatherFullKey(key);
        return;
      }

      if (state.overlayKind) {
        if (key === 'Escape') { closeOverlay(); return; }
        const n = state.overlayItems.length;
        if (!n) return;
        if (state.overlayKind === 'gemini') {
          const cardCount = geminiState.cards.length;
          const onCards = state.overlayIndex < cardCount;
          if (key === 'ArrowRight') {
            if (onCards) state.overlayIndex = (state.overlayIndex + 1) % cardCount;
            else state.overlayIndex = cardCount + ((state.overlayIndex - cardCount + 1) % (n - cardCount));
          } else if (key === 'ArrowLeft') {
            if (onCards) state.overlayIndex = (state.overlayIndex - 1 + cardCount) % cardCount;
            else state.overlayIndex = cardCount + ((state.overlayIndex - cardCount - 1 + (n - cardCount)) % (n - cardCount));
          } else if (key === 'ArrowDown' && onCards) {
            state.overlayIndex = cardCount; // Drop straight to Speak pill
          } else if (key === 'ArrowUp' && !onCards && cardCount > 0) {
            state.overlayIndex = 0; // Jump cleanly up to floating poster rail
          }
        } else {
          const cols = state.overlayKind === 'obras' ? 4 : 3;
          if (key === 'ArrowRight') state.overlayIndex = (state.overlayIndex + 1) % n;
          else if (key === 'ArrowLeft') state.overlayIndex = (state.overlayIndex - 1 + n) % n;
          else if (key === 'ArrowDown') state.overlayIndex = Math.min(n - 1, state.overlayIndex + cols);
          else if (key === 'ArrowUp') state.overlayIndex = Math.max(0, state.overlayIndex - cols);
        }
        if (key === 'Enter') {
          const picked = state.overlayItems[state.overlayIndex];
          const k = state.overlayKind;
          if (k === 'gemini' && picked) {
            if (picked.type === 'mic') {
              if (geminiState.listening) {
                geminiState.listening = false;
                if (Bridge.stopGeminiVoice) Bridge.stopGeminiVoice();
              } else {
                geminiState.status = 'Listening…';
                if (Bridge.startGeminiVoice) Bridge.startGeminiVoice();
              }
              renderOverlayBody();
            } else if (picked.type === 'refresh') {
              openOverlay('genres');
            } else if (picked.type === 'tts') {
              geminiState.ttsOn = !geminiState.ttsOn;
              if (Bridge.setTtsEnabled) Bridge.setTtsEnabled(geminiState.ttsOn);
              renderOverlayBody();
            } else if(picked.type==='history'){
              openOverlay('recents');
              state.overlayItems.push({clear:true,name:'Clear history…',stats:'This profile only'});
              renderOverlayBody();
            } else if (picked.type === 'art') {
              closeOverlay();
              enterArtOnly();
            } else if (picked.type === 'card' && picked.card) {
              closeOverlay();
              launchContinueWatchingItem(picked.card);
            }
            return;
          }
          closeOverlay();
          if(k==='genres' && picked){openOverlay('gemini',false);sendGeminiPrompt(picked.name,false);}
          else if(k==='recents' && picked?.clear)openOverlay('clear');
          else if(k==='clear' && picked?.remove){
            Bridge.clearLocalSessions?.(tvPrefs.profileId);
            localStorage.removeItem(storageKey());
            loadContinueWatching();
            render();
            showToast('History cleared on this TV');
          }else if(k==='recents' && picked)launchContinueWatchingItem(picked);
          else if (k === 'hdmi' && picked) Bridge.switchHdmiInput(picked.id, picked.name);
          else if (k === 'obras') enterArtOnly(state.overlayIndex);
          return;
        }
        renderOverlayBody();
        return;
      }

      const app = DOCK_APPS[state.dockIndex];
      const lowerApps = getLowerApps();

      if (moveMode.active) {
        if (key === 'Enter' || key === 'Escape' || key === 'LongEnter') {
          exitMoveMode();
        } else if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
          moveActiveApp(key);
        }
        return;
      }

      if (key === 'LongEnter') {
        if (state.zone === 'dock' || state.zone === 'lower') {
          enterMoveMode(false);
        }
        return;
      }

      if (key === 'ArrowLeft') {
        if (state.zone === 'dock') { state.dockIndex = (state.dockIndex - 1 + DOCK_APPS.length) % DOCK_APPS.length; state.shelfIndex = 0; }
        else if (state.zone === 'shelf' && app.shows.length) state.shelfIndex = (state.shelfIndex - 1 + app.shows.length) % app.shows.length;
        else if (state.zone === 'top') state.topIndex = (state.topIndex - 1 + TOP_COUNT) % TOP_COUNT;
        else if (state.zone === 'lower' && lowerApps.length) state.lowerIndex = (state.lowerIndex - 1 + lowerApps.length) % lowerApps.length;
        else if (state.zone === 'continue') { const cwLen = getCwRenderList().length; state.cwIndex = (state.cwIndex - 1 + cwLen) % cwLen; }
      } else if (key === 'ArrowRight') {
        if (state.zone === 'dock') { state.dockIndex = (state.dockIndex + 1) % DOCK_APPS.length; state.shelfIndex = 0; }
        else if (state.zone === 'shelf' && app.shows.length) state.shelfIndex = (state.shelfIndex + 1) % app.shows.length;
        else if (state.zone === 'top') state.topIndex = (state.topIndex + 1) % TOP_COUNT;
        else if (state.zone === 'lower' && lowerApps.length) state.lowerIndex = (state.lowerIndex + 1) % lowerApps.length;
        else if (state.zone === 'continue') { const cwLen = getCwRenderList().length; state.cwIndex = (state.cwIndex + 1) % cwLen; }
      } else if (key === 'ArrowUp') {
        if (state.zone === 'weather') {
          state.zone = 'continue';
          state.cwIndex = Math.min(state.cwIndex, getCwRenderList().length - 1);
        } else if (state.zone === 'continue') {
          state.zone = 'lower';
          state.lowerIndex=Math.min(state.lowerIndex,lowerApps.length-1);
        } else if (state.zone === 'lower') {
          if (state.lowerIndex >= 6) state.lowerIndex -= 6;
          else {
            state.dockIndex = Math.min(DOCK_APPS.length - 1, state.lowerIndex % 6);
            state.shelfIndex = 0;
            state.zone = 'dock';
          }
        } else if (state.zone === 'dock') {
          state.zone = (app.shows && app.shows.length > 0) ? 'shelf' : 'top';
        } else if (state.zone === 'shelf') {
          state.zone = 'top';
        }
      } else if (key === 'ArrowDown') {
        if (state.zone === 'top') {
          state.zone = (app.shows && app.shows.length > 0) ? 'shelf' : 'dock';
        } else if (state.zone === 'shelf') {
          state.zone = 'dock';
        } else if (state.zone === 'dock' && lowerApps.length) {
          state.lowerIndex = Math.min(lowerApps.length - 1, state.dockIndex);
          state.zone = 'lower';
        } else if (state.zone === 'lower' && lowerApps.length) {
          if (state.lowerIndex + 6 < lowerApps.length) state.lowerIndex += 6;
          else { state.zone = 'continue'; state.cwIndex = Math.min(state.cwIndex, getCwRenderList().length - 1); }
        } else if (state.zone === 'continue') {
          state.zone = 'weather';
        }
      } else if (key === 'Enter') {
        if (state.zone === 'top') { activateTop(state.topIndex); return; }
        if (state.zone === 'continue') {
          launchContinueWatchingItem(getCwRenderList()[state.cwIndex]);
          return;
        }
        if (state.zone === 'weather') {
          openWeatherFull(false);
          return;
        }
        if (state.zone === 'lower') {
          const picked = lowerApps[state.lowerIndex];
          if (picked && picked.action === 'gemini_app') {
            openOverlay('gemini', false);
            return;
          }
          if(picked){
            const pid=resolveProviderId(picked);
            const mine=cwItems.filter(c=>!c.appOnly && (APP_PKG_MAP[c.appId]?.pkg===picked.pkg || (pid && c.appId===pid)));
            if(mine.length){
              openOverlay('recents');
              state.overlayItems=[{name:'Open '+picked.name,appId:mine[0].appId,stats:'Go to app'},...mine];
              document.getElementById('overlayTitle').textContent=picked.name+' · '+activeProfileMeta().label;
              renderOverlayBody();
            }else openProvider(picked.pkg,picked.name);
          }
          return;
        }

        if (state.zone === 'shelf') {
          const pickedShow = app.shows[state.shelfIndex] || app.shows[0];
          if (pickedShow) launchContinueWatchingItem(pickedShow);
        } else if (app.action === 'gemini_app') {
          openOverlay('gemini', false);
        } else if (app.action === 'hdmi1') {
          Bridge.openAppleTvBox();
        } else {
          openProvider(app.pkg,app.name);
        }
        return;
      } else if (key === 'Escape') {
        state.zone = 'dock';
      }
      render();
    }

    for (let i = 0; i < TOP_COUNT; i++) {
      document.getElementById(`top-${i}`).addEventListener('click', () => activateTop(i));
    }
    document.getElementById('overlayBody').addEventListener('click', (e) => {
      const it = e.target.closest('[data-ov-idx]');
      if (!it || !state.overlayKind) return;
      state.overlayIndex = Number(it.dataset.ovIdx);
      handleKey('Enter');
    });
    document.getElementById('dockGrid').addEventListener('click', (e) => {
      const col = e.target.closest('[data-dock-idx]');
      if (!col) return;
      state.zone = 'dock';
      state.dockIndex = Number(col.dataset.dockIdx);
      state.shelfIndex = 0;
      render();
    });
    document.getElementById('lowerGrid').addEventListener('click', (e) => {
      const col = e.target.closest('[data-lower-idx]');
      if (!col) return;
      state.zone = 'lower';
      state.lowerIndex = Number(col.dataset.lowerIdx);
      render();
    });
    document.getElementById('shelfCards').addEventListener('click', (e) => {
      const card = e.target.closest('[data-shelf-idx]');
      if (!card) return;
      state.zone = 'shelf';
      state.shelfIndex = Number(card.dataset.shelfIdx);
      render();
    });

    /* ── APPLE WEATHER PHOTOREALISTIC LIVING SKY & INTERACTIVE ENGINE (CHICAGO) ── */
    let weatherState = {
      loaded: false,
      isDay: 1,
      code: 3,
      wind: 10,
      clouds: 75,
      temp: 37,
      feels: 26,
      humidity: 56,
      hiToday: 38,
      loToday: 30,
      sunsetStr: '',
      hourlyItems: [],
      dailyHtml: '',
      lastFetched: 0,
      rafId: 0,
      paused: false
    };

    const WEATHER_SKY_MODES = [
      { id: 'live', label: 'Live Chicago' },
      { id: 'clear-day', label: 'Sunny', code: 0, isDay: 1, wind: 7, clouds: 8, desc: 'Clear & Sunny' },
      { id: 'overcast', label: 'Overcast', code: 3, isDay: 1, wind: 14, clouds: 95, desc: 'Overcast Sky' },
      { id: 'rain', label: 'Rain', code: 63, isDay: 1, wind: 18, clouds: 98, desc: 'Steady Rain' },
      { id: 'storm', label: 'Thunderstorm', code: 95, isDay: 1, wind: 26, clouds: 100, desc: 'Thunderstorm' },
      { id: 'snow', label: 'Snowfall', code: 73, isDay: 1, wind: 12, clouds: 92, desc: 'Winter Snowfall' },
      { id: 'clear-night', label: 'Starry Night', code: 0, isDay: 0, wind: 6, clouds: 18, desc: 'Clear Night' }
    ];

    const weatherFull = {
      open: false,
      row: 0,        // 0 = 12-hour scrubber, 1 = quick sky mode pills
      hourIdx: 0,
      modeIdx: 0,
      boltSeed: 0,
      lastBolt: 0
    };

    const WEATHER_PARTICLES = Array.from({ length: 128 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.4 + Math.random() * 4.2,
      s: 0.45 + Math.random() * 1.25,
      p: Math.random() * Math.PI * 2,
      z: (i % 3) + 1
    }));

    function wmoInfo(code, isDay) {
      const c = Number(code);
      if (c === 0) return { label: isDay ? 'Clear' : 'Clear Night', kind: isDay ? 'clear-day' : 'clear-night' };
      if (c === 1) return { label: isDay ? 'Mostly Sunny' : 'Mostly Clear', kind: isDay ? 'clear-day' : 'clear-night' };
      if (c === 2) return { label: 'Partly Cloudy', kind: isDay ? 'cloudy' : 'cloudy-night' };
      if (c === 3) return { label: 'Overcast', kind: 'overcast' };
      if (c === 45 || c === 48) return { label: 'Foggy', kind: 'fog' };
      if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return { label: c >= 63 ? 'Rain' : 'Light Rain', kind: 'rain' };
      if ((c >= 71 && c <= 77) || (c >= 85 && c <= 86)) return { label: c >= 75 ? 'Heavy Snow' : 'Snow', kind: 'snow' };
      if (c >= 95) return { label: 'Thunderstorm', kind: 'storm' };
      return { label: 'Cloudy', kind: isDay ? 'cloudy' : 'cloudy-night' };
    }

    function skyVisualConfig(code, isDay, clouds, wind) {
      const info = wmoInfo(code, isDay);
      const kind = info.kind;
      const cld = Math.max(0, Math.min(100, Number(clouds != null ? clouds : 65)));
      let photo = 'weather/sky_overcast.jpg';
      let photoFilter = 'brightness(0.95) contrast(1.04)';
      let cloudOpA = 0.44;
      let cloudOpB = 0.28;
      let cloudFilter = 'brightness(1)';

      if (kind === 'clear-day') {
        photo = 'weather/sky_clear_day.jpg';
        photoFilter = 'brightness(1.0) saturate(1.08)';
        cloudOpA = Math.min(0.24, cld * 0.004);
        cloudOpB = Math.min(0.14, cld * 0.0025);
      } else if (kind === 'cloudy') {
        photo = 'weather/sky_clear_day.jpg';
        photoFilter = 'brightness(0.94) saturate(1.04)';
        cloudOpA = 0.56;
        cloudOpB = 0.36;
      } else if (kind === 'clear-night' || kind === 'cloudy-night') {
        photo = 'weather/sky_night.jpg';
        photoFilter = 'brightness(1.02) contrast(1.06)';
        cloudOpA = kind === 'cloudy-night' ? 0.26 : 0.10;
        cloudOpB = kind === 'cloudy-night' ? 0.16 : 0.06;
        cloudFilter = 'brightness(0.45) hue-rotate(15deg) saturate(1.3)';
      } else if (kind === 'rain' || kind === 'storm') {
        photo = 'weather/sky_rain.jpg';
        photoFilter = kind === 'storm'
          ? 'brightness(0.70) contrast(1.22) saturate(1.08)'
          : (isDay ? 'brightness(0.86) contrast(1.08)' : 'brightness(0.50) contrast(1.18)');
        cloudOpA = kind === 'storm' ? 0.44 : 0.36;
        cloudOpB = kind === 'storm' ? 0.30 : 0.24;
        cloudFilter = 'brightness(0.55) contrast(1.1)';
      } else if (kind === 'snow') {
        photo = 'weather/sky_snow.jpg';
        photoFilter = isDay ? 'brightness(0.92) contrast(1.02)' : 'brightness(0.48) contrast(1.14)';
        cloudOpA = 0.42;
        cloudOpB = 0.26;
        cloudFilter = isDay ? 'brightness(1.08)' : 'brightness(0.58)';
      } else {
        // overcast / fog
        photo = 'weather/sky_overcast.jpg';
        photoFilter = isDay ? 'brightness(0.92) contrast(1.06)' : 'brightness(0.38) contrast(1.16) saturate(1.2)';
        cloudOpA = isDay ? 0.52 : 0.24;
        cloudOpB = isDay ? 0.34 : 0.16;
        cloudFilter = isDay ? 'brightness(0.96)' : 'brightness(0.46)';
      }

      const windMph = Math.max(4, Math.min(35, Number(wind || 10)));
      const durA = Math.round(Math.max(16, 62 - windMph * 1.4));
      const durB = Math.round(durA * 1.55);
      return { kind, label: info.label, photo, photoFilter, cloudOpA, cloudOpB, cloudFilter, durA, durB, windMph };
    }

    function applySkyLayers(prefix, cfg) {
      const bg = document.getElementById(prefix + 'PhotoBg');
      const ca = document.getElementById(prefix + 'CloudA');
      const cb = document.getElementById(prefix + 'CloudB');
      if (bg) {
        const nextUrl = `url('${cfg.photo}')`;
        if (bg.style.backgroundImage !== nextUrl) bg.style.backgroundImage = nextUrl;
        bg.style.filter = cfg.photoFilter;
      }
      if (ca) {
        ca.style.opacity = cfg.cloudOpA.toFixed(2);
        ca.style.filter = cfg.cloudFilter;
        ca.style.animationDuration = `${cfg.durA}s`;
      }
      if (cb) {
        cb.style.opacity = cfg.cloudOpB.toFixed(2);
        cb.style.filter = cfg.cloudFilter;
        cb.style.animationDuration = `${cfg.durB}s`;
      }
    }

    function weatherSvgIcon(code, isDay) {
      const k = wmoInfo(code, isDay).kind;
      if (k === 'clear-day') {
        return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5" fill="#fde047"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/></svg>`;
      }
      if (k === 'clear-night') {
        return `<svg width="24" height="24" viewBox="0 0 24 24" fill="#e0e7ff"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
      }
      if (k === 'storm') {
        return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M6.5 14.5h11a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.3 5.7 4.2 4.2 0 0 0 6.5 14.5z" fill="#cbd5e1"/><path d="M13 14.5l-2.5 4.2h2.4L11.5 22l4.2-4.8h-2.3l1.6-2.7z" fill="#fde047"/></svg>`;
      }
      if (k === 'rain') {
        return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M6.5 15h11a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.3 6.2 4.2 4.2 0 0 0 6.5 15z" fill="#e2e8f0"/><path d="M9 17.5l-1 3M13 17.5l-1 3M17 17.5l-1 3" stroke="#7dd3fc" stroke-width="1.8" stroke-linecap="round"/></svg>`;
      }
      if (k === 'snow') {
        return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M6.5 14.5h11a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.3 5.7 4.2 4.2 0 0 0 6.5 14.5z" fill="#e2e8f0"/><circle cx="9" cy="18.5" r="1.3" fill="#ffffff"/><circle cx="13" cy="19.8" r="1.3" fill="#ffffff"/><circle cx="17" cy="18.2" r="1.3" fill="#ffffff"/></svg>`;
      }
      if (k === 'cloudy' && isDay) {
        return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><circle cx="9.5" cy="9.5" r="3.8" fill="#fde047"/><path d="M8.5 18h9.5a3.5 3.5 0 0 0 .4-6.98 4.8 4.8 0 0 0-9.2-.7A3.6 3.6 0 0 0 8.5 18z" fill="#f1f5f9"/></svg>`;
      }
      return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M6.5 17h11a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.3 8.2 4.2 4.2 0 0 0 6.5 17z" fill="#e2e8f0"/></svg>`;
    }

    const WEATHER_CLOUD_IMG = new Image();
    let weatherCloudReady = false;
    WEATHER_CLOUD_IMG.onload = () => { weatherCloudReady = true; };
    WEATHER_CLOUD_IMG.src = 'weather/cloud_layer.jpg';

    function drawOpticalWeatherParticles(canvasId, ts, kind, isDay, windMph, cloudOp) {
      const canvas = document.getElementById(canvasId);
      if (!canvas || canvas.width < 10) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      const t = (ts || 0) * 0.001;
      const windFactor = Math.max(0.5, Math.min(2.8, (windMph || 10) / 10));

      // Lightweight single-pass drifting photographic cloud veil (ZERO extra CSS GPU layers!)
      if (weatherCloudReady && cloudOp > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const cw = Math.ceil(W * 1.15);
        const dx1 = Math.round((t * 14 * windFactor) % cw);
        ctx.globalAlpha = Math.min(0.46, cloudOp);
        ctx.drawImage(WEATHER_CLOUD_IMG, dx1 - cw, -H * 0.08, cw, H * 1.15);
        ctx.drawImage(WEATHER_CLOUD_IMG, dx1, -H * 0.08, cw, H * 1.15);
        ctx.restore();
      }

      if (kind === 'rain' || kind === 'storm') {
        const count = kind === 'storm' ? WEATHER_PARTICLES.length : 88;
        ctx.lineCap = 'round';
        for (let i = 0; i < count; i++) {
          const p = WEATHER_PARTICLES[i];
          const depth = p.z;
          const speed = (kind === 'storm' ? 1.55 : 1.15) * (0.65 + p.s * 0.55) * (0.65 + depth * 0.25);
          const y = ((p.y + t * speed) % 1.18) * H - 40;
          const x = ((p.x + t * 0.16 * windFactor * (0.7 + depth * 0.15)) % 1.18) * W - 40;
          const len = (18 + depth * 12) * p.s;
          const slant = (4 + depth * 2.2) * windFactor;
          ctx.strokeStyle = `rgba(210, 232, 255, ${(0.14 + depth * 0.12).toFixed(2)})`;
          ctx.lineWidth = 0.7 + depth * 0.45;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + slant, y + len);
          ctx.stroke();
        }
        // Subtle atmospheric mist at bottom edge during heavy rain
        const mist = ctx.createLinearGradient(0, H * 0.72, 0, H);
        mist.addColorStop(0, 'rgba(180, 205, 230, 0)');
        mist.addColorStop(1, kind === 'storm' ? 'rgba(160, 188, 220, 0.16)' : 'rgba(180, 205, 230, 0.10)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, H * 0.72, W, H * 0.28);

        // Realistic Thunderstorm forked lightning + cloud illumination flash
        if (kind === 'storm') {
          const cycle = (t * 0.34) % 1;
          const flash = (cycle > 0.84 && cycle < 0.87) || (cycle > 0.885 && cycle < 0.905);
          if (flash) {
            const bx = W * (0.52 + 0.24 * Math.sin(Math.floor(t * 0.34) * 3.7));
            const glow = ctx.createRadialGradient(bx, H * 0.18, 10, bx, H * 0.28, W * 0.42);
            glow.addColorStop(0, 'rgba(226, 240, 255, 0.44)');
            glow.addColorStop(0.45, 'rgba(170, 205, 255, 0.16)');
            glow.addColorStop(1, 'rgba(170, 205, 255, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, W, H);

            // Forked bolt
            ctx.save();
            ctx.strokeStyle = 'rgba(242, 248, 255, 0.92)';
            ctx.shadowColor = 'rgba(147, 197, 253, 0.95)';
            ctx.shadowBlur = 18;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            let lx = bx, ly = 0;
            ctx.moveTo(lx, ly);
            for (let s = 1; s <= 9; s++) {
              lx += Math.sin(s * 2.9 + Math.floor(t * 0.34)) * 34;
              ly = (s / 9) * H * 0.62;
              ctx.lineTo(lx, ly);
              if (s === 4) {
                ctx.moveTo(lx, ly);
                ctx.lineTo(lx + 42, ly + 68);
                ctx.moveTo(lx, ly);
              }
            }
            ctx.stroke();
            ctx.restore();
          }
        }
      } else if (kind === 'snow') {
        for (let i = 0; i < WEATHER_PARTICLES.length; i++) {
          const p = WEATHER_PARTICLES[i];
          const depth = p.z;
          const speed = (0.075 + p.s * 0.065) * (0.6 + depth * 0.3);
          const y = ((p.y + t * speed) % 1.08) * H - 18;
          const sway = Math.sin(t * (0.9 + p.s * 0.5) + p.p) * (14 + depth * 8);
          const x = (((p.x + t * 0.032 * windFactor) % 1.08) * W - 18) + sway;
          const rad = (1.6 + p.r * 0.85) * (0.55 + depth * 0.38);
          const g = ctx.createRadialGradient(x, y, rad * 0.1, x, y, rad);
          const a = 0.28 + depth * 0.20;
          g.addColorStop(0, `rgba(255, 255, 255, ${a.toFixed(2)})`);
          g.addColorStop(0.55, `rgba(240, 248, 255, ${(a * 0.45).toFixed(2)})`);
          g.addColorStop(1, 'rgba(240, 248, 255, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'clear-day' || kind === 'cloudy') {
        // Subtle volumetric sunlight glow breathing from upper right
        const pulse = 0.88 + 0.12 * Math.sin(t * 0.45);
        const sx = W * 0.84, sy = H * 0.08;
        const sun = ctx.createRadialGradient(sx, sy, 20, sx, sy, Math.max(W, H) * 0.48);
        sun.addColorStop(0, `rgba(255, 250, 224, ${(0.28 * pulse).toFixed(3)})`);
        sun.addColorStop(0.35, `rgba(255, 236, 178, ${(0.10 * pulse).toFixed(3)})`);
        sun.addColorStop(1, 'rgba(255, 236, 178, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, W, H);
      } else if (kind === 'clear-night' || !isDay) {
        // Delicate twinkling starlight glints over the night sky photo
        for (let i = 0; i < 65; i++) {
          const p = WEATHER_PARTICLES[i];
          const tw = 0.15 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(t * (1.1 + p.s * 1.2) + p.p), 2);
          ctx.fillStyle = `rgba(232, 242, 255, ${tw.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x * W, p.y * H * 0.72, 0.8 + p.r * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function getActiveFullWeatherSpec() {
      const mode = WEATHER_SKY_MODES[weatherFull.modeIdx] || WEATHER_SKY_MODES[0];
      if (mode.id !== 'live') {
        return {
          isPreview: true,
          badge: `Chicago · Interactive Sky Preview · ${mode.label}`,
          temp: weatherState.temp,
          feels: weatherState.feels,
          code: mode.code,
          isDay: mode.isDay,
          wind: mode.wind,
          clouds: mode.clouds,
          humidity: weatherState.humidity,
          pop: mode.id === 'rain' ? 85 : mode.id === 'storm' ? 95 : mode.id === 'snow' ? 80 : 0,
          labelOverride: mode.desc
        };
      }
      const h = weatherState.hourlyItems[weatherFull.hourIdx];
      if (!h || weatherFull.hourIdx === 0) {
        return {
          isPreview: false,
          badge: 'Chicago · Live Sky Right Now',
          temp: weatherState.temp,
          feels: weatherState.feels,
          code: weatherState.code,
          isDay: weatherState.isDay,
          wind: weatherState.wind,
          clouds: weatherState.clouds,
          humidity: weatherState.humidity,
          pop: h ? h.pop : 0,
          labelOverride: ''
        };
      }
      return {
        isPreview: false,
        badge: `Chicago · Live Forecast · ${h.fullTime}`,
        temp: h.temp,
        feels: h.feels,
        code: h.code,
        isDay: h.isDay,
        wind: h.wind,
        clouds: h.clouds,
        humidity: weatherState.humidity,
        pop: h.pop,
        labelOverride: ''
      };
    }

    function renderWeatherFullUi() {
      const spec = getActiveFullWeatherSpec();
      const cfg = skyVisualConfig(spec.code, spec.isDay, spec.clouds, spec.wind);
      applySkyLayers('wf', cfg);

      document.getElementById('wfBadgeLabel').textContent = spec.badge;
      document.getElementById('wfTempBig').textContent = `${spec.temp}°`;
      document.getElementById('wfCondBig').textContent = spec.labelOverride || cfg.label;
      document.getElementById('wfSubLine').textContent = `H: ${weatherState.hiToday}° · L: ${weatherState.loToday}° · Feels like ${spec.feels}°`;
      document.getElementById('wfChips').innerHTML = `
        <span class="wf-chip">Wind ${Math.round(spec.wind)} mph</span>
        <span class="wf-chip">Humidity ${weatherState.humidity}%</span>
        <span class="wf-chip">Precip ${spec.pop}%</span>
        ${weatherState.sunsetStr ? `<span class="wf-chip">Sunset ${weatherState.sunsetStr}</span>` : ''}
      `;
      document.getElementById('wfDaily').innerHTML = weatherState.dailyHtml;
      document.getElementById('wfScrubHint').textContent = spec.isPreview
        ? `Previewing: ${cfg.label}`
        : (weatherFull.hourIdx === 0 ? 'Live Right Now' : `Forecast: ${weatherState.hourlyItems[weatherFull.hourIdx]?.fullTime || ''}`);

      const grid = document.getElementById('wfHourlyGrid');
      grid.innerHTML = weatherState.hourlyItems.map((h, idx) => {
        const isActive = weatherFull.modeIdx === 0 && idx === weatherFull.hourIdx;
        const isFocused = weatherFull.row === 0 && idx === weatherFull.hourIdx;
        return `
          <div class="wf-hour-tile${isActive ? ' active' : ''}${isFocused ? ' focused' : ''}">
            <div class="weather-hour-lbl">${h.label}</div>
            <div class="weather-hour-icon">${weatherSvgIcon(h.code, h.isDay)}</div>
            <div class="weather-hour-pop">${h.pop >= 15 ? h.pop + '%' : ''}</div>
            <div class="weather-hour-temp">${h.temp}°</div>
          </div>`;
      }).join('');

      const pills = document.getElementById('wfModePills');
      pills.innerHTML = WEATHER_SKY_MODES.map((m, idx) => {
        const isActive = idx === weatherFull.modeIdx;
        const isFocused = weatherFull.row === 1 && idx === weatherFull.modeIdx;
        return `<div class="wf-mode-pill${isActive ? ' active' : ''}${isFocused ? ' focused' : ''}">${m.label}</div>`;
      }).join('');
    }

    function openWeatherFull(isAmbient) {

      weatherFull.open = true;
      weatherFull.ambient = !!isAmbient;
      weatherFull.row = 0;
      weatherFull.hourIdx = 0;
      weatherFull.modeIdx = 0;
      const wfC = document.getElementById('wfCanvas');
      if (wfC) { wfC.width = 1280; wfC.height = 720; }
      const ov = document.getElementById('weatherFullOverlay');
      if (ov) {
        ov.classList.toggle('ambient-sky-mode', !!isAmbient);
        ov.classList.add('open');
      }
      renderWeatherFullUi();
      const ac = document.getElementById('wfAmbientClock');
      const am = document.getElementById('wfAmbientMeta');
      const ck = document.getElementById('clock');
      if (ac && ck) ac.textContent = ck.textContent;
      if (am) am.textContent = `Chicago · ${weatherState.temp}° · ${wmoInfo(weatherState.code, weatherState.isDay).label}`;
      window.updateWeatherAnimState();
    }

    function closeWeatherFull() {
      weatherFull.open = false;
      weatherFull.ambient = false;
      const ov = document.getElementById('weatherFullOverlay');
      if (ov) ov.classList.remove('open', 'ambient-sky-mode');
      const wfC = document.getElementById('wfCanvas');
      if (wfC) { wfC.width = 1; wfC.height = 1; }
      window.updateWeatherAnimState();
      render();
      resetIdleTimer();
    }

    function handleWeatherFullKey(key) {
      if (weatherFull.ambient) { closeWeatherFull(); return; }
      if (key === 'Escape') { closeWeatherFull(); return; }
      const nHours = Math.max(1, weatherState.hourlyItems.length);
      const nModes = WEATHER_SKY_MODES.length;
      if (key === 'ArrowDown') {
        weatherFull.row = 1;
      } else if (key === 'ArrowUp') {
        weatherFull.row = 0;
        weatherFull.modeIdx = 0;
      } else if (key === 'ArrowRight') {
        if (weatherFull.row === 0) {
          weatherFull.modeIdx = 0;
          weatherFull.hourIdx = (weatherFull.hourIdx + 1) % nHours;
        } else {
          weatherFull.modeIdx = (weatherFull.modeIdx + 1) % nModes;
        }
      } else if (key === 'ArrowLeft') {
        if (weatherFull.row === 0) {
          weatherFull.modeIdx = 0;
          weatherFull.hourIdx = (weatherFull.hourIdx - 1 + nHours) % nHours;
        } else {
          weatherFull.modeIdx = (weatherFull.modeIdx - 1 + nModes) % nModes;
        }
      } else if (key === 'Enter') {
        if (weatherFull.row === 1 && weatherFull.modeIdx === 0) {
          weatherFull.hourIdx = 0;
          if (window.requestLiveWeather) window.requestLiveWeather(true);
        } else if (weatherFull.row === 0) {
          weatherFull.hourIdx = 0;
          weatherFull.modeIdx = 0;
          if (window.requestLiveWeather) window.requestLiveWeather(true);
        }
      }
      renderWeatherFullUi();
    }

    let weatherLastFrame = 0;
    function drawLiveWeatherSky(ts) {
      if (weatherFull.open) {
        const spec = getActiveFullWeatherSpec();
        const cfg = skyVisualConfig(spec.code, spec.isDay, spec.clouds, spec.wind);
        drawOpticalWeatherParticles('wfCanvas', ts, cfg.kind, spec.isDay, cfg.windMph, cfg.cloudOpA);
      } else {
        const cfg = skyVisualConfig(weatherState.code, weatherState.isDay, weatherState.clouds, weatherState.wind);
        drawOpticalWeatherParticles('weatherCanvas', ts, cfg.kind, weatherState.isDay, cfg.windMph, cfg.cloudOpA);
      }
    }

    function weatherAnimLoop(ts) {
      if (!weatherLastFrame || (ts - weatherLastFrame) >= 38) {
        weatherLastFrame = ts;
        drawLiveWeatherSky(ts);
      }
      weatherState.rafId = requestAnimationFrame(weatherAnimLoop);
    }

    window.updateWeatherAnimState = function() {
      const cardActive = !weatherState.paused && !weatherFull.open && !controlCenter.open && !state.overlayKind && !state.artOnly && (state.zone === 'continue' || state.zone === 'weather' || !isRealTv);
      const shouldRun = !weatherState.paused && !controlCenter.open && (weatherFull.open || cardActive);
      if (shouldRun && !weatherState.rafId) {
        weatherLastFrame = 0;
        weatherState.rafId = requestAnimationFrame(weatherAnimLoop);
      } else if (!shouldRun && weatherState.rafId) {
        cancelAnimationFrame(weatherState.rafId);
        weatherState.rafId = 0;
      }
    };

    window.braviaOnWeatherData = function(data) {
      if (!data || !data.current) return;
      const cur = data.current;
      weatherState.loaded = true;
      weatherState.isDay = cur.is_day != null ? Number(cur.is_day) : 1;
      weatherState.code = cur.weather_code != null ? Number(cur.weather_code) : 3;
      weatherState.wind = cur.wind_speed_10m != null ? Number(cur.wind_speed_10m) : 8;
      weatherState.clouds = cur.cloud_cover != null ? Number(cur.cloud_cover) : 65;
      weatherState.temp = Math.round(Number(cur.temperature_2m || 0));
      weatherState.feels = Math.round(Number(cur.apparent_temperature != null ? cur.apparent_temperature : weatherState.temp));
      weatherState.humidity = Math.round(Number(cur.relative_humidity_2m || 0));
      weatherState.lastFetched = Date.now();

      const cfg = skyVisualConfig(weatherState.code, weatherState.isDay, weatherState.clouds, weatherState.wind);
      applySkyLayers('weather', cfg);

      const daily = data.daily || {};
      weatherState.hiToday = Array.isArray(daily.temperature_2m_max) ? Math.round(daily.temperature_2m_max[0]) : weatherState.temp;
      weatherState.loToday = Array.isArray(daily.temperature_2m_min) ? Math.round(daily.temperature_2m_min[0]) : weatherState.temp;
      const wind = Math.round(weatherState.wind);

      let sunsetStr = '';
      if (Array.isArray(daily.sunset) && daily.sunset[0]) {
        const dt = new Date(daily.sunset[0]);
        if (!isNaN(dt.getTime())) sunsetStr = dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      }
      weatherState.sunsetStr = sunsetStr;

      document.getElementById('weatherLocLabel').textContent = 'Chicago · Live Sky';
      document.getElementById('weatherTempBig').textContent = `${weatherState.temp}°`;
      const topWT = document.getElementById('topWeatherTemp');
      if (topWT) topWT.textContent = `${weatherState.temp}°`;
      const wfAm = document.getElementById('wfAmbientMeta');
      if (wfAm) wfAm.textContent = `Chicago · ${weatherState.temp}° · ${cfg.label}`;
      document.getElementById('weatherCondLabel').textContent = cfg.label;
      document.getElementById('weatherHlLine').textContent = `H: ${weatherState.hiToday}° · L: ${weatherState.loToday}° · Feels like ${weatherState.feels}°`;
      document.getElementById('weatherMetrics').innerHTML = `
        <span class="weather-metric-chip">Wind ${wind} mph</span>
        <span class="weather-metric-chip">Humidity ${weatherState.humidity}%</span>
        ${sunsetStr ? `<span class="weather-metric-chip">Sunset ${sunsetStr}</span>` : ''}
        <span class="weather-metric-chip">OK · Interactive Sky</span>
      `;

      // Build 12-hour forecast list (first 6 shown on Home card, all 12 in Full-Screen Scrubber)
      const hourly = data.hourly || {};
      const hTimes = hourly.time || [];
      const hTemps = hourly.temperature_2m || [];
      const hFeels = hourly.apparent_temperature || [];
      const hCodes = hourly.weather_code || [];
      const hPops = hourly.precipitation_probability || [];
      const hWinds = hourly.wind_speed_10m || [];
      const hClouds = hourly.cloud_cover || [];
      const hDays = hourly.is_day || [];
      const nowIsoPrefix = String(cur.time || '').slice(0, 13);
      let startIdx = hTimes.findIndex(t => String(t).startsWith(nowIsoPrefix));
      if (startIdx < 0) startIdx = 0;

      weatherState.hourlyItems = [];
      for (let k = 0; k < 12 && (startIdx + k) < hTimes.length; k++) {
        const idx = startIdx + k;
        const dt = new Date(hTimes[idx]);
        const lbl = k === 0 ? 'Now' : dt.toLocaleTimeString('en-US', { hour: 'numeric' }).replace(' ', '');
        const fullTime = k === 0 ? 'Right Now' : dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        weatherState.hourlyItems.push({
          label: lbl,
          fullTime,
          temp: Math.round(Number(hTemps[idx] != null ? hTemps[idx] : weatherState.temp)),
          feels: Math.round(Number(hFeels[idx] != null ? hFeels[idx] : weatherState.feels)),
          code: Number(hCodes[idx] != null ? hCodes[idx] : weatherState.code),
          pop: Number(hPops[idx] || 0),
          wind: Number(hWinds[idx] != null ? hWinds[idx] : weatherState.wind),
          clouds: Number(hClouds[idx] != null ? hClouds[idx] : weatherState.clouds),
          isDay: hDays[idx] != null ? Number(hDays[idx]) : weatherState.isDay
        });
      }

      document.getElementById('weatherHourly').innerHTML = weatherState.hourlyItems.slice(0, 6).map(h => `
        <div class="weather-hour-col">
          <div class="weather-hour-lbl">${h.label}</div>
          <div class="weather-hour-icon">${weatherSvgIcon(h.code, h.isDay)}</div>
          <div class="weather-hour-pop">${h.pop >= 15 ? h.pop + '%' : ''}</div>
          <div class="weather-hour-temp">${h.temp}°</div>
        </div>`).join('');

      // 5-day forecast with Apple Weather proportional thermal bars
      const dTimes = daily.time || [];
      const dMax = daily.temperature_2m_max || [];
      const dMin = daily.temperature_2m_min || [];
      const dCodes = daily.weather_code || [];
      const weekMin = Math.min(...dMin.map(Number));
      const weekMax = Math.max(...dMax.map(Number));
      const span = Math.max(1, weekMax - weekMin);
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

      const dRows = [];
      for (let i = 0; i < Math.min(5, dTimes.length); i++) {
        const parts = String(dTimes[i]).split('-').map(Number);
        const dt = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
        const name = i === 0 ? 'Today' : dayNames[dt.getDay()];
        const lo = Math.round(Number(dMin[i] || 0));
        const hi = Math.round(Number(dMax[i] || 0));
        const leftPct = Math.max(0, Math.min(86, ((lo - weekMin) / span) * 100));
        const widthPct = Math.max(14, Math.min(100 - leftPct, ((hi - lo) / span) * 100));
        dRows.push(`
          <div class="weather-day-row">
            <span class="weather-day-name">${name}</span>
            <span>${weatherSvgIcon(dCodes[i], 1)}</span>
            <span class="weather-day-low">${lo}°</span>
            <div class="weather-bar-track"><div class="weather-bar-fill" style="left:${leftPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%"></div></div>
            <span class="weather-day-high">${hi}°</span>
          </div>`);
      }
      weatherState.dailyHtml = dRows.join('');
      document.getElementById('weatherDaily').innerHTML = weatherState.dailyHtml;
      if (weatherFull.open) renderWeatherFullUi();
      drawLiveWeatherSky(performance.now());
      window.updateWeatherAnimState();
    };

    window.requestLiveWeather = function(force) {
      if (!force && weatherState.loaded && (Date.now() - weatherState.lastFetched) < 12 * 60 * 1000) return;
      if (isRealTv && Bridge.fetchWeatherAsync) {
        Bridge.fetchWeatherAsync();
      } else {
        fetch('https://api.open-meteo.com/v1/forecast?latitude=41.8781&longitude=-87.6298&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,wind_speed_10m,cloud_cover,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FChicago&forecast_days=5')
          .then(r => r.json())
          .then(d => window.braviaOnWeatherData(d))
          .catch(() => {});
      }
    };
    setInterval(() => window.requestLiveWeather(false), 15 * 60 * 1000);

    window.braviaKey = handleKey;
    let homeReadySent = false;
    function notifyHomeReady() {
      if (homeReadySent) return;
      const card = document.querySelector('.shelf-card img');
      if (card && card.naturalWidth > 0 && document.querySelectorAll('#dockGrid .tile-col').length === 6) {
        homeReadySent = true;
        Bridge.homeReady?.();
      }
    }
    window.addEventListener('load', () => {
      notifyHomeReady();
      requestAnimationFrame(() => requestAnimationFrame(notifyHomeReady));
    });
    window.braviaOnPause = function() {
      clearTimeout(heroTimer);
      clearTimeout(idleTimer);
      stopVideo();
      if(state.overlayKind==='gemini'){resetNova();renderOverlayBody();}

      weatherState.paused = true;
      window.updateWeatherAnimState();
    };
    window.braviaOnSessionsUpdated = function() {
      loadContinueWatching();
      render();
    };
    window.braviaOnResume = function() {
      weatherState.paused = false;
      updateClockAndAtmosphere();
      hydrateApps(true);
      loadContinueWatching();
      window.requestLiveWeather(false);
      if (Bridge.fetchPersonalArtAsync) Bridge.fetchPersonalArtAsync();
      render();
      resetIdleTimer();
    };

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Escape'].includes(e.key)) {
        e.preventDefault();
        handleKey(e.key);
      }
    });

    hydrateApps();
    loadContinueWatching();
    render();
    resetIdleTimer();
    // Stagger background network refreshes so first-frame paint & D-pad stay 60fps from second 1
    setTimeout(() => window.requestLiveWeather(true), 450);
    setTimeout(() => { if (Bridge.fetchPersonalArtAsync) Bridge.fetchPersonalArtAsync(); }, 1350);
