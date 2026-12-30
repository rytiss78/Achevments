package local.achevments.app;

import android.webkit.*;
import java.util.concurrent.*;
import java.io.*;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

final class PublicListings {
    private final WebView web;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    PublicListings(WebView w){web=w;}
    void close(){worker.shutdownNow();}
    private static boolean accepted(URL u){
        if(!"https".equals(u.getProtocol())||u.getUserInfo()!=null||u.getPort()!=-1||u.getRef()!=null)return false;
        String path=u.getPath();
        switch(u.getHost()){
            case "en.wikipedia.org":return path.equals("/w/api.php")&&u.getQuery()!=null&&u.getQuery().startsWith("action=query&list=geosearch&gspage=");
            case "data.cityofnewyork.us":return path.equals("/resource/w3wp-dpdi.json");
            case "data.brisbane.qld.gov.au":return path.equals("/api/explore/v2.1/catalog/datasets/brisbane-city-council-events/records");
            case "api.hel.fi":return path.equals("/linkedevents/v1/event/");
            case "opendata.paris.fr":return path.equals("/api/explore/v2.1/catalog/datasets/que-faire-a-paris-/records");
            case "services1.arcgis.com":return path.matches("/usA3lHW20rGU6glp/ArcGIS/rest/services/renginiai_vilniuje_viesas/FeatureServer/[01]/query");
            default:return false;
        }
    }
    private static String read(String address)throws IOException{
        if(address.length()>4096)throw new IOException();
        URL url=new URL(address);
        if(!accepted(url))throw new IOException();
        HttpsURLConnection c=(HttpsURLConnection)url.openConnection();
        c.setConnectTimeout(6000);c.setReadTimeout(10000);c.setUseCaches(false);
        c.setInstanceFollowRedirects(false);
        c.setRequestProperty("User-Agent","Achevments/0.7 (https://github.com/rytiss78/Achevments)");
        c.setRequestProperty("Accept","application/json");
        try{
            if(c.getResponseCode()!=200)throw new IOException();
            try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] chunk=new byte[8192];
                for(int n;(n=in.read(chunk))!=-1;){
                    if(out.size()+n>2000000)throw new IOException();
                    out.write(chunk,0,n);
                }
                return out.toString("UTF-8");
            }
        }finally{c.disconnect();}
    }
    @JavascriptInterface public void download(int id,String url){
        worker.execute(()->{
            String result;
            try{result=read(url);}catch(Exception ex){result="";}
            final String payload=JSONObject.quote(result);
            web.post(()->{if(!worker.isShutdown())web.evaluateJavascript("publicReply("+id+","+payload+")",null);});
        });
    }
}
