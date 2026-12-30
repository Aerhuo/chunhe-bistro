'use strict'
// Compare the unmodified viewport crops saved by test_rack_labels.gd.
const {canvas,px,libs,root,path,fs,P}=require('../kit/core.cjs')
const {PNG}=require(libs+'/pngjs')
function crop(key){
  const src=PNG.sync.read(fs.readFileSync(path.join(root,'..','StockModes',key+'.png')))
  const d=px(154,100)
  const view=src.width===512?{scale:1,x:0,y:0}:require('../riverside/view.cjs')
  for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++)
    d.p(x,y,src.data.readUIntBE(4*view.scale*((y+79+view.y)*src.width+x+227+view.x),3))
  return d
}
const v=canvas(984,1114)
v.rect(0,0,984,1114,P.ink)
v.label('餐具库存',20,30,25,P.light,true)
v.label('从左至右    净碗   /   待洗碗   /   托盘',964,30,18,P.sub,false,'right')
const examples=[
  ['smart','智能','库存正常',P.mint],
  ['always','常驻','持续显示数量',P.mint],
  ['warning','智能','库存预警', '#ffdb46'],
  ['critical','智能','净碗和托盘用尽', '#ff8678'],
  ['silent','隐藏','关闭自动提示',P.mint],
  ['silent_hover','隐藏','悬停查看待洗碗',P.mint]
]
examples.forEach(([key,title,note,color],i)=>{
  const x=20+(i%2)*482,y=80+Math.floor(i/2)*347
  v.label(title,x,y,20,color,true)
  v.label(note,x+462,y,18,P.light,false,'right')
  v.draw(crop(key),x,y+21,3)
})
v.save('../StockModes.png')
