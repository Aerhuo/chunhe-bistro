'use strict'
const fs=require('fs'), path=require('path'), assert=require('assert/strict')
const libs=path.resolve(__dirname,'../tools/.sheets/node_modules')
const {PNG}=require(libs+'/pngjs'),{createCanvas,ImageData}=require(libs+'/@napi-rs/canvas')
const px=require('../art/pixels.cjs'), png=require('../riverside/png.cjs')
const root=path.resolve(__dirname,'../preview/AssetBook')
const out=(file,data)=>{const dest=path.join(root,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,data)}
const raw=fs.readFileSync(path.join(__dirname,'../live/atlas.png')), atlas=PNG.sync.read(raw)
const meta=require('../live/atlas.json'), keys=Object.keys(meta).filter(key=>key!=='_meta')
const cells=new Map(),sprites={}
for(const key of keys){
 const c=meta[key],slot=c.x+','+c.y+','+c.w+','+c.h
 assert(c.x>=0&&c.y>=0&&c.x+c.w<=atlas.width&&c.y+c.h<=atlas.height)
 if(!cells.has(slot)){
   const d=px(c.w,c.h)
   for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++){
     let i=4*((c.y+y)*atlas.width+c.x+x)
     if(atlas.data[i+3]===255)d.a[y*c.w+x]=atlas.data.readUIntBE(i,3)
     else assert.equal(atlas.data[i+3],0)
   }
   cells.set(slot,d)
 }
 sprites[key]=cells.get(slot)
}
function blit(d,key,x=0,y=0,flip=false){
 const c=meta[key];assert(c,key)
 d.blit(sprites[key],x+(flip?1-c.dx-c.w:c.dx),y+c.dy,flip)
}
function renderFrame(keys){
 const d=px(76,64)
 for(const k of keys)blit(d,k,...(/^chefFinish/.test(k)?[-228,-65]:[38,58]))
 return d
}
const P={ink:'#10252B',flat:'#17323A',light:'#F7EDD5',sub:'#A6BEC0',accent:'#FFBE75',mint:'#6AD4BB',line:'#315059'}
const imgCache=new WeakMap()
function canvas(w,h){
 const c=createCanvas(w,h),ctx=c.getContext('2d')
 ctx.imageSmoothingEnabled=false
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function label(t,x,y,size,color=P.light,bold=false,align='left'){
    ctx.font=(bold?'bold ':'')+size+'px "Microsoft YaHei"';ctx.fillStyle=color;ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillText(t,x,y)
 }
 function draw(d,x,y,scale){
    if(!imgCache.has(d)){
      const art=createCanvas(d.w,d.h),u=new Uint8ClampedArray(d.w*d.h*4)
      d.a.forEach((v,i)=>{if(v){u[i*4]=v>>16;u[i*4+1]=(v>>8)&255;u[i*4+2]=v&255;u[i*4+3]=255}})
      art.getContext('2d').putImageData(new ImageData(u,d.w,d.h),0,0);imgCache.set(d,art)
    }
    ctx.drawImage(imgCache.get(d),Math.round(x),Math.round(y),d.w*scale,d.h*scale)
 }
 function title(chapter,title,sub,right){
    rect(0,0,w,h,P.ink);rect(0,0,w,6,P.mint);label('春和小馆    /    '+chapter,38,37,17,P.mint,true)
    label(title,36,82,34,P.light,true);label(sub,38,124,18,P.sub)
    label(right,w-38,76,21,P.accent,true,'right')
 }
 return {rect,label,draw,title,save:file=>out(file,c.toBuffer('image/png')),ctx}
}
const range=(n,s=0)=>Array.from({length:n},(_,i)=>s+i)
const actors=[]
function actor(id,name,note){const a={id,name,note,clips:[]};actors.push(a)
 return (name,n,keys,start=0)=>a.clips.push({name,frames:range(n,start).map(i=>({i,keys:[keys(i)].flat()}))})}
let add=actor('chef','厨师','角色、炒锅和火苗同帧绘制，按灶台对齐。')
add('看单待机',8,n=>'chefIdle'+n);add('翻炒颠锅',24,n=>'chef'+n);add('收锅装盘',12,n=>'chefFinish'+n)
add=actor('server','服务员','碗盘单独挂在手部定位点。上菜时使用前臂遮挡层，收盘反向播放。')
for(const [id,name,n] of [['walk','空手正行',8],['back','空手背行',8],['carry','端菜正行',8],['backCarry','端菜背行',8],['turn','空手转身',6],['pivot','端菜转身',12],['rotate','转向后方',4],['rotateFull','持碗转背',4],['counterServe','柜台交接',16],['tableServe','桌边交接',16],['reach','前臂遮挡',12]])add(name,n,i=>'s0_'+id+'_'+i,id==='reach'?2:0)
const names=['蓝衣青年','红衣姑娘','青衣长者','绿衣青年','紫衣姑娘','褐衣长者']
for(let k=0;k<6;k++){
 const id='g'+k
 add=actor(id,names[k],(k<3?'基础造型':'沿用 '+names[k-3]+' 的轮廓，调整衣发配色')+'。坐姿按身体和前手两层组合。')
 add('正向走路',17,n=>id+'_walk_'+n,-1);add('背向走路',17,n=>id+'_back_'+n,-1)
 for(const [i,n] of ['夹面','蛋包饭','饮茶','小笼包'].entries())add(n,26,j=>[id+'_'+i+'_body_'+j,id+'_'+i+'_hand_'+j],-2)
}
module.exports={assert,fs,path,libs,root,out,raw,meta,keys,cells,sprites,px,png,blit,renderFrame,P,canvas,range,actors}

