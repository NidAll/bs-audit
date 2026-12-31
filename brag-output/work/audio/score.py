import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR=48000;F=30;TOT=1710;N=int(TOT/F*SR)+SR*3
rng=np.random.default_rng(7)
dry=np.zeros((N,2));hall=np.zeros((N,2));room=np.zeros((N,2))
T=lambda n:np.arange(int(n))/SR
hz=lambda m:440*2**((m-69)/12)
NOTE={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'F#':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11,'C#':1}
def m(s): return NOTE[s[:-1]]+12*(int(s[-1])+1)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def put(x,f,g=1,pan=0,h=0,r=.12):
    """add mono x at film frame f with gain, pan and reverb sends"""
    i=int(round(f/F*SR));x=x[:max(0,N-i)];l,rr=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414
    s=np.c_[x*l,x*rr]*g
    dry[i:i+len(x)]+=s
    if h: hall[i:i+len(x)]+=s*h
    if r: room[i:i+len(x)]+=s*r
def fade(x,a=.002,b=.01):
    x=x.copy();na,nb=int(a*SR),int(b*SR);x[:na]*=np.linspace(0,1,na);x[-nb:]*=np.linspace(1,0,nb);return x
_c={}
def ks(note,dur=1.2,bright=.5,damp=.996,seed=1):
    k=(note,dur,bright,damp)
    if k in _c:return _c[k]
    f=hz(note);P=SR/f-.5;Nn=int(P);a=P-Nn;ex=np.zeros(int(dur*SR));n=rng.standard_normal(Nn);n=lp(n,min(18000,600+9000*bright));n/=np.abs(n).max()+1e-9
    pk=max(1,int(Nn*.18));n=n-np.roll(n,pk)*.9;ex[:Nn]=n
    b=np.zeros(Nn+3);b[0]=1;c=np.array([(1-a)*.5,.5,a*.5])*damp;b[Nn:Nn+3]=-c
    y=lfilter([1],b,ex);y=fade(y/np.abs(y).max(),.0005,.05);_c[k]=y;return y
def bass(n,f,g=1,dur=.75,pan=0):
    y=ks(n,1.3,.16,.9945);t=T(len(y));fr=hz(n);y=lp(y,1500)*1.05+.46*np.sin(2*np.pi*fr*t)*np.exp(-t*3.2)+.22*np.sin(4*np.pi*fr*t)*np.exp(-t*6)
    e=np.exp(-np.maximum(0,t-dur)*22);k=bp(rng.standard_normal(int(.012*SR)),900,2600)*.25;y=y*e;y[:len(k)]+=k*np.linspace(1,0,len(k));put(fade(y,.001),f,.33*g,pan,.05,.10)
def pizz(n,f,g=1,pan=0,h=.15): put(ks(n,.7,.55,.985),f,.19*g,np.clip(pan*1.8,-.9,.9),h,.2)
def vibe(n,f,g=1,dur=1.6,pan=0,h=.3):
    t=T(dur*SR);fr=hz(n);y=np.sin(2*np.pi*fr*t)*np.exp(-t*2.4)+.22*np.sin(2*np.pi*fr*3.98*t)*np.exp(-t*9)+.08*np.sin(2*np.pi*fr*9.7*t)*np.exp(-t*24);y*=1+.16*np.sin(2*np.pi*5.2*t);put(fade(y,.002,.1),f,.12*g,pan*1.6 if abs(pan)<.6 else pan,h,.2)
def bell(n,f,g=1,h=.6,pan=.15,dec=1.0):
    t=T(4*SR);fr=hz(n);y=sum(a*np.sin(2*np.pi*fr*r*t+p)*np.exp(-t*d*dec) for r,a,d,p in[(1,1,1.1,0),(2.0,.35,1.6,1),(2.756,.55,2.2,.3),(5.404,.32,4.2,.8),(8.933,.16,8,.1),(1.003,.5,1.0,2)]);put(fade(y,.006,.4),f,.07*g,pan,h,.1)
def snap(f,g=1,pan=.18):
    n=int(.09*SR);t=T(n);x=rng.standard_normal(n);y=bp(x,1500,2600)*np.exp(-t*70)*1.4+bp(x,3000,6500)*np.exp(-t*110);y+=np.r_[np.zeros(int(.006*SR)),y[:-int(.006*SR)]]*.5;put(fade(y,.0004),f,.25*g,pan,.28,.4)
def hat(f,g=1,pan=-.25,d=55):
    n=int(.12*SR);t=T(n);put(fade(hp(rng.standard_normal(n),7500)*np.exp(-t*d),.001),f,.075*g,pan,.05,.15)
def kick(f,g=1):
    t=T(.32*SR);ph=2*np.pi*np.cumsum(48+95*np.exp(-t*38))/SR;put(fade(np.sin(ph)*np.exp(-t*11),.001),f,.24*g,0,0,.04)
def pad(notes,f,frames,g=1,att=.6,rel=1.0,cut=1100,h=.5):
    n=int((frames/F+rel)*SR);t=T(n);L=np.zeros(n);R=np.zeros(n)
    for k in notes:
        for d in(-.07,.0,.06):
            p=rng.random()*6.28;fr=hz(k+d);y=sum(np.sin(2*np.pi*fr*q*t+p*q)/q**1.35 for q in range(1,8));
            if d<=0:L+=y
            if d>=0:R+=y
    e=np.clip(t/att,0,1)**1.4*np.clip((n/SR-t)/rel,0,1)**1.3;i=int(f/F*SR)
    for ch,y in((0,L),(1,R)):
        y=lp(y,cut)*e*.0105*g;y=y[:N-i];dry[i:i+len(y),ch]+=y;hall[i:i+len(y),ch]+=y*h
def pop(f,note='D5',g=1,big=False,pan=0):
    n=int(.30*SR);t=T(n);x=rng.standard_normal(n);c=hp(x,900)*np.exp(-t*(95 if big else 150))*.8;fr=hz(m(note));ph=2*np.pi*np.cumsum(fr*(.55+1.0*np.exp(-t*75)))/SR
    y=np.tanh(1.5*c)*.62+np.sin(ph)*np.exp(-t*34)*.9+bp(x,220,700)*np.exp(-t*48)*.8;put(fade(y,.0003),f,(.46 if big else .30)*g,pan,.5 if big else .22,.25)
def boom(f,g=1):
    t=T(2.2*SR);ph=2*np.pi*np.cumsum(36.7+60*np.exp(-t*16))/SR;y=np.sin(ph)*np.exp(-t*2.3)+.3*np.sin(2*ph)*np.exp(-t*5);put(fade(np.tanh(1.3*y),.001,.3),f,.40*g,0,.18,0)
def sweep(f0,f1,a,b,g=1,peak=.8,q=.5,pan0=0,pan1=0,h=.15):
    """band of noise moving a->b Hz between frames"""
    n=int((f1-f0)/F*SR);t=np.linspace(0,1,n);x=rng.standard_normal(n);K=48;out=np.zeros(n);w=n//K+1
    from scipy.signal import stft,istft
    ff,tt,Z=stft(x,SR,nperseg=1024,noverlap=768);u=np.clip(tt/(n/SR),0,1);cf=a*(b/a)**u;M=np.exp(-.5*(np.log2(np.maximum(ff,20)[:,None]/cf[None])/q)**2);_,y=istft(Z*M,SR,nperseg=1024,noverlap=768);y=y[:n] if len(y)>=n else np.r_[y,np.zeros(n-len(y))]
    e=np.where(t<peak,(t/peak)**2.2,((1-t)/(1-peak+1e-6))**1.2);p=np.linspace(pan0,pan1,n);y=y*e*.5*g;i=int(f0/F*SR);s=np.c_[y*np.cos((p+1)*np.pi/4),y*np.sin((p+1)*np.pi/4)]*1.414;dry[i:i+n]+=s;hall[i:i+n]+=s*h;room[i:i+n]+=s*.1
def squeak(f,dur,a,b,g=1,pan=0,wob=9,h=.12):
    """rubber: stick-slip pulse train through two moving formants"""
    n=int(dur*SR);t=T(n);u=t/dur;fr=hz(a)*(hz(b)/hz(a))**(u**.8)*(1+.018*np.sin(2*np.pi*wob*t)+.012*lp(rng.standard_normal(n),30)*20);ph=np.cumsum(fr)/SR;saw=2*(ph%1)-1;y=bp(saw,700,1700)+.6*bp(saw,2000,3600);gr=.6+.4*np.sign(np.sin(2*np.pi*(26+20*u)*t))*lp(np.ones(n),200);e=np.sin(np.pi*np.clip(u,0,1))**.7;put(fade(lp(y*gr*e,5200),.004,.02),f,.085*g,pan,h,.2)
def inflate(f,g=1,pan=0,n1='D5'):
    sweep(f-1,f+7,500,2600,.42*g,.55,.7,pan,pan);squeak(f,.16,m(n1)-5,m(n1)+3,.7*g,pan,14)
def tick(f,g=1,pan=0,pitch=2600):
    n=int(.03*SR);t=T(n);y=np.sin(2*np.pi*pitch*t)*np.exp(-t*380)*.6+bp(rng.standard_normal(n),1800,5200)*np.exp(-t*260);put(fade(y,.0003,.004),f,.10*g,pan,.03,.22)
def thud(f,g=1,pan=.1):
    n=int(.25*SR);t=T(n);ph=2*np.pi*np.cumsum(72+110*np.exp(-t*60))/SR;y=np.sin(ph)*np.exp(-t*20)+bp(rng.standard_normal(n),500,2400)*np.exp(-t*70)*.55;put(fade(np.tanh(1.4*y),.0006),f,.27*g,pan,.12,.3)
def cloth(f0,f1,g=1,pan=0,lo=250,hi=2800):
    n=int((f1-f0)/F*SR);t=np.linspace(0,1,n);x=bp(rng.standard_normal(n),lo,hi);gr=np.abs(lp(rng.standard_normal(n),22,1));gr/=gr.max();put(fade(x*(.25+gr)*np.sin(np.pi*t)**1.1,.01,.05),f0,.16*g,pan,.25,.2)
def twang(n,f,g=1,dur=1.4):
    y=ks(m(n),dur,.8,.9972);t=T(len(y));i=np.clip(np.arange(len(y))+18*np.sin(2*np.pi*7*t)*np.exp(-t*2),0,len(y)-1);y=np.interp(i,np.arange(len(y)),y);put(y,f,.23*g,-.05,.35,.25)

B=15
# ---------- Act 1: the hall (f0-180) ----------
for b,(n,g) in enumerate([('D2',1),(None,0),('A1',.7),('C2',.75),('D2',1),(None,0),('D2',.9),('F2',.7),('E2',.7),('Eb2',.8),('A1',1),(None,0)]):
    if n:bass(m(n),b*B,g)
bass(m('D3'),1.5*B,.35,.2);bass(m('D3'),5.5*B,.35,.2)
for b in(1,3,5,7,9):snap(b*B,.9 if b<8 else .7)
for b in range(0,16):hat(b*B/2+0,.5+.4*(b%2))
vibe(m('A4'),0,1,2.2,-.2,.6);vibe(m('F4'),0,.7,2.2,.2,.6);vibe(m('D5'),1.5*B,.7,1.6,.1,.6);vibe(m('C5'),3*B,.75,1.6,-.1,.6);vibe(m('A4'),4.5*B,.6,1.6,.2,.6)
bell(m('D4'),0,.35,.8)
sweep(2,52,240,520,.20,.6,.8);sweep(56,104,520,240,.16,.35,.8)            # the bull breathing
pad([m('D3'),m('A3'),m('F4')],0,90,.55,.4,1.0,700)
sweep(80,92,400,1700,.35,.85,.6,.4,.1)
squeak(113,.35,m('D4'),m('F4'),.55,.15,7);squeak(128,.5,m('E4'),m('A4'),.7,.15,8);squeak(145,.62,m('G4'),m('Eb5'),.95,.15,10)
pad([m('D3'),m('Eb3'),m('A3')],100,58,.55,1.3,.06,900,.3)
# ---------- the burst (f180) ----------
pop(180,'D4',1.35,True);boom(180,1.1);sweep(181,262,2600,240,.95,.06,.9,-.1,.3,.5)
for i in range(14):
    f=186+i*4.6*(1+.03*i);n=int(.03*SR);put(fade(lp(np.sign(np.sin(2*np.pi*(120-5*i)*T(n))),700)*np.hanning(n)),f,.055*(1-i/17),.1,.2,.2)   # flapping valve
cloth(222,272,1.2,.1,120,1500);thud(262,.55,.15);vibe(m('D5'),200,.35,2.2,-.3,.9);vibe(m('A5'),215,.25,2.2,.3,.9)
# ---------- groove ----------
CH={4:('D',['F4','A4','C5']),5:('D',['F4','A4','C5']),6:('D',['F4','A4','C5']),7:('G',['F4','Bb4','D5']),8:('Bb',['F4','A4','D5']),9:('A',['E4','G4','C#5']),10:('D',['F4','A4','E5']),11:('F',['E4','A4','C5']),12:('G',['F4','Bb4','D5']),13:('A',['E4','G4','C#5']),14:('D',['F4','A4','C5']),15:('Bb',['F4','A4','D5']),16:('A',['E4','G4','C#5']),17:('G',['F4','Bb4','D5']),18:('A',['E4','G4','C#5']),19:('D',['F4','A4','C5']),20:('Bb',['F4','A4','D5']),21:('D',['F4','A4','C5']),22:('G',['F4','Bb4','D5'])}
ROOT={'D':'D2','G':'G1','Bb':'Bb1','A':'A1','F':'F2'};FIF={'D':'A1','G':'D2','Bb':'F2','A':'E2','F':'C2'};APP={'D':'F2','G':'Bb1','Bb':'D2','A':'C#2','F':'A1'}
for bar in range(4,23):
    r,ch=CH[bar];f=bar*60;nx=CH.get(bar+1,('D',))[0]
    bass(m(ROOT[r]),f,1);bass(m(ROOT[r])+12,f+22.5,.45,.12);bass(m(FIF[r]),f+30,.85);bass(m(APP[r]),f+45,.7,.3);bass(m(ROOT[nx])+1,f+52.5,.55,.16)
    kick(f,.8);kick(f+30,.55);snap(f+15);snap(f+45,1.05)
    for e in range(8):hat(f+e*7.5,.55+.55*(e%2),d=55 if e!=7 else 18)
    if bar not in(19,):
        for n,p in zip(ch,(-.3,0,.3)):pizz(m(n),f+7.5,.55,p);pizz(m(n),f+37.5,.45,p)
# motif on vibes, answers the picture
for f,n,g in[(255,'D5',.8),(262.5,'F5',.7),(270,'A5',.9),(285,'G5',.7),(292.5,'F5',.6),(300,'D5',.9),(322.5,'C5',.6),(330,'D5',.8),(345,'A4',.7)]:vibe(m(n),f,g,1.4,.1)
inflate(240,1.1,-.35,'D5');bell(m('D6'),252,.7,.5,-.1,1.6);tick(252,1.2,-.1,4200)
sweep(351,360,500,3800,.5,.95,.5,.3,-.2)
# ---------- exhibits ----------
P=[(360,'D5',['D4','F4','A4','D5']),(420,'G5',['D4','G4','Bb4','D5']),(465,'A5',['D4','F4','A4','D5']),(510,'Bb5',['E4','G4','Bb4','D5']),(555,'A5',['E4','G4','A4','C#5']),(600,'D6',['F4','A4','D5','E5']),(660,'F5',['F4','A4','C5','E5'])]
for i,(f,n,ch) in enumerate(P):
    pan=(-.15,.15)[i%2];pop(f,n,1.1,False,pan);inflate(f+1,.85,-pan,n)
    for k,c in enumerate(ch):vibe(m(c),f,.62,1.1,(-.3,-.1,.1,.3)[k]);pizz(m(c)+12,f,.35,(-.3,-.1,.1,.3)[k])
    kick(f,1.0);boom(f,.16)
for f,n in[(375,'A5'),(382.5,'F5'),(390,'D5'),(405,'F5'),(435,'D6'),(442.5,'Bb5'),(480,'F5'),(487.5,'A5'),(525,'G5'),(532.5,'E5'),(570,'C#6'),(577.5,'A5'),(615,'A5'),(622.5,'F5'),(630,'E5'),(637.5,'F5'),(645,'D5')]:vibe(m(n),f,.6,1.0,.2)
for z in(420,465,510,555,600,660,810):sweep(z-13,z-1,700,2600,.26,.9,.5,.6,.1);squeak(z-3.2,.10,m('A5'),m('D6'),.55,.1,20,.05)
# ---------- preflight ----------
S='Is Acme AI legit?\nRun a bs-audit on acme-ai.example.'
for i,c in enumerate(S):
    if c not in' \n':tick(660+6+i*36/len(S),.75+.35*rng.random(),-.2+.4*i/len(S),2100+500*rng.random())
tick(716,1.6,.35,1500);thud(716,.35,.3);sweep(722,735,500,2600,.32,.7,.6)
for i,(f,n) in enumerate([(729,'F4'),(733.5,'A4'),(738,'C5')]):squeak(f,.22,m(n),m(n)+7,.5,(-.5,-.1,.4)[i],8);vibe(m(n)+12,(735,742.5,750)[i],.8,1.2,(-.5,-.1,.4)[i])
for f,n in[(765,'D6'),(772.5,'C6'),(780,'Bb5'),(795,'A5')]:vibe(m(n),f,.5,1,.1)
pop(810,'D4',1.15,True,.35);boom(810,.5);cloth(811,834,1.3,.1,150,1800);thud(817,.6)
# ---------- ledger ----------
cloth(862,880,.8,-.5,900,5200)
for i,n in enumerate(['D4','F4','G4','A4','C5','D5','F5','G5','A5','C6']):
    f=878+i*7.5
    for k in range(4):tick(f+k*1.4,.8,-.5,2300+150*k)
    pizz(m(n),f+0,.9,-.3+.06*i,.2)
    if i<6:twang(n,f+4,.10,.5)
for f,n in[(960,'A5'),(967.5,'G5'),(975,'E5')]:vibe(m(n),f,.6,1,.2)
sweep(972,991,300,2800,.75,.94,.6);thud(990,.8,-.1);tick(990,1.4,-.1,3800)
# ---------- contradiction ----------
sweep(1006,1016,2200,3600,.35,.5,.35,-.3,0,.05);sweep(1060,1070,2200,3600,.35,.5,.35,.2,.5,.05)
squeak(1028,.75,m('D4'),m('D5'),.35,0,5);sweep(1030,1053,500,2200,.45,.8,.6,-.5,.5);twang('D3',1051,1.5,2.0);twang('A3',1051,.8,1.6);bell(m('A5'),1051,.35)
sweep(1074,1096,1600,400,.4,.5,.7)
for f,n in[(1095,'E5'),(1102.5,'G5'),(1110,'C#6'),(1125,'A5')]:vibe(m(n),f,.7,1.2,.1)
sweep(1126,1152,1800,300,.8,.5,.8,0,0,.2)
# ---------- verdicts ----------
for i,(n,p) in enumerate([('D4',.1),('Eb4',.12),('D4',.14),('Bb3',.16),('F4',.18),('D5',.2)]):
    f=1155+i*15;thud(f,1.25,p)
    if i<5:pizz(m(n),f,1.2,p);pizz(m(n)+7,f,.7,-p);vibe(m(n)+12,f,.6,.7,p)
squeak(1216,.3,m('F4'),m('C5'),.6,.2,12)
for k,n in enumerate(['D5','F#5','A5']):bell(m(n),1230,.55,.5,(-.2,0,.2)[k],1.8)
sweep(1236,1261,300,3400,.8,.95,.6,.3,0);
# ---------- the score ----------
inflate(1260,1.2,0,'D5');thud(1260,.8,0);boom(1260,.45)
for k,n in enumerate(['D4','A4','C5','F5']):vibe(m(n),1260,.8,1.6,(-.3,-.1,.1,.3)[k])
for f,n in[(1290,'D5'),(1305,'F5'),(1320,'A5'),(1335,'C6')]:tick(f,1.5,.3,2400);vibe(m(n),f,.95,1.2,.25);pizz(m(n)-12,f,.8,.1)
thud(1336,.5,.35);bell(m('A6'),1336,.3,.4,.4,2)
sweep(1366,1394,1500,260,.7,.5,.9,0,0,.4);squeak(1366,.55,m('A4'),m('F5'),.4,-.4,7)
# ---------- steelman: band out, breath held ----------
pad([m('Bb2'),m('F3'),m('D4'),m('C5')],1380,62,1.0,.9,.8,900,.9);pad([m('G2'),m('D3'),m('Bb3'),m('A4')],1440,34,1.05,.6,.7,1000,.9);pad([m('A2'),m('E3'),m('A3'),m('D4')],1470,30,1.15,.5,.35,1300,.9)
bass(m('Bb1'),1380,.9,1.4);bass(m('G1'),1440,.9,1.0);bass(m('A1'),1470,.9,.9)
for f,n in[(1395,'F5'),(1410,'D5'),(1425,'C5'),(1440,'Bb4'),(1455,'D5'),(1470,'E5')]:vibe(m(n),f,.6,2.2,-.1,.8)
cloth(1418,1462,.7,.2);cloth(1446,1499,1.35,.2);sweep(1476,1500,400,5200,.35,.97,.7,0,.2,.6)
# the steel: D major
boom(1500,.6);kick(1500,.8)
for k,n in enumerate(['D5','A5','D6','F#6']):bell(m(n),1500+k*.0,.80-.13*k,.9,(-.5,.45,-.2,.6)[k],.7)
pad([m('D2'),m('A2'),m('F#3'),m('A3'),m('D4'),m('E4')],1500,62,.95,.08,1.3,1900,.9)
bass(m('D2'),1500,1.1,1.5)
for f,n in[(1507.5,'A4'),(1515,'D5'),(1522.5,'F#5'),(1530,'A5'),(1545,'E5'),(1552.5,'F#5')]:vibe(m(n),f,.7,2.0,.1,.7)
# ---------- outro groove in D major ----------
OUT={26:('D',['F#4','A4','C#5']),27:('G',['F#4','B4','D5'])}
for bar,(r,ch) in OUT.items():
    f=bar*60;bass(m(ROOT[r]),f,1);bass(m(ROOT[r])+12,f+22.5,.45,.12);bass(m(FIF[r]),f+30,.85);bass(m('B1' if r=='D' else 'A1'),f+45,.75,.3)
    kick(f,.8);kick(f+30,.55);snap(f+15);snap(f+45)
    for e in range(8):hat(f+e*7.5,.55+.55*(e%2))
    for n,p in zip(ch,(-.3,0,.3)):pizz(m(n),f+7.5,.55,p);pizz(m(n),f+37.5,.45,p)
pad([m('D3'),m('A3'),m('F#4')],1560,60,.7,.3,.5,1100);pad([m('G2'),m('D3'),m('B3'),m('A4')],1620,58,.7,.3,.4,1100)
inflate(1560,1.1,-.35,'D5');bell(m('D6'),1571,.6,.5,-.1,1.6);tick(1571,1.2,-.1,4200)
for f,n in[(1575,'D5'),(1582.5,'F#5'),(1590,'A5'),(1605,'B5'),(1612.5,'A5'),(1620,'D6'),(1642.5,'B5'),(1650,'A5'),(1657.5,'F#5')]:vibe(m(n),f,.8,1.4,.1)
for i in range(8):tick(1620+i*1.6,.9,-.4,2300+60*i)
sweep(1668,1676,700,2000,.2,.9,.5,.2,-.2);squeak(1676.5,.34,m('A4'),m('E5'),1.0,-.3,11)
# last chord
kick(1680,.9);bass(m('D2'),1680,1.1,1.2)
for k,n in enumerate(['D4','A4','F#5','A5','D6']):vibe(m(n),1680,.85,2.2,(-.3,-.1,.1,.2,.3)[k],.7)
for k,n in enumerate(['D5','A5','D6']):bell(m(n),1680,.45,.9,(-.2,.2,0)[k],1)
pad([m('D3'),m('A3'),m('F#4')],1680,14,.8,.05,.9,1300,.7)

# museum air: very quiet room tone in the hall shots, and one visitor walking
def tone(f0,f1,g):
    n=int((f1-f0)/F*SR);x=np.c_[lp(rng.standard_normal(n),320),lp(rng.standard_normal(n),320)];x+=.12*np.c_[bp(rng.standard_normal(n),900,2400),bp(rng.standard_normal(n),900,2400)];e=np.clip(np.minimum(np.arange(n),n-np.arange(n))/(.4*SR),0,1)[:,None];i=int(f0/F*SR);dry[i:i+n]+=x[:N-i]*e*g
tone(0,166,.045);tone(196,372,.03);tone(1372,1710,.035)
def step(f,g,pan):
    n=int(.09*SR);t=T(n);y=bp(rng.standard_normal(n),260,1500)*np.exp(-t*75)+.5*np.sin(2*np.pi*95*t)*np.exp(-t*60);put(fade(y,.001),f,.05*g,pan,1.6,.5)
for i,f in enumerate([22.5,37.5,52.5,67.5,82.5]):step(f,1-.1*i,.35+.05*i)
for i,f in enumerate([1398,1413,1428,1443]):step(f,.8-.1*i,-.5+.1*i)

# ---------- space and master ----------
def ir(rt,cut,pre,seed):
    g=np.random.default_rng(seed);n=int(rt*1.3*SR);t=T(n);x=g.standard_normal((n,2))*np.exp(-6.91*t/rt)[:,None]
    for c in(0,1):x[:,c]=hp(lp(x[:,c],cut),160)
    x=np.r_[np.zeros((int(pre*SR),2)),x];return x/np.sqrt((x**2).sum(0))
H=ir(2.6,5200,.028,3);R=ir(.55,7000,.006,4)
wet=lambda b,i:np.c_[fftconvolve(b[:,0],i[:,0])[:N],fftconvolve(b[:,1],i[:,1])[:N]]
mix=dry+wet(hall,H)*.62+wet(room,R)*.55
# true silence before the burst: everything ducks out over the last beat
g=np.ones(N);a,b,c=int(163/F*SR),int(168/F*SR),int(180/F*SR);g[a:b]=np.linspace(1,0,b-a)**1.5;g[b:c]=0;mix*=g[:,None]
mix=np.c_[hp(mix[:,0],28),hp(mix[:,1],28)]
# gentle bus compression
env=np.sqrt(lfilter([1-np.exp(-1/(.02*SR))],[1,-np.exp(-1/(.02*SR))],(mix**2).mean(1)));gr=np.minimum(1,(np.maximum(env,1e-6)/.14)**(-.33));gr=lfilter([1-np.exp(-1/(.06*SR))],[1,-np.exp(-1/(.06*SR))],gr);mix*=gr[:,None]
M_,S_=(mix[:,0]+mix[:,1])/2,(mix[:,0]-mix[:,1])/2;S_=hp(S_,220)*1.55;hi=hp(M_,3500);mix=np.c_[M_+.35*hi+S_,M_+.35*hi-S_]
import pyloudnorm as pl
mix=mix[:int(TOT/F*SR)];mt=pl.Meter(SR)
from scipy.signal import resample_poly
from scipy.ndimage import minimum_filter1d,uniform_filter1d
def limit(x,ceil):
    up=np.abs(resample_poly(x,4,1)).max(1);pk=up[:len(x)*4].reshape(-1,4).max(1);g=np.minimum(1,ceil/np.maximum(pk,1e-9));w=int(.004*SR);return x*uniform_filter1d(minimum_filter1d(g,2*w+1),w)[:,None]
for _ in range(4):
    mix*=10**((-14.5-mt.integrated_loudness(mix))/20);mix=limit(mix,10**(-1.6/20))
n=int(.35*SR);mix[-n:]*=(np.linspace(1,0,n)**1.2)[:,None]
tp=np.abs(resample_poly(mix,4,1)).max();print('LUFS',round(mt.integrated_loudness(mix),2),'TP dB',round(20*np.log10(tp),2))
print('corr',round(np.corrcoef(mix.T)[0,1],2))
sf.write('audio/score.wav',mix,SR,subtype='PCM_24')
