package com.braviaos.launcher;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.tv.TvContract;
import android.media.tv.TvInputInfo;
import android.media.tv.TvInputManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.util.Log;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;
import org.xmlpull.v1.XmlPullParser;
import org.xmlpull.v1.XmlPullParserFactory;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * BraviaOS v6 — Apple tvOS Liquid Glass Launcher.
 * - Serves local APK assets over https://braviaos.local/ so official 1080p YouTube trailers play cleanly with zero Error 153.
 * - Fetches live official channel RSS feeds (Netflix, Apple TV, Hulu, HBO Max, Disney+, Prime Video) for currently promoted trailers.
 * - Direct 1-click HDMI 1 Apple TV Box shortcut.
 * - Strictly standard MediaTek-safe display pipeline.
 */
public class MainActivity extends Activity {
    private static final String LOCAL_HOST = "braviaos.app";
    private WebView webView;
    private SpeechRecognizer speechRecognizer;
    private TextToSpeech tts;
    private MediaPlayer neuralPlayer;
    private volatile int speakGen = 0;
    private volatile boolean ttsReady = false;
    private volatile boolean ttsEnabled = true;
    private final Map<String, String> bannerCache = new ConcurrentHashMap<>();
    private volatile String cachedOtherAppsJson = "[]";
    private volatile int lastPackageCount = -1;
    private volatile boolean trendingSyncRunning = false;
    private ScheduledExecutorService trendingScheduler;
    private final Handler keyHandler = new Handler(Looper.getMainLooper());
    private boolean okLongPressFired = false;
    private final Runnable longPressOkRunnable = () -> {
        okLongPressFired = true;
        sendKeyToJs("LongEnter");
    };

    private static final Set<String> DOCK_PACKAGES = new HashSet<>(Arrays.asList(
        "com.netflix.ninja",
        "com.apple.atve.sony.appletv",
        "com.google.android.youtube.tv",
        "com.hulu.livingroomplus",
        "com.wbd.stream",
        "com.hbo.hbonow",
        "com.disney.disneyplus",
        "com.amazon.amazonvideo.livingroom",
        "com.spotify.tv.android",
        "com.braviaos.launcher"
    ));

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        hideSystemUi();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#06070a"));
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setFocusable(false);
        webView.setFocusableInTouchMode(false);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setLoadsImagesAutomatically(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        // Desktop Chrome UA unlocks 1080p/1440p/4K AV1 & VP9 YouTube trailer streams instead of mobile WebView 720p caps
        settings.setUserAgentString("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36");

        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){return request == null || request.isForMainFrame();}
            private boolean isAllowedTrailerHost(String host) {
                if (host == null) return false;
                String h = host.toLowerCase(Locale.US);
                return h.equals("www.youtube-nocookie.com")
                    || h.equals("www.youtube.com")
                    || h.equals("youtube.com")
                    || h.equals("www.google.com")
                    || h.equals("jnn-pa.googleapis.com")
                    || h.endsWith(".ytimg.com")
                    || h.endsWith(".googlevideo.com")
                    || h.endsWith(".ggpht.com")
                    || h.endsWith(".gstatic.com");
            }
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && "https".equals(uri.getScheme()) && isAllowedTrailerHost(uri.getHost())) {
                    return super.shouldInterceptRequest(view, request);
                }
                if (uri != null && "https".equals(uri.getScheme()) && LOCAL_HOST.equals(uri.getHost())) {
                    String path = uri.getPath();
                    if (path == null || path.isEmpty() || "/".equals(path)) {
                        path = "index.html";
                    } else if (path.startsWith("/")) {
                        path = path.substring(1);
                    }
                    if (path.startsWith(".") || path.contains("..") || path.endsWith(".dat")) {
                        return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", Collections.emptyMap(), null);
                    }
                    if (path.startsWith("trending_art/")) {
                        try {
                            String fname = path.substring("trending_art/".length());
                            if (fname.matches("[a-z0-9_]+\\.jpg")) {
                                File f = new File(new File(getCacheDir(), "trending_art"), fname);
                                if (f.isFile() && f.length() > 0) {
                                    Map<String, String> headers = new HashMap<>();
                                    headers.put("Cache-Control", "max-age=86400");
                                    return new WebResourceResponse("image/jpeg", null, 200, "OK", headers, new java.io.FileInputStream(f));
                                }
                            }
                        } catch (Throwable ignored) {}
                        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(), null);
                    }
                    // Proxy personal 4K art from Mac mini ~/BraviaArt securely without exposing LAN token to WebView
                    if (path.startsWith("personal_art/")) {
                        try {
                            String fname = path.substring("personal_art/".length());
                            String[] cfg = readNovaCfgStatic();
                            if (cfg != null && !fname.isEmpty() && !fname.contains("/") && !fname.contains("..")) {
                                URL url = new URL(cfg[0] + "/art/file/" + java.net.URLEncoder.encode(fname, "UTF-8").replace("+", "%20"));
                                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                                conn.setRequestMethod("GET");
                                conn.setConnectTimeout(3500);
                                conn.setReadTimeout(8000);
                                conn.setInstanceFollowRedirects(false); conn.setRequestProperty("X-Nova-Token", cfg[1]);
                                if (conn.getResponseCode() == 200) {
                                    Map<String, String> headers = new HashMap<>();
                                    headers.put("Cache-Control", "max-age=3600");
                                    return new WebResourceResponse(guessMime(fname), null, 200, "OK", headers, conn.getInputStream());
                                }
                                conn.disconnect();
                            }
                        } catch (Throwable ignored) {}
                        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(), null);
                    }
                    try {
                        InputStream is = getAssets().open(path);
                        String mime = guessMime(path);
                        Map<String, String> headers = new HashMap<>();
                        headers.put("Cache-Control", "no-cache");
                        return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers, is);
                    } catch (Throwable t) {
                        return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),null);
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),null);
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            private final Bitmap blankPoster = Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
            @Override
            public Bitmap getDefaultVideoPoster() {
                // Prevent Android WebView's pixelated grey default Play icon from flashing before trailer frames paint
                return blankPoster;
            }
            @Override
            public boolean onConsoleMessage(ConsoleMessage cm) {
                return true;
            }
        });
        webView.addJavascriptInterface(new BraviaBridge(), "BraviaBridge");

        setContentView(webView);
        webView.loadUrl("https://" + LOCAL_HOST + "/index.html");
        handleAssistIntent(getIntent());
        startTrendingRoutine();

        try {
            tts = new TextToSpeech(this, status -> {
                if (status == TextToSpeech.SUCCESS) {
                    ttsReady = true;
                    try {
                        tts.setLanguage(Locale.US);
                        tts.setSpeechRate(1.02f);
                    } catch (Throwable ignored) {}
                }
            });
        } catch (Throwable ignored) {}
    }

    private String guessMime(String path) {
        String p = path.toLowerCase();
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleAssistIntent(intent);
    }

    private void handleAssistIntent(Intent intent) {
        if (intent == null) return;
        String act = intent.getAction();
        if (Intent.ACTION_ASSIST.equals(act) || "android.intent.action.VOICE_ASSIST".equals(act)) {
            evalJs("window.braviaOpenGeminiVoice && window.braviaOpenGeminiVoice()");
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        hideSystemUi();
        if (webView != null) {
            webView.onResume();
            webView.resumeTimers();
            webView.evaluateJavascript("window.braviaOnResume && window.braviaOnResume()", null);
        }
        if (GeminiClient.isHomeTrendingStale(this)) {
            syncHomeTrendingAsync();
        }
    }

    @Override
    protected void onPause() {
        keyHandler.removeCallbacks(longPressOkRunnable);
        okLongPressFired = false;
        stopSpeechInternal();
        stopTtsInternal();
        if (webView != null) {
            webView.evaluateJavascript("window.braviaOnPause && window.braviaOnPause()", null);
            webView.onPause();
            webView.pauseTimers();
        }
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (trendingScheduler != null) {
            try { trendingScheduler.shutdownNow(); } catch (Throwable ignored) {}
            trendingScheduler = null;
        }
        stopSpeechInternal();
        if (speechRecognizer != null) {
            try { speechRecognizer.destroy(); } catch (Throwable ignored) {}
            speechRecognizer = null;
        }
        if (tts != null) {
            try { tts.stop(); tts.shutdown(); } catch (Throwable ignored) {}
            tts = null;
        }
        if (webView != null) {
            webView.loadUrl("about:blank");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private void stopSpeechInternal() {
        if (speechRecognizer != null) {
            try { speechRecognizer.cancel(); } catch (Throwable ignored) {}
        }
    }

    private void stopTtsInternal() {
        speakGen++;
        if (neuralPlayer != null) {
            try {
                if (neuralPlayer.isPlaying()) neuralPlayer.stop();
                neuralPlayer.release();
            } catch (Throwable ignored) {}
            neuralPlayer = null;
        }
        if (tts != null) {
            try { tts.stop(); } catch (Throwable ignored) {}
        }
        evalJs("window.braviaOnGeminiSpeaking && window.braviaOnGeminiSpeaking(false)");
    }

    private void evalJs(final String js) {
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(js, null);
            }
        });
    }

    private void hideSystemUi() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        );
    }

    private void sendKeyToJs(String key) {
        if (webView != null) {
            webView.evaluateJavascript("window.braviaKey && window.braviaKey('" + key + "')", null);
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int kc = event.getKeyCode();
        if (kc == KeyEvent.KEYCODE_DPAD_CENTER || kc == KeyEvent.KEYCODE_ENTER) {
            if (event.getAction() == KeyEvent.ACTION_DOWN) {
                if (event.getRepeatCount() == 0) {
                    okLongPressFired = false;
                    keyHandler.removeCallbacks(longPressOkRunnable);
                    keyHandler.postDelayed(longPressOkRunnable, 600);
                }
                return true;
            } else if (event.getAction() == KeyEvent.ACTION_UP) {
                keyHandler.removeCallbacks(longPressOkRunnable);
                if (!okLongPressFired) {
                    sendKeyToJs("Enter");
                }
                okLongPressFired = false;
                return true;
            }
        }
        if (event.getAction() == KeyEvent.ACTION_DOWN) {
            keyHandler.removeCallbacks(longPressOkRunnable);
            if(event.getRepeatCount()>0 && kc==KeyEvent.KEYCODE_MENU)return true;
            switch (kc) {
                case KeyEvent.KEYCODE_DPAD_LEFT:
                    sendKeyToJs("ArrowLeft");
                    return true;
                case KeyEvent.KEYCODE_DPAD_RIGHT:
                    sendKeyToJs("ArrowRight");
                    return true;
                case KeyEvent.KEYCODE_DPAD_UP:
                    sendKeyToJs("ArrowUp");
                    return true;
                case KeyEvent.KEYCODE_DPAD_DOWN:
                    sendKeyToJs("ArrowDown");
                    return true;
                case KeyEvent.KEYCODE_BACK:
                    sendKeyToJs("Escape");
                    return true;
                case KeyEvent.KEYCODE_MENU:
                    sendKeyToJs("ControlCenter");
                    return true;
                case KeyEvent.KEYCODE_INFO:
                    sendKeyToJs("Art");
                    return true;
                case KeyEvent.KEYCODE_SEARCH:
                case KeyEvent.KEYCODE_ASSIST:
                case KeyEvent.KEYCODE_VOICE_ASSIST:
                    sendKeyToJs("GeminiVoice");
                    return true;
                default:
                    break;
            }
        } else if (event.getAction() == KeyEvent.ACTION_UP) {
            if (kc == KeyEvent.KEYCODE_DPAD_LEFT || kc == KeyEvent.KEYCODE_DPAD_RIGHT
                || kc == KeyEvent.KEYCODE_DPAD_UP || kc == KeyEvent.KEYCODE_DPAD_DOWN
                || kc == KeyEvent.KEYCODE_BACK) {
                return true;
            }
        }
        return super.dispatchKeyEvent(event);
    }

    private String drawableToBase64Banner(Drawable drawable) {
        if (drawable == null) return "";
        try {
            Bitmap bmp;
            if (drawable instanceof BitmapDrawable && ((BitmapDrawable) drawable).getBitmap() != null) {
                bmp = ((BitmapDrawable) drawable).getBitmap();
            } else {
                int w = Math.max(1, drawable.getIntrinsicWidth());
                int h = Math.max(1, drawable.getIntrinsicHeight());
                if (w < 640) {
                    w = 640;
                    h = 360;
                }
                bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
                Canvas canvas = new Canvas(bmp);
                drawable.setBounds(0, 0, w, h);
                drawable.draw(canvas);
            }
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.PNG, 100, baos);
            return "data:image/png;base64," + Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
        } catch (Throwable t) {
            return "";
        }
    }

    private Drawable findOfficialTvBanner(PackageManager pm, String pkg) {
        try {
            Intent q = new Intent(Intent.ACTION_MAIN);
            q.addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER);
            q.setPackage(pkg);
            List<ResolveInfo> list = pm.queryIntentActivities(q, 0);
            for (ResolveInfo ri : list) {
                ActivityInfo ai = ri.activityInfo;
                if (ai != null) {
                    Drawable b = ai.loadBanner(pm);
                    if (b != null) return b;
                }
            }
            Drawable appBanner = pm.getApplicationBanner(pkg);
            if (appBanner != null) return appBanner;
            ApplicationInfo appInfo = pm.getApplicationInfo(pkg, 0);
            return appInfo.loadBanner(pm);
        } catch (Throwable ignored) {
        }
        return null;
    }

    public final class BraviaBridge {
        @JavascriptInterface
        public boolean isInstalled(String pkg) {
            try {
                getPackageManager().getPackageInfo(pkg, 0);
                return true;
            } catch (Throwable t) {
                return false;
            }
        }

        @JavascriptInterface
        public String getAppBanner(String pkg) {
            if (bannerCache.containsKey(pkg)) return bannerCache.get(pkg);
            Drawable d = findOfficialTvBanner(getPackageManager(), pkg);
            String uri = drawableToBase64Banner(d);
            bannerCache.put(pkg, uri);
            return uri;
        }

        @JavascriptInterface
        public void openAppleTvBox() {
            runOnUiThread(() -> {
                String targetId = null;
                try {
                    TvInputManager tim = (TvInputManager) getSystemService(Context.TV_INPUT_SERVICE);
                    if (tim != null) {
                        List<TvInputInfo> list = tim.getTvInputList();
                        for (TvInputInfo info : list) {
                            if (!info.isPassthroughInput()) continue;
                            String id = info.getId();
                            CharSequence custom = info.loadCustomLabel(MainActivity.this);
                            CharSequence lbl = (custom != null && custom.length() > 0) ? custom : info.loadLabel(MainActivity.this);
                            String s = lbl != null ? lbl.toString().toLowerCase() : "";
                            if (s.contains("apple") || id.endsWith("HDMI100004")) {
                                targetId = id;
                                break;
                            }
                        }
                        if (targetId == null) {
                            for (TvInputInfo info : list) {
                                if (info.isPassthroughInput() && info.getId().endsWith("/HW1")) {
                                    targetId = info.getId();
                                    break;
                                }
                            }
                        }
                    }
                } catch (Throwable ignored) {
                }

                if (targetId != null) switchHdmiInput(targetId, "Apple TV · HDMI 1");
                else openInputs();
            });
        }

        @JavascriptInterface
        public void launchShowDeepLink(final String pkg, final String url, final String label) {
            runOnUiThread(() -> {
                if (url != null && !url.isEmpty()) {
                    try {
                        Intent deep = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                        deep.setPackage(pkg);
                        deep.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        if (deep.resolveActivity(getPackageManager()) != null) {
                            startActivity(deep);
                            return;
                        }
                    } catch (Throwable t) {
                    }
                }
                launchApp(pkg, label);
            });
        }

        @JavascriptInterface
        public void launchApp(final String pkg, final String label) {
            runOnUiThread(() -> {
                PackageManager pm = getPackageManager();
                Intent intent = pm.getLeanbackLaunchIntentForPackage(pkg);
                if (intent == null) intent = pm.getLaunchIntentForPackage(pkg);
                if (intent != null) {
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    try {
                        startActivity(intent);
                        return;
                    } catch (Throwable ignored) {
                    }
                }
                try {
                    Intent store = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkg));
                    store.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(store);
                } catch (Throwable t) {
                    Toast.makeText(MainActivity.this, label + " — open in Play Store", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void openSettings() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Settings.ACTION_SETTINGS);
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Throwable ignored) {
                }
            });
        }

        @JavascriptInterface
        public void openInputs() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent();
                    i.setComponent(new ComponentName("com.sony.dtv.tvx", "com.sony.dtv.tvx.MainActivity"));
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Throwable ignored) {
                }
            });
        }

        @JavascriptInterface
        public String getHdmiInputsJson() {
            JSONArray arr = new JSONArray();
            try {
                TvInputManager tim = (TvInputManager) getSystemService(Context.TV_INPUT_SERVICE);
                if (tim != null) {
                    for (TvInputInfo info : tim.getTvInputList()) {
                        if (info.isPassthroughInput()) {
                            CharSequence custom = info.loadCustomLabel(MainActivity.this);
                            CharSequence label = (custom != null && custom.length() > 0) ? custom : info.loadLabel(MainActivity.this);
                            JSONObject o = new JSONObject();
                            o.put("id", info.getId());
                            o.put("name", label != null ? label.toString() : info.getId());
                            arr.put(o);
                        }
                    }
                }
            } catch (Throwable ignored) {
            }
            return arr.toString();
        }

        @JavascriptInterface
        public void switchHdmiInput(final String inputId, final String label) {
            runOnUiThread(() -> {
                try {
                    Uri uri = TvContract.buildChannelUriForPassthroughInput(inputId);
                    Intent i = new Intent(Intent.ACTION_VIEW, uri);
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Throwable t) {
                    openInputs();
                }
            });
        }

        @JavascriptInterface
        public void refreshOtherAppsAsync() {
            new Thread(() -> {
                try {
                    PackageManager pm = getPackageManager();
                    Intent q = new Intent(Intent.ACTION_MAIN);
                    q.addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER);
                    List<ResolveInfo> resolved = pm.queryIntentActivities(q, 0);
                    if (resolved.size() == lastPackageCount && cachedOtherAppsJson.length() > 2) {
                        return;
                    }
                    lastPackageCount = resolved.size();
                    String fresh = buildOtherAppsJson(pm, resolved);
                    cachedOtherAppsJson = fresh;
                    runOnUiThread(() -> {
                        if (webView != null) {
                            webView.evaluateJavascript(
                                "window.braviaOnOtherApps && window.braviaOnOtherApps(" + fresh + ")",
                                null
                            );
                        }
                    });
                    if (GeminiClient.isHomeTrendingStale(MainActivity.this)) {
                        syncHomeTrendingAsync();
                    }
                } catch (Throwable ignored) {
                }
            }).start();
        }

        @JavascriptInterface
        public String getOtherAppsJson() {
            return cachedOtherAppsJson;
        }

        @JavascriptInterface
        public void setTtsEnabled(boolean enabled) {
            ttsEnabled = enabled;
            if (!enabled) runOnUiThread(MainActivity.this::stopTtsInternal);
        }

        @JavascriptInterface
        public void stopSpeaking() {
            runOnUiThread(MainActivity.this::stopTtsInternal);
        }

        @JavascriptInterface
        public void speakText(final String text, final String lang) {
            if (!ttsEnabled || text == null || text.trim().isEmpty()) return;
            final int myGen;
            synchronized (MainActivity.this) {
                runOnUiThread(MainActivity.this::stopTtsInternal);
                myGen = speakGen + 1;
            }
            new Thread(() -> {
                byte[] wav = GeminiClient.synthesizeSpeech(MainActivity.this, text, lang);
                if (wav != null && wav.length > 100) {
                    try {
                        File f = new File(getCacheDir(), "gemini_reply.wav");
                        try (FileOutputStream fos = new FileOutputStream(f)) {
                            fos.write(wav);
                        }
                        runOnUiThread(() -> {
                            if (!ttsEnabled || speakGen > myGen) return;
                            try {
                                if (neuralPlayer != null) {
                                    try { neuralPlayer.release(); } catch (Throwable ignored) {}
                                }
                                neuralPlayer = new MediaPlayer();
                                neuralPlayer.setAudioAttributes(new AudioAttributes.Builder()
                                    .setUsage(AudioAttributes.USAGE_ASSISTANT)
                                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                                    .build());
                                neuralPlayer.setDataSource(f.getAbsolutePath());
                                neuralPlayer.setOnCompletionListener(mp -> {
                                    try { mp.release(); } catch (Throwable ignored) {}
                                    if (neuralPlayer == mp) neuralPlayer = null;
                                    evalJs("window.braviaOnGeminiSpeaking && window.braviaOnGeminiSpeaking(false)");
                                });
                                neuralPlayer.prepare();
                                evalJs("window.braviaOnGeminiSpeaking && window.braviaOnGeminiSpeaking(true)");
                                neuralPlayer.start();
                            } catch (Throwable e) {
                                Log.w("BraviaOS-Gemini", "MediaPlayer err: " + e.getMessage());
                                evalJs("window.braviaOnGeminiSpeaking && window.braviaOnGeminiSpeaking(false)");
                            }
                        });
                        return;
                    } catch (Throwable ignored) {}
                }
                // Fallback to system TTS only if offline
                runOnUiThread(() -> {
                    if (!ttsEnabled || speakGen > myGen) return;
                    if (tts != null && ttsReady) {
                        try {
                            tts.setLanguage("es".equalsIgnoreCase(lang) ? new Locale("es", "US") : Locale.US);
                            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "bravia_gemini");
                        } catch (Throwable ignored) {}
                    }
                });
            }).start();
        }

        @JavascriptInterface
        public void askGemini(final String prompt, final String mode,final int serial) {
            if(prompt==null||prompt.trim().isEmpty()||!("voice".equals(mode)||"genre".equals(mode)))return;
            runOnUiThread(MainActivity.this::stopTtsInternal);
            new Thread(() -> {
                JSONObject res=GeminiClient.ask(MainActivity.this,prompt.trim(),"genre".equals(mode));
                evalJs("window.braviaOnGeminiResult && window.braviaOnGeminiResult("+res.toString()+","+serial+")");
            }).start();
        }

        @JavascriptInterface
        public void fetchWeatherAsync() {
            new Thread(() -> {
                try {
                    String apiUrl = "https://api.open-meteo.com/v1/forecast"
                        + "?latitude=41.8781&longitude=-87.6298"
                        + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m"
                        + "&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,wind_speed_10m,cloud_cover,is_day"
                        + "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset"
                        + "&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FChicago&forecast_days=5";
                    URL url = new URL(apiUrl);
                    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                    conn.setRequestMethod("GET");
                    conn.setConnectTimeout(6000);
                    conn.setReadTimeout(8000);
                    conn.setRequestProperty("User-Agent", "BraviaOS/23.0");
                    int code = conn.getResponseCode();
                    if (code >= 200 && code < 300) {
                        StringBuilder sb = new StringBuilder();
                        try (java.io.BufferedReader br = new java.io.BufferedReader(
                                new java.io.InputStreamReader(conn.getInputStream(), java.nio.charset.StandardCharsets.UTF_8))) {
                            String line;
                            while ((line = br.readLine()) != null) sb.append(line);
                        }
                        conn.disconnect();
                        final String json = sb.toString();
                        GeminiClient.updateCachedWeatherFromJson(json);
                        Log.d("BraviaOS", "Weather fetched bytes=" + json.length());
                        evalJs("window.braviaOnWeatherData && window.braviaOnWeatherData(" + new JSONObject(json).toString() + ")");
                    } else {
                        conn.disconnect();
                    }
                } catch (Throwable t) {
                    Log.w("BraviaOS", "Weather fetch err: " + t.getMessage());
                }
            }).start();
        }

        @JavascriptInterface
        public void requestHelp(String pkg) {
            runOnUiThread(()->Mini.prompt(MainActivity.this,pkg));
        }
        @JavascriptInterface
        public void openBluetoothSettings() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(android.provider.Settings.ACTION_BLUETOOTH_SETTINGS);
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Throwable t) {
                    try {
                        Intent fallback = new Intent(android.provider.Settings.ACTION_SETTINGS);
                        fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(fallback);
                    } catch (Throwable ignored) {}
                }
            });
        }

        @JavascriptInterface
        public void triggerTvSleep() {
            new Thread(() -> {
                try {
                    String[] cfg = readNovaCfgStatic();
                    if (cfg == null) return;
                    URL url = new URL(cfg[0] + "/sleep");
                    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                    conn.setRequestMethod("POST");
                    conn.setConnectTimeout(3500);
                    conn.setReadTimeout(6000);
                    conn.setDoOutput(true);
                    conn.setInstanceFollowRedirects(false); conn.setRequestProperty("X-Nova-Token", cfg[1]);
                    try (java.io.OutputStream os = conn.getOutputStream()) {
                        os.write("{}".getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    }
                    int code = conn.getResponseCode();
                    conn.disconnect();
                    Log.d("BraviaOS", "Sleep trigger HTTP " + code);
                } catch (Throwable t) {
                    Log.w("BraviaOS", "Sleep trigger err: " + t.getMessage());
                }
            }).start();
        }

        @JavascriptInterface
        public void fetchPersonalArtAsync() {
            new Thread(() -> {
                try {
                    String[] cfg = readNovaCfgStatic();
                    if (cfg == null) return;
                    URL url = new URL(cfg[0] + "/art/list");
                    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                    conn.setRequestMethod("GET");
                    conn.setConnectTimeout(3000);
                    conn.setReadTimeout(5000);
                    conn.setInstanceFollowRedirects(false); conn.setRequestProperty("X-Nova-Token", cfg[1]);
                    if (conn.getResponseCode() == 200) {
                        StringBuilder sb = new StringBuilder();
                        try (java.io.BufferedReader br = new java.io.BufferedReader(
                                new java.io.InputStreamReader(conn.getInputStream(), java.nio.charset.StandardCharsets.UTF_8))) {
                            String line;
                            while ((line = br.readLine()) != null) sb.append(line);
                        }
                        conn.disconnect();
                        evalJs("window.braviaOnPersonalArt && window.braviaOnPersonalArt(" + sb.toString() + ")");
                        return;
                    }
                    conn.disconnect();
                } catch (Throwable ignored) {}
            }).start();
        }

        @JavascriptInterface
        public void homeReady(){
            Log.i("BraviaOS","Home ready: dock, artwork and focus");
            syncHomeTrendingAsync();
        }
        @JavascriptInterface
        public void logTrailerQuality(String ytId, String quality){
            Log.i("BraviaOS","TRAILER_QUALITY ytId="+ytId+" quality="+quality);
        }
        @JavascriptInterface
        public void selectProfile(String id){WatchHistoryListenerService.select(MainActivity.this,id);}
        @JavascriptInterface
        public String getLocalSessions(String id){
            WatchHistoryListenerService.enrichMissingYoutubeThumbs(MainActivity.this, id,
                () -> evalJs("window.braviaOnSessionsUpdated && window.braviaOnSessionsUpdated()"));
            return WatchHistoryListenerService.read(MainActivity.this,id);
        }
        @JavascriptInterface
        public void clearLocalSessions(String id){WatchHistoryListenerService.clear(MainActivity.this,id);}
        @JavascriptInterface
        public void stopGeminiVoice() {
            runOnUiThread(MainActivity.this::stopSpeechInternal);
        }

        @JavascriptInterface
        public void startGeminiVoice() {
            runOnUiThread(() -> {
                stopTtsInternal();
                if (!SpeechRecognizer.isRecognitionAvailable(MainActivity.this)) {
                    evalJs("window.braviaOnGeminiVoiceError && window.braviaOnGeminiVoiceError('Voice recognition is not available on this TV.')");
                    return;
                }
                try {
                    if (speechRecognizer != null) {
                        speechRecognizer.destroy();
                        speechRecognizer = null;
                    }
                    speechRecognizer = SpeechRecognizer.createSpeechRecognizer(MainActivity.this);
                    speechRecognizer.setRecognitionListener(new RecognitionListener() {
                        @Override public void onReadyForSpeech(Bundle params) {
                            evalJs("window.braviaOnGeminiListening && window.braviaOnGeminiListening(true)");
                        }
                        @Override public void onBeginningOfSpeech() {}
                        @Override public void onRmsChanged(float rmsdB) {}
                        @Override public void onBufferReceived(byte[] buffer) {}
                        @Override public void onEndOfSpeech() {
                            evalJs("window.braviaOnGeminiListening && window.braviaOnGeminiListening(false)");
                        }
                        @Override public void onError(int error) {
                            evalJs("window.braviaOnGeminiListening && window.braviaOnGeminiListening(false)");
                            String msg;
                            if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) msg = "Microphone permission is required.";
                            else if (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) msg = "Didn't catch that — try again or pick a shortcut below.";
                            else if (error == SpeechRecognizer.ERROR_AUDIO) msg = "No microphone audio detected — use a quick shortcut below.";
                            else msg = "Microphone error (" + error + ").";
                            evalJs("window.braviaOnGeminiVoiceError && window.braviaOnGeminiVoiceError(" + JSONObject.quote(msg) + ")");
                        }
                        @Override public void onResults(Bundle results) {
                            evalJs("window.braviaOnGeminiListening && window.braviaOnGeminiListening(false)");
                            ArrayList<String> list = results != null ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                            String spoken = (list != null && !list.isEmpty()) ? list.get(0) : "";
                            if (spoken != null && !spoken.trim().isEmpty()) {
                                evalJs("window.braviaOnGeminiSpoken && window.braviaOnGeminiSpoken(" + JSONObject.quote(spoken.trim()) + ")");
                            } else {
                                evalJs("window.braviaOnGeminiVoiceError && window.braviaOnGeminiVoiceError('Could not understand audio — please try again.')");
                            }
                        }
                        @Override public void onPartialResults(Bundle partialResults) {
                            ArrayList<String> list = partialResults != null ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                            if (list != null && !list.isEmpty()) {
                                evalJs("window.braviaOnGeminiPartial && window.braviaOnGeminiPartial(" + JSONObject.quote(list.get(0)) + ")");
                            }
                        }
                        @Override public void onEvent(int eventType, Bundle params) {}
                    });

                    Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
                    intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                    intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
                    intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
                    speechRecognizer.startListening(intent);
                    Log.d("BraviaOS-Gemini", "SpeechRecognizer started");
                } catch (Throwable t) {
                    Log.w("BraviaOS-Gemini", "Speech init error: " + t.getMessage());
                    evalJs("window.braviaOnGeminiVoiceError && window.braviaOnGeminiVoiceError('Microphone unavailable — use the Gemini shortcuts below.')");
                }
            });
        }
    }

    private String buildOtherAppsJson(PackageManager pm, List<ResolveInfo> resolved) {
        JSONArray arr = new JSONArray();
        try {
            List<String[]> items = new ArrayList<>();
            Set<String> seen = new HashSet<>();
            for (ResolveInfo ri : resolved) {
                String pkg = ri.activityInfo.packageName;
                if (DOCK_PACKAGES.contains(pkg) || seen.contains(pkg)) continue;
                if (pkg.startsWith("com.sony.dtv.ecodashboard")
                    || pkg.startsWith("com.sony.dtv.notificationcenter")
                    || pkg.startsWith("com.sony.dtv.seeds.iot")
                    || pkg.startsWith("com.sony.dtv.timers")
                    || pkg.startsWith("com.sony.dtv.osat")
                    || pkg.startsWith("com.sony.dtv.smartmediaapp")
                    || pkg.startsWith("com.sony.dtv.livingfit")
                    || pkg.startsWith("com.sony.dtv.promos")
                    || pkg.startsWith("com.sony.dtv.sonyselect")
                    || pkg.startsWith("com.sony.dtv.smarthelp")) {
                    continue;
                }
                seen.add(pkg);
                CharSequence label = ri.loadLabel(pm);
                items.add(new String[] { label != null ? label.toString() : pkg, pkg });
            }

            Collections.sort(items, (a, b) -> a[0].compareToIgnoreCase(b[0]));
            for (String[] pair : items) {
                JSONObject o = new JSONObject();
                o.put("name", pair[0]);
                o.put("pkg", pair[1]);
                String banner = bannerCache.get(pair[1]);
                if (banner == null) {
                    banner = drawableToBase64Banner(findOfficialTvBanner(pm, pair[1]));
                    bannerCache.put(pair[1], banner);
                }
                o.put("banner", banner);
                arr.put(o);
            }
        } catch (Throwable ignored) {
        }
        return arr.toString();
    }

    private void startTrendingRoutine() {
        if (trendingScheduler != null) return;
        trendingScheduler = Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "bravia-trending-routine");
            t.setDaemon(true);
            return t;
        });
        trendingScheduler.scheduleAtFixedRate(() -> {
            try {
                if (GeminiClient.isHomeTrendingStale(MainActivity.this)) {
                    Log.i("BraviaOS", "Trending routine: refreshing 6h live feed");
                    syncHomeTrendingAsync();
                }
            } catch (Throwable ignored) {}
        }, 30, 30, TimeUnit.MINUTES);
        Log.i("BraviaOS", "Trending auto-refresh routine active (6h TTL, 30m check)");
    }

    private void syncHomeTrendingAsync() {
        if (trendingSyncRunning) return;
        trendingSyncRunning = true;
        new Thread(() -> {
            try {
                String cached = GeminiClient.getCachedHomeTrendingFeed(MainActivity.this);
                if (cached != null && !cached.isEmpty()) {
                    evalJs("window.braviaOnTrendingFeed && window.braviaOnTrendingFeed(" + cached + ")");
                }
                if (GeminiClient.isHomeTrendingStale(MainActivity.this)) {
                    String fresh = GeminiClient.refreshHomeTrendingFeed(MainActivity.this);
                    if (fresh != null && !fresh.isEmpty()) {
                        evalJs("window.braviaOnTrendingFeed && window.braviaOnTrendingFeed(" + fresh + ")");
                    }
                }
            } catch (Throwable t) {
                Log.w("BraviaOS", "Trending sync err: " + t.getMessage());
            } finally {
                trendingSyncRunning = false;
            }
        }, "bravia-home-trending").start();
    }

    private String[] readNovaCfgStatic(){return Mini.config(this);}
}
