'use strict'
// Source pixel poses for the waitress. Each channel is indexed by the same two
// ground contacts, 0 and 10. Horizontal offsets describe the projection, not a
// second translation of the actor or the feet.
const px=require('../art/pixels.cjs')
const {head,bowl,feet,ink,paint,carry}=require('./waitress_art.cjs')
const layer=()=>px(52,60)
const blouse=`
......kkkkkk
......ktsstk
......kxtssk
.....kkttsfkk
...kkoWkfsfWwkk
..koorwWkfwWrooK
.kooorryWkWrooorK
.koorrorwWrooorvk
.koorrrorroooruvk
.krrrrrrooorruvk
..kvrroooorrvvuk
..kvrroorrvvvruk
..kurrorrrrrvvuk
...kuvvvvvvvuuk
...kkuuuuuuuukk
`

// The waistband is fixed. Each cel describes the silhouette in costume space,
// before the arm crosses it. Rows 31..40 run from hip to skirt corner.
// The side fold, apron seam and forward edge have different curvature.
const back = [
 [13,13,13,12,12,11,11,10,10,10],
 [13,13,12,12,11,11,10,10, 9, 9],
 [13,13,12,12,11,10,10, 9, 8, 8],
 [13,13,12,11,11,10, 9, 8, 8, 8]
]
const seam = [
 [15,15,14,14,14,13,13,12,12,12],
 [15,15,15,14,14,14,13,13,13,13],
 [15,15,15,15,14,14,14,14,14,14]
]
const front = [
 [28,28,28,29,29,29,30,30,30,30],
 [28,28,29,29,29,30,30,31,31,31],
 [28,28,29,29,30,30,31,31,31,31]
]
// Projected underside. Each pair is the last column of a run and its
// bottom row. A far knee lifts the receding corner, a near knee lifts the
// centre of the facing panel. The trim, lining and outline wrap together.
const arcs = {
 rest: [[10,40],[14,41],[25,42],[29,41],[31,40]],
 reach:[[10,40],[15,41],[25,42],[28,41],[30,40],[31,39]],
 far:  [[10,40],[15,41],[23,42],[27,41],[30,40],[31,39]],
 high: [[10,40],[16,41],[22,42],[26,41],[29,40],[31,39]],
 fall: [[10,40],[15,41],[24,42],[28,41],[31,40]],
 drape:[[10,40],[13,41],[27,42],[29,41],[31,40]],
 tuck: [[10,40],[13,41],[16,42],[22,41],[27,42],[29,41],[31,40]],
 near: [[10,40],[13,41],[16,42],[24,41],[28,42],[30,41],[31,40]],
 push: [[10,40],[13,41],[18,42],[26,41],[28,42],[30,41],[31,40]],
 land: [[10,40],[13,41],[23,42],[29,41],[31,40]]
}
// Side fan, seam, front profile, hem arc, diagonal fold. Two foot plants
// at 0 and 10. The upper fold leads, the lower cloth settles after contact.
const poses = [
 [1,1,1,'land', 1], [1,1,1,'land', 0], [1,1,0,'rest', 0],
 [1,1,0,'reach',0], [1,1,1,'reach',-1], [2,1,1,'far',-1],
 [2,2,1,'high',-1], [3,2,2,'high',-1], [3,2,2,'far',0],
 [3,2,2,'fall',0], [2,2,1,'fall',0], [2,1,1,'rest',0],
 [1,1,0,'drape',0], [1,1,0,'drape',-1], [0,0,0,'tuck',-1],
 [0,0,0,'tuck',-1], [0,0,1,'near',0], [0,0,1,'near',0],
 [1,0,2,'push',1], [1,1,2,'push',1]
]
function costume(t){
 const d=layer()
 const [fan,wrap,lead,arc,fold]=poses[t]
 paint(d,14,28,`
KyyyyyyyyyyyyKK
KywWWWWWWWWWWyK
KdywwwwwwwwwyyK
`)
 const hem=x=>arcs[arc].find(([last])=>x<=last)[1]
 for(let y=31;y<=42;y++){
   const row=Math.min(9,y-31)
   const l=back[fan][row], r=front[lead][row], s=seam[wrap][row]
   const crease=22+Math.round(fold*row/7)
   for(let x=l;x<=r;x++){
     // When a knee lifts the apron, a little more of the lining is visible.
     const edge=hem(x)
     const lining=(arc==='tuck'||arc==='near'||arc==='push')&&x>13&&x<27?42:edge
     const up=edge-y
     if(y>lining)continue
     let color
     if(y===lining||x===l||x===r)color='K'
     else if(up<=1)color=up===1&&edge<lining?'S':'B'
     else if(x<s){
       // The shaded side opens into a fan, revealing the ridge of a pleat.
       const ridge=l+Math.round((s-l)*0.45)
       color=x===ridge&&y>=34?'z':x===s-1?'B':'S'
     }else if(x===s)color='B'
     else if(up===2)color='y'
     else if(up===3)color=x===s+1||x===r-1?'v':'r'
     else if(x===s+1||x===r-1)color='y'
     else if(x>=17&&x<=26&&(x-17)%4<2&&y===hem(x%2?x:x-1)-5)color=x%2?'d':'y'
     else if(x===s+2||x===r-2||x===crease&&y>=33&&up>=5)color='w'
     else if(x<crease&&x>=crease-3&&up>=6)color='i'
     else color='W'
     d.p(x,y,ink[color])
   }
 }
 return d
}

// Each lid fully replaces its own 3x3 eye. Leave the nose, eyebrows and
// blush transparent so only the eyes change during a blink.
const eyelids=px(18,3)
paint(eyelids,0,0,'fff...fff\njee...jee\nfCf...fCf')
paint(eyelids,9,0,'fff...fff\njej...jej\nfff...fff')
const lidAnchor=[20,11]

// The grip, cuff and far hand are one pinned piece. Stop at the inner edge of
// the gold binding so the old sleeve cannot show through the moving elbow.
const serving=layer()
carry(serving)
const tray=serving.crop(23,21,28,15)
const bareHands=layer()
carry(bareHands,false)
const cradle=bareHands.crop(23,21,28,15)
const shoulder=`
....kk
...kOOkk
..kOooork
.kooooork
`
// These cels meet the same shoulder and binding. The loose underside follows
// one beat after the elbow starts to fold, then gathers towards the wrist.
const sleeves={
 rest:`
.koooorrk
.krooorrk
.krroorrk
.krroorvvkk
.krooorrrrrk
.kroooooooor
.kroooooooor
.krrrooooorv
.krvrrrrrrrv
.kurvvvvvrvu
..kuuuuuuuuk
...kkkkkkkk
`,
 back:`
.koooorrk
.krooorrk
.krroorrk
krrroorvvkk
krooorrrvrrk
kroooooooorr
krooooooooor
krroooooorrv
.krrrrrrrrrv
.kurvvvrrvvu
..kuuuuuuuuk
...kkkkkkkk
`,
 drop:`
.koooorrk
.krooorrk
.krooorvk
krrroorrvkk
krroorrrvrrk
kroooooorrrr
krooooooooor
krooooooorrv
krrrooorrrrv
krvrrrrrvvvu
.kuvvvvuuuuk
..kuuuukkkk
...kkkk
`,
 settle:`
.koooorrk
.krooorrk
.krooorvk
.krroorrvkk
.krooorrrvrk
.kroooooorrr
.kroooooooor
.kroooooorrv
.krrroorrrrv
.krvrrrrvvvu
..kuvvvuuuuk
...kuuukkkk
....kkk
`,
 tuck:`
.koooorrk
.krooorvk
.krrorrvk
.krrrvvvukk
..kroorrrvrk
..kroooooorr
..krooooooor
..krroooorrv
..krrrrrrrrv
..kuvvvvvvvu
...kuuuuuuuk
....kkkkkkk
`
}
const carryCycle=[
 'back','back','drop','drop','drop','settle','settle','rest','rest','rest',
 'rest','settle','settle','settle','rest','rest','tuck','tuck','rest','rest'
]
function balance(d,t,bowlOnly=false){
 d.blit(bowlOnly?cradle:tray,23,21)
 d.p(29,24,ink.u)
 paint(d,11,20,shoulder)
 paint(d,11,24,sleeves[carryCycle[t]])
}

function animate(sprite,t,loaded,blink,{arm,backSleeve,s,X,Y,hem=t}){
 const base=X-feet[0],top=Y-feet[1]
 const body=layer()
 if(!loaded)backSleeve(body,4-Math.round(s/2))
 paint(body,12,15,blouse)
 body.blit(costume(hem),0,0)
 if(loaded)balance(body,t,loaded==='bowl')
 else arm(body,s,t)
 body.blit(head(0,t),0,0)
 if(blink)body.blit(eyelids.crop(blink==='half'?0:9,0,9,3),...lidAnchor)
 sprite.blit(body,base,top)
 return [base+bowl[0],top+bowl[1]]
}
module.exports={animate,costume,eyelids,lidAnchor,blouse,balance}
