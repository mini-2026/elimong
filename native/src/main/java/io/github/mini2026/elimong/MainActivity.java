package io.github.mini2026.elimong;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;

import org.json.JSONObject;

/**
 * 엘리몽 안드로이드 앱. 게임 화면은 앱 안의 웹 파일(assets)이에요.
 * 여기서는 화면 띄우기, 뒤로 가기, 가로 전체 화면, 새 버전 받기(브라우저), 기록 백업 파일만 다뤄요.
 * 인터넷은 새 버전을 확인할 때만 써요.
 */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String REPO = "mini-2026/elimong";
    WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);
        s.setTextZoom(100);   // 휴대폰 글자 크기를 키워도 게임 화면이 안 깨지게 (글자 크기는 정보 창에서 골라요)
        s.setMediaPlaybackRequiresUserGesture(true);
        web.setWebViewClient(new Client());
        web.addJavascriptInterface(new Bridge(), "Bridge");
        web.loadUrl("https://" + HOST + "/index.html");
        hideBars();
    }

    void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); web.evaluateJavascript("window.onAppPause&&window.onAppPause()", null); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.removeJavascriptInterface("Bridge"); web.destroy(); super.onDestroy(); }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(window.onBackKey&&window.onBackKey())?1:0", v -> { if (!"1".equals(v)) finish(); });
    }

    // 기록 백업: 저장할 곳과 불러올 파일은 사용자가 휴대폰의 파일 창에서 직접 골라요(권한 없음)
    static final int SAVE = 1, OPEN = 2, MAX = 262144;
    String backup;

    void js(String fn, String arg) { web.evaluateJavascript("window." + fn + "&&window." + fn + "(" + JSONObject.quote(arg) + ")", null); }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != SAVE && req != OPEN) return;
        String text = backup;
        backup = null;
        Uri u = res == RESULT_OK && data != null ? data.getData() : null;
        if (u == null) { if (req == SAVE) js("onBackupSaved", "cancel"); return; }
        if (!"content".equals(u.getScheme())) { if (req == SAVE) js("onBackupSaved", "fail"); else js("onBackupText", ""); return; }
        new Thread(() -> {
            String out;
            if (req == SAVE) {
                out = "fail";
                if (text != null) try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
                    if (o != null) { o.write(text.getBytes(StandardCharsets.UTF_8)); o.flush(); out = "ok"; }
                } catch (Exception e) { out = "fail"; }
            } else {
                out = "";
                try (InputStream in = getContentResolver().openInputStream(u)) {
                    ByteArrayOutputStream b = new ByteArrayOutputStream();
                    byte[] buf = new byte[8192];
                    int n;
                    while (in != null && (n = in.read(buf)) > 0 && b.size() <= MAX) b.write(buf, 0, n);
                    if (b.size() <= MAX) out = new String(b.toByteArray(), StandardCharsets.UTF_8);
                } catch (Exception e) { out = ""; }
            }
            String r = out;
            runOnUiThread(() -> { if (!isDestroyed()) js(req == SAVE ? "onBackupSaved" : "onBackupText", r); });
        }).start();
    }

    void openExternal(String url) {
        try {
            Uri u = Uri.parse(url);
            if (!"https".equals(u.getScheme())) return;
            String h = u.getHost();
            if (!"github.com".equals(h) && !"mini-2026.github.io".equals(h)) return;
            startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } catch (Exception ignored) { }
    }

    static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
    }

    static String mime(String p) {
        String l = p.toLowerCase();
        if (l.endsWith(".html")) return "text/html";
        if (l.endsWith(".js")) return "text/javascript";
        if (l.endsWith(".css")) return "text/css";
        if (l.endsWith(".json") || l.endsWith(".webmanifest")) return "application/json";
        if (l.endsWith(".png")) return "image/png";
        if (l.endsWith(".webp")) return "image/webp";
        if (l.endsWith(".woff")) return "font/woff";
        return "application/octet-stream";
    }

    /** 앱 안 파일만 보여 줘요. 다른 주소로 가는 링크는 브라우저로 열어요(https만). */
    class Client extends WebViewClient {
        // 화면이 꺼진 사이 휴대폰이 게임 화면만 정리하면 앱이 꺼지지 않고 다시 띄워요
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }

        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            if (!"https".equals(u.getScheme())) return notFound();
            String p = u.getPath();
            if (p == null || p.equals("/")) p = "/index.html";
            if (p.contains("..") || p.contains("\\")) return notFound();
            try {
                String m = mime(p);
                boolean text = m.startsWith("text/") || m.equals("application/json");
                return new WebResourceResponse(m, text ? "utf-8" : null, getAssets().open(p.substring(1)));
            } catch (IOException e) {
                return notFound();
            }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (HOST.equals(u.getHost())) return false;
            openExternal(u.toString());
            return true;
        }
    }

    class Bridge {
        @JavascriptInterface public boolean isApp() { return true; }
        @JavascriptInterface public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void saveBackup(String name, String text) {
            runOnUiThread(() -> {
                if (text == null || text.length() > MAX || name == null || !name.matches("elimong-backup-[0-9-]{10}\\.json")) { js("onBackupSaved", "fail"); return; }
                backup = text;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE);
                } catch (Exception e) { backup = null; js("onBackupSaved", "fail"); }
            });
        }
        @JavascriptInterface public void openBackup() {
            runOnUiThread(() -> {
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN);
                } catch (Exception e) { js("onBackupText", ""); }
            });
        }
        @JavascriptInterface public void openUrl(String url) { runOnUiThread(() -> openExternal(url)); }
        @JavascriptInterface public void updateInBrowser() { runOnUiThread(() -> openExternal("https://github.com/" + REPO + "/releases/latest/download/elimong.apk")); }
    }
}
