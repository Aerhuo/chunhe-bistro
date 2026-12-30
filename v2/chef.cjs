// One camera, one exposure sheet. All coordinates are in the 480 x 270 room.
const pixels = require('../art/pixels.cjs')
const details = require('../art/details.cjs')

// The counter hides the feet. Two weight transfers lead with the chest and
// settle at the hips. On the way back the far hand comes up behind the dish.
// hip, collar, head, crown height, gaze, left elbow x/y & hand, right elbow x/y & hand
const pass = [
  [204,204,204,25,-2, 191,62,'grip', 217,62,'hip' ],
  [204,205,206,26, 0, 191,63,'loose',218,63,'hip' ],
  [205,207,209,25, 1, 193,63,'free', 221,62,'cup' ],
  [208,211,213,24, 2, 197,62,'low',  226,62,'low' ],
  [212,216,218,25, 2, 201,63,'low',  233,63,'low' ],
  [216,219,221,26, 2, 205,63,'low',  237,63,'low' ],
  [219,222,224,25, 2, 208,62,'cup',  240,62,'cup' ],
  [223,226,228,24, 2, 211,61,'cup',  243,61,'cup' ],
  [227,230,232,24, 2, 215,61,'cup',  247,61,'cup' ],
  [230,233,235,25, 1, 218,62,'low',  250,62,'low' ],
  [232,235,237,26, 1, 219,63,'set',  251,63,'set' ],
  [233,236,238,27, 1, 220,65,'set',  252,65,'set' ],
  [233,236,238,27, 1, 220,65,'open', 252,65,'open'],
  [233,236,237,26, 1, 220,64,'free', 252,64,'free'],
  [233,235,236,25, 0, 220,62,'rest', 251,62,'loose'],
  [233,233,233,24,-1, 219,61,'hip',  248,61,'up'  ],
  [231,230,228,24,-2, 216,61,'hip',  244,59,'up'  ],
  [228,226,224,25,-2, 213,62,'hip',  240,59,'up'  ],
  [224,221,219,25,-2, 208,62,'hip',  235,59,'up'  ],
  [220,217,215,24,-2, 204,61,'hip',  231,59,'up'  ],
  [215,212,210,23,-2, 199,60,'rest', 226,59,'up'  ],
  [210,208,206,24,-2, 195,61,'loose',221,60,'rest' ],
  [206,205,204,26,-2, 192,62,'grip', 218,63,'hip' ],
  [204,204,204,25,-2, 191,62,'grip', 217,62,'hip' ]
]
const serving = [[217,68],[221,65],[224,63],[227,62],[231,62],[234,64],[235,66],[236,68]]
function trayAt(n) {
  if (n < 28) return null
  return serving[Math.min(7, n-28)].slice()
}

// One quick toss and a second lighter return stroke. The hand moves with
// the pan. The vegetables continue their arc after the pan drops.
// collar, head, crown, pan dx, pan lift, elbow lift, vegetable height
const cook = [
  [204,204,25, 0,0,0, 0], [205,205,26, 1,0,0, 0], [205,205,27, 2,0,0, 0],
  [204,203,26, 1,2,1, 0], [202,201,24,-1,4,3, 1], [201,200,23,-3,6,5, 4],
  [201,200,23,-3,5,4,10], [202,201,24,-2,3,3,15], [203,202,25,-1,1,1,17],
  [204,203,25, 0,0,0,16], [204,204,25, 0,0,0,12], [204,204,25, 0,0,0, 6],
  [204,204,26, 0,0,0, 0], [205,205,27, 1,0,0, 0], [205,205,26, 2,1,1, 0],
  [204,203,25, 1,2,2, 0], [203,202,24, 0,3,3, 1], [202,201,24,-2,4,3, 4],
  [202,201,24,-2,3,2, 8], [203,202,25,-1,1,1,10], [204,203,25, 0,0,0, 9],
  [204,204,25, 0,0,0, 5], [204,204,26, 0,0,0, 0], [204,204,25, 0,0,0, 0]
]

// Keep the original toque. Draw the ears, sideburns, brows and moustache
// for a left, front or right view, independent of the hat's momentum.
const model = pixels(106,36)
details(model).chefHead()
const toque = model.crop(69,0,35,19)
function portrait(d, x, y, gaze, smile, lookUp) {
  const {rr,box,p,bars,dots,blit} = d
  const f = x+gaze
  const t = y+18
  rr(x-13,t-4,x+13,t+11,'h0',4)
  rr(f-11,t-1,f+11,t+15,'h0',5)
  rr(f-10,t,f+10,t+14,'s2',5)
  rr(f-9,t,f+10,t+13,'s4',4)
  rr(f-9,t,f+9,t+12,'s5',3)
  box(f-8,t,f+8,t+2,'s4')
  for (const side of [-1,1]) {
    const e = x+side*12
    if (gaze*side<2) {
      rr(e-3,t+3,e+3,t+9,'h0',2)
      rr(e-2,t+4,e+2,t+8,'s4')
      p(e-side,t+5,'s2')
      p(e,t+6,'s2')
      p(e-1,t+4,'s6')
    }
    const b = f+side*10
    box(Math.min(b,x+side*12),t,Math.max(b,x+side*12),t+3,'h1')
    box(b-1,t+1,b+1,t+4,'h2')
    p(b,t+5,'h2')
    const eye = f+side*5
    const i = eye+(gaze>0?1:0)
    bars('h1',eye-2,t+3,eye+1,eye-1,t+2,eye+1)
    if (smile) {
      bars('k0',eye-1,t+5,eye+1)
      dots('k0',eye-2,t+6,eye+2,t+6)
    } else {
      box(i-1,t+5-lookUp,i,t+7-lookUp,'h0')
      p(i-1,t+5-lookUp,'s7')
    }
    const a = f+side*8
    bars('ed865e',a-1,t+8,a+1,a-1,t+7,a+1)
  }
  const m = f+Math.sign(gaze)
  p(m,t+7,'s3')
  bars('h1',m-2,t+8,m+2,m-4,t+9,m+4,m-4,t+10,m-2,m+2,t+10,m+4)
  dots('h1',m-5,t+9,m+5,t+9)
  bars('k0',m-1,t+10,m+1,m-1,t+11,m+1)
  if (smile) bars('r4',m-1,t+11,m+1)
  bars('h2',m-2,t+14,m+2,m-1,t+13,m+1,m-2,t+15,m+2)
  blit(toque,x-17,y)
}

function coat(d,hip,x,y) {
  const {poly,line,dots,bars,p} = d
  poly('k1',x-14,y+4,x-10,y,x+10,y,x+14,y+4,hip+12,69,hip-12,69)
  poly('b4',x-13,y+4,x-9,y+1,x+9,y+1,x+13,y+4,hip+11,69,hip-11,69)
  poly('b7',x-11,y+4,x-9,y+1,x+9,y+1,x+10,y+4,hip+8,69,hip-10,69)
  line('b5',x+5,y+5,hip+5,68)
  dots('h1',x+6,y+6,hip+6,y+9)
  bars('r2',x-7,y+6,x-4,x-7,y+7,x-4)
  poly('r0',x-9,y+1,x+9,y+1,x+3,y+5,x+5,y+9,x+1,y+7,x-1,y+9,x-3,y+5)
  line('r3',x-7,y+1,x-2,y+4,x+2,y+4,x+7,y+1)
  line('r2',x-1,y+5,x-1,y+7)
  line('r4',x+1,y+5,x+3,y+7)
  p(x,y+5,'r6')
}

// Painted sleeve and hand silhouettes. These are fixed pixel cels, with
// a registered elbow at (0,0). Left and right sleeves use the same cut.
const ink = {
  '#':'k0',o:'k1',b:'b3',d:'b4',c:'b5',i:'b6',w:'b7',W:'b8',
  s:'s3',l:'s4',f:'s5',h:'s6'
}
const sleeve = [
  '..ooooooo....',
  '.owWWWWwio...',
  '.wWWWWWWwio..',
  'wWWWWWWWwico.',
  'wWWWWWwwiico.',
  'wwwwwiiicddo.',
  'wwwiiicdbbbo.',
  'iwiicdbwwiico',
  '.icdbwwwwiico',
  '..obwiwiicdo.',
  '...oocccdoo..',
  '.....oooo....'
]
// The near thumb is drawn on the top edge of the tray. On release it
// uncurls outwards before the elbow folds up towards the cook's side.
const hands = {
  grip: [0,-4,['..####..','.ohfffo.','ohhffllo','offfsllo','olllffso','.osssso.','..oooo..']],
  loose:[-1,-2,['..####..','.ohhhfo.','ohffflfo','offlllso','olllssso','.osssso.','..oooo..']],
  rest: [-4,-3,['..####..','.ohhhfo.','ohffflfo','offlllso','olllssso','.osssso.','..oooo..']],
  hip:  [-7,-2,['..oooo..','.ohfffo.','ohhffllo','offflllo','ollllsso','.osssso.','..oooo..']],
  cup:  [-7, 0,['.....oo.','...oollo','.oohhffo','ohhffflo','offflllo','ollssso.','.ooooo..']],
  low:  [-7, 0,['.....oo.','....ollo','...ohflo','.oohhffo','ohhffflo','offfllso','ollssso.','.ooooo..']],
  set:  [-7, 0,['.....oo.','....ollo','....ohlo','...ohflo','.oohhffo','ohhffflo','offfllso','ollssso.','.ooooo..']],
  open: [-6, 0,['....oo.','...ollo','...ohlo','..ohflo','..ohffo','.ohhflo','ohfflso','ollssso','.ooooo.']],
  free: [-3, 0,['.ooooo.','ohhfllo','ohffllo','offllso','offlsso','olllso.','.osso..','..oo...']],
  up:   [-3,-8,['..oooo.','.ohhflo','ohhfflo','offfllo','olllsso','.oflso.','.oflso.','.olllo.','..ooo..']]
}
function sleeveAt(d,side,ex,ey,hand,raise=0) {
  const stamp = (x,y,rows) => d.pic(ex+(side>0?x:1-x-rows[0].length),ey+y,rows.join('/'),ink,side<0)
  stamp(-9,-6,sleeve)
  const [x,y,rows] = hands[hand]
  stamp(x,y-raise,rows)
}

// A heavy iron pan with a fixed-length wooden grip and two brass rivets.
function wok(d,x,y,lift) {
  const {line,box,p,el,bars,dots} = d
  line('k0',x+10,y,x+23,y-4,x+23,y-1,x+10,y+3)
  line('w2',x+10,y+1,x+22,y-2)
  line('w5',x+10,y,x+22,y-3)
  box(x+22,y-3,x+22,y-2,'w7')
  el(x,y,15,5,'k0')
  el(x,y-1,14,4,'b0')
  el(x,y-2,13,2,'r1')
  for (let i=0;i<10;i++) {
    const u=x-10+i*2+Math.round(lift*((i*7)%5-2)/9)
    const v=y-2-(i*5%3)-Math.round(lift*(1-i%4*.17))
    el(u,v,2,1,i%2?'g3':'r3')
    p(u-1,v-1,i%2?'g6':'w7')
    p(u+1,v,i%2?'g5':'r4')
  }
  bars('b0',x-13,y,x+13,x-11,y+1,x+11)
  bars('b2',x-12,y,x+10,x-11,y+1,x-8,x-8,y+2,x-5)
  bars('b4',x-11,y,x-7,x-4,y,x)
  dots('w7',x+10,y+1,x+12,y+1)
}

function chef(n) {
  const d = pixels(271,81)
  const [chest,head,crown,dx,lift,elbow,veg] = cook[n] || cook[0]
  const [hip,cx,hx,hy,gaze,lx,ly,left,rx,ry,right] = pass[n-24] ||
    [204,chest,head,crown,-2,191+dx,62-elbow,'grip',chest+13,crown+37,'hip']
  coat(d,hip,cx,hy+31)
  wok(d,167+dx,63-lift,veg)
  d.box(140,67,270,80,0)
  const bend = Math.round(elbow/2)
  sleeveAt(d,-1,lx,ly+bend,left,bend)
  sleeveAt(d,1,rx,ry,right)
  portrait(d,hx,hy,gaze,n===12||n===13||n===22||n>=34&&n<=39,+(veg>=10))
  if (n<29||n>=38) d.box(140,67,270,80,0)
  return d.crop(140,20,131,61)
}
module.exports = {chef,trayAt}
