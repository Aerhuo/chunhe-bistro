'use strict'

const pixels = require('../art/pixels.cjs')
const {actor} = require('../art/people.cjs')
const {stride} = require('./stride.cjs')
const round = Math.round
const cloth = ['', 'd', 't', 'v', 'w']
const sheet = () => pixels(134,124)
const mix = (a,b,t) => round(a+(b-a)*t)
const ease = t => t*t*(3-2*t)

// The coordinate system matches the original drawing sheets. The feet are
// at 94,110. For either diner, the soup is at 99,96 and the table at y=90.
// Reuse just the original head artwork. No arm, sleeve or torso is taken
// from the neutral pose, even when the guest has both hands above the table.
const heads = new Map()
function portrait(kind,blink,view) {
  const key = [kind,+blink,view].join('/')
  if (heads.has(key)) return heads.get(key)
  const back = view==='up' || view==='back'
  const h = sheet()
  h.blit(actor(kind,back?'up':'right',-1,blink).crop(30,6,42,33),72,48)
  // Isolate the last three scanlines of the chin from the old collar.
  h.box(72,78,84,79,0)
  h.box(72,80,89,80,0)
  h.box(101,80,112,80,0)
  h.box(103,78,112,80,0)
  if (back) {
    h.box(72,78,113,80,0)
    h.bars('h1',85,78,100,86,79,99)
  }
  if (kind===4) {
    // At a turn the sewn patch follows the brim around the head.
    h.box(84,59,88,59,'h1')
    h.box(84,60,88,60,'w7')
    h.box(84,61,88,63,'w5')
    h.box(84,64,88,64,'h1')
    if (view!=='back') {
      const x = view==='front'?81:view==='up'?78:84
      h.rr(x,59,x+4,64,'v1')
      h.box(x+1,60,x+3,63,'c6')
      h.p(x+2,61,'r3')
    }
    if (view==='front') {
      h.rr(81,65,106,80,'k0',6)
      h.rr(82,65,105,79,'s3',6)
      h.rr(83,65,104,78,'s5',5)
      h.poly('h2',80,65,106,65,104,71,101,66,97,68,95,66,90,67,87,66,84,71)
      for (const x of [88,99]) {
        h.bars('h1',x-1,68,x+2)
        if (blink) h.bars('h1',x-1,71,x+1)
        else {
          h.box(x-1,70,x+1,72,'h1')
          h.p(x,70,'b8')
        }
        h.bars('ef8860',x-2,73,x+2)
      }
      h.bars('h2',92,75,95)
    }
  }
  const face = h.crop(72,48,42,33)
  heads.set(key,face)
  return face
}

function head(d,kind,x,y,blink,view,expression) {
  d.blit(portrait(kind,blink,view),72+x,48+y)
  if (!expression) return
  // Mouth anchor for both the lip of the cup and the tips of the sticks.
  const u=97+x, v=75+y
  d.box(u-2,v,u+2,v+2,'s5')
  d.p(u+2,v-1,'s5')
  if (expression==='bite') {
    d.rr(u-2,v-1,u+2,v+2,'k1')
    d.bars('r4',u-1,v+1,u+1)
  } else if (expression==='sip') {
    d.rr(u-1,v,u+1,v+1,'h1')
  } else if (expression==='chew') {
    d.bars('h2',u-1,v,u+1)
    d.bars('ef8860',u-7,v-1,u-4,u+5,v-1,u+7)
  } else {
    d.line('h1',u-2,v-1,u-1,v,u+1,v,u+2,v-1)
    d.bars('r4',u-1,v+1,u+1)
  }
}

function pack(d,x,y,width) {
  const end=x+width
  d.rr(x,y,end,y+17,'k0',3)
  d.rr(x+1,y+1,end-1,y+16,'d1',2)
  d.rr(x+2,y+2,end-2,y+13,'d2',2)
  d.rr(x+1,y+2,end-1,y+7,'d0',2)
  d.rr(x+2,y+2,end-2,y+6,'d3')
  d.bars('d4',x+3,y+2,end-3)
  d.bars('d0',x+3,y+11,end-3)
  for (const u of width>12 ? [x+5,end-6] : [x+4]) {
    d.box(u-1,y+5,u+1,y+9,'d0')
    d.box(u,y+6,u+1,y+7,'w6')
    d.p(u,y+6,'c7')
  }
}

function jacket(d,kind,x,y,view) {
  const c=cloth[kind], rear=view==='back'||view==='up', front=view==='front'
  const center=front ? 94:97
  d.shift(x,y,()=>{
    if (kind===4 && !rear && !front) pack(d,view==='side'?76:78,81,11)
    d.rr(82,77,105,99,'k0',6)
    d.rr(83,78,104,98,c+1,5)
    d.rr(85,79,103,96,c+2,4)
    d.rr(87,79,101,94,c+3,4)
    d.box(88,91,100,96,c+2)
    if (!rear) {
      d.poly('b7',center-7,79,center+5,79,center,87)
      d.line('b5',center,87,center,96)
      d.dots('b7',center+2,89,center+2,94)
      if (kind===1) {
        d.rr(87,87,94,92,'d1')
        d.box(88,87,93,90,'d3')
        d.p(91,88,'b7')
      }
      if (kind===3) {
        d.rr(95,81,98,89,'w4')
        d.rr(95,81,98,84,'w7')
      }
      if (kind===4) {
        for (const x of front?[86,100]:[87,101]) {
          d.rr(x,80,x+2,92,'d0')
          d.box(x+1,81,x+1,90,'d2')
        }
        d.rr(center-3,81,center+1,93,'r0')
        d.box(center-2,82,center,91,'r2')
        d.box(center-2,83,center-2,90,'r4')
      }
    }
    if (kind===4) {
      d.rr(83,77,104,83,'r0',2)
      d.rr(84,78,103,82,'r3')
      d.bars('r4',86,81,94)
    }
  })
}

// Each key specifies shoulder, elbow and grip. The two short sleeve pieces
// meet at a rounded elbow. The cuff is perpendicular to the forearm.
function sleeve(d,kind,sx,sy,ex,ey,hx,hy,far=false) {
  const c=cloth[kind], low=far?1:2
  const wx=mix(ex,hx,.62), wy=mix(ey,hy,.62)
  function segment(x,y,u,v,r,ink) {
    const n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
    for (let i=0;i<=n;i++) d.el(mix(x,u,i/n),mix(y,v,i/n),r,r,ink)
  }
  segment(sx,sy,ex,ey,4,'k0')
  segment(ex,ey,wx,wy,3,'k0')
  segment(sx,sy,ex,ey,3,c+low)
  segment(ex,ey,wx,wy,2,c+low)
  segment(sx-1,sy-1,ex-1,ey-1,2,c+(low+1))
  segment(ex,ey-1,wx,wy-1,1,c+(low+1))
  d.bars(c+4,sx-1,sy-2,sx+1,sx-2,sy-1,sx-1)
  d.p(ex-2,ey,c+4)
  const vertical=Math.abs(hy-ey)>Math.abs(hx-ex)
  if (vertical) d.bars(c+4,wx-2,wy,wx+2)
  else d.box(wx,wy-2,wx,wy+1,c+4)
}
function hand(d,x,y) {
  d.rr(x-3,y-3,x+3,y+3,'k1',2)
  d.rr(x-2,y-2,x+2,y+2,'s3')
  d.rr(x-2,y-2,x+2,y+1,'s5')
  d.bars('s6',x-1,y-2,x+1)
  d.p(x+2,y,'s4')
}

function seatedLegs(d,kind,bend=8) {
  const t=bend/8
  for (const side of [1,-1]) {
    const hip=94+side*3, knee=hip+round(9*t), x=hip+round(6*t)
    const y=110-side-round(5*t)
    d.poly('k0',hip-4,93,knee+4,94,x+3,y-2,x-3,y-2,hip-4,99)
    d.poly(side===1?'d0':'t0',hip-3,94,knee+3,95,x+2,y-4,x-2,y-4,hip-3,98)
    d.rr(x-4,y-5,x+6,y,'k0')
    d.rr(x-3,y-4,x+5,y-1,kind===3?'b4':kind===1?'d1':'w2')
    d.bars('b6',x-1,y-4,x+1,x-2,y-1,x+5)
  }
}

// Nose dips to greet the noodles, then lifts very slightly on the swallow.
// [head x,y, elbow x,y, grip x,y, tips x,y, length of dangling end]
const bites = [
  [1,1,85,89,91,90, 99,96, 0],
  [1,1,84,89,91,89,100,94, 2],
  [1,1,84,89,90,88,100,92, 4],
  [2,1,83,89,90,87,100,89, 7],
  [2,2,83,88,89,85,100,86,10],
  [2,2,83,87,89,84,100,83,13],
  [3,3,83,87,89,83,100,81,13],
  [3,3,83,86,89,82,100,79, 8],
  [2,2,82,85,88,82, 99,78, 3]
]
function sticks(d,x,y,u,v,tail) {
  if (tail) {
    for (let j=0;j<=tail;j++) {
      const bend=j>2 && j<7?-1:0
      d.p(u+bend,v+j,'w4')
      d.p(u-1+bend,v+j,'c6')
      if (j<tail-1) d.p(u+1+bend,v+j,'w8')
    }
  }
  const ax=x-round((u-x)*.6), ay=y-round((v-y)*.6)
  d.line('w0',ax,ay+1,u,v+1)
  d.line('w5',ax,ay,u,v)
  d.line('w0',ax+1,ay-3,u,v-1)
  d.line('w6',ax+1,ay-4,u,v-2)
  hand(d,x,y)
  d.line('s2',x,y-1,x+2,y)
  d.bars('s6',x,y-2,x+2)
}
function meal(d,front,kind,blink,n,lowering) {
  const active=n>=0
  const [dx,dy,ex,ey,hx,hy,u,v,len]=active?bites[n]:[0,0,84,89,90,91]
  const swallow=lowering && n>3
  const tilt=swallow?1:dx, nod=swallow?0:dy
  jacket(d,kind,round(tilt*.5),round(nod*.5),'side')
  head(d,kind,tilt,nod,blink,'side',swallow?'chew':n>=6?'bite':lowering?'smile':'')
  // The far hand cups the outside of the bowl. Only the thumb crosses
  // the rim. The rest of the hand stays on the far side of the crockery.
  const x=active?108:107, y=active?96:91
  sleeve(front,kind,103,84,active?109:107,89,x,y,true)
  hand(front,x,y)
  if (active) {
    front.box(103,93,106,99,0)
    front.rr(105,94,108,97,'k1')
    front.box(106,95,108,96,'s5')
  }
  sleeve(front,kind,85+round(tilt*.5),83+round(nod*.5),ex,ey,hx,hy)
  if (active) sticks(front,hx,hy,u,v,lowering?0:len)
  else hand(front,hx,hy)
}

function tea(d,front,kind,blink,n) {
  // Cup center, rim height, near elbow and head offset. Both hands keep
  // their purchase on the porcelain for the entire arc.
  const [x,y,ex,ey,dx,dy]=[
    [98,85,85,90,0,0], [99,84,85,90,0,0], [100,83,86,90,1,0],
    [100,82,86,89,1,1],[100,80,86,88,1,1], [100,79,86,87,1,1],
    [99,77,86,86,1,1], [99,76,86,85,1,0],  [98,75,85,84,0,-1]
  ][Math.max(0,n)]
  jacket(d,kind,dx,0,'side')
  head(d,kind,dx,dy,blink,'side',n>=6?'sip':'')
  // Guests beside the table sit level with its edge, facing into frame.
  // Keep their face and hair in front of the table's vertical silhouette.
  front.blit(d.crop(72,48,40,34),72,48)
  sleeve(front,kind,103,83,107,88-round(n*.65),x+5,y+3,true)
  hand(front,x+5,y+3)
  sleeve(front,kind,85,83,ex,ey,x-5,y+3)
  // The little celadon cup has no cast shadow while in the air.
  const bottom=x+(n>=7?1:0)
  front.poly('k1',x-5,y,x+5,y,bottom+3,y+6,bottom-3,y+6)
  front.poly('b5',x-4,y+1,x+4,y+1,bottom+2,y+5,bottom-2,y+5)
  front.box(bottom-2,y+2,bottom+1,y+5,'b7')
  front.bars('t3',bottom-2,y+4,bottom-1,bottom+1,y+3,bottom+2)
  front.el(x,y,5,1,'k1')
  front.el(x,y,4,1,'b8')
  if (n<7) front.bars('w2',x-3,y,x+3)
  hand(front,x-5,y+3)
  front.bars('s2',x-4,y+3,x-3)
}

// The torso shifts over the feet before taking weight off the chair.
// Hands brace on the table, slide towards the body and release together.
function sitDown(d,front,kind,blink,n) {
  const t=n/8, lean=round(3*Math.sin(Math.PI*t))
  seatedLegs(d,kind,n)
  jacket(d,kind,round(lean*.5),0,'side')
  head(d,kind,lean,lean,blink||n===4,'side','')
  const farX=mix(104,107,t)+lean, nearX=mix(85,90,t)+lean
  const y=mix(95,91,Math.min(1,t*1.7))
  sleeve(front,kind,103,84,mix(104,107,t)+lean,89,farX,y,true)
  hand(front,farX,y)
  sleeve(front,kind,85+round(lean*.5),83,84+lean,89,nearX,y)
  hand(front,nearX,y)
  if (n<4) {
    d.blit(front,0,0)
    front.box(0,90,133,123,0)
  }
}

function walk(d,kind,blink,view,step) {
  const {bob,sway}=stride(d,view,step)
  const direct=view==='front'||view==='back'
  const back=view==='back'||view==='up'
  const swing=step<0?0:Math.cos(step*Math.PI/8)
  function arm(side) {
    const far=side===1
    const s=side*swing
    const sx=94+side*(direct?11:9), sy=83
    const ex=sx+side*2+round(direct?s:s*4)
    const ey=sy+6-round(Math.abs(s))
    const x=ex+round(direct?-side:1+s*3)
    const y=ey+6-round(direct?s*3:Math.abs(s)*2)
    sleeve(d,kind,sx,sy,ex,ey,x,y,far)
    hand(d,x,y)
  }
  d.shift(sway,bob,()=>{
    arm(back?-1:1)
    jacket(d,kind,0,0,view)
    if (back) {
      // The rear strap and flap tuck in behind the scarf and overlap
      // the inner sleeve, even during the turn from aisle to table.
      pack(d,view==='up'?79:83,81,view==='up'?20:22)
    }
    arm(back?1:-1)
    head(d,kind,view==='up'?2:view==='back'?1:0,0,blink,view,'')
  })
}

function guest(kind,dir,step=-1,blink=false,sit=false,action=-1,pose='',lowering=false) {
  const d=sheet(), front=sheet(), left=dir==='left'||dir==='backleft'
  const n=action<0?-1:Math.min(8,round(action*8))
  if (sit) {
    seatedLegs(d,kind)
    if (kind===1 || kind===4) meal(d,front,kind,blink,n,lowering)
    else tea(d,front,kind,blink,n)
  } else if (/^sit[0-8]$/.test(pose)) {
    sitDown(d,front,kind,blink,+pose[3])
  } else {
    const view=pose || (dir==='up'||dir==='backleft'?'back':'side')
    walk(d,kind,blink,view,step)
  }
  const crop=s=>s.crop(42,42,105,80,left)
  // Reuse the actual contact pixels of the finished sprite above the
  // tabletop. No second pose is composited over an already drawn hand.
  const overlay=front.a.some(Boolean)
  if (overlay) d.blit(front,0,0)
  return {image:crop(d),front:overlay?crop(front):null}
}

const exitRoute=[
  [1.60,362,175,'side'],[2.85,316,175,'down'],[3.95,304,208,'down'],
  [4.90,286,231,'down'],[6.45,240,270,'front'],[8.20,240,339]
]
const entryRoute=[
  [10.50,240,339,'back'],[12,240,270,'up'],[13.55,292,211,'up'],
  [14.7,316,175,'up'],[15.17,316,175,'side'],[16.33,362,175]
]
function visitor(t) {
  if (t<1.25 || t>=16.85) return {seated:true}
  if (t>=8.2 && t<10.5) return {outside:true}
  const entering=t>=10.5
  if (t<1.6 || t>=16.33) {
    const turning=t>=16.33 && t<16.52
    const k=turning?0:ease(entering?(t-16.52)/.33:(1.6-t)/.35)
    const pose=turning?'front':'sit'+round(8*k)
    return {x:362,y:175+round(6*k),step:-1,dir:'left',behind:true,pose}
  }
  const path=entering?entryRoute:exitRoute
  let distance=0
  for (let i=0;i<path.length-1;i++) {
    const [start,x,y,view]=path[i], [end,u,v]=path[i+1]
    const len=Math.hypot(u-x,v-y)
    if (t<end) {
      const f=(t-start)/(end-start)
      const a=mix(x,u,f), b=mix(y,v,f)
      const pose=!len && t>=14.88?'side':view
      const dir=!entering?'left':pose==='side'?'right':'up'
      const step=len?(4+Math.floor((distance+len*f)/2))%16:-1
      return {x:a,y:b,dir,step,pose,behind:a>=322}
    }
    distance+=len
  }
}

module.exports={guest,visitor}
