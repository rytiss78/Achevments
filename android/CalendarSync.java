package local.achevments.app;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.provider.CalendarContract.Calendars;
import android.provider.CalendarContract.Events;
import android.webkit.*;
import org.json.*;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.*;

final class CalendarSync {
    static final int REQUEST=309;
    private static final String[] ACCESS={Manifest.permission.READ_CALENDAR,Manifest.permission.WRITE_CALENDAR};
    private final Activity host;
    private final WebView web;
    private final ContentResolver resolver;
    private final SharedPreferences ledger;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    CalendarSync(Activity a,WebView w){
        host=a;web=w;resolver=a.getContentResolver();
        ledger=a.getSharedPreferences("calendar",Context.MODE_PRIVATE);
    }
    void close(){worker.shutdown();}
    private boolean allowed(){
        for(String p:ACCESS)if(host.checkSelfPermission(p)!=PackageManager.PERMISSION_GRANTED)return false;
        return true;
    }
    private void callback(String code){
        web.post(()->{if(!host.isDestroyed())web.evaluateJavascript(code,null);});
    }
    private void report(String s,boolean error){
        callback("calendarResult("+JSONObject.quote(s)+","+error+")");
    }
    @JavascriptInterface public void choose(){
        host.runOnUiThread(()->{
            if(allowed())list();
            else host.requestPermissions(ACCESS,REQUEST);
        });
    }
    private JSONArray writable() throws Exception {
        JSONArray list=new JSONArray();
        try(Cursor c=resolver.query(Calendars.CONTENT_URI,new String[]{Calendars._ID,Calendars.CALENDAR_DISPLAY_NAME,Calendars.ACCOUNT_NAME},
            Calendars.CALENDAR_ACCESS_LEVEL+">=? AND "+Calendars.SYNC_EVENTS+"=1",new String[]{""+Calendars.CAL_ACCESS_CONTRIBUTOR},null)){
            if(c==null)throw new IllegalStateException();
            while(c.moveToNext())list.put(new JSONArray().put(c.getString(0)).put(c.getString(1)+" · "+c.getString(2)));
        }
        return list;
    }
    void list(){
        worker.execute(()->{
            if(!allowed()){report("Calendar permission denied. Your history stays local.",true);return;}
            try{callback("calendars("+writable()+")");}
            catch(Exception e){report("Cannot access calendars.",true);}
        });
    }
    @JavascriptInterface public void send(String id,String data,boolean remove){
        worker.execute(()->{
            if(!allowed()){report("Calendar access unavailable. Reconnect to retry.",true);return;}
            try{
                JSONArray choices=writable();
                String destination=null;
                for(int n=0;n<choices.length();n++)
                    if(choices.getJSONArray(n).getString(0).equals(id))destination=choices.getJSONArray(n).getString(1);
                if(destination==null)throw new IllegalStateException();
                reconcile(id,new JSONArray(data));
                report(remove?"App events removed.":"Calendar updated.",false);
            }catch(Exception e){report(remove?"Disconnected. Some events may remain.":"Sync paused. Check calendar access and destination.",true);}
        });
    }
    private void reconcile(String id,JSONArray rows) throws Exception {
        // Only query rows carrying this installation's private marker.
        String token=ledger.getString("token",null);
        if(token==null){
            token=UUID.randomUUID().toString();
            if(!ledger.edit().putString("token",token).commit())throw new IllegalStateException();
        }
        String prefix="achevments://"+token+"/";
        String where=Events.CALENDAR_ID+"=? AND "+Events.CUSTOM_APP_PACKAGE+"=? AND "+Events.CUSTOM_APP_URI+" LIKE ? AND "+Events.DELETED+"=0";
        String[] args={id,host.getPackageName(),prefix+"%"};
        Map<String,Long> existing=new HashMap<>();
        Map<String,String> values=new HashMap<>();
        try(Cursor c=resolver.query(Events.CONTENT_URI,new String[]{Events._ID,Events.CUSTOM_APP_URI,Events.TITLE,Events.DTSTART},where,args,null)){
            if(c==null)throw new IllegalStateException();
            while(c.moveToNext()){
                String key=c.getString(1);
                existing.put(key,c.getLong(0));values.put(key,c.getString(2)+"|"+c.getLong(3));
            }
        }
        for(int i=0;i<rows.length();i++){
            JSONArray row=rows.getJSONArray(i);
            String key=prefix+row.getString(0),title=row.getString(2);
            long start=LocalDate.parse(row.getString(1)).toEpochDay()*86400000L;
            Long event=existing.remove(key);
            if((title+"|"+start).equals(values.get(key)))continue;
            ContentValues v=new ContentValues();
            v.put(Events.TITLE,title);v.put(Events.DTSTART,start);v.put(Events.DTEND,start+86400000L);
            v.put(Events.ALL_DAY,1);v.put(Events.EVENT_TIMEZONE,"UTC");
            v.put(Events.AVAILABILITY,Events.AVAILABILITY_FREE);
            if(event==null){
                v.put(Events.CALENDAR_ID,Long.parseLong(id));
                v.put(Events.CUSTOM_APP_PACKAGE,host.getPackageName());v.put(Events.CUSTOM_APP_URI,key);
                Uri inserted=resolver.insert(Events.CONTENT_URI,v);
                if(inserted==null)throw new IllegalStateException();
            }else if(resolver.update(Events.CONTENT_URI,v,where+" AND "+Events._ID+"="+event,args)!=1)
                throw new IllegalStateException();
        }
        for(long event:existing.values())
            if(resolver.delete(Events.CONTENT_URI,where+" AND "+Events._ID+"="+event,args)!=1)
                throw new IllegalStateException();
    }
}
