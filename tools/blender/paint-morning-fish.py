"""Original repeatable material maps for Morning Fish, no third-party textures."""
from pathlib import Path
import math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
N=512
rng=np.random.default_rng(2160)
p=random.Random(926)
y,x=np.mgrid[0:N,0:N].astype('float32')/N

def noise(k,amount):
    a=Image.fromarray(np.uint8(rng.random((k,k))*255)).resize((N,N),Image.Resampling.BICUBIC)
    return (np.asarray(a).astype('float32')/255.-.5)*amount

fine=noise(175,9)
milky=noise(22,16)+noise(5,20)
streaks=Image.fromarray(np.uint8(rng.random((80,6))*255)).resize((N,N),Image.Resampling.BICUBIC)
horizontal=(np.asarray(streaks).astype('float32')/255.-.5)
rains=horizontal.T
rust=np.maximum(0,(rains+.17))**2
def write(name,col,f,norm_strength=.28):
    a=np.clip(np.array(col)[None,None,:]+f[:,:,None]*np.array([1,.96,.89]),0,255).astype('uint8')
    Image.fromarray(a).save(out/f'{name}-base.jpg',quality=90,subsampling=0)
    if norm_strength:
        h=np.asarray(Image.fromarray(np.uint8(np.clip(f+128,0,255))).filter(ImageFilter.GaussianBlur(.9))).astype('float32')
        dy,dx=np.gradient(h/22)
        dx*=norm_strength;dy*=norm_strength
        nz=np.ones_like(dx)
        leng=np.sqrt(dx*dx+dy*dy+nz*nz)
        normal=(np.stack([-dx,dy,nz],axis=-1)/leng[:,:,None]*.5+.5)*255
        Image.fromarray(np.uint8(normal)).resize((256,256),Image.Resampling.BOX).save(out/f'{name}-normal.png',optimize=True)

# Moisture follows gravity and concentrates near the sill/ground. Fine
# aggregate and large lime marks are separate scales, not a speckled overlay.
write('lime',(194,184,158),milky+fine-37*y**5-40*rust*y+noise(90,5),.72)
write('cedar',(133,99,69),milky*.27+horizontal*29+6*np.sin(y*972+np.sin(x*11)*4)+fine,1.05)
write('enamel',(75,114,106),milky*.54+fine-70*rust+9*rains,.58)
write('zinc',(135,150,144),milky*.46+fine+horizontal*20-37*rust,.56)
write('terra',(136,78,59),milky*.90+fine-65*rust*y,.73)
write('stone',(125,122,110),milky*.68+fine*1.35+noise(110,22)-26*y**4,.85)
write('dark',(69,71,63),milky*.40+fine,0)
write('glass',(83,100,98),milky*.20+fine*.12+19*(1-y)+11*(np.sin(x*8+y*12)>.88),0)
write('basin',(144,151,143),milky*.19+horizontal*14+fine,.44)
