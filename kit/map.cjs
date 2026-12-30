'use strict'
const {px,png,fs,path,root,out,assert,meta,keys,blit,sprites,P,canvas}=require('./core.cjs')
const trace=require('./draws.json')
const groups=Object.assign({},...['garden','house','props','kitchen'].map(k=>require('./'+k+'.cjs')()))
const art={},objects=[],checks={},blobs=new Map(),assets={},layers={},rawPixels=new Map()
function trim(d){
 let left=d.w,top=d.h,r=-1,b=-1
 d.a.forEach((v,i)=>{if(v){const x=i%d.w,y=(i/d.w)|0;left=Math.min(x,left);top=Math.min(y,top);r=Math.max(x,r);b=Math.max(y,b)}})
 assert(r>=0);return {piece:d.crop(left,top,r-left+1,b-top+1),left,top}
}
function countDiff(a,b){return a.a.reduce((s,c,i)=>s+(c!==b.a[i]),0)}
for(const [group,parts] of Object.entries(groups)){
 const {w,h}=parts[0].d,reference=px(w,h),composite=px(w,h),origin=w===128?64:0
 blit(reference,group,origin,origin)
 for(const p of parts){
   const {left,top,piece}=trim(p.d)
   assert(!art[p.id],p.id)
   if(p.kind==='tile')assert.equal(piece.a.filter(Boolean).length,1024)
   art[p.id]={piece,x:left-origin,y:top-origin}
   composite.blit(piece,left,top)
 }
 checks[group]={layers:parts.length,differentPixels:countDiff(reference,composite)}
 assert.equal(checks[group].differentPixels,0,group)
}
const mapFilter=k=>!(/^(chef|g\d_|s\d_|food|steam|tip|shadow|saucer)/.test(k))
const original=trace.frames[200].filter(([k])=>mapFilter(k))
const old=px(512,336)
let seq=0
function add(id,label,group,kind,piece,x,y,flip,src){
 const {w,h}=piece,blob=png(piece),code=blob.toString('base64')
 if(!blobs.has(code))blobs.set(code,id)
 const key=blobs.get(code), file='textures/'+key+'.png'
 if(!assets[key]){
    assets[key]={file,w,h,name:label,kind}
    rawPixels.set(key,piece)
    out('MapKit/'+file,blob)
 }
 const obj={id,name:label.replace(/^(调料瓶|调料罐|青菜|番茄)\d+$/,'$1'),group,kind,source:src,texture:key,x,y,flip:Boolean(flip),order:seq++}
 assert(!objects.find(o=>o.id===id),id)
 objects.push(obj)
 ;(layers[group]??=[]).push(id)
}
const copies={},nature={cat:'橘猫',lamp:'福字灯笼',bamboo:'竹盆栽',orange:'金桔树',flowers:'插花瓶',fish:'锦鲤',glint:'水波'}
for(const cmd of original){
 const [group,x,y,flip]=cmd
 blit(old,...cmd)
 if(groups[group]){
   for(const p of groups[group]){
      const a=art[p.id]
      add(p.id,p.name,group,p.kind,a.piece,x+(flip?1-a.x-a.piece.w:a.x),y+a.y,flip,group)
   }
 }else{
   const family=group.replace(/\d+$/,''),c=meta[group],n=copies[family]=(copies[family]||0)+1
   assert(nature[family],group)
   add('a_'+family+n,nature[family]+(n>1?' '+n:''),family,'prop',sprites[group],x+(flip?1-c.dx-c.w:c.dx),y+c.dy,flip,group)
 }
}
function render(os=objects){
 const d=px(512,336)
 for(const o of os)d.blit(rawPixels.get(o.texture),o.x,o.y,o.flip)
 return d
}
const full=render()
assert.equal(countDiff(old,full),0)
const blank=render(objects.filter(o=>o.kind!=='prop'||o.id.startsWith('h_post')||o.id.startsWith('h_roof')||o.id.startsWith('h_rail')||o.id.startsWith('h_bridge')||o.id==='w_layer_004'||o.id==='w_layer_002'||o.id==='w_layer_003'))
const clear=render(objects.filter(o=>o.kind==='tile'||o.id==='h_foundation'||o.id==='h_bridge'||o.id==='h_kitchen_tiles'||o.group==='walls'||o.group.startsWith('rail')||o.group.startsWith('pier')&&o.id!=='h_flag'||o.group==='garden'))
const noDecor=render(objects.filter(o=>o.kind!=='prop'||o.group==='garden'||o.group==='walls'||o.group.startsWith('rail')||o.group.startsWith('pier')&&o.id!=='h_flag'||/t_(stool|seat)/.test(o.id)))
const reused=objects.slice()
for(const [id,x,y] of [['a_flowers1',175,194],['a_flowers1',355,194],['a_lamp1',144,82],['a_lamp1',390,90]]){
 const ref=objects.find(o=>o.id===id),tex=assets[ref.texture]
 reused.push({...ref,x:x-Math.floor(tex.w/2),y:id.startsWith('a_lamp')?y:y-tex.h+1})
}
const demo=render(reused)
out('Map.png',png(full,3));out('Empty.png',png(clear,3));out('Furniture.png',png(noDecor,3));out('Reuse.png',png(demo,3))
out('SceneBase.png',png(blank,3))
const live=px(512,336)
trace.frames[200].forEach(cmd=>blit(live,...cmd))
out('Frame0200.png',png(live,3))
const kit={version:1,width:512,height:336,units:'screen pixels, top-left, flip within bounding box',sourceFrame:200,assets,objects}
out('MapKit/layout.json',JSON.stringify(kit,null,2))
out('audit.json',JSON.stringify({simulation:{fps:25,frames:trace.frames.length,usedReferences:Object.keys(trace.uses).length,uses:trace.uses},reconstruction:checks,map:{objects:objects.length,uniqueTextures:Object.keys(assets).length,differentPixels:countDiff(old,full),tiles:49}},null,2))
out('MapKit/project.godot',`config_version=5
[application]
config/name="春和小馆 · 拼装素材室"
run/main_scene="res://Room.tscn"
[display]
window/size/viewport_width=512
window/size/viewport_height=336
window/size/window_width_override=1024
window/size/window_height_override=672
window/stretch/mode="viewport"
[rendering]
renderer/rendering_method="gl_compatibility"
textures/canvas_textures/default_texture_filter=0
`)
const texIds=Object.keys(assets)
const scene=['[gd_scene load_steps='+(texIds.length+1)+' format=3]','']
for(const [i,id] of texIds.entries())scene.push('[ext_resource type="Texture2D" path="res://'+assets[id].file+'" id="'+(i+1)+'"]')
scene.push('','[node name="Room" type="Node2D"]')
for(const o of objects){
 scene.push('','[node name="'+o.id+'" type="Sprite2D" parent="."]','position = Vector2('+o.x+', '+o.y+')','texture = ExtResource("'+(texIds.indexOf(o.texture)+1)+'")','centered = false','metadata/label = "'+o.name+'"')
 if(o.flip)scene.push('flip_h = true')
}
out('MapKit/Room.tscn',scene.join('\n')+'\n')
function panel(){
 const {title,rect,label,draw,save}=canvas(1656,1335)
 title('独立地图包     /     02','河畔小馆 · 从空场到陈设','同一机位，关闭全部人物。最后一格复用已有的花瓶与灯笼。',objects.length+' 个摆放实例')
 const shots=[[clear,'01   建筑和水岸','49 块地板  /  侧墙  /  栈桥'],[noDecor,'02   放置家具','柜体  /  三张餐桌  /  六把凳子'],[full,'03   原场景陈设','与旧图集的无人场景逐像素一致'],[demo,'04   原物件复用','新增两只花瓶和两盏灯笼']]
 for(const [i,[d,t,n]] of shots.entries()){
   const x=36+(i%2)*805,y=161+Math.floor(i/2)*580
   rect(x,y,780,563,P.flat);label(t,x+16,y+29,21,P.light,true);label(n,x+766,y+29,16,P.mint,false,'right')
   draw(d,x+6,y+53,1.5)
 }
 save('Assembly.png')
}
function board(file,name,os,cols=7,w=1552){
 let cw=Math.floor((w-64)/cols),ch=158
 const {title,rect,label,draw,save}=canvas(w,182+Math.ceil(os.length/cols)*ch)
 title('独立地图包     /     物件索引',name,'每格对应一件可单独摆放的素材。尺寸按格放大，实际像素见清单。',os.length+' 件')
 for(const [i,o] of os.entries()){
    const d=rawPixels.get(o.texture),x=32+(i%cols)*cw,y=154+Math.floor(i/cols)*ch
    rect(x,y,cw-4,ch-4,P.flat)
    let ratio=Math.min((cw-22)/d.w,91/d.h,6),scale=ratio<1?ratio:Math.floor(ratio)
    draw(d,x+(cw-4-d.w*scale)/2,y+7+(91-d.h*scale)/2,scale)
    label(o.name,x+(cw-4)/2,y+114,17,P.light,true,'center')
    label(o.id,x+(cw-4)/2,y+137,13,P.sub,false,'center')
 }
 save(file+'.png')
}
panel()
const sections={'Kitchen':['后厨 · 独立摆件',o=>['pass','back'].includes(o.group)],'Dining':['餐区 · 家具与桌面',o=>/^(t_|a_(cat|flowers|bamboo|orange|lamp))/.test(o.id)],'House':['建筑 · 墙面与栈桥',o=>o.id.startsWith('h_')&&o.kind!=='tile'],'Floor':['地面 · 7 × 7 拼块',o=>o.kind==='tile'],'Water':['庭院 · 水岸与植物',o=>/^(w_|a_(fish|glint))/.test(o.id)]}
for(const [file,[name,test]] of Object.entries(sections))board(file,name,objects.filter(test))
assert.equal(Object.values(sections).reduce((n,[_,test])=>n+objects.filter(test).length,0),objects.length)
const pick=['k_jar_20','k_tin_91','k_tool_51','k_tool_66','k_board','k_knife','k_steamer','t_case','t_cloth','k_crate','k_veg_111','k_stack_e','k_towel','k_hob','t_top0','t_legs0','t_stool0','t_linen0','t_side0','t_cup0','a_cat1','h_noren','h_flag','a_bamboo1','a_orange1','a_flowers1','a_lamp1','a_fish1']
board('Objects','桌面、厨具与陈设',pick.map(id=>objects.find(o=>o.id===id)))
console.log('map',objects.length,'placed',texIds.length,'textures',Object.keys(groups).length,'groups, exact match')

