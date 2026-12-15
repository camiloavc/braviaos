package com.braviaos.launcher;

import android.animation.AnimatorSet;
import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Outline;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.tv.TvContract;
import android.media.tv.TvInputInfo;
import android.media.tv.TvInputManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Log;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewOutlineProvider;
import android.view.Window;
import android.view.WindowManager;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * BraviaOS v21 — Transparent Floating Nova Voice Assistant Overlay.
 * Floats cleanly over the bottom edge of Netflix, HBO Max, YouTube, Disney+, Hulu, or Apple TV
 * WITHOUT switching tasks or exiting the currently playing show!
 */
public class NovaAssistActivity extends Activity {
    private static final String TAG = "BraviaOS-NovaOverlay";

    private static final Map<String, String[]> APP_MAP = new HashMap<>();
    static {
        APP_MAP.put("netflix", new String[] { "com.netflix.ninja", "Netflix" });
        APP_MAP.put("appletv", new String[] { "com.apple.atve.sony.appletv", "Apple TV" });
        APP_MAP.put("youtube", new String[] { "com.google.android.youtube.tv", "YouTube" });
        APP_MAP.put("hulu", new String[] { "com.hulu.livingroomplus", "Hulu" });
        APP_MAP.put("hbomax", new String[] { "com.wbd.stream", "HBO Max" });
        APP_MAP.put("disneyplus", new String[] { "com.disney.disneyplus", "Disney+" });
        APP_MAP.put("primevideo", new String[] { "com.amazon.amazonvideo.livingroom", "Prime Video" });
        APP_MAP.put("spotify", new String[] { "com.spotify.tv.android", "Spotify" });
    }

    private TextView captionView;
    private TextView subView;
    private ImageView orbView;
    private LinearLayout cardsRow;
    private final List<View> waveBars = new ArrayList<>();
    private final List<AnimatorSet> waveAnims = new ArrayList<>();
    private ObjectAnimator orbPulseX;
    private ObjectAnimator orbPulseY;

    private SpeechRecognizer speechRecognizer;
    private MediaPlayer neuralPlayer;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private Runnable autoDismissTask;
    private volatile boolean isListening = false;
    private volatile boolean isThinking = false;
    private volatile int speakGen = 0;

    private final List<JSONObject> currentCards = new ArrayList<>();
    private int focusedCardIdx = -1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);

        Window w = getWindow();
        if (w != null) {
            w.setBackgroundDrawableResource(android.R.color.transparent);
            w.setGravity(Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
            w.setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
            w.clearFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND);
            w.addFlags(WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL);
        }

        buildFloatingUi();
        startListeningSoon();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        cancelAutoDismiss();
        startListeningSoon();
    }

    private int dp(int v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
    }

    private void buildFloatingUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER_HORIZONTAL | Gravity.BOTTOM);
        root.setPadding(dp(48), dp(36), dp(48), dp(26));

        // Subtle translucent cinematic bottom scrim — top 75% of the live show stays untouched!
        GradientDrawable scrim = new GradientDrawable(
            GradientDrawable.Orientation.TOP_BOTTOM,
            new int[] { 0x0004060C, 0xCC05070E, 0xF205070E }
        );
        root.setBackground(scrim);

        // Optional compact recommendation chips row (hidden unless Nova returns cards)
        cardsRow = new LinearLayout(this);
        cardsRow.setOrientation(LinearLayout.HORIZONTAL);
        cardsRow.setGravity(Gravity.CENTER_HORIZONTAL);
        cardsRow.setVisibility(View.GONE);
        LinearLayout.LayoutParams cardsLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        );
        cardsLp.bottomMargin = dp(14);
        root.addView(cardsRow, cardsLp);

        // Main editorial spoken line
        captionView = new TextView(this);
        captionView.setText("Listening…");
        captionView.setTextColor(Color.WHITE);
        captionView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 21);
        captionView.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        captionView.setGravity(Gravity.CENTER);
        captionView.setMaxLines(3);
        captionView.setShadowLayer(12f, 0f, 3f, 0xE6000000);
        LinearLayout.LayoutParams capLp = new LinearLayout.LayoutParams(dp(760), LinearLayout.LayoutParams.WRAP_CONTENT);
        capLp.bottomMargin = dp(4);
        root.addView(captionView, capLp);

        // Whisper subline
        subView = new TextView(this);
        subView.setText("Ask Nova about this show, or press Back to return");
        subView.setTextColor(0xB8CBD5FF);
        subView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        subView.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams subLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT
        );
        subLp.bottomMargin = dp(12);
        root.addView(subView, subLp);

        // Sleek floating frosted capsule with 3D Optical Glass Nova Orb + flanking live sound waves
        LinearLayout pill = new LinearLayout(this);
        pill.setOrientation(LinearLayout.HORIZONTAL);
        pill.setGravity(Gravity.CENTER_VERTICAL);
        pill.setPadding(dp(22), dp(8), dp(22), dp(8));

        GradientDrawable pillBg = new GradientDrawable();
        pillBg.setCornerRadius(dp(44));
        pillBg.setColor(0x9E101422);
        pillBg.setStroke(dp(1), 0x33FFFFFF);
        pill.setBackground(pillBg);

        addWaveGroup(pill, true);

        // 3D Optical Glass Nova Orb clipped to a razor-sharp circle
        orbView = new ImageView(this);
        int orbPx = dp(56);
        LinearLayout.LayoutParams orbLp = new LinearLayout.LayoutParams(orbPx, orbPx);
        orbLp.leftMargin = dp(14);
        orbLp.rightMargin = dp(14);
        orbView.setScaleType(ImageView.ScaleType.CENTER_CROP);
        orbView.setClipToOutline(true);
        orbView.setOutlineProvider(new ViewOutlineProvider() {
            @Override
            public void getOutline(View view, Outline outline) {
                outline.setOval(0, 0, view.getWidth(), view.getHeight());
            }
        });
        try (InputStream is = getAssets().open("tv_tiles/nova_orb.png")) {
            Bitmap bmp = BitmapFactory.decodeStream(is);
            if (bmp != null) orbView.setImageBitmap(bmp);
        } catch (Throwable ignored) {}
        pill.addView(orbView, orbLp);

        addWaveGroup(pill, false);

        root.addView(pill, new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ));

        setContentView(root);
        setupOrbPulse();
    }

    private void addWaveGroup(LinearLayout parent, boolean leftSide) {
        LinearLayout group = new LinearLayout(this);
        group.setOrientation(LinearLayout.HORIZONTAL);
        group.setGravity(Gravity.CENTER_VERTICAL);
        for (int i = 0; i < 5; i++) {
            View bar = new View(this);
            GradientDrawable bd = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                new int[] { 0xFF93C5FD, 0xFFC4B5FD }
            );
            bd.setCornerRadius(dp(3));
            bar.setBackground(bd);
            bar.setAlpha(0.65f);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(3), dp(10));
            lp.leftMargin = dp(2);
            lp.rightMargin = dp(2);
            group.addView(bar, lp);
            waveBars.add(bar);
        }
        parent.addView(group);
    }

    private void setupOrbPulse() {
        orbPulseX = ObjectAnimator.ofFloat(orbView, "scaleX", 1.0f, 1.12f);
        orbPulseX.setDuration(900);
        orbPulseX.setRepeatMode(ValueAnimator.REVERSE);
        orbPulseX.setRepeatCount(ValueAnimator.INFINITE);

        orbPulseY = ObjectAnimator.ofFloat(orbView, "scaleY", 1.0f, 1.12f);
        orbPulseY.setDuration(900);
        orbPulseY.setRepeatMode(ValueAnimator.REVERSE);
        orbPulseY.setRepeatCount(ValueAnimator.INFINITE);
    }

    private void setWavesActive(boolean active) {
        mainHandler.post(() -> {
            for (AnimatorSet a : waveAnims) a.cancel();
            waveAnims.clear();
            if (active) {
                if (!orbPulseX.isStarted()) { orbPulseX.start(); orbPulseY.start(); }
                for (int i = 0; i < waveBars.size(); i++) {
                    View bar = waveBars.get(i);
                    bar.setAlpha(1.0f);
                    ObjectAnimator sy = ObjectAnimator.ofFloat(bar, "scaleY", 0.7f, 2.7f);
                    sy.setDuration(420 + (i % 5) * 90L);
                    sy.setStartDelay((i % 5) * 70L);
                    sy.setRepeatMode(ValueAnimator.REVERSE);
                    sy.setRepeatCount(ValueAnimator.INFINITE);
                    AnimatorSet set = new AnimatorSet();
                    set.play(sy);
                    set.start();
                    waveAnims.add(set);
                }
            } else {
                orbPulseX.cancel();
                orbPulseY.cancel();
                orbView.setScaleX(1f);
                orbView.setScaleY(1f);
                for (View bar : waveBars) {
                    bar.setScaleY(1f);
                    bar.setAlpha(0.50f);
                }
            }
        });
    }

    private void cancelAutoDismiss() {
        if (autoDismissTask != null) {
            mainHandler.removeCallbacks(autoDismissTask);
            autoDismissTask = null;
        }
    }

    private void scheduleAutoDismiss(long delayMs) {
        cancelAutoDismiss();
        autoDismissTask = () -> {
            if (!isListening && !isThinking && currentCards.isEmpty()) {
                finish();
            }
        };
        mainHandler.postDelayed(autoDismissTask, delayMs);
    }

    private void startListeningSoon() {
        mainHandler.postDelayed(this::startListening, 120);
    }

    private void startListening() {
        cancelAutoDismiss();
        stopAudioInternal();
        isThinking = false;
        currentCards.clear();
        focusedCardIdx = -1;
        cardsRow.setVisibility(View.GONE);
        cardsRow.removeAllViews();

        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            captionView.setText("Voice recognition is unavailable on this TV.");
            subView.setText("Press Back to return to your show");
            return;
        }
        try {
            if (speechRecognizer != null) {
                try { speechRecognizer.destroy(); } catch (Throwable ignored) {}
                speechRecognizer = null;
            }
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) {
                    isListening = true;
                    captionView.setText("Listening…");
                    subView.setText("Ask Nova anything · Press Back to return to your show");
                    setWavesActive(true);
                }
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float rmsdB) {}
                @Override public void onBufferReceived(byte[] buffer) {}
                @Override public void onEndOfSpeech() {
                    isListening = false;
                }
                @Override public void onError(int error) {
                    isListening = false;
                    setWavesActive(false);
                    captionView.setText("Didn't catch that — press OK to speak again");
                    subView.setText("Press Back to return to your show");
                    scheduleAutoDismiss(5500);
                }
                @Override public void onPartialResults(Bundle partialResults) {
                    ArrayList<String> list = partialResults != null ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                    if (list != null && !list.isEmpty()) {
                        captionView.setText("“" + list.get(0) + "”");
                    }
                }
                @Override public void onResults(Bundle results) {
                    isListening = false;
                    ArrayList<String> list = results != null ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                    String spoken = (list != null && !list.isEmpty()) ? list.get(0).trim() : "";
                    if (!spoken.isEmpty()) {
                        askNova(spoken);
                    } else {
                        setWavesActive(false);
                        captionView.setText("Didn't catch that — press OK to speak again");
                        scheduleAutoDismiss(4500);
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
        } catch (Throwable t) {
            Log.w(TAG, "Speech start error: " + t.getMessage());
            setWavesActive(false);
            captionView.setText("Microphone unavailable — press Back to return");
            scheduleAutoDismiss(4000);
        }
    }

    private void askNova(String spoken) {
        if(spoken.toLowerCase(java.util.Locale.ROOT).matches(".*(recommend|suggest|what to watch|what should .*watch|recom[i]?end|qué ver).*")){
            new android.app.AlertDialog.Builder(this)
                .setTitle("Discover · Only the genre is sent to Gemini")
                .setItems(GeminiClient.GENRES,(dialog,i)->askNova(GeminiClient.GENRES[i],true))
                .setOnCancelListener(dialog->finish()).show();
            return;
        }
        askNova(spoken,false);
    }
    private void askNova(final String spoken, final boolean genre) {
        isThinking = true;
        captionView.setText("“" + spoken + "”");
        subView.setText("Nova is thinking…");
        setWavesActive(true);

        new Thread(() -> {
            JSONObject res = GeminiClient.ask(NovaAssistActivity.this, spoken, genre);
            if(isFinishing()||isDestroyed())return;
            isThinking = false;
            final String answer = res.optString("answer", "Done.");
            final String lang = res.optString("lang", "en");
            final String action = res.optString("action", "none").toLowerCase();
            final String target = res.optString("target", "").trim().toLowerCase();
            final String goal = res.optString("goal", "").trim();
            final JSONArray cards = res.optJSONArray("cards");

            mainHandler.post(() -> {
                captionView.setText(answer);
                if (cards != null && cards.length() > 0 && "recommend".equals(action)) {
                    renderCards(cards);
                    subView.setText("← → Browse picks · OK Open · Back Return to show");
                } else {
                    subView.setText("Press OK to ask again · Back to return to your show");
                }
            });

            // Speak using warm human Aoede neural voice, then handle action or gentle auto-dismiss!
            speakNeuralThen(answer, lang, () -> {
                String[] targetInfo = StreamingRegistry.resolveLaunchTarget(this, target);
                if (targetInfo == null && APP_MAP.containsKey(target)) targetInfo = APP_MAP.get(target);
                if ("open_app".equals(action) && targetInfo != null) {
                    launchApp(targetInfo[0]);
                    finish();
                } else if ("agent_play".equals(action) && targetInfo != null) {
                    final String assistPkg = targetInfo[0];
                    runOnUiThread(()->Mini.prompt(this,assistPkg));
                } else if ("open_hdmi1".equals(action)) {
                    openAppleTvHdmi1();
                    finish();
                } else if ("art_mode".equals(action)) {
                    Intent home = new Intent(NovaAssistActivity.this, MainActivity.class);
                    home.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(home);
                    finish();
                } else if (currentCards.isEmpty()) {
                    // Stay cleanly on screen for 3.5s after speaking, then fade away right back into Netflix/HBO Max!
                    scheduleAutoDismiss(3500);
                }
            });
        }).start();
    }

    private void renderCards(JSONArray cards) {
        currentCards.clear();
        cardsRow.removeAllViews();
        int n = Math.min(cards.length(), 4);
        for (int i = 0; i < n; i++) {
            JSONObject c = cards.optJSONObject(i);
            if (c != null) currentCards.add(c);
        }
        if (currentCards.isEmpty()) {
            cardsRow.setVisibility(View.GONE);
            return;
        }
        focusedCardIdx = 0;
        cardsRow.setVisibility(View.VISIBLE);
        refreshCardStyles();
    }

    private void refreshCardStyles() {
        cardsRow.removeAllViews();
        for (int i = 0; i < currentCards.size(); i++) {
            JSONObject c = currentCards.get(i);
            boolean focused = (i == focusedCardIdx);
            LinearLayout card = new LinearLayout(this);
            card.setOrientation(LinearLayout.VERTICAL);
            card.setPadding(dp(14), dp(10), dp(14), dp(10));
            GradientDrawable bg = new GradientDrawable();
            bg.setCornerRadius(dp(14));
            bg.setColor(focused ? 0xFFF5F7FA : 0xB8141826);
            bg.setStroke(dp(1), focused ? 0xFFFFFFFF : 0x33FFFFFF);
            card.setBackground(bg);

            TextView plat = new TextView(this);
            plat.setText(c.optString("platform", "Streaming"));
            plat.setTextSize(TypedValue.COMPLEX_UNIT_SP, 10);
            plat.setTextColor(focused ? 0xFF2563EB : 0xFF93C5FD);
            plat.setTypeface(Typeface.DEFAULT_BOLD);
            card.addView(plat);

            TextView title = new TextView(this);
            title.setText(c.optString("title", ""));
            title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
            title.setTextColor(focused ? 0xFF0A0B10 : Color.WHITE);
            title.setTypeface(Typeface.DEFAULT_BOLD);
            title.setMaxLines(1);
            card.addView(title);

            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(195), LinearLayout.LayoutParams.WRAP_CONTENT);
            lp.leftMargin = dp(6);
            lp.rightMargin = dp(6);
            cardsRow.addView(card, lp);
        }
    }

    private void speakNeuralThen(final String text, final String lang, final Runnable afterDone) {
        final int myGen = ++speakGen;
        new Thread(() -> {
            byte[] wav = GeminiClient.synthesizeSpeech(NovaAssistActivity.this, text, lang);
            if (wav != null && wav.length > 44 && speakGen == myGen) {
                try {
                    File f = new File(getCacheDir(), "nova_overlay_reply.wav");
                    try (FileOutputStream fos = new FileOutputStream(f)) { fos.write(wav); }
                    mainHandler.post(() -> {
                        if (speakGen != myGen || isFinishing()) return;
                        try {
                            stopAudioInternal();
                            neuralPlayer = new MediaPlayer();
                            neuralPlayer.setAudioAttributes(new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_ASSISTANT)
                                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                                .build());
                            neuralPlayer.setDataSource(f.getAbsolutePath());
                            neuralPlayer.setOnCompletionListener(mp -> {
                                try { mp.release(); } catch (Throwable ignored) {}
                                if (neuralPlayer == mp) neuralPlayer = null;
                                setWavesActive(false);
                                if (afterDone != null) afterDone.run();
                            });
                            neuralPlayer.prepare();
                            setWavesActive(true);
                            neuralPlayer.start();
                        } catch (Throwable e) {
                            setWavesActive(false);
                            if (afterDone != null) afterDone.run();
                        }
                    });
                    return;
                } catch (Throwable ignored) {}
            }
            mainHandler.post(() -> {
                setWavesActive(false);
                if (afterDone != null) afterDone.run();
            });
        }).start();
    }

    private void launchApp(String pkg) {
        try {
            PackageManager pm = getPackageManager();
            Intent intent = pm.getLeanbackLaunchIntentForPackage(pkg);
            if (intent == null) intent = pm.getLaunchIntentForPackage(pkg);
            if (intent != null) {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
            }
        } catch (Throwable ignored) {}
    }

    private void openAppleTvHdmi1() {
        try {
            TvInputManager tim = (TvInputManager) getSystemService(TV_INPUT_SERVICE);
            if (tim != null) {
                for (TvInputInfo info : tim.getTvInputList()) {
                    String id = info.getId() != null ? info.getId() : "";
                    CharSequence lbl = info.loadLabel(this);
                    String l = lbl != null ? lbl.toString().toLowerCase() : "";
                    if (l.contains("apple") || id.contains("HW1") || id.contains("HDMI1")) {
                        Intent it = new Intent(Intent.ACTION_VIEW, TvContract.buildChannelUriForPassthroughInput(id));
                        it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(it);
                        return;
                    }
                }
            }
        } catch (Throwable ignored) {}
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        if (event.getAction() == KeyEvent.ACTION_DOWN) {
            int kc = event.getKeyCode();
            if (kc == KeyEvent.KEYCODE_BACK || kc == KeyEvent.KEYCODE_ESCAPE) {
                finish();
                return true;
            }
            if (!currentCards.isEmpty()) {
                if (kc == KeyEvent.KEYCODE_DPAD_RIGHT) {
                    focusedCardIdx = (focusedCardIdx + 1) % currentCards.size();
                    refreshCardStyles();
                    return true;
                }
                if (kc == KeyEvent.KEYCODE_DPAD_LEFT) {
                    focusedCardIdx = (focusedCardIdx - 1 + currentCards.size()) % currentCards.size();
                    refreshCardStyles();
                    return true;
                }
                if (kc == KeyEvent.KEYCODE_DPAD_CENTER || kc == KeyEvent.KEYCODE_ENTER) {
                    JSONObject picked = currentCards.get(Math.max(0, focusedCardIdx));
                    String aid = picked.optString("appId", "").toLowerCase();
                    String[] cardTarget = StreamingRegistry.resolveLaunchTarget(this, aid);
                    if (cardTarget == null && APP_MAP.containsKey(aid)) cardTarget = APP_MAP.get(aid);
                    if (cardTarget != null) {
                        launchApp(cardTarget[0]);
                    }
                    finish();
                    return true;
                }
            } else if (kc == KeyEvent.KEYCODE_DPAD_CENTER || kc == KeyEvent.KEYCODE_ENTER
                || kc == KeyEvent.KEYCODE_ASSIST || kc == KeyEvent.KEYCODE_VOICE_ASSIST) {
                if (!isListening && !isThinking) {
                    startListening();
                }
                return true;
            }
        }
        return super.dispatchKeyEvent(event);
    }

    private void stopAudioInternal() {
        speakGen++;
        if (neuralPlayer != null) {
            try {
                if (neuralPlayer.isPlaying()) neuralPlayer.stop();
                neuralPlayer.release();
            } catch (Throwable ignored) {}
            neuralPlayer = null;
        }
    }

    @Override
    protected void onPause() {
        cancelAutoDismiss();
        if (speechRecognizer != null) {
            try { speechRecognizer.cancel(); } catch (Throwable ignored) {}
        }
        stopAudioInternal();
        setWavesActive(false);
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        cancelAutoDismiss();
        if (speechRecognizer != null) {
            try { speechRecognizer.destroy(); } catch (Throwable ignored) {}
            speechRecognizer = null;
        }
        stopAudioInternal();
        super.onDestroy();
    }
}
