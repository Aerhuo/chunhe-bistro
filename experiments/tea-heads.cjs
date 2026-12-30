'use strict'
// Hand-keyed head alternatives for costume B. The exported staff and in-game atlas are untouched.
const {px,png,canvas,fs,path,assert}=require('../kit/core.cjs')
const {bodyB,berry,stamp,dish,get,mapSample}=require('./tea-cast.cjs')
const dest=path.resolve(__dirname,'../preview/CastStudy/B')
fs.mkdirSync(dest,{recursive:true})
const hair={...berry,k:'302336',n:'382942',m:'49364f',a:'634962',b:'885f73',c:'b48078',
  x:'934440',t:'e27d5d',s:'ffaf77',f:'ffda9f',i:'ffebc4',p:'fa8b70',j:'472438',d:'78353e',Y:'ffce60',W:'fff0a7',r:'ca3041',o:'fa5947',g:'a5453f'}
const chestnut={...hair,n:'452735',m:'633346',a:'874749',b:'aa5c4f',c:'d88c66'}
const blue={...hair,n:'242238',m:'33344b',a:'4e5267',b:'77738a',c:'a08c9a'}
function pony(p){
 const d=px(46,26)
 const art=(x,y,s)=>stamp(d,x,y,s,hair)
 art(2,9,`
...kkkkk
..kmamnnkk
.kmbamnknk
.kmamnnknk
kmamnnk..k
kmamnnk
kmmnnk
knnnnk
.knnnnk
..knnmnk
...kkmnk
.....kk
`)
 art(9,0,`
......kkkkkk
....kkmaaaamkk
...kmabbaaammnk
..kmabcaammammmk
.kmabaaaaammbammk
.kmaammmmnnmmaammk
kmammnnnnsmnmmmmnk
kmmnnmmafsfsnnmmnnk
kmnnnmmnsffffsnnnk
knnnkmnsffffffssnk
knnxsknsffffffffx
knnxtknfffffffffx
.knxsnnfffffffffx
.knnxtssffffffffx
..knnxtssffffffsx
...knkxtssffffsx
....kk.xtssffsx
........xxxxxx
`)
 art(4,8,`
..orrro
..roYok
..rYWrk
.oroYrr
.r.rk
`)
 art(10,12,'nnxst/knstn/.kWnn')
 art(16,7,'mnsssmn/nsfffssn')
 art(15,15,'ttssffffsx/nxssssssx/..xttttx')
 art(17,17,'xttttx')
 if(p===2){
   art(16,11,'.jj....j./j..j..j.j')
   art(20,14,'gg')
 }else{
   art(17,11,p===1?'jj....j/.d....d':'jj....j/dj....d')
   art(20,14,'gg')
 }
 art(16,13,'pp......p')
 return d
}
function coil(p){
 const d=px(46,26)
 const art=(x,y,s)=>stamp(d,x,y,s,chestnut)
 art(5,6,`
..kkkk
.kabbakk
kmcbaammk
kabammnnk
kammnmmnk
knmnmmmnk
.knnnnnk
...kkkk
`)
 art(10,1,`
.....kkkkkk
...kkmaaammkk
..kmaabbbaammk
.kmaacaaammammk
.kabammmaaambamk
kmmaammammmmaamk
kammmmamsnmnmmmnk
kmmmnmnsfsnfsnnnk
knmnnnsffffffssnk
knnxmnfffffffffsx
knstnsffffffffffx
knxtnsffffffffffx
.knxtnsffffffffsx
..knxtssffffffsx
...knkxtsffffsx
....k..xttsssx
.........xxxx
`)
 art(6,7,`
...rr
..roor.r
.ooYWYor
..rYoorr
..roor
.ro..k
`)
 art(9,11,'onmn/Ykxt/.Wnn')
 art(14,15,'nn/kk')
 art(24,14,'fx/x.')
 art(15,7,'nmnsmnnm/nmsffnsnn/nnssfffs')
 art(9,8,'oor/rWr/Yoo')
 art(8,11,'rrY/ro./.W.')
 art(15,14,'ntssffffffx/.xtssffffx/.kxtssssx/..kxtttx')
 if(p===2){
   art(16,11,'.jj....j/j..j..j.j')
   art(20,14,'gg')
 }else{
   art(17,11,p===1?'dj.....j/.j.....d':'dj....jj/.j.....d')
   art(20,14,'gg')
 }
 art(16,13,'pp.......p')
 return d
}
function crop(p){
 const d=px(46,26)
 const art=(x,y,s)=>stamp(d,x,y,s,blue)
 art(9,0,`
......kkkkkk
....kkmaaaamkk
...kmabaaaaammk
..kmaacbaammammk
.kmaaaaaammmbaamk
.kmammammmnmmbaamk
kmamaaamnmnnmmammk
kmaammnnsnnssmmmmnk
kmmmnnnsffnsfsnnmnk
knnmmnnsfffffffssnk
knnmnnsffffffffffnk
knmnnnsffffffffffxk
knnmnnsffffffffffnk
knnmnnssfffffffffxk
knnnnnxtsfffffffsnk
.knnnnnxtssffffsnnk
.knnnnknxtssssxknnk
..knkk..kxxxxxk.kk
`)
 art(10,8,'..YW/YYr./or.r/.r..')
 if(p===2){
   art(17,11,'.jj....j./j..j..j.j')
   art(20,14,'gg')
 }else{
   art(18,11,'j.....j/d.....d')
   art(20,14,'gg')
 }
 art(16,13,'pp......pp')
 art(10,15,'nnmn/knnnk/.kkk')
 d.p(10,17,0)
 art(12,11,'mnns/mnns/nmns')
 return d
}
const variants=[pony,coil,crop]
function sprite(i,pose){
 if(i<0)return get(1,pose)
 const d=bodyB(pose,variants[i])
 d.bars('b35d4d',17,17,20)
 d.bars('eb9265',18,18,20)
 d.p(21,18,'ffc184')
 if(pose===1)d.blit(dish,29,16)
 const original=get(1,pose)
 for(let y=24;y<d.h;y++)for(let x=0;x<d.w;x++)assert.equal(d.get(x,y),original.get(x,y))
 return d
}
const options=['低马尾','侧盘发','齐颈短发']
const board=canvas(1356,806)
const {rect,label,draw}=board
const bg='#f9ead4',ink='#3b2c36',accent='#923934'
rect(0,0,1356,806,'#312732')
label('春和小馆',29,42,28,'#ffecce',true)
label('B  /  服务员造型',182,43,21,'#d8bba4')
label('等候   ·   招呼   ·   端面',1324,43,19,'#e8c9a9',false,'right')
const compare=canvas(1292,420)
compare.rect(0,0,1292,420,'#f8ead8')
const tile=[0,1,2].map(i=>mapSample(1,sprite(i,1)))
for(let i=-1;i<3;i++){
 const head=sprite(i,0).crop(0,0,37,28)
 const l=16+(i+1)*316
 compare.rect(l,12,312,396,i===-1?'#e2d6cb':'#ffefd9')
 compare.label(i===-1?'原 B':'B'+(i+1)+'   '+options[i],l+156,50,23,i===-1?'#644f48':accent,true,'center')
 compare.draw(head,l+10,100,8)
 compare.draw(sprite(i,1),l+131,339,1)
 if(i<0)continue
 const left=26+i*438,mid=left+214
 rect(left,83,428,699,bg)
 rect(left,83,428,58,'#f2d8b5')
 label('B'+(i+1),left+20,112,23,accent,true)
 label(options[i],left+78,113,23,ink,true)
 let step=0
 for(let n of [0,2]){
   const x=left+107+step*204
   const shadow=px(29,6)
   shadow.el(14,2,13,2,'dcbda0')
   draw(shadow,x-84,443,6)
   draw(sprite(i,n),x-108,155,6)
   step++
 }
 draw(tile[i],left+16,489,3)
 for(let j=0;j<3;j++)fs.writeFileSync(path.join(dest,'B'+(i+1)+'-'+['idle','tray','greet'][j]+'.png'),png(sprite(i,j)))
}
board.save('../CastStudy/B/Compare.png')
compare.save('../CastStudy/B/Heads.png')
