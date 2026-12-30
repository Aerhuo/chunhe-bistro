'use strict'
const {fs,path,root,libs,assert}=require('./core.cjs')
const {JSDOM}=require(libs+'/jsdom'),{createCanvas,Image}=require(libs+'/@napi-rs/canvas')
const {PNG}=require(libs+'/pngjs')
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
const doc=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true}),w=doc.window
const $=id=>w.document.getElementById(id),can=w.HTMLCanvasElement.prototype
can.getContext=function(){
 if(!this.surface){
   this.surface=createCanvas(this.width,this.height)
   const c=this.surface.getContext('2d'),draw=c.drawImage.bind(c)
   c.drawImage=(s,...args)=>draw(s.surface||s,...args)
 }
 return this.surface.getContext('2d')
}
can.toDataURL=function(){return this.surface.toDataURL()}
w.Image=Image
function match(e,file){
 const img=PNG.sync.read(fs.readFileSync(path.join(root,file)))
 const d=e.getContext('2d').getImageData(0,0,512,336).data
 let n=0
 for(let y=0;y<336;y++)for(let x=0;x<512;x++){
    const i=4*(y*512+x),j=4*(y*3*1536+3*x)
    if(d[i]!==img.data[j]||d[i+1]!==img.data[j+1]||d[i+2]!==img.data[j+2])n++
 }
 assert.equal(n,0,file)
}
async function test(){
 const script=w.document.scripts[1].textContent.split('init().catch')[0]
 await w.eval(script+'\ninit()')
 match($('map'),'Map.png');match($('film'),'Frame0200.png')
 assert.equal($('roster').children.length,8)
 for(let i=0;i<8;i++){
    $('roster').children[i].click()
    assert.equal(w.document.querySelectorAll('.strip button').length,i===0?44:i===1?102:122)
    $('next').click();$('prev').click()
    if(i>1){$('passes').children[1].click();$('passes').children[2].click()}
 }
 $('nav').children[1].click();assert(!$('mapkit').hidden)
 $('demo').click();match($('map'),'Reuse.png')
 $('empty').click();match($('map'),'Empty.png')
 $('furnish').click();match($('map'),'Furniture.png')
 $('complete').click();$('visibility').click();$('undo').click();$('copy').click()
 $('map').getBoundingClientRect=()=>({left:0,top:0,width:512,height:336})
 $('map').onpointerdown({clientX:145,clientY:209})
 assert($('maptitle').textContent.includes('226'))
 $('nav').children[2].click();$('range').value='2174';$('range').oninput()
 $('less').click();$('more').click();$('calls').children[0].click()
 $('nav').children[3].click();$('search').value='s0_reach_';$('search').oninput();assert.equal($('all').children.length,12)
 console.log('Offline book OK: 8 actors, pose controls, 5 exact composites, duplicate + undo, timeline, atlas filters')
 w.close()
}
test().catch(e=>{console.error(e);process.exit(1)})

