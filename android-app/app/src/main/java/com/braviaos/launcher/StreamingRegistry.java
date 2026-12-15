package com.braviaos.launcher;

import android.content.Context;
import android.content.pm.PackageManager;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Canonical registry of the Top 35+ streaming apps on Android TV / Google TV.
 * Drives automatic installed-app preview discovery, live trending feed generation,
 * TVMaze network matching, private local Continue Watching, and Nova voice launches.
 */
public final class StreamingRegistry {
    public static final class Provider {
        public final String id;
        public final String name;
        public final String[] packages;
        public final boolean hasShowPreviews;
        public final boolean core;
        public final String[] tvmazeHints;

        Provider(String id, String name, String[] packages, boolean hasShowPreviews, boolean core, String[] tvmazeHints) {
            this.id = id;
            this.name = name;
            this.packages = packages;
            this.hasShowPreviews = hasShowPreviews;
            this.core = core;
            this.tvmazeHints = tvmazeHints;
        }
    }

    private static final List<Provider> ALL = new ArrayList<>();
    private static final Map<String, Provider> BY_ID = new LinkedHashMap<>();
    private static final Map<String, Provider> BY_PKG = new HashMap<>();

    private static void add(String id, String name, String[] pkgs, boolean hasShowPreviews, boolean core, String... hints) {
        Provider p = new Provider(id, name, pkgs, hasShowPreviews, core, hints);
        ALL.add(p);
        BY_ID.put(id, p);
        for (String pkg : pkgs) {
            BY_PKG.put(pkg, p);
        }
    }

    static {
        // ── Core 6 default Home Dock / Row 2 streaming platforms ──
        add("netflix", "Netflix", new String[] { "com.netflix.ninja", "com.netflix.mediaclient" }, true, true, "netflix");
        add("appletv", "Apple TV", new String[] { "com.apple.atve.sony.appletv", "com.apple.atve.androidtv.appletv", "com.apple.atve.amazon.appletv" }, true, true, "apple");
        add("hbomax", "HBO Max", new String[] { "com.wbd.stream", "com.hbo.hbonow", "com.hbo.hbomax" }, true, true, "hbo", "max");
        add("hulu", "Hulu", new String[] { "com.hulu.livingroomplus", "com.hulu.plus" }, true, true, "hulu", "fx");
        add("disneyplus", "Disney+", new String[] { "com.disney.disneyplus", "com.disney.disneyplus.androidtv" }, true, true, "disney", "fox", "national geographic");
        add("primevideo", "Prime Video", new String[] { "com.amazon.amazonvideo.livingroom", "com.amazon.avod.thirdpartyclient" }, true, true, "prime", "amazon", "mgm");

        // ── Top 29 additional on-demand series/film/anime streaming services (auto-enabled when installed) ──
        add("peacock", "Peacock", new String[] { "com.peacocktv.peacockandroid" }, true, false, "peacock", "nbc", "bravo", "usa network", "syfy");
        add("paramount", "Paramount+", new String[] { "com.cbs.ott", "com.cbs.ca", "com.cbs.app" }, true, false, "paramount", "cbs", "showtime");
        add("crunchyroll", "Crunchyroll", new String[] { "com.crunchyroll.crunchyroid" }, true, false, "crunchyroll");
        add("tubi", "Tubi", new String[] { "com.tubitv" }, true, false, "tubi");
        add("plutotv", "Pluto TV", new String[] { "tv.pluto.android" }, true, false, "pluto");
        add("plex", "Plex", new String[] { "com.plexapp.android" }, true, false, "plex");
        add("starz", "STARZ", new String[] { "com.bydeluxe.d3.android.program.starz", "com.starz.starzplay.android" }, true, false, "starz");
        add("amcplus", "AMC+", new String[] { "com.amcnetworks.amcplus", "com.amcplus.amcfullepisodes" }, true, false, "amc", "ifc", "bbc america");
        add("mgmplus", "MGM+", new String[] { "com.epix.epix.livingroom", "com.epix.epix" }, true, false, "mgm", "epix");
        add("discoveryplus", "discovery+", new String[] { "com.discovery.discoveryplus.androidtv", "com.discovery.discoveryplus.mobile" }, true, false, "discovery", "hgtv", "tlc", "food network");
        add("britbox", "BritBox", new String[] { "com.britbox.us", "com.britbox.android", "com.bbc.britbox" }, true, false, "britbox", "bbc", "itv");
        add("shudder", "Shudder", new String[] { "com.dramafever.shudder", "com.amcnetworks.shudder" }, true, false, "shudder");
        add("mubi", "MUBI", new String[] { "com.mubi" }, true, false, "mubi");
        add("criterion", "The Criterion Channel", new String[] { "com.criterionchannel" }, true, false, "criterion");
        add("vix", "ViX", new String[] { "com.univision.prendetv", "com.televisaunivision.vix", "com.blim.tv" }, true, false, "vix", "univision", "televisa");
        add("viki", "Rakuten Viki", new String[] { "com.viki.android" }, true, false, "viki", "tvn", "kbs", "jtbc", "sbs");
        add("rokuchannel", "The Roku Channel", new String[] { "com.roku.web.trc" }, true, false, "roku");
        add("pbs", "PBS", new String[] { "com.pbs.video" }, true, false, "pbs", "masterpiece");
        add("kanopy", "Kanopy", new String[] { "com.kanopy" }, true, false, "kanopy");
        add("acorn", "Acorn TV", new String[] { "com.acorn.tv", "com.rljentertainment.acorntv" }, true, false, "acorn");
        add("betplus", "BET+", new String[] { "com.bet.plus", "com.viacom.betplus" }, true, false, "bet");
        add("hallmark", "Hallmark+", new String[] { "com.hallmark.moviesnow", "com.crownmedia.hallmark" }, true, false, "hallmark");
        add("dropout", "Dropout", new String[] { "com.vhx.dropout" }, true, false, "dropout");
        add("curiositystream", "Curiosity Stream", new String[] { "com.curiosity.curiositystream" }, true, false, "curiosity");
        add("kocowa", "KOCOWA+", new String[] { "com.wavve.kocowa", "com.kwa.kocowa" }, true, false, "kocowa", "kbs", "mbc", "sbs");
        add("hidive", "HIDIVE", new String[] { "com.hidive.android", "com.sentaifilmworks.hidive" }, true, false, "hidive");
        add("cw", "The CW", new String[] { "com.cw.fullepisodes.android", "com.cw.tv" }, true, false, "cw");
        add("sundancenow", "Sundance Now", new String[] { "com.amcnetworks.sundancenow", "com.dramafever.sundancenow" }, true, false, "sundance");
        add("nebula", "Nebula", new String[] { "tv.nebula.androidtv", "tv.nebula.android" }, true, false, "nebula");

        // ── Video / Live TV / Sports / Audio / Utilities (Brand Hero — no fake series shelves) ──
        add("youtube", "YouTube", new String[] { "com.google.android.youtube.tv" }, false, false, "youtube");
        add("espn", "ESPN", new String[] { "com.espn.score_center", "com.espn.gtv" }, false, false, "espn");
        add("youtubetv", "YouTube TV", new String[] { "com.google.android.youtube.tvunplugged" }, false, false);
        add("fubo", "Fubo", new String[] { "tv.fubo.mobile", "com.fubo.firetv.screen" }, false, false);
        add("sling", "Sling TV", new String[] { "com.sling" }, false, false);
        add("directv", "DIRECTV", new String[] { "com.att.tv" }, false, false);
        add("spotify", "Spotify", new String[] { "com.spotify.tv.android" }, false, false);
        add("ytmusic", "YouTube Music", new String[] { "com.google.android.youtube.tvmusic" }, false, false);
        add("playstore", "Google Play Store", new String[] { "com.android.vending" }, false, false);
    }

    private StreamingRegistry() {}

    public static Provider byId(String id) {
        return id == null ? null : BY_ID.get(id.toLowerCase(Locale.US));
    }

    public static Provider byPackage(String pkg) {
        return pkg == null ? null : BY_PKG.get(pkg);
    }

    public static boolean isInstalled(Context ctx, Provider p) {
        if (ctx == null || p == null) return false;
        PackageManager pm = ctx.getPackageManager();
        for (String pkg : p.packages) {
            try {
                pm.getPackageInfo(pkg, 0);
                return true;
            } catch (Throwable ignored) {}
        }
        return false;
    }

    public static String firstInstalledPackage(Context ctx, Provider p) {
        if (p == null || p.packages.length == 0) return "";
        if (ctx != null) {
            PackageManager pm = ctx.getPackageManager();
            for (String pkg : p.packages) {
                try {
                    pm.getPackageInfo(pkg, 0);
                    return pkg;
                } catch (Throwable ignored) {}
            }
        }
        return p.packages[0];
    }

    /**
     * Returns the core 6 streaming apps plus any installed apps from the Top 35 preview registry
     * (capped at 12 active providers so background artwork + trailer refresh stays fast).
     */
    public static List<Provider> getActivePreviewProviders(Context ctx) {
        List<Provider> active = new ArrayList<>();
        List<Provider> extras = new ArrayList<>();
        for (Provider p : ALL) {
            if (!p.hasShowPreviews) continue;
            if (p.core) {
                active.add(p);
            } else if (isInstalled(ctx, p)) {
                extras.add(p);
            }
        }
        Collections.sort(extras, (a, b) -> a.id.compareTo(b.id));
        int maxExtras = Math.max(0, 12 - active.size());
        for (int i = 0; i < Math.min(extras.size(), maxExtras); i++) {
            active.add(extras.get(i));
        }
        return active;
    }

    /** Deterministic signature of currently active preview providers; changes immediately on app install/remove. */
    public static String getActivePreviewSignature(Context ctx) {
        List<Provider> active = getActivePreviewProviders(ctx);
        List<String> ids = new ArrayList<>(active.size());
        for (Provider p : active) ids.add(p.id);
        Collections.sort(ids);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < ids.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(ids.get(i));
        }
        return sb.toString();
    }

    /** Returns package -> appId map for WatchHistoryListenerService across all supported video/music apps. */
    public static Map<String, String> allWatchHistoryPackages() {
        Map<String, String> map = new HashMap<>();
        for (Provider p : ALL) {
            if ("playstore".equals(p.id)) continue;
            for (String pkg : p.packages) {
                map.put(pkg, p.id);
            }
        }
        return map;
    }

    /** Resolves an appId/target to [packageName, displayName] preferring the installed package variant. */
    public static String[] resolveLaunchTarget(Context ctx, String targetId) {
        Provider p = byId(targetId);
        if (p == null) return null;
        return new String[] { firstInstalledPackage(ctx, p), p.name };
    }

    /** Matches a normalized TVMaze channel/network string against any known streaming provider. */
    public static boolean matchesTvmazeChannel(String platformOrId, String normalizedChannel) {
        if (platformOrId == null || platformOrId.isEmpty() || normalizedChannel == null || normalizedChannel.isEmpty()) {
            return false;
        }
        String plat = platformOrId.toLowerCase(Locale.US).replaceAll("[^a-z0-9 ]", " ").replaceAll("\\s+", " ").trim();
        for (Provider p : ALL) {
            if (p.tvmazeHints == null || p.tvmazeHints.length == 0) continue;
            String pname = p.name.toLowerCase(Locale.US).replaceAll("[^a-z0-9 ]", " ").replaceAll("\\s+", " ").trim();
            boolean platMatch = plat.equals(p.id) || plat.contains(p.id) || plat.contains(pname) || pname.contains(plat);
            if (!platMatch) {
                for (String h : p.tvmazeHints) {
                    if (plat.contains(h)) { platMatch = true; break; }
                }
            }
            if (platMatch) {
                for (String h : p.tvmazeHints) {
                    if (normalizedChannel.contains(h)) return true;
                }
            }
        }
        return false;
    }
}
