# Vendored from the 05W Figma pipeline (the generator that drew every approved 05W city frame).
# Deterministic: per-lot seeds from absolute lot coordinates, so every camera sees one persistent city.
# Background-city iterations (22A / 26B / 26A) at MacBook Pro, Surface Book and derived resolutions.
# The generator's own grammar (4x4 lots, one-cell streets, its five block forms, its district height wave), filled
# out to the frame edges; solid faces only; atmospheric perspective by depth; traffic on every street.
import sys,math,json,heapq
sys.path.insert(0,'.')
import r4lib as R
import airport as AP
from r4lib import pts,box,building,vehicle,streetlight,trafficlight,utilpole,shelter,tree,H,lerp
CELL=54.0;KX=.70711;KY=.40825;KZ=.8165
MOODS={
 '22A':dict(title='22A · Amber Horizon',mult=1.55,f=(0.72,0.86),haze='#161917',lit='#d9a84a',glow='#ffcb3a',glow2='#e9a23b',floor='#7f887f',
            note='Photo-derived amber floor light, sage horizon wash; camera closer (the landing’s 2.4× capture), plaza at the arch’s plinth, lower right.'),
 '26B':dict(title='26B · Coral Dusk',mult=1.0,f=(0.76,0.60),haze='#181314',lit='#e0905e',glow='#ff8147',glow2='#ffa27a',floor='#3a2622',
            note='Coral rim light from the sunset silhouette; standard camera; plaza under the arch on the right, copy left.'),
 '26A':dict(title='26A · Blue Hour',mult=1.2,f=(0.76,0.57),haze='#11161e',lit='#a9bdd6',glow='#364c63',glow2='#5a7aa0',floor='#1e2a38',
            note='Dusk-blue uplight under the phone on its plinth; cool windows with a few warm; camera slightly closer.'),
}
RES=[('Landing context',1440,900,False),('MacBook Pro 14',1512,982,True),('Surface Book',1500,1000,True),('MacBook Air / 13"',1280,800,False),('Full HD',1920,1080,False),('Ultrawide QHD',2560,1440,False)]
PLAZA=9  # civic square 0..9 (two lots and the street between them), ring road centres -0.5 and 9.5
def hx(c):return tuple(int(c[i:i+2],16) for i in (1,3,5))
def mixc(a,b,t):a=hx(a);b=hx(b);return '#%02x%02x%02x'%tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
class Sc:
  rx=0;ry=0
  def __init__(s,W,Hh,sc,mood):
    s.W,s.H,s.s=W,Hh,sc;s.m=mood
    s.ui=[(0.04*W,0.13*Hh,0.64*W,0.80*Hh),(0.27*W,0.89*Hh,0.73*W,Hh),(0,0,W,0.075*Hh)]
  def fr(s,p):return (p[0]*s.s,p[1]*s.s)
  def haze(s,p):
    x,y=s.fr(p);t=max(0.0,min(1.0,(1-y/s.H)*1.12-0.12))
    e=max(0.0,(abs(x-s.W/2)/(s.W/2))-0.85)*2  # a touch more at the far sides
    return min(0.92,t**1.25+e*0.3)
  def uiF(s,p):
    x,y=s.fr(p);dm=1e9
    for r in s.ui:
      dx=max(r[0]-x,0,x-r[2]);dy=max(r[1]-y,0,y-r[3]);dm=min(dm,math.hypot(dx,dy))
    return 0.5+0.5*min(1,dm/(200*s.W/1440))
  def F(s,X,Y,Z=0):p=R.P(X,Y,Z);return max(0.06,(1-s.haze(p))*s.uiF(p))
  def clear(s,p,m=0):
    x,y=s.fr(p)
    if not(-40<x<s.W+40 and -40<y<s.H+40):return False
    for r in s.ui:
      if r[0]-m<x<r[2]+m and r[1]-m<y<r[3]+m:return False
    return True
  def onscreen(s,p,m=60):x,y=s.fr(p);return -m<x<s.W+m and -m<y<s.H+m
def render(key,cfg):
  global PLAZA
  M=MOODS[key];W,Hh=cfg['W'],cfg['H'];PLAZA=cfg.get('plaza',19);quiet=cfg.get('quiet',False)
  sc_=cfg['s'];Xc,Yc=cfg.get('centre',(PLAZA/2.0,PLAZA/2.0));SPARSE=cfg.get('sparse',False)
  ox=cfg['focal'][0]/sc_-KX*CELL*(Xc-Yc);oy=cfg['focal'][1]/sc_-KY*CELL*(Xc+Yc)
  R.O=(ox,oy);R.BG=hx(M['haze']);R.LIT=M['lit'];R.EXPO=0.5 if quiet else 0.74
  P=R.P;sc=Sc(W,Hh,sc_,M);sc.ui=cfg.get('ui',[])+([(0,0,W,0.06*Hh)] if not quiet else [])
  # visible world range (generous, tall buildings below the bottom edge rise into view)
  corners=[R.inv(x/sc_,y/sc_) for x,y in ((-200,-300),(W+200,-300),(-200,Hh+900),(W+200,Hh+900))]
  Xs=[c[0] for c in corners];Ys=[c[1] for c in corners]
  k0=int(math.floor(min(Xs)/5))-1;k1=int(math.ceil(max(Xs)/5))+1;j0=int(math.floor(min(Ys)/5))-1;j1=int(math.ceil(max(Ys)/5))+1
  seed=[7]
  def rnd():seed[0]=(seed[0]*16807)%2147483647;return seed[0]/2147483647
  lots=[];blocks=[]
  DISK=cfg.get('disk')
  # round civic squares in world cells (x, y, radius); the camera centre (Xc, Yc) only frames the view, so a camera
  # travelling between two squares sees both, with every lot seeded by its absolute position: one persistent city
  SQ=cfg.get('squares') or ([(Xc,Yc,DISK)] if DISK else [])
  if SQ:DISK=max(q[2] for q in SQ)
  # THE AIRPORT (owner, 2026-12-11; tools/w05/airport.py): replaces square A, its plinth and the sculpture; its 3 x 5 lots
  # leave the lattice, its inside is airport (the bounding streets stay city)
  AIR=cfg.get('airport')
  def inplaza(X,Y,m=0):
    if AIR and AP.inside(X,Y):return True
    if SQ:return any(math.hypot(X-a,Y-b)<r+m for a,b,r in SQ)
    return -m<X<PLAZA+m and -m<Y<PLAZA+m
  def rdist(x,y,w,d,a,b):dx=max(x-a,0,a-(x+w));dy=max(y-b,0,b-(y+d));return math.hypot(dx,dy)
  def rd(x,y,w,d):return min(rdist(x,y,w,d,a,b)-r for a,b,r in SQ)
  def front(x,y,w,d):  # in front of (below, on screen) the nearest square
    a,b,r=min(SQ,key=lambda q:rdist(x,y,w,d,q[0],q[1])-q[2]);return x+w/2+y+d/2>a+b
  for ai in range(k0,k1+1):
    for aj in range(j0,j1+1):
      li,lj=ai*5,aj*5
      if AIR and AP.lot_in(li,lj):continue
      if (not DISK and inplaza(li+2,lj+2)) or (DISK and any(all(math.hypot(px-a,py-b)<r for px,py in ((li,lj),(li+4,lj),(li,lj+4),(li+4,lj+4))) for a,b,r in SQ)):continue
      # keep lots whose footprint touches the frame
      q=[P(li,lj),P(li+4,lj),P(li+4,lj+4),P(li,lj+4)]
      xs=[sc.fr(v)[0] for v in q];ys=[sc.fr(v)[1] for v in q]
      if max(xs)<-60 or min(xs)>W+60 or min(ys)>Hh+60 or max(ys)<-500:continue
      lots.append((li,lj))
      seed[0]=1+int(H(li*7.31,lj*3.17,11)*2147483000)  # per-lot seed: the same city at every resolution
      for _ in range(3):rnd()
      r=rnd();ang=math.atan2(lj+2-7.0,li+2-7.0);dist2=0.75+0.35*math.sin(ang*3+0.7)
      cyy=sc.fr(P(li+2,lj+2))[1]/Hh
      far=max(0,min(1,(0.55-cyy)/0.55))   # back of the view: a taller skyline
      inui=not sc.clear(P(li+2,lj+2),0)
      k=dist2*1.3*(1+1.1*far)*(0.6 if inui else 1)
      if r<0.12:parts=[]
      elif r<0.40:parts=[[0,0,4,4,0.35,[[1,1,2,2,1.3+rnd()*1.6]]]]
      elif r<0.70:parts=[[0,0,2,4,1.1+rnd()*0.9],[2,0,2,4,0.5+rnd()*0.5]] if rnd()<0.5 else [[0,0,4,2,1.1+rnd()*0.9],[0,2,4,2,0.5+rnd()*0.5]]
      elif r<0.84:parts=[[0,0,4,1.25,0.6+rnd()*0.3],[0,1.4,4,1.25,0.8+rnd()*0.4],[0,2.8,4,1.2,0.5+rnd()*0.3]]
      else:parts=[[0.5,0.5,3,3,0.3]]
      for q in parts:
        sb=0.3;b=dict(x=li+q[0]+sb,y=lj+q[1]+sb,w=q[2]-2*sb,d=q[3]-2*sb,h=q[4]*k,z0=0.0)
        if DISK:
          if rd(b['x'],b['y'],b['w'],b['d'])<0.35:continue
          if front(b['x'],b['y'],b['w'],b['d']) and rd(b['x'],b['y'],b['w'],b['d'])<4:b['h']=min(b['h'],0.7)  # keep the foreground low in front of the plinth
        if AIR and lj==AP.RECT[3]+0.5 and AP.RECT[0]-4.5<=li<=AP.RECT[2]+0.5:b['h']=min(b['h'],0.7)  # the row in front of the airfield stays low: the runway and the taxiing aircraft read over it
        blocks.append(b)
        for s_ in (q[5] if len(q)>5 else []):
          if DISK and (rd(li+s_[0],lj+s_[1],s_[2],s_[3])<0.35 or (front(li+s_[0]-1,lj+s_[1]-1,s_[2],s_[3]) and rd(li+s_[0],lj+s_[1],s_[2],s_[3])<4)):continue
          if AIR and lj==AP.RECT[3]+0.5 and AP.RECT[0]-4.5<=li<=AP.RECT[2]+0.5:continue
          blocks.append(dict(x=li+s_[0],y=lj+s_[1],w=s_[2],d=s_[3],h=s_[4]*k,z0=b['h'],on=len(blocks)-1))
      if DISK and any(inplaza(px,py,0.5) for px,py in ((li,lj),(li+4,lj),(li,lj+4),(li+4,lj+4),(li+2,lj),(li,lj+2),(li+4,lj+2),(li+2,lj+4))):
        # a lot the round square cuts into: fill what remains with low-rise blocks, kept clear of the square's edge
        for ii in range(2):
          for jj in range(2):
            x=li+0.3+ii*2.0;y=lj+0.3+jj*2.0;w=d=1.4
            if rd(x,y,w,d)<0.35:continue
            if any(not(x+w<=bb['x'] or bb['x']+bb['w']<=x or y+d<=bb['y'] or bb['y']+bb['d']<=y) for bb in blocks[-8:]):continue
            blocks.append(dict(x=x,y=y,w=w,d=d,h=0.35+0.35*rnd(),z0=0.0))
  for i,b in enumerate(blocks):b['i']=i
  ground=[];defs=[];items=[];signs=[];cnt={}
  def add(kind,X,Y,svg,fp=(0.05,0.05),pr=None):
    if SPARSE and kind!='Buildings':return  # Projects district: architecture only, barely perceptible
    if DISK and not pr and kind!='Buildings' and not kind.startswith('Airport') and inplaza(X,Y,0.4):return
    it=dict(kind=kind,x=X-fp[0]/2,y=Y-fp[1]/2,w=fp[0],d=fp[1],svg=svg)
    if pr:it.update(x=pr['x'],y=pr['y'],w=pr['w'],d=pr['d'],pr=pr)
    items.append(it);cnt[kind]=cnt.get(kind,0)+1
  def gF(X,Y):return max(0.08,sc.F(X,Y))
  # ---------------- ground: asphalt fills the frame; lots are raised sidewalks with kerbs
  ground.append(('Asphalt','<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>'%(-100/sc_,-100/sc_,(W+200)/sc_,(Hh+200)/sc_,R.col('#141417',1,1))))
  for (lx,ly) in lots:
    F=gF(lx+2,ly+2)
    q=[P(lx,ly),P(lx+4,ly),P(lx+4,ly+4),P(lx,ly+4)]
    ground.append(('Sidewalks + kerbs','<polygon points="%s" fill="%s" stroke="%s" stroke-width="1.1"/>'%(pts(q),R.col('#1b1b1e',1,F),R.col('#34343a',1,F))))
    i=0.24;ground.append(('Lot surfaces','<polygon points="%s" fill="%s"/>'%(pts([P(lx+i,ly+i),P(lx+4-i,ly+i),P(lx+4-i,ly+4-i),P(lx+i,ly+4-i)]),R.col('#121214',1,F))))
  # the civic square (the variant's plinth stands here): paving, a paving grid, the mood's floor light
  for (Xc,Yc,DISK) in SQ:
    # a round square cut into the same lattice: its paving grid continues the city's 0.5-cell module
    n=144;q=[P(Xc+DISK*math.cos(2*math.pi*i/n),Yc+DISK*math.sin(2*math.pi*i/n)) for i in range(n)]
    ground.append(('Civic square (round, on the city grid)','<polygon points="%s" fill="%s" stroke="#3e3e43" stroke-width="1.4"/>'%(pts(q),R.col('#19191c',1,1))))
    gl=''
    import math as _m
    k0_=int(_m.floor((Xc-DISK)*2));k1_=int(_m.ceil((Xc+DISK)*2))
    for kk in range(k0_,k1_+1):
      u=kk*0.5;dx=u-Xc
      if abs(dx)>=DISK:continue
      hh=_m.sqrt(DISK*DISK-dx*dx)
      a=P(u,Yc-hh);b=P(u,Yc+hh);c=P(Xc-hh,Yc+dx);d=P(Xc+hh,Yc+dx)
      gl+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>'%(a+b+c+d)
    ground.append(('Civic square (round, on the city grid)','<g stroke="#2c2c30" stroke-width=".7">%s</g>'%gl))
  if SQ:Xc,Yc=cfg.get('focus') or (SQ[0][0],SQ[0][1])
  if not SQ:
    q=[P(-0.0,0),P(PLAZA,0),P(PLAZA,PLAZA),P(0,PLAZA)]
    ground.append(('Civic square','<polygon points="%s" fill="%s" stroke="#3e3e43" stroke-width="1.2"/>'%(pts(q),R.col('#19191c',1,1))))
    gl=''
    for k in range(1,PLAZA*2):
      u=k*0.5;a=P(u,0);b=P(u,PLAZA);c=P(0,u);d=P(PLAZA,u)
      gl+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>'%(a+b+c+d)
    ground.append(('Civic square','<g stroke="#2c2c30" stroke-width=".7">%s</g>'%gl))
  c=P(Xc,Yc);rx_=PLAZA*CELL*KX*0.85;ry_=rx_*0.577
  defs.append('<radialGradient id="flr" cx="50%%" cy="50%%" r="50%%"><stop offset="0" stop-color="%s" stop-opacity=".22"/><stop offset=".55" stop-color="%s" stop-opacity=".08"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>'%(M['glow'],M['glow2'],M['glow2']))
  if not quiet:ground.append(('Floor light (mood)','<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="url(#flr)"/>'%(c[0],c[1],rx_*1.6,ry_*1.6)))
  # ---------------- road markings, by block-length segment
  STR=sorted(set([5*k+4.5 for k in range(min(k0,j0)-1,max(k1,j1)+2)]+[-0.5,PLAZA+0.5]))
  STR=[v for v in STR if DISK or not (0<v<PLAZA)]
  mk=[];med=[];stop=[];edge=[];zb=[]
  segs=[]
  for ax in (0,1):
    for cc in STR:
      for s0 in STR[:-1]:
        s1=min(v for v in STR if v>s0)
        X,Y=((s0+s1)/2,cc) if ax==0 else (cc,(s0+s1)/2)
        if inplaza(X,Y):continue
        if not sc.onscreen(P(X,Y),120):continue
        segs.append((ax,cc,s0,s1))
        F=gF(X,Y)
        def pp(c_,s_):return P(s_,c_) if ax==0 else P(c_,s_)
        a0,a1=s0+0.5,s1-0.5
        boulevard=cc in(-0.5,PLAZA+0.5)
        if boulevard:
          med.append('<polygon points="%s" fill="%s" stroke="%s" stroke-width=".8"/>'%(pts([pp(cc-0.06,a0+0.15),pp(cc-0.06,a1-0.15),pp(cc+0.06,a1-0.15),pp(cc+0.06,a0+0.15)]),R.col('#1f2a22',1,F),R.col('#3e3e43',1,F)))
        else:
          n=max(1,int((a1-a0)/1.0))
          for k in range(n):
            u0=a0+0.25+k*1.0;u1=min(a1-0.1,u0+0.45);a=pp(cc,u0);b=pp(cc,u1)
            mk.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke-opacity="%.2f"/>'%(a+b+(0.12+0.3*F,)))
        for off in (-0.4,0.4):
          a=pp(cc+off,a0+0.1);b=pp(cc+off,a1-0.1);edge.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke-opacity="%.2f"/>'%(a+b+(0.03+0.07*F,)))
        if F>0.3:
          for (ss,side) in ((a1-0.08,1),(a0+0.08,-1)):
            a=pp(cc+0.04*side,ss);b=pp(cc+0.42*side,ss);stop.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>'%(a+b))
  for a in STR:
    for b in STR:
      if inplaza(a,b) or not sc.onscreen(P(a,b),40) or gF(a,b)<0.3:continue
      for ax in (0,1):
        for side in (-1,1):
          cx,cy=(a+side*0.6,b) if ax==0 else (a,b+side*0.6)
          if inplaza(cx,cy):continue
          for k in range(6):
            off=-0.42+k*0.15
            q=[P(cx-0.08,cy+off),P(cx+0.08,cy+off),P(cx+0.08,cy+off+0.08),P(cx-0.08,cy+off+0.08)] if ax==0 else [P(cx+off,cy-0.08),P(cx+off+0.08,cy-0.08),P(cx+off+0.08,cy+0.08),P(cx+off,cy+0.08)]
            zb.append('<polygon points="%s"/>'%pts(q))
  ground.append(('Lane edges','<g stroke="#d9d6cf" stroke-width=".8">%s</g>'%''.join(edge)))
  ground.append(('Centre lines','<g stroke="#b59a55" stroke-width="1.1">%s</g>'%''.join(mk)))
  ground.append(('Medians (boulevards)',''.join(med)))
  ground.append(('Stop bars','<g stroke="#e6e4df" stroke-opacity=".28" stroke-width="1.6">%s</g>'%''.join(stop)))
  ground.append(('Crosswalks','<g fill="#e6e4df" fill-opacity=".14">%s</g>'%''.join(zb)))
  # ---------------- buildings: types by size, landmarks near the square
  occ={}
  for b in blocks:occ.setdefault((int((b['x'])//5)*5,int((b['y'])//5)*5),[]).append(b)
  role={};want=['hospital','bank','grocery','garage']
  cand=sorted([b for b in blocks if b['z0']==0 and sc.clear(P(b['x']+b['w']/2,b['y']+b['d'],0),10) and sc.F(b['x'],b['y'])>0.45],key=lambda b:math.hypot(b['x']-Xc,b['y']-Yc))
  for b in cand:
    if not want:break
    big=b['w']*b['d']
    for t in list(want):
      ok={'hospital':big>=2 and b['h']>=0.6,'bank':big>=2.5,'grocery':b['h']<=0.8 and big>=3,'garage':big>=3 and b['h']>=0.5}[t]
      if ok and not any(abs(b['x']-q['x'])+abs(b['y']-q['y'])<6 for q in role.values()):role[t]=b;want.remove(t);break
  rm={b['i']:t for t,b in role.items()}
  for b in blocks:
    t=rm.get(b['i'])
    if not t:
      if b.get('on') is not None or b['h']>1.4:t='office'
      elif b['h']<0.5:t='comm'
      else:t=['res','res','comm','office','civic'][int(H(b['x'],b['y'])*5)]
    b['t']=t;add('Buildings',0,0,building(sc,b,t,signs),pr=b)
  if AIR:AP.build(sc,gF,add,ground,defs,signs)
  # ---------------- traffic on every street, parked cars along kerbs
  KINDS=[('car',74),('taxi',7),('van',10),('truck',6),('bus',3)]
  CC=['#4a3a3a','#3a4a4c','#4c4a42','#3c4252','#55565a','#2f3e3a','#5a5650','#383840','#4a4038']
  def pick(h):
    t=h*100
    for k,w in KINDS:
      if t<w:return k
      t-=w
    return 'car'
  for (ax,cc,s0,s1) in segs:
    for dirn in (1,-1):
      L0,L1=s0+1.0,s1-1.0
      if L1-L0<0.5:continue
      n=1+(1 if H(cc,s0,dirn,3)<0.35 else 0)
      for j in range(n):
        if H(cc,s0,dirn,j)>0.46:continue
        kind=pick(H(cc,s0,dirn,j,9));Ln={'bus':2.1,'truck':1.2}.get(kind,0.9)
        sv=L0+(L1-L0)*((j+0.2+0.6*H(cc,s0,j,dirn,5))/n)
        lane=0.22*dirn;X,Y=(sv,cc+lane) if ax==0 else (cc-lane,sv)
        if not sc.onscreen(P(X,Y),60):continue
        col_='#8a7740' if kind=='taxi' else ('#34486a' if kind=='bus' else CC[int(H(cc,s0,j,dirn,7)*len(CC))])
        add('Traffic',X,Y,vehicle(sc,X,Y,ax,dirn,kind,col_),(Ln,0.4) if ax==0 else (0.4,Ln))
    if H(cc,s0,ax,11)<0.32 and gF((s0+s1)/2 if ax==0 else cc,cc if ax==0 else (s0+s1)/2)>0.25:  # parallel-parked cars along one kerb
      side=1 if H(cc,s0,12)<0.5 else -1
      for j in range(3):
        sv=s0+1.4+j*1.05
        if sv>s1-1.2:break
        X,Y=(sv,cc+0.39*side) if ax==0 else (cc-0.39*side,sv)
        if not sc.onscreen(P(X,Y),40):continue
        add('Parked cars',X,Y,vehicle(sc,X,Y,ax,-1,'car',CC[int(H(sv,cc,13)*len(CC))]).replace('fill-opacity=".06"','fill-opacity="0"'),(0.9,0.4) if ax==0 else (0.4,0.9))
  # ---------------- street furniture (mid- and foreground only)
  li=0
  for a in STR:
    for b in STR:
      if inplaza(a,b):continue
      X,Y=a+0.62,b+0.62
      if inplaza(X,Y,0.2):X,Y=a-0.62,b-0.62
      if inplaza(X,Y,0.2) or not sc.onscreen(P(X,Y),20) or gF(X,Y)<0.32:continue
      if not sc.clear(P(X,Y,1.3),6):continue
      li+=1
      if not quiet:d,g=R.pool(X-0.3,Y-0.3,li);defs.append(d);ground.append(('Light pools',g))
      add('Street lights',X,Y,streetlight(sc,X,Y,-1,-1))
      if a in(-0.5,PLAZA+0.5) or b in(-0.5,PLAZA+0.5):
        TX,TY=a-0.62,b+0.62
        if not inplaza(TX,TY,0.2) and sc.clear(P(TX,TY,1.3),6):add('Traffic signals',TX,TY,trafficlight(TX,TY,0,-1,['#b4524a','#6fa07e','#c99a52'][int(H(a,b)*3)]))
  st=0
  for (X,Y,ax) in ((PLAZA+2,PLAZA+0.5+0.62,0),(PLAZA+0.5+0.62,PLAZA+2,1),(-3.0,PLAZA+0.5+0.62,0),(PLAZA+0.5+0.62,-3.0,1),(PLAZA+7,PLAZA+0.5+0.62,0)):
    if st>=2:break
    if inplaza(X,Y,0.3) or not sc.clear(P(X,Y,0.5),8) or not sc.onscreen(P(X,Y),0):continue
    add('Transit stops',X,Y,shelter(sc,X,Y,ax),(0.3,0.3));st+=1
  # a run of utility poles and wires along the first suitable back street
  for cc in sorted([v for v in STR if v>PLAZA+3],key=lambda v:v)[:4]:
    run=[]
    for k in range(-60,80):
      s_=k*1.6;X,Y=(s_,cc-0.62)
      if inplaza(X,Y,1) or not sc.clear(P(X,Y,1.8),10) or not sc.onscreen(P(X,Y,0),0) or gF(X,Y)<0.3:
        if len(run)>=5:break
        run=[];continue
      run.append((X,Y))
    if len(run)>=5:
      for (X,Y) in run:add('Utility poles',X,Y,'<g id="Utility pole">'+utilpole(X,Y)+'</g>')
      w_=''
      for (A,B) in zip(run,run[1:]):
        for o in (-0.22,0,0.22):
          a=P(A[0]-o,A[1]+o,1.6);b=P(B[0]-o,B[1]+o,1.6);m=((a[0]+b[0])/2,(a[1]+b[1])/2+7)
          w_+='<path d="M%.1f,%.1f Q%.1f,%.1f %.1f,%.1f" fill="none"/>'%(a+m+b)
      add('Utility poles',run[-1][0]+0.01,run[-1][1]+0.01,'<g id="Overhead wires" stroke="#2a2a2e" stroke-width=".8">%s</g>'%w_,(0.01,0.01))
      break
  pl=cfg.get('plinth')
  if pl:
    r=pl['ring'];rxL=r*CELL*KX*math.sqrt(2);c=P(Xc,Yc)
    if r>0:ground.append(('Orbit ring','<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="none" stroke="#e6e4df" stroke-opacity=".32" stroke-width="%.2f"/>'%(c[0],c[1],rxL,rxL*0.57735,1.3/sc_*0.75)))
    k=r/math.sqrt(2)
    for (mx,my) in (((Xc-k,Yc+k),(Xc+k,Yc-k),(Xc+k,Yc+k)) if r>0 else ()):
      add('Orbit ring markers',mx,my,box(mx-0.13,my-0.13,0.26,0.26,0.55,0,'#d9d8d3','#5a5a5f','#3a3a3e'),(0.26,0.26))
    a=pl['a'];Z=pl['Z']
    g_=box(Xc-a/2-0.25,Yc-a/2-0.25,a+0.5,a+0.5,0.08,0,'#2e2f33','#3a3b40','#26272b')
    g_+=box(Xc-a/2,Yc-a/2,a,a,Z-0.08,0.08,'#8d9096','#a8abb0','#6d7076')
    gl=''
    for t in range(1,int(a*4)):
      u=Xc-a/2+t*0.25;p1=P(u,Yc-a/2,Z);p2=P(u,Yc+a/2,Z);p3=P(Xc-a/2,Yc-a/2+t*0.25,Z);p4=P(Xc+a/2,Yc-a/2+t*0.25,Z)
      gl+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>'%(p1+p2+p3+p4)
    g_+='<g stroke="#5d6066" stroke-width=".6" stroke-opacity=".6">%s</g>'%gl
    add('Glass plinth (stage; the approved build capture sits exactly over it)',Xc,Yc,'<g id="Glass plinth">'+g_+'</g>',(a+0.5,a+0.5))
  # ---------------- painter's order (Kahn over screen-overlapping pairs)
  def bb(it):
    if it.get('pr'):p=it['pr'];q=[P(p['x'],p['y'],p['h']+0.6),P(p['x']+p['w'],p['y']+p['d'],0),P(p['x'],p['y']+p['d'],0),P(p['x']+p['w'],p['y'],p['h'])]
    else:q=[P(it['x'],it['y'],2.0),P(it['x']+it['w'],it['y']+it['d'],0),P(it['x']-0.4,it['y']+0.6,0),P(it['x']+1.2,it['y']-1.2,1.0)]
    xs=[v[0] for v in q];ys=[v[1] for v in q];return (min(xs)-20,min(ys)-20,max(xs)+20,max(ys)+20)
  def behind(a,b):return a['x']+a['w']<=b['x']+1e-6 or a['y']+a['d']<=b['y']+1e-6
  n=len(items);B=[bb(i) for i in items];succ=[[] for _ in range(n)];indeg=[0]*n
  idx=sorted(range(n),key=lambda k:B[k][0])
  for ii in range(n):
    i=idx[ii]
    for jj in range(ii+1,n):
      j=idx[jj]
      if B[j][0]>B[i][2]:break
      a,b=B[i],B[j]
      if a[1]>b[3] or b[1]>a[3]:continue
      ij=behind(items[i],items[j]);ji=behind(items[j],items[i])
      pi=items[i].get('pr');pj=items[j].get('pr')
      if pi and pj and pj.get('on')==pi['i']:ij,ji=True,False
      if pi and pj and pi.get('on')==pj['i']:ij,ji=False,True
      if ij and not ji:succ[i].append(j);indeg[j]+=1
      elif ji and not ij:succ[j].append(i);indeg[i]+=1
  kfn=lambda k:items[k]['x']+items[k]['y']+(items[k]['w']+items[k]['d'])/2
  hp=[(kfn(k),k) for k in range(n) if indeg[k]==0];heapq.heapify(hp);order=[];seen=set()
  while hp:
    _,k=heapq.heappop(hp);order.append(k);seen.add(k)
    for j in succ[k]:
      indeg[j]-=1
      if indeg[j]==0:heapq.heappush(hp,(kfn(j),j))
  rest=sorted([k for k in range(n) if k not in seen],key=kfn);order+=rest
  # ---------------- atmosphere: a haze band over the far city, the mood's horizon wash, a floor-level sky glow
  defs.append('<linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity=".35"/><stop offset=".45" stop-color="%s" stop-opacity=".18"/><stop offset=".75" stop-color="%s" stop-opacity="0"/></linearGradient>'%(M['haze'],M['haze'],M['haze']))
  defs.append('<linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity=".07"/><stop offset=".5" stop-color="%s" stop-opacity="0"/></linearGradient>'%(M['glow2'],M['glow2']))
  atm='<rect width="%d" height="%d" fill="url(#hz)"/><rect width="%d" height="%d" fill="url(#hw)"/>'%(W,Hh,W,Hh)
  # ---------------- write
  def grp(name,pairs):
    by={};ordk=[]
    for k,v in pairs:
      if k not in by:by[k]=[];ordk.append(k)
      by[k].append(v)
    return '<g id="%s">'%name+''.join('<g id="%s">%s</g>'%(k,''.join(by[k])) for k in ordk)+'</g>'
  body='';cur=None;buf=''
  for k in order:
    it=items[k]
    if it['kind']!=cur:
      if cur:body+='<g id="%s">%s</g>'%(cur,buf)
      cur=it['kind'];buf=''
    buf+=it['svg']
  if cur:body+='<g id="%s">%s</g>'%(cur,buf)
  svg=('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d"><defs>%s</defs>'%(W,Hh,W,Hh,''.join(defs))+
       '<rect id="Ground colour" width="%d" height="%d" fill="#0a0a0b"/>'%(W,Hh)+
       '<g id="City (scaled %.4f)" transform="scale(%.5f)">'%(sc_,sc_)+grp('Ground · streets, sidewalks, kerbs, square',ground)+
       '<g id="City · back to front (solid volumes, traffic, street furniture)">'+body+'</g></g>'+
       '<g id="Atmosphere · haze over the far city, horizon wash">'+atm+'</g></svg>')
  global LAST;LAST=dict(items=items,order=order,segs=segs,STR=STR,O=R.O,s=sc_,sc=sc,inplaza=inplaza)  # geometry for tools/w05_traffic.py (moving traffic)
  fn=cfg['out'];open(fn,'w').write(svg)
  ss=[dict(text=x['text'],o=[x['o'][0]*sc_,x['o'][1]*sc_],ex=x['ex'],ez=x['ez'],w=x['w'],h=x['h'],s=sc_) for x in signs]
  return fn,dict(cnt=cnt,lots=len(lots),blocks=len(blocks),cyc=len(rest),signs=ss,bytes=len(svg))
