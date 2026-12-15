package com.braviaos.launcher;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.*;
import android.widget.Toast;
import java.net.*;
import java.util.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** The TV generates a private credential. Pairing requires a short-lived window on the mini. */
final class Mini {
    private Mini(){}
    static synchronized String[] config(Context c) {
        SharedPreferences db=c.getSharedPreferences("nova_pair",Context.MODE_PRIVATE);
        String token=db.getString("client",null);
        if(token==null){
            byte[] bytes=new byte[32];
            new java.security.SecureRandom().nextBytes(bytes);
            token=android.util.Base64.encodeToString(bytes,android.util.Base64.URL_SAFE|android.util.Base64.NO_WRAP|android.util.Base64.NO_PADDING);
            if(!db.edit().putString("client",token).commit())throw new IllegalStateException("Pairing unavailable");
        }
        return new String[]{c.getString(R.string.mini_endpoint),token};
    }
    static HttpURLConnection connection(Context c,String path) throws Exception {
        String[] cfg=config(c);
        HttpURLConnection conn=(HttpURLConnection)new URL(cfg[0]+path).openConnection();
        conn.setInstanceFollowRedirects(false);
        conn.setRequestProperty("X-Nova-Token",cfg[1]);
        conn.setConnectTimeout(4500);
        conn.setReadTimeout(30000);
        return conn;
    }
    static void prompt(Activity a,String pkg) {
        if(a.isFinishing()||a.isDestroyed()||!a.hasWindowFocus())return;
        if(!Arrays.asList("com.disney.disneyplus","com.apple.atve.sony.appletv","com.hulu.livingroomplus",
            "com.google.android.youtube.tv","com.wbd.stream","com.amazon.amazonvideo.livingroom","com.spotify.tv.android").contains(pkg))return;
        Intent app=a.getPackageManager().getLeanbackLaunchIntentForPackage(pkg);
        if(app==null)app=a.getPackageManager().getLaunchIntentForPackage(pkg);
        if(app==null)return;
        final Intent target=app;
        String label=String.valueOf(target.resolveActivity(a.getPackageManager())!=null?
            target.resolveActivityInfo(a.getPackageManager(),0).loadLabel(a.getPackageManager()):pkg);
        Runnable exit=()->{if(a instanceof NovaAssistActivity)a.finish();};
        AlertDialog d=new AlertDialog.Builder(a)
            .setTitle("Navigation help in "+label)
            .setMessage("Share one screenshot after the app opens? Visible names and titles may be sent through your Mac mini to Google Gemini for one navigation hint. No automatic clicks.")
            .setNegativeButton("Cancel",(dialog,w)->exit.run())
            .setNeutralButton("Open only",(dialog,w)->{a.startActivity(target);exit.run();})
            .setPositiveButton("Share once",(dialog,w)->{
                if(a.isFinishing()||a.isDestroyed())return;
                a.startActivity(target);
                Context c=a.getApplicationContext();
                long approved=System.currentTimeMillis();
                new Thread(()->guide(c,pkg,approved)).start();
                exit.run();
            }).setOnCancelListener(dialog->exit.run()).create();
        d.setOnShowListener(dialog->d.getButton(AlertDialog.BUTTON_NEGATIVE).requestFocus());
        d.show();
        d.getWindow().getDecorView().postDelayed(()->{if(d.isShowing())d.cancel();},30000);
    }
    private static void guide(Context c,String pkg,long approved){
        String hint="Navigation help unavailable";
        HttpURLConnection conn=null;
        try{
            conn=connection(c,"/v30/assist");
            conn.setRequestMethod("POST");
            conn.setDoOutput(true);
            conn.setRequestProperty("Content-Type","application/json");
            byte[] bytes=new JSONObject().put("pkg",pkg).put("time",approved)
                .put("nonce",UUID.randomUUID().toString()).toString().getBytes(StandardCharsets.UTF_8);
            conn.setFixedLengthStreamingMode(bytes.length);
            try(OutputStream os=conn.getOutputStream()){os.write(bytes);}
            try(BufferedReader br=new BufferedReader(new InputStreamReader(conn.getInputStream(),StandardCharsets.UTF_8))){
                String arrow=new JSONObject(br.readLine()).optString("hint","");
                if(Arrays.asList("LEFT","RIGHT","UP","DOWN").contains(arrow))hint="Nova suggests pressing "+arrow;
            }
        }catch(Exception ignored){}finally{if(conn!=null)conn.disconnect();}
        final String message=hint;
        new android.os.Handler(android.os.Looper.getMainLooper()).post(()->Toast.makeText(c,message,Toast.LENGTH_LONG).show());
    }
}
