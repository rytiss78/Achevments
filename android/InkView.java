package local.achevments.app;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.graphics.*;
import android.view.View;
import android.webkit.*;
import java.io.InputStream;
import java.util.concurrent.*;
import android.util.Log;

// Only instantiated on Android 14+ displays advertising HDR. The WebView
// draws the transparent pet, controls and all other images in standard range.
final class InkView extends View {
    private final WebView web;
    private final Activity host;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final Paint paint=new Paint(Paint.FILTER_BITMAP_FLAG);
    private Bitmap[] art;
    private final RectF rect=new RectF();
    private volatile int serial;
    private float[] corners;
    InkView(Activity a,WebView w){
        super(a);host=a;web=w;
        web.setBackgroundColor(Color.TRANSPARENT);
        web.addJavascriptInterface(new Bridge(),"InkDisplay");
        web.setOnScrollChangeListener((v,x,y,ox,oy)->invalidate());
    }
    void close(){serial++;worker.shutdownNow();}
    final class Bridge {
        @JavascriptInterface public void show(int seq,int tile,int rgb,boolean hd,String cuts){
            serial=seq;
            if(tile<0 || tile>=10000){
                post(()->{if(seq==serial){art=null;mode(false);invalidate();}});
                return;
            }
            if(worker.isShutdown())return;
            worker.execute(()->{
                if(seq!=serial)return;
                try{
                    Bitmap[] result=load(seq,tile,rgb,hd,cuts);
                    if(result==null||seq!=serial)return;
                    post(()->{
                        if(seq!=serial || host.isDestroyed())return;
                        art=result;corners=null;mode(true);
                        web.evaluateJavascript("window.inkReady("+seq+")",null);
                        // Do not retain a previous set of HD layers for delayed logging.
                        postDelayed(()->logDisplay(seq),1400);
                    });
                }catch(Exception e){Log.w("AchevmentsHDR","Using SDR",e);}
            });
        }
        @JavascriptInterface public void position(int seq,float x0,float y0,float x1,float y1,float x2,float y2,float width){
            float[] points={x0,y0,x1,y1,x2,y2,width};
            post(()->{
                if(seq!=serial)return;
                corners=points;invalidate();
            });
        }
    }
    private void logDisplay(int seq){
        if(seq==serial && art!=null && getDisplay()!=null)
            Log.i("AchevmentsHDR","Gainmap="+art[1].hasGainmap()+" hardware="+isHardwareAccelerated()+" ratio="+getDisplay().getHdrSdrRatio()+" positioned="+(corners!=null));
    }
    private void mode(boolean active){
        host.getWindow().setColorMode(!active?ActivityInfo.COLOR_MODE_DEFAULT:ActivityInfo.COLOR_MODE_HDR);
        if(android.os.Build.VERSION.SDK_INT>=35)host.getWindow().setDesiredHdrHeadroom(!active?0:4f);
    }
    private static int channel(float base,float ink,int value){
        return Math.max(0,Math.min(255,Math.round((base+ink*(1.45f*value/255f-.22f)-128)*1.13f+128)));
    }
    private Bitmap[] load(int seq,int tile,int rgb,boolean hd,String cuts)throws Exception{
        Bitmap image;
        String file=hd?"print-"+tile:"scene"+tile/12;
        try(InputStream in=getResources().getAssets().open("ink-studies/"+file+".png")){
            BitmapRegionDecoder decoder=BitmapRegionDecoder.newInstance(in);
            try{
                int w=decoder.getWidth()/(hd?1:3),h=decoder.getHeight()/(hd?1:4);
                int x=hd?0:tile%3*w,y=hd?0:tile%12/3*h;
                image=decoder.decodeRegion(new Rect(x,y,x+w,y+h),null);
            }finally{decoder.recycle();}
        }
        if(seq!=serial){image.recycle();return null;}
        int w=image.getWidth(),h=image.getHeight();
        int[] pixels=new int[w*h];byte[] map=new byte[w*h];
        image.getPixels(pixels,0,w,0,0,w,h);
        image.recycle();
        for(int i=0;i<pixels.length;i++){
            if((i&65535)==0 && seq!=serial)return null;
            if(!hd&&(tile==4||tile==5)&&i/w<11){pixels[i]=Color.BLACK;map[i]=0;continue;}
            int p=pixels[i],r=Color.red(p),g=Color.green(p),b=Color.blue(p);
            float ink=r-g;
            pixels[i]=Color.rgb(channel(g,ink,Color.red(rgb)),channel(g,ink,Color.green(rgb)),channel(b,ink,Color.blue(rgb)));
            // White and black have no red excess and get exactly unit gain.
            int weight=Math.max(0,Math.min(255,(r-Math.max(g,b)-12)*3));
            map[i]=(byte)weight;
        }
        return separate(seq,pixels,map,w,h,cuts);
    }
    // Each plane owns its own transparent bitmap and gain map. Do the split
    // once when focus changes. No remasking or bitmap allocation on tilt.
    private Region region(org.json.JSONArray islands,int w,int h)throws Exception{
        Path path=new Path();path.setFillType(Path.FillType.EVEN_ODD);
        for(int p=0;p<islands.length();p++){
            org.json.JSONArray points=islands.getJSONArray(p);
            for(int j=0;j<points.length();j+=2){
                float x=(float)points.getDouble(j)*w/250f;
                float y=(float)points.getDouble(j+1)*h/250f;
                if(j==0)path.moveTo(x,y);else path.lineTo(x,y);
            }
            path.close();
        }
        Region r=new Region();
        r.setPath(path,new Region(0,0,w,h));return r;
    }
    // Both regions are clipped to image bounds. Fill their horizontal spans
    // instead of crossing into native Region.contains for every HD pixel.
    private static void paintDepth(byte[] depth,int width,Region region,byte plane){
        RegionIterator spans=new RegionIterator(region);
        Rect r=new Rect();
        while(spans.next(r)){
            for(int y=r.top;y<r.bottom;y++){
                java.util.Arrays.fill(depth,y*width+r.left,y*width+r.right,plane);
            }
        }
    }
    private Bitmap[] separate(int seq,int[] pixels,byte[] map,int w,int h,String cuts)throws Exception{
        org.json.JSONArray spec=new org.json.JSONArray(cuts);
        Region far=region(spec.getJSONArray(0),w,h),near=region(spec.getJSONArray(1),w,h);
        int[] visible=new int[3];
        // Reuse a single pair of scratch buffers across high-res planes.
        byte[] depth=new byte[w*h];
        java.util.Arrays.fill(depth,(byte)1);
        paintDepth(depth,w,far,(byte)0);
        paintDepth(depth,w,near,(byte)2);
        for(int i=0;i<pixels.length;i++){
            if((pixels[i]&0xffffff)!=0)visible[depth[i]]++;
        }
        Bitmap[] result=new Bitmap[3];
        if(seq!=serial)return null;
        int[] layer=new int[w*h],gain=new int[w*h];
        for(int z=0;z<3;z++){
            if(seq!=serial)return null;
            if(visible[z]==0)throw new IllegalStateException("Plane has no ink");
            for(int i=0;i<depth.length;i++){
                layer[i]=depth[i]==z?pixels[i]:0;
                gain[i]=depth[i]==z?0xff000000|(map[i]&255)*0x010101:0;
            }
            if(seq!=serial)return null;
            result[z]=withGain(layer,gain,w,h);
        }
        Log.i("AchevmentsHDR","Ink pixels by plane "+java.util.Arrays.toString(visible));
        return result;
    }
    private Bitmap withGain(int[] pixels,int[] map,int w,int h){
        Bitmap base=Bitmap.createBitmap(pixels,w,h,Bitmap.Config.ARGB_8888);
        Gainmap gain=new Gainmap(Bitmap.createBitmap(map,w,h,Bitmap.Config.ARGB_8888));
        float boost=4f;
        gain.setRatioMin(1,1,1);gain.setRatioMax(boost,boost,boost);
        gain.setGamma(1,1,1);gain.setEpsilonSdr(0,0,0);gain.setEpsilonHdr(0,0,0);
        gain.setMinDisplayRatioForHdrTransition(1);gain.setDisplayRatioForFullHdr(boost);
        base.setGainmap(gain);
        return base;
    }
    @Override protected void onDraw(Canvas canvas){
        if(art==null||corners==null)return;
        float w=web.getWidth(),size=corners[6]*w;
        for(int z=0;z<3;z++){
            float x=corners[z*2]*w,y=corners[z*2+1]*w-web.getScrollY();
            rect.set(x,y,x+size,y+size);
            canvas.drawBitmap(art[z],null,rect,paint);
        }
    }
}
