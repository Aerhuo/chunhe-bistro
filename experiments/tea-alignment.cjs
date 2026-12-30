'use strict'
// Registration test. Recompose the intact B layers before placing the original dish.
const {canvas,fs,path,png,assert}=require('../kit/core.cjs')
const {bodyB,headB,dish,get,mapSample}=require('./tea-cast.cjs')
const dir=path.resolve(__dirname,'../preview/CastStudy/Alignment')
fs.mkdirSync(dir,{recursive:true})
function poseAt(p,dx){
 const actor=bodyB(p,null)
 actor.blit(headB(p),1+dx,0)
 if(p===1)actor.blit(dish,29,16)
 const ref=get(1,p)
 if(!dx)assert.deepEqual(actor.a,ref.a)
 assert.deepEqual(actor.a.slice(24*actor.w),ref.a.slice(24*actor.w))
 return actor
}
const sheet=canvas(1504,806)
const {draw,label,rect}=sheet
rect(0,0,1504,806,'#312a32')
label('原 B   /   头部位置',28,40,26,'#fff0d5',true)
label('等候与招呼    5×             餐厅试摆    3×',1474,41,17,'#dbc5b2',false,'right')
for(const dx of [0,1,2,3]){
 const x=22+dx*368
 rect(x,80,356,704,'#faecd6')
 rect(x,80,356,56,'#edd8bb')
 label(dx?'右移 '+dx+' 像素':'原位',x+178,109,23,'#563337',true,'center')
 const poses=[0,1,2].map(p=>poseAt(p,dx))
 for(const [j,p] of [0,2].entries()){
    draw(poses[p],x+10+j*172,153,5)
 }
 const shot=mapSample(1,poses[1]).crop(8,0,116,90)
 draw(shot,x+4,433,3)
 draw(poses[1],x+151,718,1)
 for(const [i,p] of poses.entries())fs.writeFileSync(path.join(dir,'B+'+dx+'-'+['idle','tray','greet'][i]+'.png'),png(p))
}
sheet.save('../CastStudy/Alignment/Compare.png')
