"""Local deterministic stills, projected-word audit and MP4 renderer. Serves trusted project code only."""
import argparse,base64,functools,http.server,json,os,shutil,subprocess,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
class Static(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.mjs':'text/javascript','.js':'text/javascript'}
def main():
    a=argparse.ArgumentParser()
    a.add_argument('project',type=Path);a.add_argument('out',type=Path)
    a.add_argument('--width',type=int,default=270);a.add_argument('--fps',type=int,default=30)
    a.add_argument('--times',help='seconds, comma separated');a.add_argument('--audit',action='store_true')
    a.add_argument('--video',action='store_true');a.add_argument('--audio',type=Path)
    a.add_argument('--start',type=float,default=0);a.add_argument('--end',type=float)
    args=a.parse_args();out=args.out;out.mkdir(parents=True,exist_ok=True)
    w=args.width;h=round(w*16/9)
    assert (args.project/'film.js').is_file() and w%2==h%2==0 and args.fps>0
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Static,directory=str(args.project))) as srv, sync_playwright() as p:
        threading.Thread(target=srv.serve_forever,daemon=True).start()
        opts=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-gpu-watchdog'] if not os.getenv('VOXEL_GPU') else []
        b=p.chromium.launch(executable_path=os.getenv('BLOCK_CHROME') or shutil.which('chromium') or shutil.which('google-chrome'),args=opts)
        g=b.new_page();g.set_default_timeout(240000)
        g.on('pageerror',lambda err:print(err,flush=True))
        g.on('console',lambda m: print(m.text[:500],flush=True) if m.type=='error' else None)
        g.route('**/*',lambda route:route.continue_() if route.request.url.startswith(f'http://127.0.0.1:{srv.server_port}/') else route.abort())
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?export=1&w={w}&h={h}')
        g.wait_for_function('window.ready')
        if (e:=g.evaluate('window.err')): raise RuntimeError(e)
        dur=g.evaluate('window.dur')
        print('Duration',dur,'seconds',w,h,flush=True)
        if args.audit:
            checks=g.evaluate('''fps=>{if(!window.audit)throw Error("Expose window.audit(t) returning projected words");
            let rows=[];for(let i=0;i<Math.ceil(window.dur*fps);i++)rows.push(...window.audit(i/fps));return rows;}''',args.fps)
            (out/'bounds.json').write_text(json.dumps(checks,ensure_ascii=False))
            print('Readable word samples',len(checks),'unsafe',sum(x['unsafe'] for x in checks),flush=True)
        def still(t):
            data=g.evaluate('t=>window.frame(t,.98)',t)
            if (e:=g.evaluate('window.err')):raise RuntimeError(e)
            return base64.b64decode(data.split(',')[1])
        if args.times:
            for j,t in enumerate(map(float,args.times.split(','))):
                assert 0<=t<dur
                (out/f'{j:03d}-{t:.3f}.jpg').write_bytes(still(t))
                print('Rendered',t,flush=True)
        if args.video:
            fps=args.fps;lo=round(args.start*fps);hi=round((args.end or dur)*fps)
            assert 0<=lo<hi<=round(dur*fps)
            name='reel' if args.audio else 'silent'
            cmd=['ffmpeg','-y','-v','error','-f','image2pipe','-r',str(fps),'-vcodec','mjpeg','-i','-']
            if args.audio:cmd+=['-ss',str(lo/fps),'-i',str(args.audio),'-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','224k']
            target=out/(name+'.part.mp4')
            cmd+=['-t',str((hi-lo)/fps),'-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(target)]
            with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
                for i in range(lo,hi):proc.stdin.write(still(i/fps))
            if proc.returncode:raise RuntimeError('Encoder failed')
            target.replace(out/(name+'.mp4'))
        b.close();srv.shutdown()
if __name__=='__main__':main()
