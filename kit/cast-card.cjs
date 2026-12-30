const {canvas,actors,P,renderFrame}=require('./core.cjs')
const {title,label,rect,draw,save}=canvas(1504,644)
title('原图集     /     角色一览','河畔小馆 · 人物素材','同一列为同一套造型。三位顾客各有两种配色，下方展示局部动作。','2 名员工   /   6 套客人外观')
actors.forEach((a,i)=>{
  const x=32+181*i
  rect(x,156,174,460,P.flat)
  label(a.name,x+87,187,20,P.light,true,'center')
  label(i===0?'44 帧':i===1?'90 帧 + 12 层':'122 格',x+87,215,15,P.mint,false,'center')
  const frameList=i===0?[[0,4],[1,10],[2,5]]:i===1?[[0,0],[3,2],[9,8]]:[[0,4],[1,7],[2+(i-2)%4,11]]
  frameList.forEach(([j,k],r)=>{
    const d=renderFrame(a.clips[j].frames[k].keys)
    draw(d,x+11,231+r*126,2)
  })
})
save('People.png')
