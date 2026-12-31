import soundfile as sf, numpy as np, json
from piper import PiperVoice, SynthesisConfig
t=PiperVoice.load('model/vits-piper-id_ID-news_tts-medium/id_ID-news_tts-medium.onnx')
def bunyi(x,v): return np.concatenate([c.audio_float_array for c in t.synthesize(x,SynthesisConfig(length_scale=1.04/v,noise_scale=.75,noise_w_scale=.9))])
S=json.load(open('naskah.json')); sr=t.config.sample_rate; out=[];pos=0.6; T=[]
buf=[np.zeros(int(.6*sr))]
for i,sc in enumerate(S):
    a=pos; L=[]
    for j,k in enumerate(sc):
        x=bunyi(k.get('ucap',k['t']),k.get('v',1.0))
        nz=np.where(np.abs(x)>.012)[0]; x=x[max(0,nz[0]-400):nz[-1]+1200]; x=x/np.abs(x).max()*.8
        g=k.get('jeda',.28); L.append(dict(t=k['t'],a=round(pos,3),b=round(pos+len(x)/sr,3))); buf+= [x,np.zeros(int(g*sr))]; pos+=len(x)/sr+int(g*sr)/sr
    ex=.45; buf.append(np.zeros(int(ex*sr))); pos+=int(ex*sr)/sr; T.append(dict(a=round(a,3),b=round(pos,3),k=L))
buf.append(np.zeros(int(2.2*sr))); pos+=2.2
sf.write('suara.wav',np.concatenate(buf),sr); json.dump(dict(total=round(pos,3),s=T),open('waktu.json','w'),ensure_ascii=False,indent=0)
print(sr,pos); [print(k['a'],k['b'],k['t']) for s in T for k in s['k']]
