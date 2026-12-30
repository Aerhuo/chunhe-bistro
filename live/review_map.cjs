'use strict'
const {canvas,px,libs,root,path,fs}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
const read=(folder)=>{
  const data=PNG.sync.read(fs.readFileSync(path.join(root,'..',folder,'frame00002.png')))
  const d=px(data.width,data.height)
  for(let i=0;i<d.a.length;i++)d.a[i]=data.data.readUIntBE(i*4,3)
  return d
}
const mint='#8bebc6',cream='#fff5d9',ink='#132f31'
const guide=canvas(1024,786)
guide.rect(0,0,1024,786,ink)
guide.label('春和小馆    /    河畔地图',25,27,22,cream,true)
guide.label('室内 8 × 9 格     ·     按 G 切换',998,27,18,mint,false,'right')
guide.draw(read('MapGuide'),0,54,2)
;[['柜台','#ffbd5b'],['桌椅','#e9c0ff'],['落地装饰','#78ef83'],['通道和操作位','#56ece1'],['空地','#fff7ce'],['水面','#5bbad8']].forEach(([title,c],i)=>{
 const x=[28,169,310,490,718,868][i]
 guide.rect(x,747,17,17,c)
 guide.label(title,x+28,756,19,cream,true)
})
guide.save('../MapGrid.png')
const compare=canvas(1184,571)
compare.rect(0,0,1184,571,ink)
for(const [i,key] of ['MapRoom','MapVariant'].entries()){
 const x=16+i*584
 compare.label(i?'B    边柜沿窗移动一格':'A    默认布局',x,28,21,mint,true)
 compare.draw(read(key).crop(32,52,192,155),x,54,3)
 compare.label(i?'花箱补进空格，灯笼、盆栽和柜面摆件换位':'三格边柜，每格摆一件物品',x,545,18,cream)
}
compare.save('../MapDecor.png')
// Show only occupancies from the live scene, without hiding floor cells
// under roofs, foliage or tall furniture.
const cells=fs.readFileSync(path.join(root,'..','MapRoom','floor.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
const sheet=canvas(1040,656)
const palette={
 storage:['#f4ba71','储物'],counter:['#f4ba71','柜台'],chair:['#d5bbee','椅'],
 table:['#d5bbee','桌'],plant:['#a4d989','盆栽'],sideboard:['#a4d989','边柜'],
 access:['#327775','·'],floor:['#fff0cb','空']
}
sheet.rect(0,0,1040,656,ink)
sheet.label('春和小馆    /    室内占格',36,40,24,cream,true)
const free=cells.filter(c=>c[5]==='floor').length
sheet.label('可放置装饰    '+free+' 格',1002,40,20,mint,true,'right')
for(const [u,v,x,y,key,k] of cells){
 const cx=(+x-239)*2+520,cy=(+y-97)*2.1+108
 const [fill,text]=palette[k],ctx=sheet.ctx
 ctx.beginPath();ctx.moveTo(cx,cy-26.3);ctx.lineTo(cx+50,cy);ctx.lineTo(cx,cy+26.3);ctx.lineTo(cx-50,cy);ctx.closePath()
 ctx.fillStyle=fill;ctx.fill()
 const label=k==='counter'?['水槽','灶台','净碗','脏碗','托盘','出餐'][+u]:u==='5'&&v==='6'?'桥口':text
 sheet.label(label,cx,cy,k==='access'&&label==='·'?27:17,k==='access'?mint:ink,true,'center')
}
sheet.label('浅黄色格可摆放装饰。深绿色格留给顾客和员工通行、操作。',520,609,20,cream,false,'center')
sheet.save('../MapCells.png')
