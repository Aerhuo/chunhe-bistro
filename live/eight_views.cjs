'use strict'
const {canvas,range,assert,meta,fs,path,root}=require('../kit/core.cjs')
const get=require('./direction_study.cjs')
const names=['正面','左前','正左','左后','背面','右后','正右','右前']
const dirs=[8,10,12,14,0,2,4,6]
const dark='#3b2932',rust='#a53727',paper='#fff7e6',jade='#21645c'
const ranges=range(20)
const folder=path.resolve(root,'../EightStudy')
fs.mkdirSync(folder,{recursive:true})
function verify(){
  // Compare the rendered hands to a reference palm at a fixed height, even
  // in the frames where the wrist passes in front of the skirt.
  for(const a of [0,8])for(const side of [-1,1]){
    const hand=get(a,false,-1),ref=hand.crop(48+side*9-2,48,5,4)
    let prev=null
    for(let t=0;t<=20;t++){
      const walk=get(a,false,t%20)
      // The two transparent corners at the fingertips can show the apron.
      const matches=[8,9,10].filter(x=>ref.a.every((v,j)=>j===15||j===19||walk.get(48+side*x-2+j%5,48+(j/5|0))===v))
      assert.equal(matches.length,1,'palm shape or height changed')
      if(prev!==null)assert(Math.abs(matches[0]-prev)<=1,'wrist skipped a position')
      prev=matches[0]
      const key='s0_carry'+a+'_'
      assert.deepEqual(meta[key+(t%20)].grip,meta[key+0].grip)
    }
  }
}
function sample(card,i,t,loaded,x,base,z){
  const h=dirs[i]
  const mid=x+(loaded?Math.sign(h-8)*(h?5:0)*z:0)
  const ctx=card.ctx
  ctx.fillStyle='#edd5af'
  ctx.beginPath()
  ctx.ellipse(mid,base+1,14*z,3*z,0,0,Math.PI*2)
  ctx.fill()
  card.draw(get(h,loaded,t),mid-z*48,base-z*62,z)
}
function all(t){
  const sheet=canvas(1920,768),{rect,label}=sheet
  rect(0,0,1920,768,'#f3e5c9')
  rect(0,0,1920,82,'#224842')
  label('春和小馆',38,40,27,'#ffe5ae',true)
  label('服务员八方向步态',960,39,33,paper,true,'center')
  label('20 帧  /  两步',1882,40,21,paper,false,'right')
  for(let i=0;i<8;i++){
    const x=112+i*222
    label(names[i],x+108,126,28,i%4?dark:rust,true,'center')
    for(let f=0;f<=1;f++){
      const top=164+f*288
      rect(x,top,216,280,paper)
      sample(sheet,i,t,!!f,x+108,top+226,4)
    }
  }
  for(const [i,name] of ['空手','端盘'].entries())label(name,57,308+i*288,28,jade,true,'center')
  return sheet
}
function pair(t){
  const sheet=canvas(1360,504),{rect,label}=sheet
  rect(0,0,1360,504,'#f3e5c9')
  for(const [i,title] of ['正面 · 空手','背面 · 空手','正面 · 端盘','背面 · 端盘'].entries()){
    const x=20+i*332
    label(title,x+162,42,25,i<2?jade:rust,true,'center')
    rect(x,80,324,400,paper)
    sample(sheet,i%2*4,t,i>=2,x+162,80+330,6)
  }
  return sheet
}
verify()
for(const n of ranges){
  const suffix=String(n).padStart(2,'0')+'.png'
  all(n).save('../EightStudy/all'+suffix)
  pair(n).save('../EightStudy/arms'+suffix)
}
console.log('20 gait frames exported, both palms verified for front and rear')
