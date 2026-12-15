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
        new Piece("art/u01_ceroker_perpetuo_socorro.jpg", "Barrio Creativo · Perpetuo Socorro", "Ceroker (@atresmanosestudio) · Medellín"),
        new Piece("art/u02_ceroker_lyon_france.jpg", "Peinture Fraîche Festival", "Ceroker · Lyon, France"),
        new Piece("art/u03_ceroker_felicidad_zorro.jpg", "La Felicidad del Zorro", "Ceroker · Bogotá Street Mural"),
        new Piece("art/u04_ceroker_medellin_corner.jpg", "Perpetuo Socorro Street Corner", "Ceroker · Medellín, Colombia"),
        new Piece("art/u05_ceroker_cafe_color.jpg", "Café y Color · Perpetuo Socorro", "Ceroker · Medellín Street Mural"),
        new Piece("art/u06_ceroker_camino_guerrero.jpg", "El Camino del Guerrero", "Ceroker · Urban Wall Mural"),
        new Piece("art/u07_ceroker_pintaramanga.jpg", "Pintaramanga", "Ceroker · Bucaramanga, Colombia"),
        new Piece("art/u08_chicago_brick_mural.jpg", "Chicago Geometric Brick Mural", "Real Street Art · Chicago, Illinois"),
        new Piece("art/u09_chicago_chromatic_wall.jpg", "Chromatic Graffiti Wall", "Real Street Art · Chicago, Illinois"),
        new Piece("art/u10_london_megaro_facade.jpg", "King's Cross Painted Facade", "Real Urban Mural · London, UK"),
        new Piece("art/u11_shoreditch_jimmyc.jpg", "Whitby Street Aerosol Portrait", "JimmyC · Shoreditch, London"),
        new Piece("art/u12_bogota_candelaria_mural.jpg", "La Candelaria Graffiti House", "Real Street Art · Bogotá, Colombia")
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
