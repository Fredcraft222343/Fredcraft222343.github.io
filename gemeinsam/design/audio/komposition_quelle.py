import numpy as np,wave
from math import pi
from pathlib import Path
sr=44100; period=36.; n=int(sr*period); t=np.arange(n)/sr
rng=np.random.default_rng(42)
def wave_at(f,ph):
 f=round(f*period)/period
 return np.sin(2*np.pi*f*t+ph)
def note(m):return 440*2**((m-69)/12)
out=np.zeros((n,2))
pads=[[45,52,55,59,64],[41,48,55,57,60],[48,55,59,62,64],[43,50,57,59,62]]
for j,ch in enumerate(pads):
 dt=(t-9*j+period/2)%period-period/2
 env=np.where(abs(dt)<8,(.5+.5*np.cos(pi*dt/8))**1.25,0)
 for k,m in enumerate(ch):
  f=note(m);fade=.92+.08*wave_at((k+2)/period, k)
  a=(.043 if k==0 else .024)*env*fade
  sig=wave_at(f,k*.71)+.24*wave_at(f*2,k*.39)+.08*wave_at(f*3,k*1.72)
  pan=.45+.32*np.sin((j+k*2)*2.07)
  out[:,0]+=sig*a*np.sqrt(1-pan);out[:,1]+=sig*a*np.sqrt(pan)
for j,(tick,m) in enumerate([(2.8,76),(6.1,79),(11.3,72),(15.8,76),(20.2,79),(24.5,83),(30.0,74),(33.7,81)]):
 tau=(t-tick)%period
 env=(1-np.exp(-tau/.13))*np.exp(-tau/1.35)*np.where(tau<9,.5+.5*np.cos(pi*tau/9),0)
 f=note(m)
 sig=(wave_at(f,j*1.3)+.30*wave_at(f*2,j*.36)+.18*wave_at(f*3.0,j*.9))*env*.025
 out[:,j%2]+=sig
 out[:,1-j%2]+=np.roll(sig, int(.22*sr))*.53
# Short stereo reflections, periodic to keep the loop seam.
for j,(delay,gain) in enumerate([(.143,.24),(.321,.17),(.69,.09),(1.24,.052)]):
 out+=gain*np.roll(out[:,::-1],int(delay*sr),axis=0)
out*=.55/max(.55,abs(out).max())
with wave.open(str(Path(__file__).with_name('sternenruhe.wav')),'wb') as f:
 f.setnchannels(2);f.setsampwidth(2);f.setframerate(sr);f.writeframes(np.rint(out*32767).astype('<i2').tobytes())
