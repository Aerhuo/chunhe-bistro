'use strict'
const {canvas,actors,P,renderFrame,out,px,png,meta,blit,keys,cells,sprites,raw,assert}=require('./core.cjs')
const rows=actors.map(a=>a.clips.reduce((n,c)=>n+c.frames.length,0))
const covered=actors.flatMap(a=>a.clips.flatMap(c=>c.frames.flatMap(f=>f.keys)))
assert.equal(new Set(covered).size,1502)
const filenames=[]
function sheet(a,layer=0){
 const W=1620,cellW=151,cellH=156,cols=10, body=a.clips.reduce((n,c)=>n+Math.ceil(c.frames.length/cols)*cellH+56,0)
 const {title,label,rect,draw,save}=canvas(W,body+184)
 const mode=['',' · 身体',' · 前手'][layer],n=actors.indexOf(a)
 title('原图集     /     角色 '+String(n+1).padStart(2,'0'),a.name+mode,a.note,rows[n]+(n===1?' 格  /  含 12 张前臂层':' 格'))
 let y=153
 for(const clip of a.clips){
   label(clip.name,40,y+21,21,P.accent,true)
   label(clip.frames.length+' 格',W-40,y+21,17,P.sub,false,'right')
   y+=45
   for(const [i,f] of clip.frames.entries()){
     const x=40+i%cols*154,Y=y+Math.floor(i/cols)*cellH
     rect(x,Y,cellW,152,P.flat)
     const chosen=layer&&f.keys.length>1?[f.keys[layer-1]]:f.keys
     const d=renderFrame(chosen)
     draw(d,x+cellW/2-76,Y+1,2)
     label((f.i<0?(f.i===-2?'眨眼':clip.name.includes('走路')?'站立':'等餐')+'  ':'')+String(f.i).padStart(2,'0'),x+cellW/2,Y+135,15,f.i<0?P.accent:P.sub,false,'center')
   }
   y+=Math.ceil(clip.frames.length/cols)*cellH+11
 }
 const file='sheets/'+a.id+['','-body','-hand'][layer]+'.png';save(file);filenames.push(file)
}
function overview(){
 const {title,rect,label,draw,save}=canvas(1480,1105)
 title('原图集     /     01','人物动作拆解','从 Godot 图集读取。每列一帧，客人同时展示合成结果、身体与前手。','每行 8 个连续帧')
 const sets=[[0,1,5,'厨师','颠锅'],[1,2,0,'服务员','端菜 · 不含碗'],[1,9,4,'服务员','放碗 · 主层'],[1,10,2,'服务员','放碗 · 前臂'],[2,2,4,'蓝衣青年','身体 + 前手'],[2,2,4,'蓝衣青年','身体层',1],[2,2,4,'蓝衣青年','前手与筷子',2]]
 for(const [r,[person,clip,idx,title,sub,mode]] of sets.entries()){
    const y=156+133*r;rect(34,y,1412,129,P.flat)
    label(title,52,y+46,21,P.light,true);label(sub,52,y+82,15,P.mint)
    for(let j=0;j<8;j++){
      const f=actors[person].clips[clip].frames[idx+j],x=179+j*158
      rect(x,y,2,129,P.ink)
      const d=renderFrame(mode?[f.keys[mode-1]]:f.keys)
      draw(d,x+3,y,2)
      label(String(f.i).padStart(2,'0'),x+11,y+17,14,P.sub)
    }
 }
 save('Cast.png')
}
overview()
for(const a of actors){sheet(a);if(a.id.startsWith('g')){sheet(a,1);sheet(a,2)}}
let refs=keys.map(k=>[k,...['x','y','w','h','dx','dy'].map(prop=>meta[k][prop]),...(meta[k].grip||['','']),covered.includes(k)?'角色主索引':'其他图集条目'])
out('atlas.csv','\ufeffID,X,Y,W,H,DX,DY,GRIP_X,GRIP_Y,分类\r\n'+refs.map(r=>r.join(',')).join('\r\n'))
out('atlas.png',raw);out('atlas.json',JSON.stringify(meta))
out('actors.json',JSON.stringify(actors,null,1))
const buffers=new Map()
for(const k of keys){
 const d=sprites[k]
 if(!buffers.has(d))buffers.set(d,png(d))
 const cat=/^chef/.test(k)?'chef':/^s0_/.test(k)?'server':/^g\d_/.test(k)?k.slice(0,2):/^(guest|hands|walk|turn|back\d|tableServe|counterServe|carry|backCarry|reach|rotate|pivot|s1_)/.test(k)?'aliases':'environment'
 out('original/'+cat+'/'+k+'.png',buffers.get(d))
}
console.log('atlas',keys.length,cells.size,'actors',rows,'layers',covered.length,'sheets',filenames.length)

