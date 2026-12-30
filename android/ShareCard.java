package local.achevments.app;

import android.app.Activity;
import android.content.*;
import android.database.*;
import android.graphics.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.UUID;

public final class ShareCard extends ContentProvider {
    private static File folder(Context c){return new File(c.getCacheDir(),"cards");}
    private File file(Uri uri){
        String name=uri.getLastPathSegment();
        if(name==null||!name.matches("[a-f0-9-]{36}\\.png"))throw new IllegalArgumentException();
        return new File(folder(getContext()),name);
    }
    public boolean onCreate(){return true;}
    public String getType(Uri uri){return "image/png";}
    public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
        if(!"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(uri),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    public Cursor query(Uri uri,String[] projection,String selection,String[] args,String order){
        File f=file(uri);
        if(projection==null)projection=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor c=new MatrixCursor(projection);
        MatrixCursor.RowBuilder row=c.newRow();
        for(String col:projection)row.add(OpenableColumns.SIZE.equals(col)?Long.valueOf(f.length()):OpenableColumns.DISPLAY_NAME.equals(col)?"Achievement.png":null);
        return c;
    }
    public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
    public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}

    static final class Bridge {
        final Activity host;
        final WebView web;
        Bridge(Activity a,WebView w){
            host=a;web=w;
            File[] files=folder(a).listFiles();
            if(files!=null)for(File f:files)if(System.currentTimeMillis()-f.lastModified()>86400000L)f.delete();
        }
        void launch(Intent i){
            try{if(!host.isDestroyed())host.startActivity(Intent.createChooser(i,"Share achievement"));}
            catch(ActivityNotFoundException e){failure();}
        }
        void failure(){Toast.makeText(host,"Cannot share. Try another format.",Toast.LENGTH_SHORT).show();}
        @JavascriptInterface public void text(String text){
            web.post(()->launch(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,text)));
        }
        @JavascriptInterface public void image(double x,double y,double width,double height){
            web.post(()->{
                int unit=web.getWidth(),left=(int)Math.ceil(x*unit),top=(int)Math.ceil(y*unit);
                int w=(int)Math.floor(width*unit)-1,h=(int)Math.floor(height*unit)-1;
                web.post(()->web.evaluateJavascript("endCapture()",null));
                if(left<0||top<0||w<1||h<1||left+w>unit||top+h>web.getHeight()){failure();return;}
                float scale=Math.min(1080f/w,1800f/h);
                Bitmap card=Bitmap.createBitmap(Math.round(w*scale),Math.round(h*scale),Bitmap.Config.ARGB_8888);
                Canvas canvas=new Canvas(card);canvas.drawColor(Color.BLACK);
                canvas.scale(scale,scale);canvas.translate(-left,-top);web.draw(canvas);
                new Thread(()->{
                    try{
                        File dir=folder(host);dir.mkdirs();
                        File file=new File(dir,UUID.randomUUID()+".png");
                        try(OutputStream out=new FileOutputStream(file)){
                            if(!card.compress(Bitmap.CompressFormat.PNG,100,out))throw new IOException();
                        }
                        Uri uri=Uri.parse("content://"+host.getPackageName()+".cards/"+file.getName());
                        Intent i=new Intent(Intent.ACTION_SEND).setType("image/png")
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION).putExtra(Intent.EXTRA_STREAM,uri);
                        i.setClipData(ClipData.newRawUri("Achievement",uri));
                        web.post(()->launch(i));
                    }catch(IOException e){web.post(this::failure);}
                    finally{card.recycle();}
                }).start();
            });
        }
    }
}
