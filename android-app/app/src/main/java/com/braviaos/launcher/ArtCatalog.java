package com.braviaos.launcher;

import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;

import java.io.InputStream;

public final class ArtCatalog {
    public static final class Piece {
        public final String assetPath;
        public final String title;
        public final String style;

        public Piece(String assetPath, String title, String style) {
            this.assetPath = assetPath;
            this.title = title;
            this.style = style;
        }
    }

    public static final Piece[] PIECES = new Piece[] {
        new Piece("art/u01_ceroker_perpetuo_socorro.jpg", "Barrio Creativo · Perpetuo Socorro", "Ceroker · A Tres Manos (@atresmanosestudio) · Medellín"),
        new Piece("art/u03_ceroker_felicidad_zorro.jpg", "La Felicidad del Zorro", "Ceroker & Laura Arenas (@ceroker · @lauraarenask) · Bogotá"),
        new Piece("art/u05_ceroker_cafe_color.jpg", "Café y Color · Perpetuo Socorro", "Ceroker (@ceroker) · Medellín"),
        new Piece("art/u06_ceroker_camino_guerrero.jpg", "El Camino del Guerrero", "Ceroker (@ceroker) · El Cubo, 2013"),
        new Piece("art/u07_ceroker_pintaramanga.jpg", "Pintaramanga", "Ceroker · A Tres Manos (@atresmanosestudio) · Bucaramanga"),
        new Piece("art/u08_chicago_brick_mural.jpg", "Chicago Geometric Brick Mural", "Chicago Street Art · Photo by Erik Cooper (CC BY 2.0)"),
        new Piece("art/u09_chicago_chromatic_wall.jpg", "Chromatic Graffiti Wall", "Chicago Street Art · Photo by Erik Cooper (CC BY 2.0)"),
        new Piece("art/u11_shoreditch_jimmyc.jpg", "The Whitby Street Lady", "JimmyC · James Cochran (@akajimmyc) · Shoreditch, London")
    };

    public static Bitmap loadStandard(AssetManager assets, int index) {
        int safeIdx = ((index % PIECES.length) + PIECES.length) % PIECES.length;
        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
        try (InputStream is = assets.open(PIECES[safeIdx].assetPath)) {
            return BitmapFactory.decodeStream(is, null, opts);
        } catch (Throwable t) {
            return null;
        }
    }
}
