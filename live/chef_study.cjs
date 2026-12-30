'use strict'
// Wardrobe view of the game atlas. No counter, so both feet remain visible.
const {px,blit,canvas,meta,assert}=require('../kit/core.cjs')
const directions=['sw','se','nw','ne']
function cook(dir,loaded,n){
  const out=px(80,72),back=dir[0]==='n'
  const key='chef_'+(loaded?'carry':'walk')+'_'+dir+'_'+n
  const grip=meta[key].grip
  const bowl=()=>{
    const [x,y]=grip
    blit(out,'food0_2',40+x,62+y)
  }
  if(loaded&&back)bowl()
  blit(out,key,40,62)
  if(loaded){
    assert.deepEqual(grip,meta[key.slice(0,key.lastIndexOf('_'))+'_0'].grip)
    const arm=px(80,72)
    blit(arm,key+'_arm',40,62)
    out.blit(arm,0,0)
    if(!back){
      bowl()
      const y=60+grip[1]
      out.blit(arm.crop(0,y,80,72-y),0,y)
    }
  }
  return out
}
for(let n=0;n<16;n++){
  const {draw,label,rect,save,ctx}=canvas(1248,824)
  rect(0,0,1248,824,'#f3e5c9')
  rect(0,0,1248,78,'#224842')
  label('春和小馆',36,39,24,'#ffe5ae',true)
  label('厨师四向步态',624,39,30,'#fff7e6',true,'center')
  label('16 帧  /  两步',1210,39,20,'#fff7e6',false,'right')
  for(const [j,dir] of directions.entries()){
    const x=238+282*j
    label(['左前','右前','左后','右后'][j],x,116,24,'#452b35',true,'center')
    for(let row=0;row<2;row++){
      const y=152+332*row
      rect(x-137,y,274,324,'#fff7e6')
      if(!j)label(row?'端碗':'空手',49,y+158,24,'#21645c',true,'center')
      ctx.fillStyle='#ecd3ad'
      ctx.beginPath()
      ctx.ellipse(x,y+270,55,13,0,0,2*Math.PI)
      ctx.fill()
      draw(cook(dir,!!row,n),x-160,y+22,4)
    }
  }
  save('../ChefStudy/step'+String(n).padStart(2,'0')+'.png')
}
