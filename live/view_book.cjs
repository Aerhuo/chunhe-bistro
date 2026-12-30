'use strict'
const {canvas,P,range}=require('../kit/core.cjs')

const headings=['正北','北偏东','东北','东偏北','正东','东偏南','东南','南偏东',
                '正南','南偏西','西南','西偏南','正西','西偏北','西北','北偏西']

module.exports=function book(get){
  const width=1920
  for(const count of [4,8,16]){
    const {title,rect,label,draw,ctx,save}=canvas(width,1160)
    const columns=Math.min(count,8),groups=count/columns
    const pitch=1760/columns,section=1000/groups,row=(section-72)/2
    const ids=range(count).map(k=>count===4?2+4*k:k*16/count)
    const frames=ids.map(id=>[get(id,false),get(id,true)])
    let radius=1,above=1,below=1
    for(const d of frames.flat())d.a.forEach((v,i)=>{
      if(!v)return
      const x=i%d.w-48,y=Math.floor(i/d.w)-62
      radius=Math.max(radius,-x,x+1)
      above=Math.max(above,-y)
      below=Math.max(below,y+1)
    })
    const scale=Math.floor(Math.min((pitch-20)/(2*radius),(row-26)/(above+below),8))
    title('角色动作','服务员  ·  '+count+' 方向行走',
      '按顺时针排列，同一列对照空手与端盘姿势。角度从画面正上方起算。',
      '相邻朝向间隔  '+360/count+'°')
    ids.forEach((id,k)=>{
      const left=128+k%columns*pitch,top=148+Math.floor(k/columns)*section
      const x=left+pitch/2
      // Pixel compass, clockwise from screen north.
      const angle=id*Math.PI/8
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8
        rect(x-67+Math.round(16*Math.sin(a)),top+26-Math.round(16*Math.cos(a)),3,3,P.line)
      }
      for(let r=0;r<=16;r+=2)
        rect(x-68+Math.round(r*Math.sin(angle)),top+25-Math.round(r*Math.cos(angle)),5,5,P.mint)
      label(headings[id],x-36,top+27,19,P.light,true)
      label(id*22.5+'°',x+86,top+27,17,P.sub,false,'right')
      for(const loaded of [false,true]){
        const y=top+56+Number(loaded)*row,accent=loaded?P.accent:P.mint
        if(k%columns===0){
          rect(34,y+row/2-24,4,42,accent)
          label(loaded?'端盘':'空手',52,y+row/2-3,22,accent,true)
        }
        rect(left+3,y,pitch-6,row-6,P.flat)
        const d=frames[k][Number(loaded)]
        const base=y+Math.round((row-6+(above-below)*scale)/2)
        ctx.save()
        ctx.beginPath()
        ctx.rect(left+3,y,pitch-6,row-6)
        ctx.clip()
        rect(x-16*scale,base,32*scale,2,P.line)
        draw(d,x-48*scale,base-62*scale,scale)
        ctx.restore()
      }
    })
    save('../Direction'+count+'.png')
  }
}
