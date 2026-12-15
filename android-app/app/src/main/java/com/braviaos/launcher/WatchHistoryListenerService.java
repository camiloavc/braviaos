package com.braviaos.launcher;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaMetadata;
import android.media.session.*;
import android.service.notification.NotificationListenerService;
import android.util.Base64;
import android.util.Log;
import org.json.*;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Only PLAYING sessions for supported packages. Local bitmaps first; YouTube-only official CDN thumbs for YouTube sessions. */
public final class WatchHistoryListenerService extends NotificationListenerService {
    private static final String STORE = "private_sessions_v30";
    private static final Set<String> IN_FLIGHT = Collections.newSetFromMap(new ConcurrentHashMap<>());
    private static final Pattern YT_ID_EXACT = Pattern.compile("^[A-Za-z0-9_-]{11}$");
    private static final Pattern YT_ID_IN_URL = Pattern.compile("(?:i\\.ytimg\\.com/vi/|youtu\\.be/|[?&]v=)([A-Za-z0-9_-]{11})");
    private static final Pattern YT_ID_IN_HTML = Pattern.compile("\"videoId\":\"([A-Za-z0-9_-]{11})\"");
    private static final Map<String,String> APPS = new HashMap<>();
    static {
        APPS.put("com.netflix.ninja","netflix");
        APPS.put("com.apple.atve.sony.appletv","appletv");
        APPS.put("com.wbd.stream","hbomax");
        APPS.put("com.hbo.hbonow","hbomax");
        APPS.put("com.disney.disneyplus","disneyplus");
        APPS.put("com.hulu.livingroomplus","hulu");
        APPS.put("com.amazon.amazonvideo.livingroom","primevideo");
        APPS.put("com.google.android.youtube.tv","youtube");
        APPS.put("com.spotify.tv.android","spotify");
        APPS.put("com.google.android.youtube.tvmusic","ytmusic");
    }
    private static SharedPreferences db(Context c){return c.getSharedPreferences(STORE,MODE_PRIVATE);}
    static boolean valid(String id){return "profile1".equals(id)||"profile2".equals(id)||"together".equals(id);}
    static synchronized void select(Context c, String id){
        if(valid(id)&&!id.equals(db(c).getString("active","")))
            db(c).edit().putString("active",id).putLong("changed",android.os.SystemClock.elapsedRealtime()).apply();
    }
    static synchronized String read(Context c,String id) {
        return valid(id) && id.equals(db(c).getString("active",""))?db(c).getString(id,"[]"):"[]";
    }
    static synchronized void clear(Context c,String id){
        if(valid(id) && id.equals(db(c).getString("active",""))) db(c).edit().remove(id).apply();
    }
    private final class Observer extends MediaController.Callback {
        final MediaController controller;
        String owner="",last="";
        long previous=0;
        boolean playing=false;
        Observer(MediaController c){controller=c;}
        @Override public void onPlaybackStateChanged(PlaybackState state){inspect();}
        @Override public void onMetadataChanged(MediaMetadata md){inspect();}
        @Override public void onSessionDestroyed(){detach(controller.getSessionToken());}
        void inspect(){
            PlaybackState state=controller.getPlaybackState();
            if(state==null||state.getState()!=PlaybackState.STATE_PLAYING){playing=false;return;}
            if(!playing){
                playing=true;
                owner=db(WatchHistoryListenerService.this).getString("active","");
                long change=db(WatchHistoryListenerService.this).getLong("changed",0);
                if(change<=android.os.SystemClock.elapsedRealtime() && state.getLastPositionUpdateTime()<change) owner="";
            }
            MediaMetadata md=controller.getMetadata();
            if(md==null || !valid(owner))return;
            String title=md.getString(MediaMetadata.METADATA_KEY_TITLE);
            if(title==null||title.trim().isEmpty())title=md.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE);
            if(title==null || title.trim().length()<2 || title.length()>160)return;
            String app=APPS.get(controller.getPackageName());
            if(app==null || title.equalsIgnoreCase(app) || title.equalsIgnoreCase("Home"))return;
            String series=extractSeriesName(md,app,title.trim());
            String displayTitle=(series!=null && !series.isEmpty()) ? series : title.trim();
            long now=android.os.SystemClock.elapsedRealtime();
            if(last.equals(displayTitle)&&now-previous<30000)return;
            previous=now;last=displayTitle;
            save(WatchHistoryListenerService.this,owner,app,displayTitle,md,state);
        }
    }
    private final Map<MediaSession.Token,Observer> subs=new HashMap<>();
    private MediaSessionManager manager;
    private final MediaSessionManager.OnActiveSessionsChangedListener changes=this::refresh;
    private void detach(MediaSession.Token t){
        Observer o=subs.remove(t);
        if(o!=null) o.controller.unregisterCallback(o);
    }
    private void refresh(List<MediaController> list){
        Set<MediaSession.Token> keep=new HashSet<>();
        if(list!=null)for(MediaController c:list){
            if(c==null||!APPS.containsKey(c.getPackageName()))continue;
            MediaSession.Token t=c.getSessionToken();keep.add(t);
            if(subs.containsKey(t))continue;
            Observer o=new Observer(c);
            subs.put(t,o);c.registerCallback(o);o.inspect();
        }
        for(MediaSession.Token t:new HashSet<>(subs.keySet()))if(!keep.contains(t))detach(t);
    }
    @Override public void onListenerConnected(){
        super.onListenerConnected();
        manager=(MediaSessionManager)getSystemService(MEDIA_SESSION_SERVICE);
        try{
            ComponentName name=new ComponentName(this,getClass());
            manager.addOnActiveSessionsChangedListener(changes,name);
            refresh(manager.getActiveSessions(name));
        }catch(SecurityException ignored){}
    }
    @Override public void onListenerDisconnected(){
        if(manager!=null) manager.removeOnActiveSessionsChangedListener(changes);
        refresh(null);
        super.onListenerDisconnected();
    }
    private static synchronized void save(Context c,String id,String app,String title,MediaMetadata md,PlaybackState state){
        if(!valid(id)||!id.equals(db(c).getString("active","")))return;
        try {
            JSONObject row=new JSONObject().put("appId",app).put("title",title).put("played",true).put("ts",System.currentTimeMillis());
            String genre=md.getString(MediaMetadata.METADATA_KEY_GENRE);
            if(genre!=null && genre.length()<80)row.put("genre",genre);
            String media=extractYoutubeId(md);
            if("youtube".equals(app)&&media!=null)row.put("video",media);
            String artUri=extractArtUri(md);
            if(artUri!=null)row.put("artUri",artUri);
            long pos=state.getPosition(),dur=md.getLong(MediaMetadata.METADATA_KEY_DURATION);
            if(pos>0&&dur>0&&pos<dur)row.put("progress",Math.round(100.0*pos/dur));
            Bitmap art=md.getBitmap(MediaMetadata.METADATA_KEY_ART);
            if(art==null)art=md.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART);
            if(art==null)art=md.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON);
            String encoded=encodeThumb(art);
            if(encoded!=null)row.put("thumb",encoded);
            JSONArray old=new JSONArray(read(c,id)), next=new JSONArray().put(row);
            for(int i=0;i<old.length()&&next.length()<25;i++){
                JSONObject r=old.optJSONObject(i);if(r==null)continue;
                if(app.equals(r.optString("appId"))&&title.equalsIgnoreCase(r.optString("title"))){
                    if(!row.has("thumb")&&r.has("thumb"))row.put("thumb",r.optString("thumb"));
                    if(!row.has("bg")&&r.has("bg"))row.put("bg",r.optString("bg"));
                    if(!row.has("video")&&r.has("video"))row.put("video",r.optString("video"));
                    if(!row.has("artUri")&&r.has("artUri"))row.put("artUri",r.optString("artUri"));
                    continue;
                }
                if(next.length()>=8){r.remove("thumb");r.remove("bg");}
                next.put(r);
            }
            db(c).edit().putString(id,next.toString()).apply();
            if(!row.has("thumb")||!row.has("bg")||("youtube".equals(app)&&!row.has("video"))){
                enrichMissingYoutubeThumbs(c.getApplicationContext(),id,null);
            }
        }catch(Exception ignored){}
    }

    private static String extractSeriesName(MediaMetadata md, String app, String title){
        if("youtube".equals(app)||"ytmusic".equals(app)||"spotify".equals(app))return null;
        String[] keys=new String[]{
            MediaMetadata.METADATA_KEY_ALBUM,
            MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE,
            MediaMetadata.METADATA_KEY_ARTIST
        };
        for(String k:keys){
            String v=md.getString(k);
            if(v==null)continue;
            v=v.trim();
            if(v.length()<2||v.length()>100)continue;
            if(v.equalsIgnoreCase(app)||v.equalsIgnoreCase("HBO Max")||v.equalsIgnoreCase("Max")
                ||v.equalsIgnoreCase("Hulu")||v.equalsIgnoreCase("Netflix")
                ||v.equalsIgnoreCase("Disney+")||v.equalsIgnoreCase("Prime Video")
                ||v.equalsIgnoreCase("Apple TV")||v.equalsIgnoreCase(title))continue;
            // Ignore season/episode-only strings like "S2 E4" or "Season 1 · Episode 3"
            if(v.matches("(?i)^(s\\d+\\s*e\\d+|season\\s+\\d+|episode\\s+\\d+|ep\\.?\\s*\\d+).*$"))continue;
            return v;
        }
        return null;
    }

    private static String extractArtUri(MediaMetadata md){
        String[] keys=new String[]{
            MediaMetadata.METADATA_KEY_ART_URI,
            MediaMetadata.METADATA_KEY_ALBUM_ART_URI,
            MediaMetadata.METADATA_KEY_DISPLAY_ICON_URI
        };
        for(String k:keys){
            String v=md.getString(k);
            if(v!=null){
                v=v.trim();
                if(v.startsWith("https://")&&v.length()<600)return v;
            }
        }
        return null;
    }

    private static String extractYoutubeId(MediaMetadata md){
        String[] keys=new String[]{
            MediaMetadata.METADATA_KEY_MEDIA_ID,
            MediaMetadata.METADATA_KEY_ART_URI,
            MediaMetadata.METADATA_KEY_ALBUM_ART_URI,
            MediaMetadata.METADATA_KEY_DISPLAY_ICON_URI,
            MediaMetadata.METADATA_KEY_MEDIA_URI
        };
        for(String k:keys){
            String v=md.getString(k);
            if(v==null)continue;
            v=v.trim();
            if(YT_ID_EXACT.matcher(v).matches())return v;
            Matcher m=YT_ID_IN_URL.matcher(v);
            if(m.find())return m.group(1);
        }
        return null;
    }

    private static String encodeThumb(Bitmap art){
        if(art==null||art.isRecycled())return null;
        try{
            float scale=Math.min(1f,480f/Math.max(art.getHeight(),art.getWidth()));
            Bitmap small=Bitmap.createScaledBitmap(art,Math.max(1,Math.round(art.getWidth()*scale)),Math.max(1,Math.round(art.getHeight()*scale)),true);
            ByteArrayOutputStream out=new ByteArrayOutputStream();
            String res=null;
            if(small.compress(Bitmap.CompressFormat.JPEG,82,out)&&out.size()<56000)
                res="data:image/jpeg;base64,"+Base64.encodeToString(out.toByteArray(),Base64.NO_WRAP);
            if(small!=art)small.recycle();
            return res;
        }catch(Throwable t){
            return null;
        }
    }

    private static boolean hasValidThumb(String t){
        return t!=null && (t.startsWith("data:image/jpeg;base64,") || t.startsWith("trending_art/"));
    }

    static void enrichMissingYoutubeThumbs(Context ctx, String profileId, Runnable onUpdated){
        if(ctx==null||!valid(profileId))return;
        final Context appCtx=ctx.getApplicationContext();
        final List<String[]> todo=new ArrayList<>();
        final long nowMs=System.currentTimeMillis();
        try{
            JSONArray arr=new JSONArray(read(appCtx,profileId));
            int lim=Math.min(arr.length(),8);
            for(int i=0;i<lim;i++){
                JSONObject r=arr.optJSONObject(i);
                if(r==null)continue;
                String app=r.optString("appId","");
                if(app.isEmpty()||"spotify".equals(app))continue;
                String title=r.optString("title","").trim();
                String video=r.optString("video","").trim();
                String thumb=r.optString("thumb","").trim();
                String bg=r.optString("bg","").trim();
                String artUri=r.optString("artUri","").trim();
                long checked=r.optLong("artChecked",0L);
                if(title.length()<2)continue;
                boolean isYt="youtube".equals(app)||"ytmusic".equals(app);
                boolean needThumb=!hasValidThumb(thumb);
                boolean needBg=!isYt && !hasValidThumb(bg);
                boolean needVideo="youtube".equals(app)&&!YT_ID_EXACT.matcher(video).matches();
                if(!needThumb&&!needBg&&!needVideo)continue;
                if(!isYt && checked>0 && (nowMs-checked)<12L*3600_000L)continue;
                String key=profileId+"|"+app+"|"+title.toLowerCase(Locale.US);
                if(IN_FLIGHT.add(key))todo.add(new String[]{key,app,title,video,artUri});
            }
        }catch(Throwable ignored){}
        if(todo.isEmpty())return;
        new Thread(()->{
            boolean changed=false;
            for(String[] item:todo){
                String key=item[0], app=item[1], title=item[2], vid=item[3], artUri=item[4];
                try{
                    if("youtube".equals(app)||"ytmusic".equals(app)){
                        if(!YT_ID_EXACT.matcher(vid).matches())vid=resolveYoutubeId(title);
                        if(vid==null||!YT_ID_EXACT.matcher(vid).matches())continue;
                        String thumbData=downloadYoutubeThumb(vid);
                        if(thumbData!=null||"youtube".equals(app)){
                            if(applyMediaEnrichment(appCtx,profileId,app,title,vid,thumbData,null,false))changed=true;
                        }
                    }else{
                        String[] paths=resolveStreamingRecentArt(appCtx,app,title,artUri);
                        if(paths!=null){
                            if(applyMediaEnrichment(appCtx,profileId,app,title,null,paths[0],paths[1],true))changed=true;
                        }else{
                            applyMediaEnrichment(appCtx,profileId,app,title,null,null,null,true);
                        }
                    }
                }catch(Throwable ignored){
                }finally{
                    IN_FLIGHT.remove(key);
                }
            }
            if(changed&&onUpdated!=null)onUpdated.run();
        },"bravia-recent-art").start();
    }

    private static synchronized boolean applyMediaEnrichment(Context c,String id,String app,String title,String vid,String thumb,String bg,boolean markChecked){
        if(!valid(id)||!id.equals(db(c).getString("active","")))return false;
        try{
            JSONArray arr=new JSONArray(db(c).getString(id,"[]"));
            boolean mod=false;
            long now=System.currentTimeMillis();
            for(int i=0;i<arr.length();i++){
                JSONObject r=arr.optJSONObject(i);
                if(r==null)continue;
                if(app.equals(r.optString("appId"))&&title.equalsIgnoreCase(r.optString("title"))){
                    if("youtube".equals(app)&&vid!=null&&YT_ID_EXACT.matcher(vid).matches()&&!vid.equals(r.optString("video"))){
                        r.put("video",vid);mod=true;
                    }
                    if(thumb!=null&&!thumb.isEmpty()&&!thumb.equals(r.optString("thumb"))){
                        r.put("thumb",thumb);mod=true;
                    }
                    if(bg!=null&&!bg.isEmpty()&&!bg.equals(r.optString("bg"))){
                        r.put("bg",bg);mod=true;
                    }
                    if(markChecked){
                        r.put("artChecked",now);mod=true;
                    }
                }
            }
            if(mod)db(c).edit().putString(id,arr.toString()).apply();
            return mod;
        }catch(Throwable t){return false;}
    }

    private static String norm(String s){
        if(s==null)return "";
        return s.toLowerCase(Locale.US).replaceAll("[^a-z0-9 ]"," ").replaceAll("\\s+"," ").trim();
    }

    private static String httpGetStr(String urlStr, int timeoutMs, int maxBytes){
        HttpURLConnection conn=null;
        try{
            URL u=new URL(urlStr);
            conn=(HttpURLConnection)u.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(timeoutMs);
            conn.setReadTimeout(timeoutMs);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("User-Agent","Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36");
            conn.setRequestProperty("Accept-Language","en-US,en;q=0.9");
            if(conn.getResponseCode()<200||conn.getResponseCode()>=300)return null;
            try(InputStream is=conn.getInputStream()){
                ByteArrayOutputStream buf=new ByteArrayOutputStream();
                byte[] chunk=new byte[8192];
                int n,total=0;
                while((n=is.read(chunk))>0&&total<maxBytes){buf.write(chunk,0,n);total+=n;}
                return buf.toString("UTF-8");
            }
        }catch(Throwable ignored){
            return null;
        }finally{if(conn!=null)conn.disconnect();}
    }

    private static String[] saveRecentArtFiles(Context ctx, String imgUrl, String key, long stamp, boolean allowAnyHttps){
        if(ctx==null||imgUrl==null||!imgUrl.startsWith("https://"))return null;
        HttpURLConnection conn=null;
        try{
            URL u=new URL(imgUrl);
            String host=u.getHost()!=null?u.getHost().toLowerCase(Locale.US):"";
            if(!allowAnyHttps && !host.equals("static.tvmaze.com") && !host.equals("i.ytimg.com") && !host.equals("m.media-amazon.com"))return null;
            conn=(HttpURLConnection)u.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(4000);
            conn.setReadTimeout(5000);
            conn.setInstanceFollowRedirects(false);
            conn.setRequestProperty("User-Agent","Mozilla/5.0");
            if(conn.getResponseCode()!=200)return null;
            byte[] raw;
            try(InputStream is=conn.getInputStream()){
                ByteArrayOutputStream buf=new ByteArrayOutputStream();
                byte[] chunk=new byte[8192];
                int n,total=0;
                while((n=is.read(chunk))>0&&total<4000000){buf.write(chunk,0,n);total+=n;}
                raw=buf.toByteArray();
            }
            if(raw.length<1000)return null;
            BitmapFactory.Options bounds=new BitmapFactory.Options();
            bounds.inJustDecodeBounds=true;
            BitmapFactory.decodeByteArray(raw,0,raw.length,bounds);
            if(bounds.outWidth<=0||bounds.outHeight<=0)return null;
            int sample=1;
            while(bounds.outWidth/(sample*2)>=1920 && bounds.outHeight/(sample*2)>=1080)sample*=2;
            BitmapFactory.Options opts=new BitmapFactory.Options();
            opts.inSampleSize=sample;
            Bitmap bmp=BitmapFactory.decodeByteArray(raw,0,raw.length,opts);
            if(bmp==null)return null;

            int w=bmp.getWidth(), h=bmp.getHeight();
            int cw=w, ch=h, cx=0, cy=0;
            if((float)w/h > 16f/9f){
                cw=Math.max(1,Math.round(h*16f/9f));
                cx=(w-cw)/2;
            }else{
                ch=Math.max(1,Math.round(w*9f/16f));
                cy=Math.max(0,(h-ch)/4);
            }
            Bitmap cropped=Bitmap.createBitmap(bmp,cx,cy,cw,ch);
            if(cropped!=bmp)bmp.recycle();
            Bitmap hero=cropped;
            if(cropped.getWidth()>1920){
                hero=Bitmap.createScaledBitmap(cropped,1920,1080,true);
                if(hero!=cropped)cropped.recycle();
            }
            Bitmap thumb=Bitmap.createScaledBitmap(hero,480,270,true);

            File dir=new File(ctx.getCacheDir(),"trending_art");
            if(!dir.exists())dir.mkdirs();
            File bgFile=new File(dir,key+"_bg.jpg");
            File tFile=new File(dir,key+"_t.jpg");
            boolean bgOk=false, tOk=false;
            try(FileOutputStream fos=new FileOutputStream(bgFile)){bgOk=hero.compress(Bitmap.CompressFormat.JPEG,88,fos);}
            try(FileOutputStream fos=new FileOutputStream(tFile)){tOk=thumb.compress(Bitmap.CompressFormat.JPEG,85,fos);}
            if(thumb!=hero)thumb.recycle();
            hero.recycle();
            if(bgOk&&tOk&&bgFile.length()>1000&&tFile.length()>500){
                return new String[]{
                    "trending_art/"+key+"_t.jpg?v="+stamp,
                    "trending_art/"+key+"_bg.jpg?v="+stamp
                };
            }
            return null;
        }catch(Throwable ignored){
            return null;
        }finally{if(conn!=null)conn.disconnect();}
    }

    private static String[] resolveStreamingRecentArt(Context ctx, String app, String title, String artUri){
        String clean=title.replaceAll("(?i)\\s*(\\([^)]*season[^)]*\\)|[:-]?\\s*season\\s+\\d+).*$","").trim();
        if(clean.isEmpty())clean=title;
        String want=norm(clean);
        if(want.length()<2)return null;
        String key="r_"+Integer.toHexString((app+"|"+want).hashCode()&0x7fffffff);
        long stamp=System.currentTimeMillis()/1000L;

        // 1. Official direct MediaMetadata ART_URI from the streaming app itself
        if(artUri!=null && artUri.startsWith("https://")){
            String[] p=saveRecentArtFiles(ctx,artUri,key,stamp,true);
            if(p!=null){Log.d("BraviaOS","RECENT_ART src=artUri title="+title);return p;}
        }

        // 2. TVMaze exact/strong TV series match -> 16:9 HD background
        try{
            String body=httpGetStr("https://api.tvmaze.com/search/shows?q="+URLEncoder.encode(clean,"UTF-8"),3000,120000);
            if(body!=null){
                JSONArray arr=new JSONArray(body);
                int bestId=-1;
                String fallbackImg=null;
                for(int i=0;i<Math.min(arr.length(),5);i++){
                    JSONObject show=arr.optJSONObject(i)!=null?arr.optJSONObject(i).optJSONObject("show"):null;
                    if(show==null)continue;
                    String nm=norm(show.optString("name",""));
                    if(nm.equals(want)){
                        bestId=show.optInt("id",-1);
                        JSONObject im=show.optJSONObject("image");
                        if(im!=null){
                            String u=im.optString("original",im.optString("medium",""));
                            if(u.startsWith("http://"))u="https://"+u.substring(7);
                            if(u.startsWith("https://"))fallbackImg=u;
                        }
                        break;
                    }
                }
                if(bestId>0){
                    String imgs=httpGetStr("https://api.tvmaze.com/shows/"+bestId+"/images",3000,120000);
                    if(imgs!=null){
                        JSONArray ia=new JSONArray(imgs);
                        for(int i=0;i<ia.length();i++){
                            JSONObject im=ia.optJSONObject(i);
                            if(im==null||!"background".equals(im.optString("type")))continue;
                            JSONObject orig=im.optJSONObject("resolutions")!=null?im.optJSONObject("resolutions").optJSONObject("original"):null;
                            String u=orig!=null?orig.optString("url",""):"";
                            if(u.startsWith("http://"))u="https://"+u.substring(7);
                            String[] p=saveRecentArtFiles(ctx,u,key,stamp,false);
                            if(p!=null){Log.d("BraviaOS","RECENT_ART src=tvmaze title="+title);return p;}
                        }
                    }
                    if(fallbackImg!=null){
                        String[] p=saveRecentArtFiles(ctx,fallbackImg,key,stamp,false);
                        if(p!=null){Log.d("BraviaOS","RECENT_ART src=tvmaze-img title="+title);return p;}
                    }
                }
            }
        }catch(Throwable ignored){}

        // 3. YouTube official trailer 16:9 HD thumbnail — ONLY if oEmbed title strictly matches our movie/show!
        try{
            String vid=resolveYoutubeId(clean+" official trailer");
            if(vid!=null && YT_ID_EXACT.matcher(vid).matches()){
                String oe=httpGetStr("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v="+vid,3000,32000);
                if(oe!=null){
                    String ytTitle=norm(new JSONObject(oe).optString("title",""));
                    if(ytTitle.contains(want)){
                        String[] p=saveRecentArtFiles(ctx,"https://i.ytimg.com/vi/"+vid+"/maxresdefault.jpg",key,stamp,false);
                        if(p==null)p=saveRecentArtFiles(ctx,"https://i.ytimg.com/vi/"+vid+"/mqdefault.jpg",key,stamp,false);
                        if(p!=null){Log.d("BraviaOS","RECENT_ART src=yt-trailer title="+title+" vid="+vid);return p;}
                    }
                }
            }
        }catch(Throwable ignored){}

        // 4. IMDb public suggestion exact movie/series poster
        try{
            String body=httpGetStr("https://v3.sg.media-imdb.com/suggestion/x/"+URLEncoder.encode(clean,"UTF-8")+".json",3000,120000);
            if(body!=null){
                JSONArray d=new JSONObject(body).optJSONArray("d");
                if(d!=null){
                    for(int i=0;i<Math.min(d.length(),5);i++){
                        JSONObject row=d.optJSONObject(i);
                        if(row==null)continue;
                        String qid=row.optString("qid","");
                        if(!"movie".equals(qid)&&!"tvSeries".equals(qid)&&!"tvMiniSeries".equals(qid)&&!"tvMovie".equals(qid))continue;
                        if(norm(row.optString("l","")).equals(want)){
                            JSONObject img=row.optJSONObject("i");
                            String u=img!=null?img.optString("imageUrl",""):"";
                            if(u.startsWith("https://m.media-amazon.com/")){
                                String[] p=saveRecentArtFiles(ctx,u,key,stamp,false);
                                if(p!=null){Log.d("BraviaOS","RECENT_ART src=imdb title="+title);return p;}
                            }
                        }
                    }
                }
            }
        }catch(Throwable ignored){}

        Log.d("BraviaOS","RECENT_ART miss title="+title);
        return null;
    }

    private static String resolveYoutubeId(String title){
        HttpURLConnection conn=null;
        try{
            URL u=new URL("https://www.youtube.com/results?search_query="+URLEncoder.encode(title,"UTF-8"));
            conn=(HttpURLConnection)u.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(4500);
            conn.setReadTimeout(5000);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("User-Agent","Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36");
            conn.setRequestProperty("Accept-Language","en-US,en;q=0.9");
            if(conn.getResponseCode()!=200)return null;
            try(InputStream is=conn.getInputStream()){
                ByteArrayOutputStream buf=new ByteArrayOutputStream();
                byte[] chunk=new byte[8192];
                int n, total=0;
                while((n=is.read(chunk))>0&&total<1600000){
                    buf.write(chunk,0,n);total+=n;
                    String part=new String(chunk,0,n,StandardCharsets.UTF_8);
                    Matcher m=YT_ID_IN_HTML.matcher(part);
                    if(m.find())return m.group(1);
                }
                Matcher m=YT_ID_IN_HTML.matcher(buf.toString("UTF-8"));
                if(m.find())return m.group(1);
            }
        }catch(Throwable ignored){
        }finally{if(conn!=null)conn.disconnect();}
        return null;
    }

    private static String downloadYoutubeThumb(String vid){
        String[] variants=new String[]{"maxresdefault.jpg","mqdefault.jpg"};
        for(String v:variants){
            HttpURLConnection conn=null;
            try{
                URL u=new URL("https://i.ytimg.com/vi/"+vid+"/"+v);
                conn=(HttpURLConnection)u.openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(4000);
                conn.setReadTimeout(4500);
                conn.setInstanceFollowRedirects(false);
                conn.setRequestProperty("User-Agent","Mozilla/5.0");
                if(conn.getResponseCode()!=200)continue;
                try(InputStream is=conn.getInputStream()){
                    ByteArrayOutputStream buf=new ByteArrayOutputStream();
                    byte[] chunk=new byte[8192];
                    int n, total=0;
                    while((n=is.read(chunk))>0&&total<524288){buf.write(chunk,0,n);total+=n;}
                    byte[] bytes=buf.toByteArray();
                    Bitmap bmp=BitmapFactory.decodeByteArray(bytes,0,bytes.length);
                    if(bmp!=null){
                        String encoded=encodeThumb(bmp);
                        bmp.recycle();
                        if(encoded!=null)return encoded;
                    }
                }
            }catch(Throwable ignored){
            }finally{if(conn!=null)conn.disconnect();}
        }
        return null;
    }
}
