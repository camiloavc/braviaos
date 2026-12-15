package com.braviaos.launcher;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Explicit queries only. No playback data or cloud credentials on the client. */
public final class GeminiClient {
    private static final String TAG = "BraviaOS-Gemini";
    private static final String TTS_MODEL = "gemini-3.8-flash-lite-tts";
    private static final String[] MODELS = new String[] { "gemini-3.5-flash-lite", "gemini-4-neon" };
    private static final Pattern YT_VIDEO_ID_PATTERN = Pattern.compile("\"videoId\":\"([A-Za-z0-9_-]{11})\"");
    private static volatile String cachedWeatherSummary = "";
    private static volatile long cachedWeatherTs = 0L;

    static final String[] GENRES={"Drama","Comedy","Sci-Fi","Mystery","Thriller","Fantasy","History","Action","Adventure","Trending Now","New Releases","Limited Series"};
    private GeminiClient() {}

    private static String todayFormatted() {
        return new SimpleDateFormat("MMMM d, yyyy", Locale.US).format(new Date());
    }

    private static String buildSystemInstruction(Context ctx) {
        int curYear = Calendar.getInstance().get(Calendar.YEAR);
        int prevYear = curYear - 1;
        int minFreshYear = curYear - 4;
        java.util.List<StreamingRegistry.Provider> active = StreamingRegistry.getActivePreviewProviders(ctx);
        StringBuilder activeIds = new StringBuilder();
        for (int i = 0; i < active.size(); i++) {
            if (i > 0) activeIds.append(", ");
            activeIds.append(active.get(i).id);
        }
        String idsList = activeIds.length() > 0 ? activeIds.toString() : "netflix, appletv, hbomax, hulu, disneyplus, primevideo";
        return "You are Nova, a TV assistant for a US household (Chicago). Today is " + todayFormatted() + ". "
            + "Reply briefly in the user's language. Never assume access to viewing history, profiles or the screen. "
            + "Use action none unless specifically requested. Commands are open_app, open_hdmi1, art_mode. "
            + "Only use agent_play for explicit visual navigation help. It will ask for permission. Never claim a show is already playing. "
            + "For Discover by genre or whenever the user asks for show/movie recommendations or what is trending, "
            + "use Google Search ONCE to find what is TRENDING RIGHT NOW in the US (" + prevYear + "-" + curYear
            + " breakout releases, current Top 10 streaming hits, or brand-new " + prevYear + "-" + curYear + " seasons airing now), "
            + "and return action recommend with six (or the exact requested number of) real, currently trending US streaming titles spread across " + idsList + ". "
            + "Match each show strictly to its US streaming platform (Hulu for Hulu/FX originals, Apple TV+ for Apple, HBO Max for HBO/Max, Disney+ for Disney/Marvel/Star Wars, Peacock for Peacock/NBC originals, Paramount+ for Paramount+/CBS/Showtime, etc.). "
            + "Put ONLY the clean base series title in title (never append Season 2 or a year to title; mention the new season or current buzz in note). "
            + "NEVER default to old completed classics from before " + minFreshYear + " unless the user explicitly asks for classics. "
            + "For simple app/TV commands (open app, HDMI 1, art mode), do not search and return cards as []. "
            + "Use targets and appId from " + idsList + ", youtube, spotify, ytmusic, playstore. "
            + "Return JSON per schema. Use en or es for lang.";
    }

    private static boolean wantsLiveSearch(String text, boolean genre) {
        if (genre) return true;
        if (text == null) return false;
        String low = text.trim().toLowerCase(Locale.ROOT);
        boolean pureCmd = low.matches("^(open|launch|start|switch|go to|put on|play|abre|abrir|pon|ponme|cambia|cambiar|entra|modo arte|art mode|hdmi|apple tv).*")
            && !low.matches(".*(recommend|trending|popular|best|good|watch|show|series|movie|pel[ií]cula|recomi|moda|estreno|nuevo|nueva|actual|top|weather|clima|what|who|when|qu[eé]|qui[eé]n|cu[aá]ndo).*");
        return !pureCmd;
    }

    public static void updateCachedWeatherFromJson(String rawJson) {
        if (rawJson == null || rawJson.isEmpty()) return;
        try {
            JSONObject root = new JSONObject(rawJson);
            JSONObject cur = root.optJSONObject("current");
            if (cur == null) return;
            long temp = Math.round(cur.optDouble("temperature_2m", 0));
            long feels = Math.round(cur.optDouble("apparent_temperature", temp));
            long hum = Math.round(cur.optDouble("relative_humidity_2m", 0));
            long wind = Math.round(cur.optDouble("wind_speed_10m", 0));
            int code = cur.optInt("weather_code", 0);
            String cond = describeWmoCode(code);
            String hiLo = "";
            JSONObject daily = root.optJSONObject("daily");
            if (daily != null) {
                JSONArray hiArr = daily.optJSONArray("temperature_2m_max");
                JSONArray loArr = daily.optJSONArray("temperature_2m_min");
                if (hiArr != null && hiArr.length() > 0 && loArr != null && loArr.length() > 0) {
                    hiLo = ", today's high " + Math.round(hiArr.optDouble(0)) + "°F / low " + Math.round(loArr.optDouble(0)) + "°F";
                }
            }
            cachedWeatherSummary = "Chicago right now: " + temp + "°F (feels like " + feels + "°F), " + cond
                + ", wind " + wind + " mph, humidity " + hum + "%" + hiLo;
            cachedWeatherTs = System.currentTimeMillis();
        } catch (Throwable ignored) {
        }
    }

    private static String describeWmoCode(int code) {
        if (code == 0) return "Clear sky";
        if (code == 1) return "Mainly clear";
        if (code == 2) return "Partly cloudy";
        if (code == 3) return "Overcast";
        if (code == 45 || code == 48) return "Foggy";
        if (code >= 51 && code <= 57) return "Light drizzle";
        if (code >= 61 && code <= 67) return "Rain";
        if (code >= 71 && code <= 77) return "Snow";
        if (code >= 80 && code <= 82) return "Rain showers";
        if (code == 85 || code == 86) return "Snow showers";
        if (code >= 95) return "Thunderstorm";
        return "Cloudy";
    }

    private static String getLiveChicagoWeatherContext(String prompt) {
        long age = System.currentTimeMillis() - cachedWeatherTs;
        boolean wantsWeather = prompt != null && prompt.toLowerCase(Locale.US)
            .matches(".*(weather|clima|tiempo|forecast|temperature|temp|rain|snow|lluvia|nieve|cold|warm|hot|outside|afuera).*");
        if(!wantsWeather)return "";
        if ((cachedWeatherSummary.isEmpty() || age > 10 * 60 * 1000L) && wantsWeather) {
            try {
                String apiUrl = "https://api.open-meteo.com/v1/forecast"
                    + "?latitude=41.8781&longitude=-87.6298"
                    + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"
                    + "&daily=temperature_2m_max,temperature_2m_min"
                    + "&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FChicago&forecast_days=1";
                HttpURLConnection conn = (HttpURLConnection) new URL(apiUrl).openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(4000);
                conn.setReadTimeout(5000);
                conn.setRequestProperty("User-Agent", "BraviaOS/23.0");
                if (conn.getResponseCode() >= 200 && conn.getResponseCode() < 300) {
                    StringBuilder sb = new StringBuilder();
                    try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                        String line;
                        while ((line = br.readLine()) != null) sb.append(line);
                    }
                    updateCachedWeatherFromJson(sb.toString());
                }
                conn.disconnect();
            } catch (Throwable ignored) {
            }
        }
        return cachedWeatherSummary.isEmpty() ? "" : ("\n[Live Chicago weather: " + cachedWeatherSummary + "]");
    }

    public static JSONObject ask(Context ctx,String text,boolean genre) {
        if(text==null || text.isEmpty() || text.length()>1000)return makeError("Please try again.");
        if(genre&&!java.util.Arrays.asList(GENRES).contains(text))return makeError("Choose a genre.");
        String input;
        if (genre) {
            String today = todayFormatted();
            int curYear = Calendar.getInstance().get(Calendar.YEAR);
            int prevYear = curYear - 1;
            if ("Trending Now".equals(text)) {
                input = "Discover what is trending right now on US streaming platforms (" + today + "): 6 top buzzworthy " + prevYear + "-" + curYear + " series across platforms.";
            } else if ("New Releases".equals(text)) {
                input = "Discover brand-new TV series and fresh seasons released recently (" + today + ") on US streaming platforms.";
            } else if ("Limited Series".equals(text)) {
                input = "Discover trending recent limited series and miniseries (" + prevYear + "-" + curYear + ", as of " + today + ") on US streaming platforms.";
            } else {
                input = "Discover by genre: " + text + " (currently trending " + prevYear + "-" + curYear + " US streaming TV series as of " + today + ")";
            }
        } else {
            input = text + getLiveChicagoWeatherContext(text);
        }
        boolean useSearch = wantsLiveSearch(text, genre);
        for (String model : MODELS) {
            try {
                JSONObject res=callModel(ctx,model,input,useSearch);
                if(res!=null) {
                    if(genre){
                        res.put("action","recommend");
                        enrichCardsParallel(ctx, res.optJSONArray("cards"), "n", 6, true, 6500);
                    } else {
                        if("recommend".equals(res.optString("action")) && res.optJSONArray("cards")!=null && res.optJSONArray("cards").length()>0){
                            enrichCardsParallel(ctx, res.optJSONArray("cards"), "n", 6, true, 6500);
                        } else {
                            res.put("cards",new JSONArray());
                        }
                        if("agent_play".equals(res.optString("action")) &&
                            !text.toLowerCase(Locale.ROOT).matches(".*(help|guide|navigat|ay[uú]d|naveg|gu[ií]a).*"))res.put("action","open_app");
                    }
                    return res;
                }
            }catch(Exception ignored){}
        }
        return makeError("Nova is offline. Local picks are available on Home.");
    }

    private static JSONObject callModel(Context ctx,String model,String prompt,boolean useSearch) throws Exception {
        JSONObject req = new JSONObject();
        req.put("model", model);
        req.put("system_instruction", buildSystemInstruction(ctx));
        req.put("input", prompt);
        req.put("store", false);
        if (useSearch) {
            req.put("tools", new JSONArray().put(new JSONObject().put("type", "google_search")));
        }
        if ("gemini-4-neon".equals(model)) {
            req.put("generation_config", new JSONObject().put("thinking_level", "low"));
        }

        JSONObject cardProps = new JSONObject();
        cardProps.put("title", new JSONObject().put("type", "string"));
        cardProps.put("platform", new JSONObject().put("type", "string"));
        cardProps.put("appId", new JSONObject().put("type", "string"));
        cardProps.put("note", new JSONObject().put("type", "string"));

        JSONObject cardItem = new JSONObject();
        cardItem.put("type", "object");
        cardItem.put("properties", cardProps);
        cardItem.put("required", new JSONArray().put("title").put("platform").put("appId").put("note"));

        JSONObject rootProps = new JSONObject();
        rootProps.put("answer", new JSONObject().put("type", "string"));
        rootProps.put("lang", new JSONObject().put("type", "string"));
        rootProps.put("action", new JSONObject().put("type", "string"));
        rootProps.put("target", new JSONObject().put("type", "string"));
        rootProps.put("cards", new JSONObject().put("type", "array").put("items", cardItem));

        JSONObject format = new JSONObject();
        format.put("type", "object");
        format.put("properties", rootProps);
        format.put("required",new JSONArray().put("answer").put("lang").put("action").put("target").put("cards"));
        req.put("response_format", format);

        HttpURLConnection conn=Mini.connection(ctx,"/v30/dialog");
        conn.setRequestMethod("POST");
        conn.setConnectTimeout(8000);
        conn.setReadTimeout(35000);
        conn.setDoOutput(true);
        conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");

        byte[] body = req.toString().getBytes(StandardCharsets.UTF_8);
        conn.setFixedLengthStreamingMode(body.length);
        try (OutputStream os = conn.getOutputStream()) {
            os.write(body);
        }

        int code = conn.getResponseCode();
        InputStream stream = (code >= 200 && code < 300) ? conn.getInputStream() : conn.getErrorStream();
        StringBuilder sb = new StringBuilder();
        if (stream != null) {
            try (BufferedReader br = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))) {
                String line;
                while ((line = br.readLine()) != null) sb.append(line);
            }
        }
        conn.disconnect();

        if (code < 200 || code >= 300) {
            throw new RuntimeException("HTTP " + code);
        }

        JSONObject envelope = new JSONObject(sb.toString());
        JSONArray steps = envelope.optJSONArray("steps");
        if (steps == null) throw new RuntimeException("No steps in response");

        String textOut = null;
        for (int i = steps.length() - 1; i >= 0; i--) {
            JSONObject step = steps.optJSONObject(i);
            if (step == null || !"model_output".equals(step.optString("type"))) continue;
            JSONArray content = step.optJSONArray("content");
            if (content == null) continue;
            for (int j = 0; j < content.length(); j++) {
                JSONObject part = content.optJSONObject(j);
                if (part != null && "text".equals(part.optString("type"))) {
                    String t = part.optString("text", "").trim();
                    if (!t.isEmpty()) {
                        textOut = t;
                        break;
                    }
                }
            }
            if (textOut != null) break;
        }

        if (textOut == null) throw new RuntimeException("Empty response");
        JSONObject parsed = new JSONObject(textOut);
        parsed.put("ok", true);
        parsed.put("model", model);
        Log.d(TAG, "OK model=" + model + " search=" + useSearch + " action=" + parsed.optString("action"));
        return parsed;
    }

    private static JSONObject makeError(String msg) {
        JSONObject o = new JSONObject();
        try {
            o.put("ok", false);
            o.put("answer", msg);
            o.put("lang", "en");
            o.put("action", "none");
            o.put("target", "");
            o.put("goal", "");
            o.put("add_like", "");
            o.put("add_dislike", "");
            o.put("cards", new JSONArray());
        } catch (Throwable ignored) {
        }
        return o;
    }

    /**
     * Synthesizes warm, natural neural studio WAV speech using Gemini 3.8 Flash-Lite TTS (v1beta/interactions, store=false).
     * Returns raw WAV bytes or null on failure so caller can fall back gracefully.
     */
    public static byte[] synthesizeSpeech(Context ctx, String text, String lang) {
        if(text==null||text.trim().isEmpty())return null;
        try {
            JSONObject req = new JSONObject();
            req.put("model", TTS_MODEL);
            req.put("input", text.trim());
            req.put("response_modalities", new JSONArray().put("audio"));
            req.put("store", false);

            JSONObject voiceCfg = new JSONObject();
            voiceCfg.put("voice", "Aoede"); // Warm, calm, natural conversational voice
            voiceCfg.put("language", "es".equalsIgnoreCase(lang) ? "es-US" : "en-US");

            JSONObject genCfg = new JSONObject();
            genCfg.put("speech_config", new JSONArray().put(voiceCfg));
            req.put("generation_config", genCfg);

            HttpURLConnection conn=Mini.connection(ctx,"/v30/speech");
            conn.setRequestMethod("POST");
            conn.setConnectTimeout(6000);
            conn.setReadTimeout(15000);
            conn.setDoOutput(true);
            conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");

            try (OutputStream os = conn.getOutputStream()) {
                os.write(req.toString().getBytes(StandardCharsets.UTF_8));
            }

            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) {
                conn.disconnect();
                Log.w(TAG, "TTS HTTP " + code);
                return null;
            }

            StringBuilder sb = new StringBuilder();
            try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = br.readLine()) != null) sb.append(line);
            }
            conn.disconnect();

            JSONObject envelope = new JSONObject(sb.toString());
            JSONArray steps = envelope.optJSONArray("steps");
            if (steps == null) return null;
            for (int i = steps.length() - 1; i >= 0; i--) {
                JSONObject step = steps.optJSONObject(i);
                if (step == null || !"model_output".equals(step.optString("type"))) continue;
                JSONArray content = step.optJSONArray("content");
                if (content == null) continue;
                for (int j = 0; j < content.length(); j++) {
                    JSONObject part = content.optJSONObject(j);
                    if (part != null && "audio".equals(part.optString("type"))) {
                        String b64 = part.optString("data", "");
                        if (!b64.isEmpty()) {
                            byte[] wav = Base64.decode(b64, Base64.DEFAULT);
                            Log.d(TAG, "TTS_NEURAL_OK bytes=" + wav.length);
                            return wav;
                        }
                    }
                }
            }
        } catch (Throwable t) {
            Log.w(TAG, "Neural TTS failed: " + t.getMessage());
        }
        return null;
    }

    private static final String TRENDING_PREFS = "bravia_trending_v31_6";
    private static final long TRENDING_TTL_MS = 6L * 3600_000L;

    public static String getCachedHomeTrendingFeed(Context ctx) {
        if (ctx == null) return null;
        try {
            SharedPreferences sp = ctx.getSharedPreferences(TRENDING_PREFS, Context.MODE_PRIVATE);
            String json = sp.getString("feed_json", "");
            if (json == null || json.isEmpty()) return null;
            File dir = new File(ctx.getCacheDir(), "trending_art");
            File probe = new File(dir, "h0_bg.jpg");
            if (!probe.isFile() || probe.length() < 1000) return null;
            return json;
        } catch (Throwable ignored) {
            return null;
        }
    }

    public static boolean isHomeTrendingStale(Context ctx) {
        if (ctx == null) return true;
        try {
            SharedPreferences sp = ctx.getSharedPreferences(TRENDING_PREFS, Context.MODE_PRIVATE);
            long ts = sp.getLong("feed_ts", 0L);
            if (ts <= 0L || (System.currentTimeMillis() - ts) >= TRENDING_TTL_MS) return true;
            String savedSig = sp.getString("providers_sig", "");
            String currentSig = StreamingRegistry.getActivePreviewSignature(ctx);
            if (!currentSig.equals(savedSig)) return true;
            return getCachedHomeTrendingFeed(ctx) == null;
        } catch (Throwable ignored) {
            return true;
        }
    }

    /** Public US trending streaming feed (no user/viewing history). Auto-discovers installed Top-35 streaming apps. */
    public static String refreshHomeTrendingFeed(Context ctx) {
        if (ctx == null) return null;
        int curYear = Calendar.getInstance().get(Calendar.YEAR);
        int prevYear = curYear - 1;
        java.util.List<StreamingRegistry.Provider> active = StreamingRegistry.getActivePreviewProviders(ctx);
        String currentSig = StreamingRegistry.getActivePreviewSignature(ctx);
        int total = Math.max(12, active.size() * 2);
        StringBuilder perPlat = new StringBuilder();
        JSONArray activeJson = new JSONArray();
        for (int i = 0; i < active.size(); i++) {
            StreamingRegistry.Provider p = active.get(i);
            activeJson.put(p.id);
            if (i > 0) perPlat.append(i == active.size() - 1 ? ", and " : ", ");
            perPlat.append("2 on ").append(p.id);
        }
        String prompt = "Discover " + total + " currently trending US streaming TV series right now (" + todayFormatted()
            + ", " + prevYear + "-" + curYear + " breakout releases or brand-new seasons): "
            + "include " + perPlat + ". "
            + "Order cards with the hottest cross-platform hits first (1 per platform), followed by the second pick per platform. "
            + "Return action recommend with all " + total + " titles in cards.";
        long enrichTimeout = Math.min(36000L, Math.max(18000L, active.size() * 3800L));
        for (String model : MODELS) {
            try {
                JSONObject res = callModel(ctx, model, prompt, true);
                if (res == null) continue;
                JSONArray cards = res.optJSONArray("cards");
                if (cards == null || cards.length() == 0) continue;
                enrichCardsParallel(ctx, cards, "h", total, true, enrichTimeout);
                JSONObject out = new JSONObject();
                out.put("ok", true);
                out.put("updatedAt", System.currentTimeMillis());
                out.put("activeProviders", activeJson);
                out.put("items", cards);
                String payload = out.toString();
                ctx.getSharedPreferences(TRENDING_PREFS, Context.MODE_PRIVATE)
                    .edit()
                    .putString("feed_json", payload)
                    .putLong("feed_ts", System.currentTimeMillis())
                    .putString("providers_sig", currentSig)
                    .apply();
                Log.d(TAG, "HOME_TRENDING_OK count=" + cards.length() + " providers=" + currentSig + " model=" + model);
                return payload;
            } catch (Throwable t) {
                Log.w(TAG, "HOME_TRENDING_ERR model=" + model + " err=" + t.getMessage());
            }
        }
        return null;
    }

    private static void enrichCardsParallel(Context ctx, JSONArray cards, String prefix, int maxCards, boolean withTrailer, long timeoutMs) {
        if (cards == null || cards.length() == 0) return;
        int n = Math.min(cards.length(), maxCards);
        long stamp = System.currentTimeMillis() / 1000L;
        CountDownLatch latch = new CountDownLatch(n);
        ExecutorService pool = Executors.newFixedThreadPool(Math.min(5, n));
        for (int i = 0; i < n; i++) {
            final int idx = i;
            final JSONObject card = cards.optJSONObject(i);
            if (card == null) { latch.countDown(); continue; }
            pool.execute(() -> {
                try {
                    String title = card.optString("title", "").trim();
                    String plat = card.optString("platform", "").trim();
                    if (!title.isEmpty()) {
                        String key = prefix + idx;
                        String[] media = resolveShowMedia(ctx, title, plat, key, stamp, withTrailer);
                        if (media != null) {
                            synchronized (card) {
                                if (media[0] != null && !media[0].isEmpty()) card.put("thumbUrl", media[0]);
                                if (media[1] != null && !media[1].isEmpty()) card.put("bgUrl", media[1]);
                                if (media[2] != null && !media[2].isEmpty()) card.put("metaLine", media[2]);
                                if (media[3] != null && !media[3].isEmpty()) card.put("ytId", media[3]);
                            }
                        }
                    }
                } catch (Throwable ignored) {
                } finally {
                    latch.countDown();
                }
            });
        }
        try { latch.await(timeoutMs, TimeUnit.MILLISECONDS); } catch (InterruptedException ignored) {}
        pool.shutdownNow();
    }

    private static String normalizeTitle(String s) {
        if (s == null) return "";
        return s.toLowerCase(Locale.US).replaceAll("[^a-z0-9 ]", " ").replaceAll("\\s+", " ").trim();
    }

    private static String httpGetText(String urlStr, int timeoutMs, int maxBytes) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(urlStr);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(timeoutMs);
            conn.setReadTimeout(timeoutMs);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36");
            conn.setRequestProperty("Accept-Language", "en-US,en;q=0.9");
            if (conn.getResponseCode() < 200 || conn.getResponseCode() >= 300) return null;
            try (InputStream is = conn.getInputStream()) {
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                byte[] chunk = new byte[8192];
                int n, total = 0;
                while ((n = is.read(chunk)) > 0 && total < maxBytes) {
                    buf.write(chunk, 0, n);
                    total += n;
                }
                return buf.toString("UTF-8");
            }
        } catch (Throwable t) {
            return null;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    /** Downloads allowlisted image once and saves both crisp 16:9 HD hero (<=1920x1080) and 480x270 card thumb to cache. */
    private static String[] saveShowArtFiles(Context ctx, String imgUrl, String key, long stamp) {
        if (ctx == null || imgUrl == null || !imgUrl.startsWith("https://")) return null;
        HttpURLConnection conn = null;
        try {
            URL url = new URL(imgUrl);
            String host = url.getHost() != null ? url.getHost().toLowerCase(Locale.US) : "";
            if (!host.equals("static.tvmaze.com") && !host.equals("i.ytimg.com")) return null;
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(3500);
            conn.setReadTimeout(5000);
            conn.setInstanceFollowRedirects(false);
            conn.setRequestProperty("User-Agent", "Mozilla/5.0");
            if (conn.getResponseCode() != 200) return null;
            byte[] raw;
            try (InputStream is = conn.getInputStream()) {
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                byte[] chunk = new byte[8192];
                int n, total = 0;
                while ((n = is.read(chunk)) > 0 && total < 4500000) {
                    buf.write(chunk, 0, n);
                    total += n;
                }
                raw = buf.toByteArray();
            }
            if (raw.length < 1000) return null;
            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            BitmapFactory.decodeByteArray(raw, 0, raw.length, bounds);
            if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null;
            int sample = 1;
            while (bounds.outWidth / (sample * 2) >= 1920 && bounds.outHeight / (sample * 2) >= 1080) sample *= 2;
            BitmapFactory.Options opts = new BitmapFactory.Options();
            opts.inSampleSize = sample;
            Bitmap bmp = BitmapFactory.decodeByteArray(raw, 0, raw.length, opts);
            if (bmp == null) return null;

            int w = bmp.getWidth(), h = bmp.getHeight();
            int cw = w, ch = h, cx = 0, cy = 0;
            if ((float) w / h > 16f / 9f) {
                cw = Math.max(1, Math.round(h * 16f / 9f));
                cx = (w - cw) / 2;
            } else {
                ch = Math.max(1, Math.round(w * 9f / 16f));
                cy = Math.max(0, (h - ch) / 4);
            }
            Bitmap cropped = Bitmap.createBitmap(bmp, cx, cy, cw, ch);
            if (cropped != bmp) bmp.recycle();

            Bitmap hero = cropped;
            if (cropped.getWidth() > 1920) {
                hero = Bitmap.createScaledBitmap(cropped, 1920, 1080, true);
                if (hero != cropped) cropped.recycle();
            }
            Bitmap thumb = Bitmap.createScaledBitmap(hero, 480, 270, true);

            File dir = new File(ctx.getCacheDir(), "trending_art");
            if (!dir.exists()) dir.mkdirs();
            File bgFile = new File(dir, key + "_bg.jpg");
            File tFile = new File(dir, key + "_t.jpg");

            boolean bgOk = false, tOk = false;
            try (FileOutputStream fos = new FileOutputStream(bgFile)) {
                bgOk = hero.compress(Bitmap.CompressFormat.JPEG, 88, fos);
            }
            try (FileOutputStream fos = new FileOutputStream(tFile)) {
                tOk = thumb.compress(Bitmap.CompressFormat.JPEG, 85, fos);
            }
            if (thumb != hero) thumb.recycle();
            hero.recycle();

            if (bgOk && tOk && bgFile.length() > 1000 && tFile.length() > 500) {
                return new String[] {
                    "trending_art/" + key + "_t.jpg?v=" + stamp,
                    "trending_art/" + key + "_bg.jpg?v=" + stamp
                };
            }
            return null;
        } catch (Throwable t) {
            return null;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static String resolveOfficialTrailerYtId(String searchTitle, String platform) {
        try {
            String q = URLEncoder.encode(searchTitle + " " + platform + " official trailer", "UTF-8");
            String html = httpGetText("https://www.youtube.com/results?search_query=" + q, 5000, 1450000);
            if (html != null) {
                Matcher m = YT_VIDEO_ID_PATTERN.matcher(html);
                if (m.find()) return m.group(1);
            }
        } catch (Throwable ignored) {}
        return "";
    }

    private static String[] resolveShowMedia(Context ctx, String title, String platform, String key, long stamp, boolean withTrailer) {
        String imgUrl = null;
        String fallbackPortrait = null;
        String metaLine = "";
        String searchTitle = title.replaceAll("(?i)\\s*(\\([^)]*season[^)]*\\)|[:-]?\\s*season\\s+\\d+).*$", "").trim();
        if (searchTitle.isEmpty()) searchTitle = title;
        int curYear = Calendar.getInstance().get(Calendar.YEAR);
        try {
            String body = httpGetText("https://api.tvmaze.com/search/shows?q=" + URLEncoder.encode(searchTitle, "UTF-8"), 3000, 120000);
            if (body != null && !body.isEmpty()) {
                JSONArray results = new JSONArray(body);
                String want = normalizeTitle(searchTitle);
                String plat = normalizeTitle(platform);
                int bestId = -1, bestScore = -1;
                for (int i = 0; i < Math.min(results.length(), 8); i++) {
                    JSONObject row = results.optJSONObject(i);
                    JSONObject show = row != null ? row.optJSONObject("show") : null;
                    if (show == null) continue;
                    String nm = normalizeTitle(show.optString("name", ""));
                    int sc = 0;
                    if (nm.equals(want)) sc += 120;
                    else if (nm.startsWith(want + " ") || want.startsWith(nm + " ")) sc += 75;
                    else if (nm.contains(want) || want.contains(nm)) sc += 45;
                    else continue;
                    JSONObject wc = show.optJSONObject("webChannel"), nt = show.optJSONObject("network");
                    String ch = normalizeTitle((wc != null ? wc.optString("name", "") : "") + " " + (nt != null ? nt.optString("name", "") : ""));
                    if (!plat.isEmpty() && !ch.isEmpty()) {
                        if (StreamingRegistry.matchesTvmazeChannel(plat, ch)) sc += 60;
                    }
                    String prem = show.optString("premiered", "");
                    if (prem.length() >= 4) {
                        try {
                            int y = Integer.parseInt(prem.substring(0, 4));
                            if (y >= curYear - 2) sc += 25;
                            else if (y >= 2015) sc += 10;
                        } catch (Exception ignored) {}
                    }
                    if (sc > bestScore) {
                        bestScore = sc;
                        bestId = show.optInt("id", -1);
                        JSONObject imObj = show.optJSONObject("image");
                        if (imObj != null) {
                            String m = imObj.optString("original", imObj.optString("medium", ""));
                            if (m.startsWith("http://")) m = "https://" + m.substring(7);
                            if (m.startsWith("https://")) fallbackPortrait = m;
                        }
                        StringBuilder ml = new StringBuilder();
                        if (prem.length() >= 4) ml.append(prem.substring(0, 4));
                        JSONArray genres = show.optJSONArray("genres");
                        if (genres != null && genres.length() > 0) {
                            if (ml.length() > 0) ml.append(" · ");
                            ml.append(genres.optString(0));
                        }
                        JSONObject rat = show.optJSONObject("rating");
                        if (rat != null && !rat.isNull("average")) {
                            double avg = rat.optDouble("average", 0);
                            if (avg > 0) {
                                if (ml.length() > 0) ml.append(" · ");
                                ml.append("★ ").append(String.format(Locale.US, "%.1f", avg));
                            }
                        }
                        metaLine = ml.toString();
                    }
                }
                if (bestId > 0) {
                    String imgsBody = httpGetText("https://api.tvmaze.com/shows/" + bestId + "/images", 3000, 120000);
                    if (imgsBody != null && !imgsBody.isEmpty()) {
                        JSONArray imgs = new JSONArray(imgsBody);
                        for (int i = 0; i < imgs.length(); i++) {
                            JSONObject im = imgs.optJSONObject(i);
                            if (im == null || !"background".equals(im.optString("type"))) continue;
                            JSONObject res = im.optJSONObject("resolutions");
                            JSONObject orig = res != null ? res.optJSONObject("original") : null;
                            String u = orig != null ? orig.optString("url", "") : "";
                            if (u.startsWith("http://")) u = "https://" + u.substring(7);
                            if (u.startsWith("https://")) { imgUrl = u; break; }
                        }
                    }
                }
            }
        } catch (Throwable ignored) {}

        String ytId = withTrailer ? resolveOfficialTrailerYtId(searchTitle, platform) : "";

        // 1. Try crisp TVMaze 16:9 HD background first
        String[] paths = saveShowArtFiles(ctx, imgUrl, key, stamp);
        // 2. Fallback: official YouTube 16:9 trailer maxres/mq thumbnail
        if (paths == null) {
            if (ytId.isEmpty()) ytId = resolveOfficialTrailerYtId(searchTitle, platform);
            if (!ytId.isEmpty()) {
                paths = saveShowArtFiles(ctx, "https://i.ytimg.com/vi/" + ytId + "/maxresdefault.jpg", key, stamp);
                if (paths == null) paths = saveShowArtFiles(ctx, "https://i.ytimg.com/vi/" + ytId + "/mqdefault.jpg", key, stamp);
            }
        }
        // 3. Fallback: TVMaze show image cropped 16:9
        if (paths == null && fallbackPortrait != null) {
            paths = saveShowArtFiles(ctx, fallbackPortrait, key, stamp);
        }
        String thumbPath = paths != null ? paths[0] : "";
        String bgPath = paths != null ? paths[1] : "";
        Log.d(TAG, "CARD_ART key=" + key + " title=" + title + " ok=" + (paths != null) + " yt=" + ytId + " meta=" + metaLine);
        return (!thumbPath.isEmpty() || !metaLine.isEmpty() || !ytId.isEmpty())
            ? new String[] { thumbPath, bgPath, metaLine, ytId }
            : null;
    }
}
