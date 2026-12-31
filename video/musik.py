import numpy as np, soundfile as sf, json
from scipy.signal import butter,sosfilt,resample_poly
v,sr0=sf.read('suara.wav'); sr=44100; v=resample_poly(v,2,1); n=len(v); t=np.arange(n)/sr; rng=np.random.default_rng(3)
f=lambda m:440*2**((m-69)/12); m=np.zeros((n,2)); beat=60/84
ch=[[48,55,60,64,67],[45,52,57,60,64],[41,48,53,57,60],[43,50,55,59,62]]
def add(p,x,g,pan):
    e=min(n,p+len(x)); m[p:e,0]+=x[:e-p]*g*(1-pan); m[p:e,1]+=x[:e-p]*g*pan
b=0
while b*beat<n/sr:
    c=ch[int(b//8)%4]; p=int(b*beat*sr)
    if b%8==0:
        L=int(8.6*beat*sr); q=np.arange(L)/sr; env=np.minimum(1,q/1.2)*np.minimum(1,(L/sr-q)/1.2)
        for k in c[:4]:
            for d in(-.12,.12): add(p,np.sin(2*np.pi*f(k)*2**(d/12/8)*q)*env,.035,.5+d*2)
    for h,k in((0,c[int(b)%5]+12),(.5,c[(int(b)*2+3)%5]+12)):
        if h and b%2==0: continue
        L=int(1.8*sr); q=np.arange(L)/sr; x=(np.sin(2*np.pi*f(k)*q)+.35*np.sin(4*np.pi*f(k)*q)*np.exp(-q*5)+.12*np.sin(6*np.pi*f(k)*q)*np.exp(-q*9))*np.exp(-q*3)*np.minimum(1,q/.004)
        add(p+int(h*beat*sr),x,.075*rng.uniform(.75,1.1),rng.uniform(.3,.7))
    b+=1
for d,g in((.29,.25),(.43,.16)): k=int(d*sr); m[k:]+=m[:-k,::-1]*g
env=sosfilt(butter(1,2.5,fs=sr,output='sos'),np.abs(v)); env=np.clip(env/env.max()*2.5,0,1)
g=(1-.55*env)*np.minimum(1,t/1.5)*np.minimum(1,(t[-1]-t)/2.0); vv=sosfilt(butter(2,85,'hp',fs=sr,output='sos'),v)
o=np.stack([vv,vv],1)*.95+m*g[:,None]*1.1; sf.write('campur.wav',o/np.abs(o).max()*.89,sr)
