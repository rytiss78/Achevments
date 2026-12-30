package local.achevments.app;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.webkit.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.concurrent.*;
import org.json.JSONObject;

final class ProgressFile {
    static final int EXPORT=501,IMPORT=502;
    private final Activity host;
    private final WebView web;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private String pending;
    ProgressFile(Activity host,WebView web){this.host=host;this.web=web;}
    void close(){io.shutdownNow();}
    private void callback(String code){web.post(()->{if(!host.isDestroyed())web.evaluateJavascript(code,null);});}
    private void error(){callback("backupStatus('File unavailable. Progress unchanged.')");}
    @JavascriptInterface public void read(){choose(null);}
    @JavascriptInterface public void write(String data){if(data!=null)choose(data);}
    private void choose(String data){
        host.runOnUiThread(()->{
            if(host.isDestroyed())return;
            pending=data;
            Intent i=new Intent(data==null?Intent.ACTION_OPEN_DOCUMENT:Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json");
            if(data!=null)i.putExtra(Intent.EXTRA_TITLE,"Achevments-"+LocalDate.now()+".json");
            try{host.startActivityForResult(i,data==null?IMPORT:EXPORT);}
            catch(ActivityNotFoundException ex){pending=null;error();}
        });
    }
    void result(int code,int result,Intent intent){
        String data=pending;pending=null;
        if(result!=Activity.RESULT_OK||intent==null)return;
        Uri uri=intent.getData();
        if(uri==null||!"content".equals(uri.getScheme())){error();return;}
        io.execute(()->{
            try{
                if(code==EXPORT){
                    if(data==null)throw new IOException();
                    try(OutputStream out=host.getContentResolver().openOutputStream(uri,"wt")){
                        out.write(data.getBytes(StandardCharsets.UTF_8));
                    }
                    callback("backupStatus('Backup saved.')");
                }else{
                    try(InputStream in=host.getContentResolver().openInputStream(uri);ByteArrayOutputStream buf=new ByteArrayOutputStream()){
                        byte[] b=new byte[8192];
                        for(int n;(n=in.read(b))!=-1;){
                            if(buf.size()+n>1048576)throw new IOException();
                            buf.write(b,0,n);
                        }
                        callback("reviewBackup("+JSONObject.quote(buf.toString("UTF-8"))+")");
                    }
                }
            }catch(Exception e){error();}
        });
    }
}
