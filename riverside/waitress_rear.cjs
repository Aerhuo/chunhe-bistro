'use strict'
const pixels=require('../art/pixels.cjs')
const {ink,paint,foot,shoeAt}=require('./waitress_base.cjs')

// Coordinate origin matches the front costume. Pivot about (19,50).
const crown=`
.......KKKKKKK
.....KKNNmmmmmKK
...KKNmmaaaaammNK
..KNmmabbbbaammmmKK
.KNmmabcbaamNNmaabmK
.KmammaammNNNNmmaamnK
KNmmmmNNNmmnNNnnmmmnK
`
const cheek=[null,`
KNmmNNNmmmnNNNmmnNNmnK
KNmNNNmmmnnNNNmnnsNNnK
KNNnNNmmnnNNnmnssttsK
KnnnnNnnnNNnmnsffffsx
.KnnnnnnssNNnsfffffsx
.KnnnnnxtfnNnsffjeefsx
..KnnnntsNNnnsffjeefx
...KnnnKYtkknsffpppfx
....Knnnnnknnssffffx
.....KKKKkkkxtsfffjx
............kxtsffx
..............kxxx
`,`
KNmmNNNmmmnNNNmmnNNmnK
KNmNNNmmmnnNNmmmnnNNnK
KNNnNNmmnnNNnmmnnsnsK
KnnnnNnnnNNnmmnnnsfsx
.KnnnnnnNNNnssNNnsfsx
.KnnnnnnnnnxtfnNnsffx
..KnnnnnnnntsNNnnsfsx
...KnnnnnnnKYtkknssx
....Knnnnnnnnnknnsx
.....KKnnnnnnnnktx
.......KKKKKKKKkx
`,`
KNmmNNNmmmnNNNmmnNNmnK
KNmNNNmmmnnNNmmmnnNnK
KNNnNNmmnnNNnmmnnNNnK
KnnnnNnnnNNnmmnnNNnnK
.KnnnnnnNNNnmmnNssnK
.KnnnnnnnnnNNnnxtfnK
..KnnnnnnnnnnnntsNK
...KnnnnnnnnnnnKYk
....KnnnnnnnnnnnK
.....KKnnnnnnnKK
.......KKKKKKK
`,`
KNmmNNNmmmnNNNmmNNmmnK
KNmNNNmmmnnNNmmNNNmmnK
KNNnNNmmnnNNnmmnnNNnK
KnnnnNnnnNNnmmnnNNnnK
.KnnnnnnNNNnmmnNNnnnK
.KnnnnnnnnnNNnnnnnnK
..KnnnnnnnnnnnnnnnK
...KnnnnnnnnnnnnnK
....KKnnnnnnnnnnK
......KKnnnnnnKK
........KKKKKK
`]
const tail=`....KKKKK
...KmammnK
..KmbamnKnK
.KmbamnK..K
.KmamnnK
KmammnK
KmmnmnK
KmnnmnK
KnnKnnK
KnnKnnmK
.KKKnnnK
.....KK`.split('\n')
function head(d,t,a){
 const left=a===4?9:10
 paint(d,left,0,crown)
 paint(d,left,7,cheek[a])
 const x=[0,3,5,8,12][a],drift=t<0?0:[0,0,1,1,1,0,-1,-2,-2,-1][t%10]
 tail.forEach((row,i)=>paint(d,x+(i<5?0:i<8?Math.sign(drift):drift),9+i,row))
 paint(d,x+5,8,`
...uo
.uuroru
.uoYWYu
..roYr
..YKuu
..w`)
}

const shade={...ink,r:'a13646',o:'ca4a46',v:'832b40',u:'65293d',w:'de9e62',y:'b97452'}
function leg(d,t,a,near){
 const sign=near?1:-1
 const f=t<0?{x:sign*2,y:near?1:0,k:4,up:0}:foot(t,near)
 // Reflect the planted trajectory in floor space, leaving lift above ground.
 const stride=f.x+sign
 // The floor rounds negative half steps down. Compensate in the planted shoe.
 const ground=(near?1:0)-f.y-f.up+(a===3 && t>=0 ? t%2 : 0)
 const x=19+stride+sign*(a-2)
 const y=50+(near?1:0)+Math.round(ground*(a-1)/2)-f.up
 const shoe=shoeAt(f.k),top=y+1-shoe.length
 const ankle=x-1,knee=18+sign*(a-1)+Math.round(stride*.36)+f.up
 const calf=near?['ttss','ssff','ssff','ywww','WiiW']:['xtss','tssf','tssf','dyww','ywww']
 for(let j=35;j<=top+1;j++){
   const u=Math.max(0,Math.min(1,(j-38)/(top-38)))
   const c=Math.round(knee+(ankle-knee)*u)
   paint(d,c-2,j,'K'+calf[Math.min(4,Math.max(0,j-top+4))]+'K')
 }
 d.pic(x-4,top,shoe.join('/'),near?ink:shade)
}

function dress(d,t,a){
 paint(d,11,15,`
.....kkkkkk
.....ktsstk
.....kxtssk
....kkttsskk
..kkoWwwwwWokk
.kooorWWWWroork
kOoooorrroooorrk
kooooorrroooorvk
krooorrrrooorvvk
.kroorrrrrorruk
.kvrrrrrrrrvvuk
.kurrrrrrvvvvuk
..kuvvvvvvvuuk
..KyyyyyyyyyyK
..KyWiiiWWWWyK
..KdywwwwwwyyK`)
 const fan=t<0?0:[1,1,1,1,1,2,2,3,3,3,2,2,1,1,0,0,0,0,1,1][t]
 const swing=t<0?0:Math.round(Math.cos(Math.PI*t/10)*2)
 for(let y=31;y<=42;y++){
   const u=Math.min(1,(y-31)/9)
   const left=12-Math.round((3+fan)*u),right=26+Math.round(4*u)
   const seam=right-[0,8,4,1,0][a]
   const crease=16+Math.round((swing-1)*u)
   for(let x=left;x<=right;x++){
     const hem=x<=10||x>=29?40:x<=13||x>=26?41:42
     const h=hem-y
     if(h<0)continue
     let c='S'
     if(x===left||x===right||!h)c='K'
     else if(h===1||x===seam)c='B'
     else if(x>seam)c=h===2||x===seam+1?'y':h===3?'r':x===seam+2?'w':'W'
     else if(x===crease||x===crease+6||x===left+1)c='B'
     else if(x===crease+2||x===crease+3||x===left+3||x===crease+8)c='z'
     d.p(x,y,ink[c])
   }
 }
 // Tie stays at the back of the waist as the apron turns away.
 paint(d,a===4?14:5+2*a,28,`
.KKK..KKK
KywwKKwwyK
KwiWywWiwK
KyywWWwyyK
.KKywwyKK
..KwyKwyK
.KwwKKywK
.KwyK.KwwK
.KyyK.KyyK
..KK...KK`)
}

function arm(d,t,a,near){
 const swing=t<0?0:[-4,-4,-3,-2,-1,0,1,2,3,4,4,4,3,2,1,0,-1,-2,-3,-4][t]
 const offset=near?swing:-swing
 const start=near?14+3*a:23-3*a
 const height=near?20:19
 const rows=['.kkk','.kOook','kOooork','koooork','koooorrk','krooorrk','krooorrk','krooorrk','kroorrvk','kroorrvk','krorrvvk','kroorruk','krrrvvuk','kuwyyyuk','kWWWWyk','kWwwwyk','.xtssk','.xsffx','.xtfsx','..kxx']
 if(Math.abs(offset)>=3)rows.splice(8,1)
 for(let i=0;i<rows.length;i++){
   const x=start-3+Math.round(Math.min(1,i/15)*offset)
   d.pic(x,height+i,rows[i],near?ink:shade)
 }
}
function carry(d,a){
 require('./waitress_art.cjs').putTray(d,37,28)
 paint(d,29,30,`
...xxxx
.xxsffstx
xffsssstx
xtssssttx
.xxxxxxx`)
 const base=11+3*a
 paint(d,base,20,`
....kk
...kOOkk
..kOooork
.kooooork
.koooorrk
.krooorrk
.krroorrk
.kroooorrkk`)
 const gap=28-base-8
 for(const [i,[l,c,r]] of [
   ['.kroooor','r','kkykk'],
   ['.krooooo','o','rWwWk'],
   ['.krooooo','o','rWiwk'],
   ['.krrrooo','o','vWiwk'],
   ['.krvrrrr','r','vwyw'],
   ['.kurvvvv','v','uyy'],
   ['..kuuuuu','u','kkk'],
   ['...kkkkk','k','k']
 ].entries())paint(d,base,28+i,l+c.repeat(gap)+r)
}
function straight(d,loaded){
 for(const right of [false,true]){
   d.pic(right?20:11,39,'KBBBBK/KBBBBK/KxtssK/KtssfK/KtssfK/KtssfK/KywwwK/KWWiwK/KvrowK/KurrrK/KuvvvK/.KKKK',ink,right)
 }
 // At the far side of a turn the tray is drawn behind the body.
 dress(d,-1,4)
 for(const right of [false,true]){
   const sleeve=loaded
     ? '...kk/..kOok/.kOooork/.kooorrk/krooorrk/krooorrk/kroorrvk/kroorrvk/krorrruk/.krrvvuk/..kuuuk/...kkk'
     : '...kk/..kOok/.kOooork/.kooorrk/krooorrk/krooorrk/kroorrvk/kroorrvk/kroorrvk/kroorrvk/kroorrvk/kroorrvk/krrrvvuk/kuwyyyuk/kWWWWyk/kWwwwyk/.xtssk/.xsffx/.xtfsx/..kxx'
   d.pic(right?24:7,20,sleeve.split('/').map(row=>row.padEnd(8,'.')).join('/'),ink,right)
 }
 head(d,-1,4)
}
function rear(t,loaded,angle=3,fold=-1){
 const image=pixels(96,72),d=pixels(52,57)
 if(angle===4){
   straight(d,loaded)
   image.blit(d,29,12)
   return {image,grip:loaded?[0,-26]:null}
 }
 leg(d,t,angle,false)
 leg(d,t,angle,true)
 if(!loaded)arm(d,t,angle,false)
 dress(d,t,angle)
 if(loaded&&fold>=0){
   // The tray passes behind the back. Only the upper sleeve clears it.
   const dx=[0,3,7,11,14,16,18][fold]
   const elbow=21+Math.round(fold*.5)
   paint(d,20,20,`
....kk
...kOOkk
..kOooork
.kooooork
.koooorrk
.krooorrk
.krroorrk
.kroorrvk`)
   d.rr(elbow,27,elbow+7,34,ink.k,2)
   d.rr(elbow+1,27,elbow+6,33,ink.v,1)
   d.rr(elbow+1,27,elbow+5,31,ink.r,1)
   d.bars(ink.o,elbow+1,28,elbow+4)
   if(fold>=3)paint(d,elbow+6,28,'kykk\nkWWwk\nkyyyk\n.kkk')
   head(d,t,angle)
   image.blit(d,29,12)
   return {image,grip:[dx,-22]}
 }
 if(loaded)carry(d,angle)
 else arm(d,t,angle,true)
 head(d,t,angle)
 image.blit(d,29,12)
 return {image,grip:loaded?[18,-22]:null}
}
module.exports={rear,profile:head,dress,leg}
