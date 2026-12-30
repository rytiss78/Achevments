package local.achevments.app;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import android.webkit.*;
import java.time.*;
import java.util.*;

public final class Reminders extends BroadcastReceiver {
    static final int REQUEST=310;
    static final String OPEN="local.achevments.app.OPEN_DAILY";
    private static final String FIRE="local.achevments.app.DAILY";
    private static final String CHANNEL="daily";
    private static final int[] IDS={2120,2121};
    private static SharedPreferences prefs(Context c){return c.getSharedPreferences("daily",Context.MODE_PRIVATE);}
    private static boolean allowed(Context c){
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        NotificationChannel channel=nm.getNotificationChannel(CHANNEL);
        return nm.areNotificationsEnabled()&&(channel==null||channel.getImportance()!=NotificationManager.IMPORTANCE_NONE);
    }
    private static void schedule(Context c,int id){
        SharedPreferences p=prefs(c);
        int days=p.getInt("days"+id,0);
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        ZonedDateTime next=ReminderTime.next(ZonedDateTime.now(),days,p.getInt("time"+id,1200),
            p.getStringSet("done"+id,Collections.emptySet()),p.getString("last"+id,""));
        long at=next==null?0:next.toInstant().toEpochMilli();
        Intent intent=new Intent(c,Reminders.class).setAction(FIRE).putExtra("id",id).putExtra("at",at);
        PendingIntent pending=PendingIntent.getBroadcast(c,id,intent,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        p.edit().putLong("at"+id,at).apply();
        if(at==0)alarms.cancel(pending);
        else alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,pending);
    }
    @Override public void onReceive(Context c,Intent intent){
        if(!FIRE.equals(intent.getAction())){
            for(int id:IDS)if(prefs(c).getInt("days"+id,0)!=0)schedule(c,id);
            return;
        }
        int id=intent.getIntExtra("id",-1);
        if(id!=2120&&id!=2121)return;
        long at=intent.getLongExtra("at",0);
        SharedPreferences p=prefs(c);
        if(p.getLong("at"+id,-1)!=at)return;
        ZonedDateTime now=ZonedDateTime.now();
        String today=now.toLocalDate().toString();
        if(allowed(c)&&ReminderTime.due(now,at)&&p.getInt("days"+id,0)!=0
            &&!today.equals(p.getString("last"+id,""))
            &&!p.getStringSet("done"+id,Collections.emptySet()).contains(today)){
            Intent open=new Intent(c,MainActivity.class).setAction(OPEN)
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent tap=PendingIntent.getActivity(c,id,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
            Notification n=new Notification.Builder(c,CHANNEL)
                .setSmallIcon(id==2120?android.R.drawable.ic_menu_agenda:android.R.drawable.ic_menu_edit)
                .setContentTitle(id==2120?"Time to read?":"Time to journal?")
                .setContentText(id==2120?"Take ten minutes with a book.":"Take a moment to reflect on your day.")
                .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(tap).setAutoCancel(true)
                .setTimeoutAfter(Duration.between(now,now.toLocalDate().plusDays(1).atStartOfDay(now.getZone())).toMillis()).build();
            try{
                c.getSystemService(NotificationManager.class).notify(id,n);
                p.edit().putString("last"+id,today).apply();
            }catch(SecurityException ignored){/* Permission changed during delivery. */}
        }
        schedule(c,id);
    }

    static final class Bridge {
        final Activity host;
        final WebView web;
        int pending=-1,mask,minutes;
        Bridge(Activity a,WebView w){host=a;web=w;}
        private void result(String status){
            web.evaluateJavascript("reminderResult('"+status+"')",null);
        }
        @JavascriptInterface public boolean enabled(){return allowed(host);}
        @JavascriptInterface public int setting(int id){
            SharedPreferences p=prefs(host);
            return p.getInt("days"+id,0)*1440+p.getInt("time"+id,id==2120?1140:1260);
        }
        @JavascriptInterface public void configure(int id,int days,int time){
            if((id!=2120&&id!=2121)||days<0||days>127||time<0||time>=1440)return;
            host.runOnUiThread(()->{
                if(pending!=-1||host.isDestroyed())return;
                pending=id;mask=days;minutes=time;
                if(days!=0){
                    host.getSystemService(NotificationManager.class).createNotificationChannel(
                        new NotificationChannel(CHANNEL,"Daily activities",NotificationManager.IMPORTANCE_DEFAULT));
                    if(Build.VERSION.SDK_INT>=33&&host.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
                        host.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},REQUEST);
                        return;
                    }
                }
                finish();
            });
        }
        void finish(){
            int id=pending;pending=-1;
            if(id<0)return;
            if(mask!=0&&!allowed(host)){result("blocked");return;}
            prefs(host).edit().putInt("days"+id,mask).putInt("time"+id,minutes).apply();
            host.getSystemService(NotificationManager.class).cancel(id);
            schedule(host,id);result(mask==0?"off":"saved");
        }
        @JavascriptInterface public void completed(int id,String dates){
            if(id!=2120&&id!=2121)return;
            Set<String> done=new HashSet<>();
            if(!dates.isEmpty())Collections.addAll(done,dates.split(","));
            host.runOnUiThread(()->{
                SharedPreferences p=prefs(host);
                if(done.equals(p.getStringSet("done"+id,Collections.emptySet())))return;
                p.edit().putStringSet("done"+id,done).apply();
                if(done.contains(LocalDate.now().toString()))host.getSystemService(NotificationManager.class).cancel(id);
                if(p.getInt("days"+id,0)!=0)schedule(host,id);
            });
        }
    }
}
