"""Average motion-blur subframes, then pipe every frame to ffmpeg as one stream."""
import sys,os,glob,subprocess,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
src,out,N,crf=sys.argv[1],sys.argv[2],1710,sys.argv[3] if len(sys.argv)>3 else '15'
LUT=((np.arange(256)/255)**2.2).astype('f4')
def load(p): return np.asarray(Image.open(p).convert('RGB'))
def frame(i):
    p=f'{src}/{i:05d}.jpg'
    if os.path.exists(p): return load(p).tobytes()
    s=[load(p) for p in sorted(glob.glob(f'{src}_hi/{i:05d}_*.jpg') or glob.glob(f'{src}/{i:05d}_*.jpg'))]
    return (np.clip((sum(LUT[a] for a in s)/len(s))**(1/2.2)*255+.5,0,255)).astype('u1').tobytes()
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','30','-i','-','-i','audio/score.wav',
 '-vf','noise=c0s=3:c0f=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf',crf,'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
 '-c:a','aac','-b:a','256k','-ar','48000','-t','57','-movflags','+faststart',out],stdin=subprocess.PIPE)
with ThreadPoolExecutor(3) as ex:
    for a in range(0,N,24):
        for b in ex.map(frame,range(a,min(N,a+24))): ff.stdin.write(b)
ff.stdin.close();sys.exit(ff.wait())
