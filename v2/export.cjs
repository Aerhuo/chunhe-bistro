'use strict'
// Export untrimmed cells as well as the packed film. Each animation shares a
// single pivot and grid, so switching frames never changes a sprite's origin.
const fs=require('node:fs')
const path=require('node:path')
const pixels=require('../art/pixels.cjs')
const png=require('../tools/png.cjs')
const {waiter,exposures}=require('./staff.cjs')
const {chef}=require('./chef.cjs')
const {guest}=require('./guests.cjs')
const {cookCell,render,frame}=require('./scene.cjs')
const resource=require('./godot-clips.cjs')

function serveStudy(){
 const w=97,h=84, gap=3
 const d=pixels(4*(w+gap)+gap,4*(h+gap)+gap)
 d.box(0,0,d.w-1,d.h-1,'h1')
 const numbers=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717']
 const drawNumber=(x,y,n)=>Array.from(numbers[n],(row,j)=>{
   for(let col=0;col<3;col++)if(row&(4>>col))d.p(x+col,y+j,'b8')
 })
 for(let i=0;i<16;i++){
   const x=gap+(w+gap)*(i%4),y=gap+(h+gap)*(i>>2)
   const shot=render(frame(14+4.85+(i+.5)/16))
   d.box(x-1,y-1,x+w,y+h,i===10?'t6':'w3')
   d.blit(shot.crop(294,119,w,h),x,y)
   d.rr(x+2,y+2,x+14,y+10,i===10?'g2':'h2')
   drawNumber(x+5,y+4,Math.floor((i+1)/10))
   drawNumber(x+9,y+4,(i+1)%10)
 }
 return png(d,3)
}

module.exports=function exportClips(){
 const clips=[],dir=path.join(__dirname,'godot','clips')
 fs.mkdirSync(dir,{recursive:true})
 function add(actor,name,count,fps,loop,make,events={}){
   const cells=Array.from({length:count},(_,i)=>make(i))
   const {w:width,h:height}=cells[0]
   const file=name+'.png',columns=count===3?3:count%6===0&&count>12?6:4
   const pivot=actor==='chef'?[64,47]:[52,68]
   const d=pixels(width*columns,height*Math.ceil(count/columns))
   cells.forEach((image,i)=>{
     if(image.w!==width||image.h!==height)throw Error('Cell size changed in '+name)
     d.blit(image,i%columns*width,Math.floor(i/columns)*height)
   })
   fs.writeFileSync(path.join(dir,file),png(d))
   clips.push({name,actor,file,width,height,count,columns,pivot,fps:+fps.toFixed(6),loop,events})
 }
 for(const clip of ['walk','carry','return']){
   add('server',clip,16,30,true,step=>waiter({clip,step,empty:clip==='return'}).image)
 }
 const actions=[
    ['serve',1,{release_to_table:10}], ['turn',.54,{}],
    ['collect',1,{take_from_table:6}], ['dock',.82,{release_at_counter:6}],
    ['lift',.82,{take_from_chef:6}]
 ]
 for(const [clip,seconds,events] of actions){
   const n=exposures[clip].length
   add('server',clip,n,n/seconds,false,frame=>waiter({clip,frame,empty:clip==='collect'||clip==='dock'}).image,events)
 }
 add('server','pivot',3,15,false,i=>waiter({clip:'return',rotation:i+1,empty:true}).image)
 add('chef','cook',24,144/11.84,true,chef)
 add('chef','pass',24,24/2.16,false,i=>i<17?cookCell(24+i):chef(24+i),{tray_visible:4,release_to_server:17})
 for(const kind of [1,2,3,4]){
    const eating=kind===1||kind===4,dir=kind<=2?'right':'left'
    add('guest'+kind,(eating?'bite':'tea')+kind,18,12,false,i=>{
      const amount=Math.min(i,17-i)/8
      return guest(kind,dir,-1,eating?amount>=.875:amount===1,true,amount,'',i>=9).image
    })
 }
 const manifest={frameBase:0,order:'row-major',path:'res://clips/',stridePixels:2,clips}
 fs.writeFileSync(path.join(__dirname,'clips.json'),JSON.stringify(manifest,null,2)+'\n')
 fs.writeFileSync(path.join(__dirname,'godot','actions.tres'),resource(manifest))
 fs.writeFileSync(path.join(__dirname,'../preview/Serve-V2.png'),serveStudy())
 console.log('SpriteFrames',clips.length, 'clips,', clips.reduce((s,c)=>s+c.count,0),'cells')
}
