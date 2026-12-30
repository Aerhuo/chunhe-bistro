'use strict'
// Use the atlas and the unmodified viewport capture side by side.
const {canvas,blit,px,png,fs,path,root,libs,out}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const dir=path.join(root,'..',process.argv[2]||'GridService')
function read(n,x,y,w,h){
 const frame=PNG.sync.read(fs.readFileSync(path.join(dir,'frame'+String(n).padStart(5,'0')+'.png')))
 const d=px(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)d.p(i,j,frame.data.readUIntBE(4*((j+y)*frame.width+i+x),3))
 return d
}
const sh=canvas(1120,632)
const green='#18463f',um='#fff8e9'
sh.rect(0,0,1120,632,'#f6ecd8')
sh.rect(0,0,1120,52,green)
sh.label('春和小馆    /    柜台分格',24,27,22,'#ffd28d',true)
sh.label('一格一物   ·   同类叠放',1096,27,19,um,true,'right')
const items=[['水槽','washTub'],['炉灶','burner','chefWok'],['净碗柜','cleanBin3'],['回收柜','dirtyBin2_0'],['托盘柜','trayBin3'],['出餐位','passBell15','trayShade','dishTray','food0_2']]
for(const [i,[name,...keys]] of items.entries()){
 const cell=px(60,64),x=20+i*180
 blit(cell,keys[0].includes('Bin')?keys[0].split('Bin')[0]+'Cabinet0':'counterCell',30,23)
 for(const key of keys){
   const rack=key.includes('Bin')
   if(key==='chefWok')blit(cell,key,30-252,23-114)
   else blit(cell,key,30,rack?21:23)
 }
 sh.draw(cell,x,64,3)
 sh.label(name,x+90,276,19,green,true,'center')
}
const sample=read(275,195,69,202,132)
sh.draw(sample,22,306,2)
sh.label('实机  /  待取餐',224,597,18,green,true,'center')
for(let i=0;i<3;i++){
 const x=444+i*220
 sh.rect(x,306,212,264,um)
 for(let j=0;j<2;j++){
   const detail=px(34,22)
   blit(detail,'dishTray',17,14)
   blit(detail,j?'leftovers'+i:'food'+i+'_2',17,14)
   sh.draw(detail,x+4,306+j*132,6)
 }
 sh.label(['笋尖汤面','茄汁蛋包饭','小笼包'][i],x+106,597,18,green,true,'center')
}
sh.save('../CounterGrid-Sheet.png')
out('../CounterGrid-Full.png',png(read(275,0,0,512,336),3))
out('../CounterGrid-Detail.png',png(read(275,196,66,198,135),5))
