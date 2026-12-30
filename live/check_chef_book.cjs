'use strict'
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),vm=require('node:vm')
const root=path.join(__dirname,'../preview')
const {PNG}=require('../tools/.sheets/node_modules/pngjs')
const {states,names,clips,columns,width,height}=require('../preview/ChefKit/chef.json')
const atlas=PNG.sync.read(fs.readFileSync(path.join(root,'ChefKit','chef.png')))
assert.equal(columns*width,atlas.width)
assert.equal(atlas.height%height,0)
const ids=new Set()
function clip(state,kind,from,to=from){
 const c=clips.filter(r=>r.state===state&&r.kind===kind&&r.from===from&&r.to===to)
 assert.equal(c.length,1,JSON.stringify({state,kind,from,to}))
 return c[0].frames
}
assert.equal(states.length,4)
assert.equal(names.length,4)
for(let i=0;i<4;i++)for(let a=0;a<4;a++){
 const still=clip(i,'idle',a)
 assert.equal(still.length,1)
 assert.equal(clip(i,'walk',a).length,16)
 for(let b=0;b<4;b++)if(a!==b){
   const seq=clip(i,'turn',a,b)
   assert.equal(seq[0],still[0])
   assert.equal(seq.at(-1),clip(i,'idle',b)[0])
   assert.deepEqual(seq,clip(i,'turn',b,a).slice().reverse())
 }
 if(i){
   const seq=clip(i,'place',a)
   assert.equal(seq[0],still[0])
   assert.deepEqual(seq,clip(i,'pick',a).slice().reverse())
 }
}
for(const c of clips)for(const id of c.frames){
 if(ids.has(id))continue
 ids.add(id)
 assert(Number.isInteger(id)&&id>=0&&id<columns*atlas.height/height)
 const x=id%columns*width,y=Math.floor(id/columns)*height
 let count=0,hat=0,feet=0
 for(let j=0;j<height;j++)for(let k=0;k<width;k++){
   if(!atlas.data[((y+j)*atlas.width+x+k)*4+3])continue
   assert(k>0&&k<width-1&&j>0&&j<height-1,'clipped '+id)
   count++
   if(j<21)hat++
   if(j>55)feet++
 }
 assert(count>700&&hat>80&&feet>30,'incomplete '+id)
}
// Exercise the offline controls without attaching to a user browser.
const html=fs.readFileSync(path.join(root,'Chef-Book.html'),'utf8')
const script=html.split('<script>')[1].split('</script>')[0]
const nodes={}
const ctx={clearRect(){},drawImage(img,x,y,w,h){assert(x>=0&&y>=0&&x+w<=atlas.width&&y+h<=atlas.height)}}
function make(){
 return {children:[],setAttribute(){},append(...args){this.children.push(...args)},replaceChildren(...args){this.children=args},getContext(){return ctx},toDataURL(){return ''},style:{},set id(value){nodes[value]=this}}
}
const doc={createElement:make,createTextNode:s=>s,getElementById:id=>nodes[id]??(nodes[id]=make())}
const sandbox={document:doc,window:{},performance:{now:()=>0},Image:class{},requestAnimationFrame(){},assert}
vm.runInNewContext(script+`
img.onload()
for(let i=0;i<5;i++){
 by('mode').children[i].onclick()
 for(let j=0;j<by('options').children.length;j++){
  by('options').children[j].onclick()
  for(let k=0;k<4;k++){
   const el=by('cards').children[k]
   if(!el.onclick)continue
   el.onclick()
   assert.equal(state,k)
   by('prev').onclick()
   by('next').onclick()
   assert.equal(by('strip').children.length,seq().length)
   by('strip').children.at(-1).onclick()
   assert.equal(tick,seq().length-1)
  }
 }
}`,sandbox)
console.log('Verified',clips.length,'clips,',ids.size,'uncropped frames and all viewer controls')
