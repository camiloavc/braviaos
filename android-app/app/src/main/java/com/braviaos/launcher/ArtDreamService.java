package com.braviaos.launcher;

import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.service.dreams.DreamService;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.LinearInterpolator;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextClock;
import android.widget.TextView;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * BraviaOS v8 Gallery Screensaver (DreamService)
 * - Standard Android TV ImageView crossfade (100% MediaTek HWC safe).
 * - Proper Bitmap recycling after each crossfade + onDetachedFromWindow (flat RAM over hours).
 * - Ultra-subtle Ken Burns gallery motion (1.00 -> 1.06 over 45s on GPU layer).
 * - Discreet bottom-right museum clock.
 */
public class ArtDreamService extends DreamService {
    private static final long ROTATE_MS = 45000L;
    private static final long PLAQUE_HIDE_MS = 6000L;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private ExecutorService loader;

    private ImageView imgA;
    private ImageView imgB;
    private LinearLayout plaque;
    private TextView titleView;
    private TextView styleView;
    private boolean useA = true;
    private boolean detached = false;
    private int index = 0;

    private final Runnable rotateTask = new Runnable() {
        @Override
        public void run() {
            if (detached) return;
            index = (index + 1) % ArtCatalog.PIECES.length;
            showPiece(index);
            handler.postDelayed(this, ROTATE_MS);
        }
    };

    private final Runnable hidePlaqueTask = new Runnable() {
        @Override
        public void run() {
            if (plaque != null && !detached) {
                // Keep a discreet museum artist signature visible on screen
                plaque.animate().alpha(0.78f).setDuration(900).start();
            }
        }
    };

    @Override
    public void onAttachedToWindow() {
        super.onAttachedToWindow();
        detached = false;
        loader = Executors.newSingleThreadExecutor();
        setInteractive(false);
        setFullscreen(true);
        setScreenBright(true);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);

        FrameLayout.LayoutParams full = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        );

        imgA = new ImageView(this);
        imgA.setScaleType(ImageView.ScaleType.CENTER_CROP);
        imgA.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        imgA.setAlpha(0f);
        root.addView(imgA, full);

        imgB = new ImageView(this);
        imgB.setScaleType(ImageView.ScaleType.CENTER_CROP);
        imgB.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        imgB.setAlpha(0f);
        root.addView(imgB, full);

        plaque = new LinearLayout(this);
        plaque.setOrientation(LinearLayout.VERTICAL);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.argb(168, 10, 12, 16));
        bg.setCornerRadius(24f);
        bg.setStroke(2, Color.argb(44, 255, 255, 255));
        plaque.setBackground(bg);
        plaque.setPadding(34, 22, 34, 22);

        styleView = new TextView(this);
        styleView.setTextColor(Color.argb(190, 255, 255, 255));
        styleView.setTextSize(12f);
        styleView.setAllCaps(true);
        plaque.addView(styleView);

        titleView = new TextView(this);
        titleView.setTextColor(Color.WHITE);
        titleView.setTextSize(22f);
        titleView.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD));
        plaque.addView(titleView);

        FrameLayout.LayoutParams plaqueLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            Gravity.BOTTOM | Gravity.START
        );
        plaqueLp.setMargins(56, 0, 56, 52);
        root.addView(plaque, plaqueLp);

        // Minimalist museum clock (bottom-right, translucent white)
        TextClock clock = new TextClock(this);
        clock.setFormat12Hour("h:mm a");
        clock.setFormat24Hour("HH:mm");
        clock.setTextColor(Color.argb(175, 255, 255, 255));
        clock.setTextSize(26f);
        clock.setTypeface(Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL));
        clock.setShadowLayer(12f, 0f, 3f, Color.argb(150, 0, 0, 0));
        FrameLayout.LayoutParams clockLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            Gravity.BOTTOM | Gravity.END
        );
        clockLp.setMargins(56, 0, 64, 54);
        root.addView(clock, clockLp);

        setContentView(root);

        index = (int) ((System.currentTimeMillis() / 60000L) % ArtCatalog.PIECES.length);
        showPiece(index);
        handler.postDelayed(rotateTask, ROTATE_MS);
    }

    private void recycleImageViewBitmap(ImageView iv) {
        if (iv == null) return;
        Drawable d = iv.getDrawable();
        iv.setImageDrawable(null);
        if (d instanceof BitmapDrawable) {
            Bitmap b = ((BitmapDrawable) d).getBitmap();
            if (b != null && !b.isRecycled()) {
                b.recycle();
            }
        }
    }

    private void showPiece(final int idx) {
        if (loader == null || loader.isShutdown() || detached) return;
        loader.execute(() -> {
            final Bitmap bmp = ArtCatalog.loadStandard(getAssets(), idx);
            if (bmp == null) return;
            handler.post(() -> {
                if (detached || imgA == null || imgB == null) {
                    if (!bmp.isRecycled()) bmp.recycle();
                    return;
                }
                final ImageView incoming = useA ? imgA : imgB;
                final ImageView outgoing = useA ? imgB : imgA;
                useA = !useA;

                // Free any stale bitmap previously held by incoming before binding new one
                recycleImageViewBitmap(incoming);
                incoming.setImageBitmap(bmp);
                incoming.animate().cancel();
                outgoing.animate().cancel();

                // Reset subtle Ken Burns starting zoom & animate smoothly over full rotation
                boolean zoomIn = (idx % 2 == 0);
                incoming.setScaleX(zoomIn ? 1.0f : 1.06f);
                incoming.setScaleY(zoomIn ? 1.0f : 1.06f);
                incoming.setAlpha(0f);
                incoming.animate()
                    .alpha(1f)
                    .setDuration(1100)
                    .withEndAction(() -> {
                        if (detached) return;
                        incoming.animate()
                            .scaleX(zoomIn ? 1.06f : 1.0f)
                            .scaleY(zoomIn ? 1.06f : 1.0f)
                            .setDuration(ROTATE_MS)
                            .setInterpolator(new LinearInterpolator())
                            .start();
                    })
                    .start();

                outgoing.animate()
                    .alpha(0f)
                    .setDuration(1100)
                    .withEndAction(() -> recycleImageViewBitmap(outgoing))
                    .start();

                ArtCatalog.Piece p = ArtCatalog.PIECES[idx];
                styleView.setText(p.style);
                titleView.setText(p.title);
                plaque.animate().cancel();
                plaque.setAlpha(1f);
                handler.removeCallbacks(hidePlaqueTask);
                handler.postDelayed(hidePlaqueTask, PLAQUE_HIDE_MS);
            });
        });
    }

    @Override
    public void onDetachedFromWindow() {
        detached = true;
        handler.removeCallbacks(rotateTask);
        handler.removeCallbacks(hidePlaqueTask);
        if (loader != null) {
            loader.shutdownNow();
            loader = null;
        }
        recycleImageViewBitmap(imgA);
        recycleImageViewBitmap(imgB);
        imgA = null;
        imgB = null;
        super.onDetachedFromWindow();
    }
}
