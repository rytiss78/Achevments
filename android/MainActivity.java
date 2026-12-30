package local.achevments.app;

import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import android.util.Log;
import android.graphics.Color;
import android.hardware.*;
import android.net.Uri;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.*;

public final class MainActivity extends Activity implements SensorEventListener {
    private WebView web;
    private CalendarSync calendar;
    private ProgressFile progress;
    private PublicListings listings;
    private Reminders.Bridge reminders;
    private InkView ink;
    private SensorManager sensors;
    private boolean ready, resumed;
    private long last;
    private static final String HOME="file:///android_asset/Adventure.html";
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){
            public WindowInsets onApplyWindowInsets(View v,WindowInsets w){
                v.setPadding(w.getSystemWindowInsetLeft(),w.getSystemWindowInsetTop(),
                  w.getSystemWindowInsetRight(),w.getSystemWindowInsetBottom());
                return w.consumeSystemWindowInsets();
            }
        });
        if(android.os.Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
        web=new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings settings=web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        reminders=new Reminders.Bridge(this,web);
        web.addJavascriptInterface(reminders,"DailyReminders");
        listings=new PublicListings(web);
        web.addJavascriptInterface(listings,"PublicListings");
        progress=new ProgressFile(this,web);
        web.addJavascriptInterface(progress,"ProgressFile");
        calendar=new CalendarSync(this,web);
        web.addJavascriptInterface(calendar,"DeviceCalendar");
        web.addJavascriptInterface(new ShareCard.Bridge(this,web),"ShareCard");
        web.addJavascriptInterface(new DragonIcon(),"DragonIcon");
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest request){
                Uri uri=request.getUrl();
                if(request.hasGesture() && "https".equals(uri.getScheme()) && (("en.wikipedia.org".equals(uri.getHost()) && "/".equals(uri.getPath()) && String.valueOf(uri.getQuery()).matches("curid=[0-9]+")) || ("github.com".equals(uri.getHost()) && uri.getPath().matches("/[\\w-]+/[\\w.-]+")) || ("www.google.com".equals(uri.getHost())
                     && "/maps/search/".equals(uri.getPath())))){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}
                    catch(ActivityNotFoundException e){Toast.makeText(MainActivity.this,"No compatible app installed",Toast.LENGTH_SHORT).show();}
                }
                return true;
            }
            @Override public void onPageFinished(WebView w,String url){
                ready=HOME.equals(url);
                if(ready){startMotion();openDaily();}
            }
        });
        sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
        if(android.os.Build.VERSION.SDK_INT>=34 && getDisplay()!=null && getDisplay().isHdr()){
            ink=new InkView(this,web);
            root.addView(ink);
        }
        root.addView(web);setContentView(root);web.loadUrl(HOME);
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);setIntent(intent);openDaily();
    }
    private void openDaily(){
        if(ready&&Reminders.OPEN.equals(getIntent().getAction())){
            getIntent().setAction(null);
            web.evaluateJavascript("openDaily()",null);
        }
    }
    private final class DragonIcon {
        private int pending;
        private final Runnable update=()->{
            if(isDestroyed())return;
            try{selectIcon(pending);}
            catch(RuntimeException e){Log.w("Achevments","Could not switch launcher icon",e);}
        };
        @JavascriptInterface public void show(int stage){
            if(stage<0||stage>=32)return;
            web.post(()->{
                if(isDestroyed()||!HOME.equals(web.getUrl()))return;
                pending=stage;
                web.removeCallbacks(update);
                web.post(update);
            });
        }
    }
    private void selectIcon(int stage){
        PackageManager pm=getPackageManager();
        java.util.ArrayList<ComponentName> previous=new java.util.ArrayList<>();
        ComponentName target=new ComponentName(this,getPackageName()+".Dragon"+stage);
        boolean enable=false;
        for(int i=0;i<32;i++){
            ComponentName name=new ComponentName(this,getPackageName()+".Dragon"+i);
            int setting=pm.getComponentEnabledSetting(name);
            boolean active=setting==PackageManager.COMPONENT_ENABLED_STATE_ENABLED ||
                (setting==PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && i==0);
            if(i==stage)enable=!active;
            else if(active)previous.add(name);
        }
        if(!enable&&previous.isEmpty())return;
        if(Build.VERSION.SDK_INT>=33){
            IconBatch.change(pm,enable?target:null,previous);
        }else{
            // Enable first so an interruption never leaves the app without an icon.
            if(enable)pm.setComponentEnabledSetting(target,PackageManager.COMPONENT_ENABLED_STATE_ENABLED,PackageManager.DONT_KILL_APP);
            for(ComponentName old:previous)
                pm.setComponentEnabledSetting(old,PackageManager.COMPONENT_ENABLED_STATE_DISABLED,PackageManager.DONT_KILL_APP);
        }
    }
    private static final class IconBatch {
        static void change(PackageManager pm,ComponentName target,java.util.List<ComponentName> previous){
            java.util.List<PackageManager.ComponentEnabledSetting> changes=new java.util.ArrayList<>();
            if(target!=null)changes.add(new PackageManager.ComponentEnabledSetting(target,PackageManager.COMPONENT_ENABLED_STATE_ENABLED,PackageManager.DONT_KILL_APP));
            for(ComponentName old:previous)
                changes.add(new PackageManager.ComponentEnabledSetting(old,PackageManager.COMPONENT_ENABLED_STATE_DISABLED,PackageManager.DONT_KILL_APP));
            pm.setComponentEnabledSettings(changes);
        }
    }
    private void startMotion(){
        if(!resumed||!ready||sensors==null)return;
        Sensor sensor=sensors.getDefaultSensor(Sensor.TYPE_GRAVITY);
        if(sensor!=null && sensors.registerListener(this,sensor,50000))
            web.evaluateJavascript("window.nativeGravity=true;resetTilt()",null);
    }
    @Override public void onResume(){
        super.onResume();resumed=true;web.onResume();startMotion();
    }
    @Override public void onPause(){
        resumed=false;
        if(sensors!=null)sensors.unregisterListener(this);
        web.onPause();super.onPause();
    }
    @Override public void onSensorChanged(SensorEvent event){
        if(!ready||!resumed||event.timestamp-last<50000000L)return;
        last=event.timestamp;
        float[] g=event.values;
        web.evaluateJavascript("gravity("+g[0]+","+g[1]+","+g[2]+")",null);
    }
    @Override public void onAccuracyChanged(Sensor s,int value){}
    @Override public void onBackPressed(){
        web.evaluateJavascript("(function(){const d=document.querySelector('dialog[open]');if(d)d.close();else if(page)show(0);else if(scrollY>0)scrollTo(0,0);else return false;return true})()",new ValueCallback<String>(){
            public void onReceiveValue(String v){if(!"true".equals(v))moveTaskToBack(true);}
        });
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==ProgressFile.EXPORT||request==ProgressFile.IMPORT)progress.result(request,result,data);
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==CalendarSync.REQUEST)calendar.list();
        if(code==Reminders.REQUEST)reminders.finish();
    }
    @Override public void onDestroy(){progress.close();listings.close();calendar.close();if(ink!=null)ink.close();web.destroy();super.onDestroy();}
}
