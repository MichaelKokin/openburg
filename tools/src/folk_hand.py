import json;from PIL import Image,ImageDraw,ImageFont
S='/tmp/neva/';H=json.load(open(S+'ov/hand.json'));ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11);im=Image.new('RGB',(1500,1500),'white');d=ImageDraw.Draw(im)
for k,(n,v) in enumerate(H.items()):
    ox,oy=(k%2)*750,(k//2)*750 if k<4 else 0
    if k==4:break
    r=v[0];x0=min(p[0] for p in r);x1=max(p[0] for p in r);z0=min(p[1] for p in r);z1=max(p[1] for p in r);s=690/max(x1-x0,z1-z0);f=lambda p:(ox+30+(p[0]-x0)*s,oy+30+(p[1]-z0)*s)
    for q in [v[0]]+(v[1] if len(v)>1 else []):d.polygon([f(p) for p in q],outline='black')
    for i,p in enumerate(r[::max(1,len(r)//40)]):d.text(f(p),f'{p[0]:.0f},{p[1]:.0f}',fill='red',font=ft)
    d.text((ox+300,oy+5),n.encode('ascii','ignore').decode()+str(len(r)),fill='blue')
    print(n,len(r),x0,x1,z0,z1)
im.save(S+'gm/H.png')
