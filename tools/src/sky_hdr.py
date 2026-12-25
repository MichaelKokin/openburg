import numpy as np,re
def read(f):
    d=open(f,'rb').read();i=d.index(b'\n\n')+2;j=d.index(b'\n',i);m=re.match(rb'-Y (\d+) \+X (\d+)',d[i:j]);H,W=int(m[1]),int(m[2]);b=np.frombuffer(d,np.uint8);p=j+1;o=np.zeros((H,W,4),np.uint8)
    for y in range(H):
        if b[p]==2 and b[p+1]==2:
            p+=4
            for c in range(4):
                x=0;r=o[y,:,c]
                while x<W:
                    n=int(b[p]);p+=1
                    if n>128:n-=128;r[x:x+n]=b[p];p+=1
                    else:r[x:x+n]=b[p:p+n];p+=n
                    x+=n
        else:o[y]=b[p:p+W*4].reshape(W,4);p+=W*4
    e=o[...,3:].astype(np.float32);return np.where(e>0,(o[...,:3].astype(np.float32)+.5)*np.exp2(e-136),0)
