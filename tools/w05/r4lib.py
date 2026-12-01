# R4 Open-World Low-Poly: same generator footprints, rendered as a believable early-2000s isometric city.
import json,math,re,sys,xml.etree.ElementTree as ET
CELL=54.0;O=(1330.0,1055.0);KX=.70711;KY=.40825;KZ=.8165
def P(X,Y,Z=0):return (O[0]+KX*CELL*(X-Y),O[1]+KY*CELL*(X+Y)-KZ*CELL*Z)
def inv(sx,sy):a=(sx-O[0])/(KX*CELL);b=(sy-O[1])/(KY*CELL);return ((a+b)/2,(b-a)/2)
def pts(a):return ' '.join('%.1f,%.1f'%p for p in a)
def sub(a):return 'M'+' L'.join('%.1f,%.1f'%p for p in a)+'Z'
BG=(10,10,11);LIT='#c99a5c'
def hx(c):return tuple(int(c[i:i+2],16) for i in (1,3,5))
EXPO=1.0
def col(c,k=1.0,F=1.0):
  r=[max(0,min(255,v*k)) for v in hx(c)];return '#%02x%02x%02x'%tuple(int((BG[i]+(r[i]-BG[i])*F)*EXPO) for i in range(3))
VIEW={'D':(1440,900,0.5625,0.0,-622.3,2560,1600),'U':(2560,1440,1.0,107.08,-630.59,2560,1440)}
STREETS=[5*k+4.5 for k in range(-6,9)]
def in_plaza(a,b,m=0):return -m<a<24+m and -m<b<24+m
def lerp(a,b,u):return (a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)
def H(*a):  # deterministic hash 0..1
  s=0
  for v in a:s=(s*131+(sum(map(ord,v)) if isinstance(v,str) else int(round(v*100))))%1000003
  return ((s*2654435761)%4294967296)/4294967296
class Scene:
  def __init__(s,tag):
    s.tag=tag;W,Hh,sc,rx,ry,VW,VH=VIEW[tag];s.W,s.H,s.s,s.rx,s.ry,s.VW,s.VH=W,Hh,sc,rx,ry,VW,VH
    S=W/1440.0;T=Hh/900.0
    s.ui=[(-40*S,-40*T,W+40*S,92*T),(40*S,112*T,800*S,500*T),(470*S,792*T,970*S,Hh+40*T)]
    d=json.load(open('city_%s.json'%tag))
    sB=ET.fromstring(d['svgB']);g=[e for e in sB if e.tag.endswith('g')][0];ps=[e for e in g if e.tag.endswith('polygon')]
    s.pr=[]
    for i in range(0,len(ps),3):
      L=[tuple(map(float,q.split(','))) for q in ps[i].get('points').split()];R=[tuple(map(float,q.split(','))) for q in ps[i+1].get('points').split()]
      a=inv(*L[0]);b=inv(*L[1]);c=inv(*R[0]);h=(L[0][1]-L[3][1])/(KZ*CELL)
      x0,x1=sorted((a[0],b[0]));y1=a[1];y0=c[1]
      s.pr.append(dict(x=x0,y=y0,w=x1-x0,d=y1-y0,h=h,z0=0.0,i=len(s.pr)))
    for p in s.pr:  # towers on podiums start at the podium roof
      for q in s.pr:
        if q is not p and q['x']<=p['x']+1e-3 and q['y']<=p['y']+1e-3 and q['x']+q['w']>=p['x']+p['w']-1e-3 and q['y']+q['d']>=p['y']+p['d']-1e-3 and q['h']<p['h']:
          p['z0']=q['h'];p['on']=q['i']
    s1=ET.fromstring(d['svg1']);s.lots=[]
    def allpolys(e):
      for c in e.iter():
        if c.tag.endswith('polygon'):yield c
    kg=None
    for e in s1.iter():
      if e.tag.endswith('g') and e.get('stroke-width')=='1' and e.get('stroke') and not e.get('fill'):kg=e;break
    for q in kg:
      if not q.tag.endswith('polygon'):continue
      p0=tuple(map(float,q.get('points').split()[0].split(',')));X,Y=inv(*p0);s.lots.append((round(X),round(Y)))
    s.lots=sorted(set(s.lots))
  def fr(s,p):return ((p[0]+s.rx)*s.s,(p[1]+s.ry)*s.s)
  def uiF(s,p):  # value falloff near the copy, header and controls (generator rule, frame px)
    x,y=s.fr(p);dm=1e9
    for r in s.ui:
      dx=max(r[0]-x,0,x-r[2]);dy=max(r[1]-y,0,y-r[3]);dm=min(dm,math.hypot(dx,dy))
    return 0.15+0.85*min(1,dm/(220*s.s/0.5625*0.5625/s.s*s.s))**1.2 if False else 0.15+0.85*min(1,dm/(220*s.s))**1.2
  def distU(s,X,Y):return max(0,min(1,(math.hypot(X*CELL-594,Y*CELL-594)/594-1.05)/2.05))
  def F(s,X,Y,Z=0):return max(0.0,(1-s.distU(X,Y))**1.4*s.uiF(P(X,Y,Z)))
  def clear(s,p,m=0):
    x,y=s.fr(p)
    if not(10<x<s.W-10 and 0<y<s.H-6):return False
    for r in s.ui:
      if r[0]-m<x<r[2]+m and r[1]-m<y<r[3]+m:return False
    return True
  def lot_of(s,X,Y):
    for (lx,ly) in s.lots:
      if lx<=X<lx+4 and ly<=Y<ly+4:return (lx,ly)
    return None

# ---------------- building faces
def face(X0,Y0,X1,Y1,z0,z1):return [P(X0,Y0,z0),P(X1,Y1,z0),P(X1,Y1,z1),P(X0,Y0,z1)]
def quadpt(q,u,v):return lerp(lerp(q[0],q[1],u),lerp(q[3],q[2],u),v)  # u along, v up
TYPES={ # wall, roof, glass-lit chance, label
 'res':('#4a3a33','#2f2724'),'office':('#2f3944','#262c33'),'comm':('#4b4437','#2e2b25'),
 'hospital':('#5b6066','#3a3e43'),'bank':('#5a523f','#36322a'),'grocery':('#3f4a3e','#2a312a'),'garage':('#47474a','#2c2c2f'),'civic':('#3c3f47','#2a2c31')}
def building(sc,b,typ,signs):
  x,y,w,d,h,z0=b['x'],b['y'],b['w'],b['d'],b['h'],b['z0'];F=max(0.12,sc.F(x+w/2,y+d/2,h/2))
  wall,roof=TYPES[typ];o=[]
  L=face(x,y+d,x+w,y+d,z0,h);R=face(x+w,y,x+w,y+d,z0,h);T=[P(x,y,h),P(x+w,y,h),P(x+w,y+d,h),P(x,y+d,h)]
  edge='stroke="#000" stroke-opacity=".45" stroke-width=".8" stroke-linejoin="round"'
  o.append('<polygon points="%s" fill="%s" %s/>'%(pts(L),col(wall,1.0,F),edge))
  o.append('<polygon points="%s" fill="%s" %s/>'%(pts(R),col(wall,.68,F),edge))
  o.append('<polygon points="%s" fill="%s" %s/>'%(pts(T),col(roof,1.15,F),edge))
  # parapet lip: inset roof plane, a step darker, reads as a raised edge
  ins=0.07
  if w>0.5 and d>0.5:
    o.append('<polygon points="%s" fill="%s"/>'%(pts([P(x+ins,y+ins,h),P(x+w-ins,y+ins,h),P(x+w-ins,y+d-ins,h),P(x+ins,y+d-ins,h)]),col(roof,.82,F)))
  # cornice line
  for q,k in ((L,1.35),(R,1.0)):
    o.append('<polygon points="%s" fill="%s"/>'%(pts([quadpt(q,0,1),quadpt(q,1,1),quadpt(q,1,1-min(.06,.05/max(h-z0,.1))),quadpt(q,0,1-min(.06,.05/max(h-z0,.1)))]),col(wall,k*1.25,F)))
  # floors and windows
  hh=h-z0
  FAR=F<0.2;gf=0.0 if z0>0 else min(0.3,hh*0.45)
  for q,flen,side in ((L,w,'L'),(R,d,'R')):
    dark=[];lit=[];store=[]
    if gf>0:
      v1=gf/hh
      if typ in('comm','grocery','bank','hospital','office'):
        store.append(sub([quadpt(q,0.03,0.02),quadpt(q,0.97,0.02),quadpt(q,0.97,v1*0.86),quadpt(q,0.03,v1*0.86)]))
        n=max(1,int(flen/0.42))
        for c in range(n):
          u0=0.05+c*(0.9/n)+0.015;u1=u0+0.9/n-0.03
          (lit if H(x,y,c,side,1)<(0.55 if typ!='bank' else .3) else dark).append(sub([quadpt(q,u0,0.1),quadpt(q,u1,0.1),quadpt(q,u1,v1*0.74),quadpt(q,u0,v1*0.74)]))
      elif typ=='garage':
        pass
      else:  # residential: doors and small windows
        n=max(1,int(flen/0.55))
        for c in range(n):
          u0=(c+0.3)/n;u1=(c+0.62)/n
          (lit if H(x,y,c,side,2)<.25 else dark).append(sub([quadpt(q,u0,0.12),quadpt(q,u1,0.12),quadpt(q,u1,v1*0.7),quadpt(q,u0,v1*0.7)]))
    fh=0.22 if typ!='garage' else 0.2
    nf=0 if FAR else int((hh-gf-0.04)/fh)
    for r in range(nf):
      va=(gf+r*fh)/hh;vb=(gf+(r+1)*fh)/hh
      if typ=='garage':  # open decks: dark slots between slab bands
        store.append(sub([quadpt(q,0.04,va+(vb-va)*0.3),quadpt(q,0.96,va+(vb-va)*0.3),quadpt(q,0.96,vb-(vb-va)*0.12),quadpt(q,0.04,vb-(vb-va)*0.12)]));continue
      n=max(1,int(flen/(0.26 if typ=='office' else 0.32)))
      for c in range(n):
        u0=(c+0.18)/n;u1=(c+(0.86 if typ=='office' else 0.72))/n
        v0=va+(vb-va)*0.25;v1=vb-(vb-va)*(0.12 if typ=='office' else 0.2)
        (lit if H(x,y,r,c,side)<(0.14 if typ!='office' else 0.1) else dark).append(sub([quadpt(q,u0,v0),quadpt(q,u1,v0),quadpt(q,u1,v1),quadpt(q,u0,v1)]))
    sk=1.0 if side=='L' else 0.75
    if store:o.append('<path d="%s" fill="%s"/>'%(''.join(store),col('#111316',1,max(F,.5))))
    if dark:o.append('<path d="%s" fill="%s"/>'%(''.join(dark),col('#26303a' if typ=='office' else '#1d2228',sk,F)))
    if lit:o.append('<path d="%s" fill="%s" fill-opacity="%.2f"/>'%(''.join(lit),LIT,0.25+0.5*F))
  # type features
  if typ=='bank' and gf>0:  # columns across the long face
    q=L;n=max(3,int(w/0.35))
    for c in range(n+1):
      u=0.04+c*0.92/n
      o.append('<polygon points="%s" fill="%s"/>'%(pts([quadpt(q,u-0.012,0),quadpt(q,u+0.012,0),quadpt(q,u+0.012,gf/hh*0.95),quadpt(q,u-0.012,gf/hh*0.95)]),col('#8a8064',1,F)))
  if typ=='grocery' and gf>0:  # awning sloping out from the storefront
    for X0,Y0,X1,Y1,nx,ny,k in ((x,y+d,x+w,y+d,0,.22,1),(x+w,y,x+w,y+d,.22,0,.75)):
      a=P(X0,Y0,gf*0.95);b=P(X1,Y1,gf*0.95);c=P(X1+nx,Y1+ny,gf*0.7);e=P(X0+nx,Y0+ny,gf*0.7)
      o.append('<polygon points="%s" fill="%s" %s/>'%(pts([a,b,c,e]),col('#3f5e47',k*0.8,max(F,.35)),edge))
  if typ=='hospital':  # red cross panel on the roof edge
    cx,cy=x+w*0.5,y+d
    c0=P(cx-0.18,cy,h+0.02);c1=P(cx+0.18,cy,h+0.02);c2=P(cx+0.18,cy,h+0.38);c3=P(cx-0.18,cy,h+0.38)
    o.append('<polygon points="%s" fill="%s" %s/>'%(pts([c0,c1,c2,c3]),col('#d9d6cf',1,max(F,.55)),edge))
    q=[c0,c1,c2,c3]
    for (u0,u1,v0,v1) in ((0.38,0.62,0.12,0.88),(0.12,0.88,0.38,0.62)):
      o.append('<polygon points="%s" fill="#9c3f3f"/>'%pts([quadpt(q,u0,v0),quadpt(q,u1,v0),quadpt(q,u1,v1),quadpt(q,u0,v1)]))
  lab={'hospital':('HOSPITAL','#8c4141'),'bank':('BANK','#7d6a3e'),'grocery':('GROCERY','#3f6b4a'),'garage':('PARKING','#3d5f93')}.get(typ)
  if lab and gf>0 or (lab and typ=='garage'):
    sw=min(w*0.92,0.3+0.2*len(lab[0]));sh=0.3;zb=(gf if gf>0 else 0.25)+0.02
    if typ=='garage':zb=min(h-0.34,0.6)
    if zb+sh>h-0.02:zb=h+0.04  # low building: the sign stands on the roof edge, like a rooftop billboard
    u0=x+(w-sw)/2;q=[P(u0,y+d,zb),P(u0+sw,y+d,zb),P(u0+sw,y+d,zb+sh),P(u0,y+d,zb+sh)]
    o.append('<polygon points="%s" fill="%s" stroke="#e6e4df" stroke-opacity=".25" stroke-width=".8"/>'%(pts(q),col(lab[1],1,max(F,.6))))
    signs.append({'name':typ,'text':lab[0],'o':[q[3][0]+sc.rx,q[3][1]+sc.ry],'ex':[(q[1][0]-q[0][0])/sw,(q[1][1]-q[0][1])/sw],'ez':[(q[3][0]-q[0][0])/sh,(q[3][1]-q[0][1])/sh],'w':sw,'h':sh,'F':F})
  # rooftop kit
  if w>=1 and d>=1 and typ!='garage' and not FAR:
    r=H(x,y,7)
    if r<0.6:
      ax,ay=x+w*0.25,y+d*0.3
      o.append(box(ax,ay,0.32,0.22,0.12,h,col('#3a3b3e',1.2,F),col('#3a3b3e',1,F),col('#3a3b3e',.7,F)))
    if r>0.45 and h>1.0:
      tx,ty=x+w*0.62,y+d*0.25
      o.append(box(tx,ty,0.22,0.22,0.08,h+0.14,col('#4a3a2c',1.1,F),col('#4a3a2c',1,F),col('#4a3a2c',.7,F)))
      for lx,ly in ((tx+.02,ty+.02),(tx+.2,ty+.2),(tx+.2,ty+.02)):
        a=P(lx,ly,h);b=P(lx,ly,h+0.14);o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1"/>'%(a+b+(col('#4a3a2c',.8,F),)))
  return ''.join(o)
def box(x,y,w,d,h,z0,ct,cl,cr,extra='stroke="#000" stroke-opacity=".4" stroke-width=".6" stroke-linejoin="round"'):
  L=[P(x,y+d,z0),P(x+w,y+d,z0),P(x+w,y+d,z0+h),P(x,y+d,z0+h)];R=[P(x+w,y,z0),P(x+w,y+d,z0),P(x+w,y+d,z0+h),P(x+w,y,z0+h)];T=[P(x,y,z0+h),P(x+w,y,z0+h),P(x+w,y+d,z0+h),P(x,y+d,z0+h)]
  return '<polygon points="%s" fill="%s" %s/><polygon points="%s" fill="%s" %s/><polygon points="%s" fill="%s" %s/>'%(pts(L),cl,extra,pts(R),cr,extra,pts(T),ct,extra)

# ---------------- vehicles (low-poly: body, cabin, glass, wheels, lights)
def vehicle(sc,X,Y,ax,dirn,kind,c):
  F=max(0.3,sc.F(X,Y));dims={'car':(0.78,0.36,0.12,0.5,0.1),'taxi':(0.78,0.36,0.12,0.5,0.1),'van':(0.9,0.4,0.3,0.0,0),'bus':(2.1,0.44,0.4,0,0),'truck':(1.2,0.42,0.34,0,0)}
  Lx,Wd,Hb,cab,ch=dims[kind]
  if ax==0:x,y,w,d=X-Lx/2,Y-Wd/2,Lx,Wd
  else:x,y,w,d=X-Wd/2,Y-Lx/2,Wd,Lx
  z=0.05;o=['<g id="%s">'%kind.title()]
  wh=col('#050506',1,1)
  # wheels peeking below the body on both visible sides
  for t in (0.18,0.82):
    if ax==0:pl=P(x+w*t,y+d,0.05);pr=P(x+w,y+d*0.5,0.05) if False else None
    else:pl=P(x+w*0.5,y+d,0.05) if False else None
    if ax==0:
      p=P(x+w*t,y+d,0.055);o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s"/>'%(p[0],p[1],3.4,3.8,wh))
    else:
      p=P(x+w,y+d*t,0.055);o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s"/>'%(p[0],p[1],3.4,3.8,wh))
  o.append(box(x,y,w,d,Hb,z,col(c,1.25,F),col(c,1,F),col(c,.7,F)))
  if kind=='truck':  # cab + box
    o=o[:1]+o[1:3]
    cb=0.32
    if ax==0:
      bx_=(x,y,w-cb-0.03,d) if dirn>0 else (x+cb+0.03,y,w-cb-0.03,d);cx_=(x+w-cb,y,cb,d) if dirn>0 else (x,y,cb,d)
    else:
      bx_=(x,y,w,d-cb-0.03) if dirn>0 else (x,y+cb+0.03,w,d-cb-0.03);cx_=(x,y+d-cb,w,cb) if dirn>0 else (x,y,w,cb)
    o.append(box(*bx_,0.46,z,col('#6a6862',1.2,F),col('#6a6862',1,F),col('#6a6862',.72,F)))
    o.append(box(*cx_,0.3,z,col(c,1.2,F),col(c,1,F),col(c,.72,F)))
  if cab>0:  # cabin with glass all round
    if ax==0:cx,cy,cw,cd=x+w*(0.24 if dirn>0 else 0.26),y+0.035,w*cab,d-0.07
    else:cx,cy,cw,cd=x+0.035,y+d*(0.24 if dirn>0 else 0.26),w-0.07,d*cab
    o.append(box(cx,cy,cw,cd,ch,z+Hb,col(c,1.15,F),col('#222c36',1,F),col('#1a222b',1,F)))
    if kind=='taxi':o.append(box(cx+cw*0.35 if ax==0 else cx+cw*0.3,cy+cd*0.3 if ax==0 else cy+cd*0.35,cw*0.3 if ax==0 else cw*0.4,cd*0.4 if ax==0 else cd*0.3,0.03,z+Hb+ch,'#d8c27a','#a89558','#7d6f42'))
  if kind in('bus','van'):  # window band on both faces
    zb,zt=(z+Hb*0.55,z+Hb*0.88)
    if ax==0:q=[P(x+0.08,y+d,zb),P(x+w-0.08,y+d,zb),P(x+w-0.08,y+d,zt),P(x+0.08,y+d,zt)];r=[P(x+w,y+0.05,zb),P(x+w,y+d-0.05,zb),P(x+w,y+d-0.05,zt),P(x+w,y+0.05,zt)]
    else:q=[P(x+w,y+0.08,zb),P(x+w,y+d-0.08,zb),P(x+w,y+d-0.08,zt),P(x+w,y+0.08,zt)];r=[P(x+0.05,y+d,zb),P(x+w-0.05,y+d,zb),P(x+w-0.05,y+d,zt),P(x+0.05,y+d,zt)]
    o.append('<polygon points="%s" fill="%s"/><polygon points="%s" fill="%s"/>'%(pts(q),col('#24303b',1,F),pts(r),col('#1b242d',1,F)))
    if kind=='bus':
      for k in range(1,8):
        u=k/8.0
        a=quadpt(q,u,0);b=quadpt(q,u,1);o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width=".8"/>'%(a+b+(col(c,1,F),)))
  # lights on the visible end: x+w face (ax0) or y+d face (ax1)
  front_visible=(dirn>0)
  zl=z+Hb*0.55
  if ax==0:e=[P(x+w,y+d*0.2,zl),P(x+w,y+d*0.8,zl)]
  else:e=[P(x+w*0.2,y+d,zl),P(x+w*0.8,y+d,zl)]
  for p in e:
    if front_visible:o.append('<circle cx="%.1f" cy="%.1f" r="1.7" fill="#f3e2b8"/><circle cx="%.1f" cy="%.1f" r="5" fill="#f3e2b8" fill-opacity=".12"/>'%(p+p))
    else:o.append('<circle cx="%.1f" cy="%.1f" r="1.5" fill="#b8473f"/>'%p)
  if front_visible:  # headlight throw on the road ahead
    if ax==0:q=[P(x+w,y+d*0.15,0),P(x+w,y+d*0.85,0),P(x+w+0.9,y+d*1.1,0),P(x+w+0.9,y-d*0.1,0)]
    else:q=[P(x+w*0.15,y+d,0),P(x+w*0.85,y+d,0),P(x+w*1.1,y+d+0.9,0),P(x-w*0.1,y+d+0.9,0)]
    o.insert(1,'<polygon points="%s" fill="#f3e2b8" fill-opacity=".06"/>'%pts(q))
  return ''.join(o)+'</g>'

# ---------------- street furniture
def streetlight(sc,X,Y,dx,dy):
  F=max(.4,sc.F(X,Y));b=P(X,Y,0);t=P(X,Y,1.2);a=P(X+dx*0.32,Y+dy*0.32,1.2)
  g='<g id="Street light"><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#3b3b3f" stroke-width="2.2"/>'%(b+t)
  g+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#3b3b3f" stroke-width="1.8"/>'%(t+a)
  g+=box(X+dx*0.32-0.08,Y+dy*0.32-0.08,0.16,0.16,0.045,1.14,'#4a4740','#e9d3a6','#b8a27a')
  p=P(X+dx*0.32,Y+dy*0.32,1.12);g+='<circle cx="%.1f" cy="%.1f" r="8" fill="#f1cf96" fill-opacity="%.2f"/></g>'%(p[0],p[1],0.1+0.08*F)
  return g
def pool(X,Y,i,r=1.2,op=.14):
  c=P(X,Y,0);rx=r*CELL*KX*1.0;ry=rx*0.577
  return ('<radialGradient id="lp%d" cx="50%%" cy="50%%" r="50%%"><stop offset="0" stop-color="#f1cf96" stop-opacity="%.2f"/><stop offset="1" stop-color="#f1cf96" stop-opacity="0"/></radialGradient>'%(i,op),
          '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="url(#lp%d)"/>'%(c[0],c[1],rx,ry,i))
def trafficlight(X,Y,dx,dy,lit):
  b=P(X,Y,0);t=P(X,Y,1.25);a=P(X+dx*0.55,Y+dy*0.55,1.25)
  g='<g id="Traffic signal"><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#2c2c30" stroke-width="2.2"/>'%(b+t)
  g+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#2c2c30" stroke-width="1.8"/>'%(t+a)
  hx_,hy_=X+dx*0.55,Y+dy*0.55
  g+=box(hx_-0.06,hy_-0.06,0.12,0.12,0.36,0.9,'#202024','#18181b','#121214')
  for k,cl in enumerate(['#b4524a','#c99a52','#6fa07e']):
    p=P(hx_,hy_+0.065,1.2-k*0.11);on=(cl==lit)
    g+='<circle cx="%.1f" cy="%.1f" r="2.6" fill="%s"/>'%(p[0],p[1],cl if on else '#2e2e32')
    if on:g+='<circle cx="%.1f" cy="%.1f" r="7" fill="%s" fill-opacity=".16"/>'%(p[0],p[1],cl)
  # pedestrian head on the pole
  g+=box(X-0.05,Y+0.02,0.1,0.08,0.12,0.6,'#202024','#18181b','#121214')
  return g+'</g>'
def utilpole(X,Y):
  b=P(X,Y,0);t=P(X,Y,1.7)
  g='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#3a3027" stroke-width="2.4"/>'%(b+t)
  a=P(X-0.28,Y+0.28,1.6);c=P(X+0.28,Y-0.28,1.6)
  g+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#3a3027" stroke-width="1.6"/>'%(a+c)
  g+=box(X-0.05,Y-0.05,0.1,0.1,0.14,1.3,'#3d3d40','#2c2c2f','#222225')  # transformer can
  return g
def shelter(sc,X,Y,ax):
  F=max(.4,sc.F(X,Y))
  if ax==0:x,y,w,d=X-0.4,Y-0.12,0.8,0.24
  else:x,y,w,d=X-0.12,Y-0.4,0.24,0.8
  g='<g id="Transit stop (shelter, bench, flag)">'
  # back glass panel, roof slab, bench, posts
  if ax==0:gl=[P(x,y,0.02),P(x+w,y,0.02),P(x+w,y,0.42),P(x,y,0.42)]
  else:gl=[P(x,y,0.02),P(x,y+d,0.02),P(x,y+d,0.42),P(x,y,0.42)]
  g+='<polygon points="%s" fill="#8fb0c8" fill-opacity=".16" stroke="#9fb6c6" stroke-opacity=".35" stroke-width=".8"/>'%pts(gl)
  g+=box(x+(0.08 if ax==0 else 0.02),y+(0.02 if ax==0 else 0.08),w-(0.16 if ax==0 else 0.04) if ax==0 else 0.08,0.08 if ax==0 else d-0.16,0.1,0.0,'#3a3a3e','#2a2a2e','#202023')
  for (px,py) in ((x,y+d),(x+w,y+d),(x+w,y)) :
    a=P(px,py,0);b=P(px,py,0.46);g+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#55565a" stroke-width="1.2"/>'%(a+b)
  g+=box(x-0.03,y-0.03,w+0.06,d+0.06,0.04,0.46,col('#3f6496',1.1,F),col('#3f6496',.9,F),col('#3f6496',.65,F))
  # glowing ad panel at the end
  ep=[P(x+w,y,0.06),P(x+w,y+d,0.06),P(x+w,y+d,0.4),P(x+w,y,0.4)] if ax==0 else [P(x,y+d,0.06),P(x+w,y+d,0.06),P(x+w,y+d,0.4),P(x,y+d,0.4)]
  g+='<polygon points="%s" fill="#c9b98a" fill-opacity=".35"/>'%pts(ep)
  return g+'</g>'
def tree(sc,X,Y):
  F=max(.35,sc.F(X,Y));b=P(X,Y,0);t=P(X,Y,0.3)
  g='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#2d241c" stroke-width="2"/>'%(b+t)
  # low-poly canopy: an octahedron seen from the iso angle (left, right, top facets)
  c=P(X,Y,0.55);tp=P(X,Y,0.85);bt=P(X,Y,0.28);l=P(X,Y+0.26,0.55);r=P(X+0.26,Y,0.55);f=P(X+0.26,Y+0.26,0.55);bk=P(X-0.0,Y-0.0,0.55)
  l=P(X-0.18,Y+0.18,0.55);r=P(X+0.18,Y-0.18,0.55);fr=P(X+0.18,Y+0.18,0.52)
  g+='<polygon points="%s" fill="%s"/>'%(pts([tp,l,fr]),col('#2b3d31',1.1,F))
  g+='<polygon points="%s" fill="%s"/>'%(pts([tp,fr,r]),col('#2b3d31',.8,F))
  g+='<polygon points="%s" fill="%s"/>'%(pts([bt,l,fr]),col('#2b3d31',.7,F))
  g+='<polygon points="%s" fill="%s"/>'%(pts([bt,fr,r]),col('#2b3d31',.55,F))
  return '<g id="Tree">'+g+'</g>'

