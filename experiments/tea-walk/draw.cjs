'use strict'
// Build complete, pixel-aligned walk cels. The bowl stays on its own texture.
// The root moves 1 px horizontally and 1/2 px vertically per tick in floor space.
const {fs,path,assert,px,png,canvas}=require('../../kit/core.cjs')
const {feet,parts:{ink,paint}}=require('../tea-refine.cjs')
const {dish}=require('../tea-cast.cjs')
const out=path.resolve(__dirname,'../../preview/CastStudy/WalkFlow')
fs.mkdirSync(out,{recursive:true})
const W=52,H=60,X=21,Y=53,N=20
const sheet=(w=W,h=H)=>px(w,h)
const file=(name,d,zoom=1)=>fs.writeFileSync(path.join(out,name+'.png'),png(d,zoom))
const floorY=x=>Math.floor(x/2)
// Release the heel just after toe-off. Keeping the root planted for an
// extra tick here made the rear ankle stick out for only one frame.
const shift=[0,1,3,5,7,10,13,16,18,19,20]
const lift=[0,1,2,2,2,2,2,1,1,0,0]
// Keep the torso on one pixel row. Foot cels already carry the step height.
// A second body bob makes the whole actor look like it is vibrating.
const rise=[0,0,0,0,0,0,0,0,0,0]
function foot(t,near){
 const k=(t+(near?0:10))%20
 const start=t-k
 const air=Math.max(k-10,0)
 const travel=start+5+shift[air]
 const x=travel-t+(near?-1:1)
 const y=floorY(travel)-floorY(t)+(near?1:0)-lift[air]
 return {k,x,y,near,up:lift[air]}
}
// Short block heel. Draw up from the planted sole so the lower collar meets
// the ankle one row lower in every pose without moving either contact.
const shoes={
 strike:[
  '.KvWWyK',
  '.KrowwoOK',
  '.Kvruvorrk',
  '.KK..KKKK',
  '.KK'
 ],
 plant:[
  '.KvWWyK',
  '.KrowwoOK',
  '.Kvrrooork',
  '.KuKKKuvvk',
  '.KK...KKK'
 ],
 rise:[
  '.KvWWyK',
  '.KrowwkK',
  '.KvrrooOK',
  '.KuKKroork',
  '.KK..Kuvvk',
  '......KKK'
 ],
 toe:[
  '.KvWWyK',
  '.Krowwk',
  '.KvrrooOk',
  '.KuKKvrork',
  '..KK.Kuvvk',
  '......KKK'
 ]
}
function shoeAt(k){
 return k===19||k===0?shoes.strike:k<9||k>=16?shoes.plant:k>=11&&k<=13?shoes.toe:shoes.rise
}
const side={...ink,r:'a13646',o:'ca4a46',v:'832b40',u:'65293d',w:'de9e62',y:'b97452'}
function leg(d,t,near){
 const f=foot(t,near), k=f.k
 const x=X+f.x,y=Y+f.y
 const rows=shoeAt(k)
 const ankle=x-1,top=y+1-rows.length
 const hip=X+(near?-2:2)
 const kneeY=Y-12+rise[t%10]
 const knee=hip+Math.round((ankle-hip)*0.35)+Math.min(2,f.up)
 const skin=near?['ttss','ssff','ssff','ywww','WiiW']:['xtss','tssf','tssf','dyww','ywww']
 // Calf continues under the hem even on the short, rear-facing part of the gait.
 for(let j=Y-16;j<=top+1;j++){
   const u=Math.max(0,Math.min(1,(j-kneeY)/Math.max(1,top-kneeY)))
   const c=Math.round(knee+(ankle-knee)*u)
   const band=j<top-3?0:j===top-3?1:j===top-2?2:j===top-1?3:4
   paint(d,c-2,j,'K'+skin[band]+'K')
 }
 d.pic(x-4,top,rows.join('/'),near?ink:side)
}
// Hand-drawn sleeve cels. The cuff and hand share an outline in every pose.
const sleeve=[
`
......kkk
.....kOook
....kOooork
....koooork
...koooorrk
...krooorrk
..krooorrvk
..kroorrvk
.kroorrvvk
.kroorrvk
kroorrvvk
kroorruk
kuuwyyk
kwWWyk
kwWwyk
xtssk
xsfsk
xtssk
.kxx
`,
`.....kkk
....kOook
...kOooork
...koooork
..koooorrk
..krooorrk
.krooorrvk
.kroorrvvk
.kroorrvk
.kroorrvk
kroorrvvk
kroorrvuk
krrrvvuk
kuuwyyyk
.kWWWyk
.kWwwyk
.xtssk
.xsfsk
.xtssk
..kxx`,
`
....kkk
...kOook
..kOooork
..koooork
..koooorrk
..kroorrvk
..kroorrvk
.kroorrvk
.kroorrvk
.kroorrvvk
.kroorrvuk
.kroorruk
.krrrvvuk
.kuuwyyk
.kwWWyk
.kWwwyk
..xtssk
..xsffx
..xtfsx
...kxx
`,
`
...kkk
..kOook
.kOooork
.koooork
.koooorrk
.krooorrk
.krooorrk
.kroorrvk
.kroorrvk
.kroorrvk
.kroorruk
.kroorruk
.krrrvvuk
.kuyyyyuk
.kWWWWyk
.kyWwwyk
..ktsstk
..xsffsk
...xfsx
....xx
`,
`.kkk
kOook
kOooork
koooork
koooorrk
krooorrk
krooorrvk
krooorrvk
kroooorvk
.krooorrk
.kroorrvk
.kroorrvk
..kuyyyyuk
...kWWWWyk
...kyWwwyk
....xtsstk
....xsffsk
.....xtsx
......xx
`
]
// Extra poses through the quick middle of the swing, one px at the wrist.
const between=[
`
......kkk
.....kOook
....kOooork
....koooork
...koooorrk
...krooorrk
..krooorrvk
..kroorrvvk
..kroorrvk
.kroorrvvk
.kroorruk
.krrrvvuk
.kuuwyyk
.kwWWyk
.kwWwyk
.xtssk
.xsfsk
.xtssk
..kxx
`,
`
.....kkk
....kOook
...kOooork
...koooork
..koooorrk
..krooorrk
..kroorrvk
.kroorrvvk
.kroorrvk
.kroorrvk
.kroorrvvk
.kroorruk
.krrrvvuk
.kuuwyyk
.kWWWWyk
.kWwwwyk
.kxtssk
..xsffx
..xtfsx
...kxx
`,
`
...kkk
..kOook
.kOooork
.koooork
.koooorrk
.krooorrk
.kroorrvk
kroorrvvk
kroorrvvk
kroorrvvk
kroorrvuk
kroorrvuk
krrrvvuk
.kuuwyyk
.kWWWWyk
.kyWwwyk
..ktsstk
..xsffsk
...xfsx
....xx
`,
`
..kkk
.kOook
kOooork
koooork
koooorrk
krooorrk
krooorrk
kroorrvk
kroorrvvk
.kroorrvk
.kroorrvk
.krrrvvuk
..kuyyyyk
..kWWWWyk
..kyWwwyk
...xtsstk
...xsffsk
....xtsx
.....xx
`
]
const swing=[0,0,1,2,3,4,5,6,7,8,8,8,7,6,5,4,3,2,1,0]
// At the same wrist position, the cloth is packed on a different side on
// the return swing. The folds pass down the sleeve before the binding turns.
const drawFold=[0,0,0,1,1,1,2,2,2,2,1,1,1,0,0,0,-1,-1,-1,-1]
function arm(d,s,t){
 const rows=(s%2?between[s>>1]:sleeve[s>>1]).trim().split(/\s+/).map(row=>'.'+row)
 const cuff=rows.findIndex(row=>row.includes('y'))
 const fold=drawFold[t],edge=drawFold[(t+19)%20]
 const x=[8,8,9,9,9,10,10,11,11][s]
 for(let j=0;j<rows.length;j++){
   const line=rows[j],left=line.indexOf('k'),right=line.length-1
   if(j>=cuff-6&&j<cuff){
     const from=cuff-j
     const facing=fold>0
     const gather=fold===2?5:4
     // A two-row diagonal crease and a soft roll over the binding.
     if(fold&&(from===gather||from===gather-1)){
       const inset=from===gather?1:2
       const a=facing?right-inset-2:left+inset
       const shade=facing?'rrv':'vrr'
       rows[j]=line.slice(0,a)+shade+line.slice(a+3)
     }
     if(edge>0&&from<=3){
       rows[j]='.'.repeat(left-1)+'kr'+rows[j].slice(left+1)
     }else if(edge<0&&from<=3){
       rows[j]=rows[j].slice(0,-1)+'vk'
     }
   }
 }
 paint(d,x-1,20,rows.join('\n'))
}
function backSleeve(d,s){
 const back=[
`
.krrk
.korrk
.korrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvvvk
.kuvvk
.kuvvk
.kuvyk
.kywwk
..xtsk
..xsfk
..xstk
...xx
`,
`
.krrk
.korrk
.korrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvrrk
.kvrrrk
.kvvrrk
.kuvvrk
.kuvvvk
.kuvwyk
.kyWWWk
..kywwk
...xtsk
...xsfk
...xtsk
....xx
`,
`
.krrk
.korrk
.korrk
.kvrrk
.kvrrrk
.kvrrrk
.kvrrrk
.kvrrrvk
.kvvrrrk
.kvvrrrvk
..kvvrrvk
..kuuvvvk
...kuwyyk
....kyWWwk
....ktywwk
.....xsfsk
.....xtfsk
......kxx
`]
 paint(d,24+Math.min(0,s-2),20,back[Math.max(0,s-2)])
}

const {animate,eyelids,lidAnchor}=require('./cloth.cjs')
const vapor=require('./vapor.cjs')
function make(t,loaded=false,blink=false){
 const sprite=sheet()
 leg(sprite,t,false)
 leg(sprite,t,true)
 const food=animate(sprite,t,loaded,blink,{arm,backSleeve,s:swing[t],X,Y})
 return {sprite,food}
}
function dressed(t,loaded=false,blink=false){
 const {sprite,food}=make(t,loaded,blink)
 if(loaded)sprite.blit(dish,...food)
 return sprite
}
function build(){
 const atlas=sheet(W*N,H*2)
 const recipe={cell:[W,H],origin:[X,Y],stride:N,bowl:[],near:[],far:[]}
 for(let t=0;t<N;t++){
   for(let r=0;r<2;r++){
     const {sprite,food}=make(t,r===1)
     atlas.blit(sprite,t*W,r*H)
     if(r===1) recipe.bowl.push(food)
     assert(!sprite.a.some((c,i)=>c&&(i%W===0||i%W===W-1||i<W||i>=W*(H-1))))
   }
   for(const near of [true,false]){
     const {x,y,up}=foot(t,near)
     recipe[near?'near':'far'].push([x,y,up])
   }
 }
 for(const near of [true,false])for(let t=0;t<4*N;t++){
   const f=foot(t,near),n=foot(t+1,near)
   if(f.k<10){
     assert.equal(f.x,n.x+1)
     assert.equal(floorY(t)+f.y,floorY(t+1)+n.y)
   }
 }
 file('B-walk',atlas)
 file('Eyelids',eyelids)
 recipe.eyes=[X-feet[0]+lidAnchor[0],Y-feet[1]+lidAnchor[1]]
 file('Dish',dish)
 file('DishSteam',vapor.sheet())
 recipe.steam=vapor.layout
 fs.writeFileSync(path.join(out,'B-walk.json'),JSON.stringify(recipe))
}
function proof(){
 const b=canvas(1018,988),{draw,label,rect}=b
 rect(0,0,1018,988,'#352736')
 label('春和小馆   /   重心与衣摆',24,35,24,'#ffedce',true)
 label('每帧 0.05 秒      一轮两步',992,35,18,'#f7d8c7',false,'right')
 for(let i=0;i<N;i++){
   const x=14+(i%5)*199,y=70+Math.floor(i/5)*226
   rect(x,y,194,221,i%2?'#ffefd7':'#f6e3cd')
   const strike=i===0||i===10,pass=i===5||i===15
   const phase=strike?'落脚':pass?'交替':''
   label(String(i+1).padStart(2,'0')+'   '+phase,x+12,y+18,16,strike?'#943045':'#715344',true)
   const shade=px(32,12)
   shade.el(16,6,14,4,'dfbd9c')
   draw(shade,x+49,y+177,3)
   draw(dressed(i),x+34,y+36,3)
 }
 b.save('../CastStudy/WalkFlow/Proof.png')
}
if(require.main===module){build();proof()}
module.exports={make,foot,dressed,shoeAt}

