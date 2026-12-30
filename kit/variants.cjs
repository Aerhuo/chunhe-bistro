'use strict'
const {fs,path,libs,root,assert,px,meta,sprites,png,canvas,P}=require('./core.cjs')
const {rng,iso}=require('../riverside/iso.cjs'),art=require('./season-art.cjs')
const garden=require('./tea-garden.cjs'),retouch=require('./retouch.cjs')
const house=require('./tea-house.cjs')
const {rest}=require('./tea-service.cjs')
const {PNG}=require(libs+'/pngjs')
const kit=require('../preview/AssetBook/MapKit/layout.json'), index=Object.fromEntries(kit.objects.map(o=>[o.id,o]))
const dir=path.resolve(root,'../FourRooms')
const draft=process.argv.includes('--draft')
const save=(f,d)=>{const p=path.join(dir,f);if(fs.existsSync(p)&&fs.readFileSync(p).equals(Buffer.from(d)))return;fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,d)}
const originals={}
for(let [name,item] of Object.entries(kit.assets)){
 const im=PNG.sync.read(fs.readFileSync(path.join(root,'MapKit',item.file))),d=px(im.width,im.height)
 for(let i=0;i<d.a.length;i++)if(im.data[i*4+3])d.a[i]=im.data.readUIntBE(i*4,3)
 originals[name]=d
}
const settings={
 A:['樱下茶庭','开放庭院 · 纸伞散座','逆时针沿岸布置三组茶席，后厨移到左侧。'],
 B:['萤火夜食','深夜面屋 · 临台小坐','中间设出餐台，食客临台而坐，两侧另留散桌。'],
 C:['枫桥家宴','秋日会席 · 四桌长宴','四张方桌拼成长席，保留前后两条走道。'],
 D:['雪见暖阁','冬日暖锅 · 隔扇雅座','隔扇分出两处暖锅席，临窗设候客区。']
}
const greens='173f45 1e5350 276858 307c55 439758 58ae59 79c35c a0d75e c1e478 e4f68f'
const pink='683c53 914d5a be5862 e57472 f18e77 ffa07f ffbd93 ffd6a6 ffe2ae fff0bc'
const waters='185565 1f6974 217d87 27979c 36a6a5 4eb7aa 65ccbb 8bdcc4 a6f0d6 e3ffe2'
const leaves={
 A:'183849 204954 265e54 38765c 4a905f 65a161 8cbb65 b4d075 dce698 ffeeb6',
 B:'111a35 15213d 162d4c 153b52 174859 215e68 2b7776 459785 66c99a abdfab',
 C:'422b42 693840 834034 a9452d cc5529 e97730 f79935 ffba4d ffe481 fff1a9',
 D:'294068 3b5681 587aa0 7293b2 91afc8 b6d9e5 d3ecf3 e1f6f4 f3fff9 fffefa'
}
const river={
 A:'245866 296d79 29808d 28979c 34acb1 50c2b8 79d7c4 8ddccd abeee4 ecfff1',
 B:'111531 121c3a 152540 193052 1d4068 215379 286990 44899f 65b3b9 8ed3df',
 C:'293951 314765 335973 3a7389 498697 56a3aa 72b9b2 95cdc3 b6ddd4 ffe2ac',
 D:'233659 2a496e 335784 42719c 528eb4 75adcb 93c6d8 addde5 d0f0f2 f0ffff'
}
const spring='864056 a44864 ca5b72 e7768d f691a1 ffa4b2 ffc4c8 ffd7d5 ffe3d6 fff1dc'
const colors=s=>s.split(' ').map(v=>parseInt(v,16))
const mix=(c,f)=>{let rgb=f(c>>16,(c>>8)&255,c&255);return rgb.reduce((t,v)=>256*t+Math.max(1,Math.min(255,Math.round(v))),0)}
function pal(a,b){return new Map(colors(a).map((v,i)=>[v,colors(b)[i]]))}
const scenes={},emptyScenes={},texs=new Map(),projectAssets={}
// Keep existing resource paths stable when a new prop is inserted in a scene.
const previous=new Map()
for(const name of Object.keys(settings)){
 const file=path.join(dir,'Godot',name+'.json')
 if(fs.existsSync(file))for(const o of JSON.parse(fs.readFileSync(file,'utf8')).objects){
   const id=name+'_'+o.source
   if(!previous.has(id))previous.set(id,new Set())
   if(o.texture.startsWith(name+'_'))previous.get(id).add(o.texture)
 }
}
function make(version){
 const list=[],R=rng(311+version.charCodeAt(0)),b=version==='B',w=version==='D',a=version==='A',fall=version==='C'
 const leaf=pal(greens,leaves[version]),water=pal(waters,river[version])
 const rose=pal(pink,a?spring:b?'211e43 312854 463065 54376c 714575 945981 b47083 d98f9b ebb6b3 ffe6c8':w?leaves.D:'67303a 813431 a43726 c24626 e45d20 f37924 fda62e ffcc42 ffe27d fff2b1')
 const blossom=pal(greens,spring),roof=pal('294856 24343f 252c3a 3c8180 336368 315763 6ca899 4a9286 488385 264656 1d3c4b','6287a1 305176 233454 d3ebf0 89b3c8 708ead fffff1 e0f2f2 accfdb 7ea3bd 445d7a')
 const cache=new WeakMap()
 function recolor(d,tone){
  if(!cache.has(d))cache.set(d,{})
  let memo=cache.get(d)
  if(memo[tone])return memo[tone]
  const dest=px(d.w,d.h),colors=new Map()
  d.a.forEach((c,i)=>{
   if(!c)return
   if(!colors.has(c)){
    let v=c
    if(tone==='plant'||tone==='pink'||tone==='lake'){
      v=water.get(c)??rose.get(c)??(tone==='pink'?blossom:leaf).get(c)??(b?mix(c,(r,g,h)=>[r*.42+2,g*.45+6,h*.62+27]):w?mix(c,(r,g,h)=>[r*.79+23,g*.9+13,h*1.04+14]):c)
    }else if(w&&tone==='eaves')v=roof.get(c)??c
    else if(tone==='neutral')v=c
    else if(tone==='illum')v=mix(c,(r,g,h)=>[r*1.13+5,g*1.06+1,h*.9+5])
    else if(b){
      if(tone==='outer'||tone==='eaves')v=mix(c,(r,g,h)=>[r*.38+12,g*.36+8,h*.64+32])
      else if(tone==='floor')v=mix(c,(r,g,h)=>[r*.7+9,g*.51+9,h*.7+24])
      else if(tone==='wood')v=mix(c,(r,g,h)=>[r*.76+10,g*.57+6,h*.6+27])
      else v=mix(c,(r,g,h)=>[r*.98+3,g*.87+1,h*.9+10])
    }else if(fall){
      if(tone==='floor')v=mix(c,(r,g,h)=>[r*.86+11,g*.74+6,h*.73+4])
      else v=mix(c,(r,g,h)=>[r*1.02+2,g*.92,h*.88+5])
    }else if(w&&tone==='outer')v=mix(c,(r,g,h)=>[r*.62+8,g*.72+13,h*.92+35])
    else if(w&&tone==='floor')v=mix(c,(r,g,h)=>[r*.82+2,g*.75+9,h*.8+22])
    else if(a&&tone==='floor')v=mix(c,(r,g,h)=>[r*.97+3,g*1.08+2,h*1.19+5])
    colors.set(c,v)
   }
   dest.a[i]=colors.get(c)
  })
  memo[tone]=dest;return dest
 }
 let zone='岸景',acting=false
 function put(key,d,x,y,flip=false,tone='prop',actor=acting){
   const source=a?house.repaint(key,retouch(key,d)):retouch(key,d)
   const image=recolor(source,tone)
   if(source.alpha)image.alpha=source.alpha
   x=Math.round(x);y=Math.round(y)
   assert(x>=0&&y>=0&&x+d.w<=512&&y+d.h<=336,[key,x,y,d.w,d.h].join('/'))
   const hash=image.w+':'+Buffer.from(image.a.buffer).toString('base64')+(image.alpha?':'+Buffer.from(image.alpha).toString('base64'):'')
   if(!texs.has(hash)){
     const id=version+'_'+key
     let tex=[...(previous.get(id)||[])].find(t=>!projectAssets[t])||id
     for(let i=1;projectAssets[tex];i++)tex=id+'_'+i
     texs.set(hash,tex);projectAssets[tex]=image
   }
   const tex=texs.get(hash)
   const obj={id:'obj_'+list.length+'_'+key,source:key,texture:tex,x,y,flip:!!flip,group:zone,actor}
   list.push(obj);return obj
 }
 const orig=id=>originals[index[id].texture]
 function origPut(id,x,y,flip=false,tone='prop',actor=acting){
   return put(id,orig(id),x,y,flip,tone,actor)
 }
 function piece(id,mirror=false,dx=0,dy=0,tone='wood'){
   const o=index[id]
   return origPut(id,(mirror?512-o.x-orig(id).w:o.x)+dx,o.y+dy,!!o.flip!==mirror,tone)
 }
 function sprite(key,x,y,flip=false,tone='prop',act=acting){
   const c=meta[key];return put(key,sprites[key],x+(flip?1-c.dx-c.w:c.dx),y+c.dy,flip,tone,act)
 }
 function center(id,x,y,flip=false,tone='prop'){
   const d=orig(id);return origPut(id,x-Math.floor(d.w/2),y+1-d.h,flip,tone)
 }
 function block(name,d,x,y,tone='prop',flip=false){put(name,d,x-Math.floor(d.w/2),y-d.h+1,flip,tone)}
 function lantern(x,y,kind=0){put('festival_'+kind,art.lantern(kind),x-8,y,false,'illum')}
 function lamp(x,y,k=0){sprite('lamp'+k,x,y,false,'illum')}
 function plant(id,x,y){
   center('h_shade0',x+1,y+3,false,'floor');sprite(id,x,y)
 }
 const spot=(u,v,z=0)=>[256+u-v,80+Math.floor((u+v)/2)-z]
 function mat(u,v,W,L,col){const [x,y]=spot(u,v);put('mat_'+col,art.rug(W,L,col),x-L-1,y-1,false,'prop')}
 function fence(u,v,len,h,side=false,type='fence'){
   const [x,y]=spot(u,v),s=art.stand(len,h,type)
   put(type,s,x-(side?s.w-7:6),y-h-2,side,'wood')
 }
 function staff(x,y,flip=false,food=0){
   const pose='s0_carry_1',s=meta[pose].grip
   sprite('shadow',x,y,false,'floor',true);sprite(pose,x,y,flip,'prop',true)
   const bx=x+(flip?-s[0]:s[0]),by=y+s[1]
   sprite('steam5',bx,by-11,false,'prop',true);sprite('food'+food+'_2',bx,by,false,'prop',true)
 }
 function meal(x,y,k,mirror,food,pose=6){
   const m=mirror?1:-1,bx=x+m*18,by=y-12,hand=food===2?3:food
   sprite('saucer',bx,by,false,'prop',true)
   if(food!==1)sprite('steam18',bx,by-10,false,'prop',true)
   sprite('food'+food+'_2',bx,by,false,'prop',true)
   sprite('g'+k+'_'+hand+'_hand_'+pose,x,y,mirror,'prop',true)
 }
 function table(x,y,k=-1,style=0,flip=false,food=0,hot=false,pose=7,extra=true){
   const id=style%3,ox=[160,371,263][id],oy=[216,216,258][id],rev=(id===0)!==flip
   const part=s=>piece('t_'+s+id,rev,x-(rev?511-ox:ox),y-oy,'prop')
   const gx=x+(flip?-5:6),gy=y-13,action=hot?2:food===2?3:food
   if(a)put('t_shadow'+id,house.penumbra('table'),x-39,y-20,false,'neutral')
   else part('shadow')
   part('stool');part('legs')
   if(k>=0){
     sprite('shadow',gx,gy,false,'floor',true)
     sprite('g'+k+'_'+action+'_body_'+pose,gx,gy,flip,'prop',true)
   }
   part('top');part('linen')
     if(!hot){
       part('side')
       if(a){
         const mug='t_cup'+id
         put(mug,orig(mug),gx+(flip?1-rest.dx-orig(mug).w:rest.dx),gy+rest.dy,flip)
       }else part('cup')
     }
   else{
     block('copper_soup',art.hotpot(),x,y-9);sprite('steam13',x-4,y-30);sprite('steam2',x+6,y-33)
     if(k>=0)sprite('g'+k+'_2_hand_'+pose,gx,gy,flip,'prop',true)
   }
   if(k>=0&&!hot)meal(gx,gy,k,flip,food,pose)
   if(k===-1&&!hot)sprite('vase',x+(flip?13:-13),y-21)
   if(extra)part('seat')
 }
 function kitchen(mirror=false,dx=0,dy=0,withWall=true,chef=10){
   if(withWall)for(const o of kit.objects.filter(o=>o.group==='back'))piece(o.id,mirror,dx,dy,'prop')
   for(const o of kit.objects.filter(o=>o.group==='pass'))piece(o.id,mirror,dx,dy,'prop')
   const key='chef'+chef,c=meta[key], [fx,fy]=require('../riverside/kitchen.cjs').stoveFoot
   put(key,sprites[key],(mirror?512-fx-c.dx-c.w:fx+c.dx)+dx,fy+c.dy+dy,mirror,'prop',true)
   sprite('steam9',(mirror?262:250)+dx,99+dy,false,'prop',true)
   sprite('steam17',(mirror?168:344)+dx,140+dy)
 }
 function sideboard(mirror=false,dx=0,dy=0){
   for(const id of ['t_case','t_cloth','t_stack0','t_stack1','a_cat1','a_flowers1'])piece(id,mirror,dx,dy,'prop')
 }
 function floor(mirror=false,tiles=true){
   zone='地面'
   piece('h_foundation',false,0,0,'outer')
   for(const o of kit.objects.filter(o=>o.kind==='tile'))piece(o.id,mirror,0,0,'floor')
   piece('h_bridge',false,0,0,'outer')
   if(tiles)piece('h_kitchen_tiles',mirror,0,0,'floor')
   piece('h_bridge_back',false,0,0,'outer')
   piece('h_flag')
 }
 function shell(mirror=false,open=false){
   zone='房屋'
   for(const o of kit.objects.filter(o=>o.group==='walls')){
     if(open&&['h_left','h_skirt','h_window','h_frame','h_awning','h_post_0_217','h_post_1_23','h_post_1_203','h_roof_left'].includes(o.id))continue
     if(w&&o.id==='h_awning')continue
     piece(o.id,mirror,0,0,o.id.includes('roof')?'eaves':'wood')
   }
 }
 function finish(){
   zone='临水围栏'
   for(const id of ['h_rail_long','h_rail_short','h_rail_side','h_bridge_front'])piece(id,false,0,0,'outer')
 }
 function surroundings(){
   for(const o of kit.objects.filter(o=>['garden','fish','glint'].includes(o.group))){
      const num=Number(o.id.split('_').at(-1))
      if(a){
        if(o.id==='w_01_water'){put(o.id,garden.pond(),0,0,false,'neutral');continue}
        if(num>=5&&num<=28)continue
        if(num===29){
          function crop(name,d,x,y,flip=false){
            const a=Math.max(0,-x),b=Math.max(0,-y)
            const width=Math.min(d.w,512-x)-a
            const patch=d.crop(flip?d.w-a-width:a,b,width,d.h-b)
            put(name,patch,x+a,y+b,flip,'neutral')
          }
          for(const [x,y,seed,flip] of [[148,78,19,false],[304,51,51,true],[395,91,37,false],[26,135,12,false],[483,131,74,true]]){
            crop('cherry_'+seed,garden.cherry(seed,seed===37||seed===19),x-81,y-109,flip)
          }
          for(const [x,y,seed] of [[-30,107,1],[10,86,2],[55,62,3],[101,38,2],[146,21,1],[205,-11,3],[241,-7,1],[270,10,3],[296,20,2],[336,44,1],[378,63,3],[422,82,2],[471,106,1]]){
            crop('azalea_'+seed,garden.shrub(seed),x,y)
          }
        }
      }
      if(w&&num>=36&&num<=52)continue
      if(!a&&num>=18&&num<=23&&b)continue
      piece(o.id,false,0,0,o.group==='garden'?'plant':o.group==='fish'?'prop':'lake')
   }
 }
 surroundings()


 if(a){
   floor(true)
   put('shade_kitchen',house.kitchenShadow(),146,127,false,'neutral')
   put('shade_wagasa',house.penumbra('parasol'),325,147,false,'neutral')
   put('shade_wagasa',house.penumbra('parasol'),103,173,false,'neutral')
   shell(true,true)
   zone='花庭'
   fence(8,4,103,18);fence(111,4,106,18)
   for(const [id,x,y] of [['planter',299,118],['planter',331,135],['orange',417,173],['bamboo',450,190]])plant(id,x,y)
   zone='茶房';kitchen(true,0,0,true,8)
   lamp(61,122,1);lamp(226,42,4)
   plant('orange',70,200);plant('bamboo',102,211)
   zone='东席'
   block('umbrella_red',art.parasol(1),372,179)
   table(336,194,1,0,false,2,false,10)
   block('cat_cushion',house.futon(),405,209)
   center('a_cat1',405,204)
   zone='西席'
   block('umbrella_gold',art.parasol(0),138,207)
   table(190,224,0,1,true,0,false,6)
   zone='过道'
   staff(249,205,false,2)
   zone='临水茶席'
   table(277,260,2,2,false,1,false,8,false)
   plant('planter',330,254)
   finish()
 }else if(b){
   floor(false,false)
   zone='灯棚'
   fence(4,3,108,18);fence(113,3,104,18);fence(3,6,108,18,true);fence(3,115,100,18,true)
   for(const id of ['h_post_0_0','h_post_0_217','h_post_217_0','h_post_1_23','h_post_1_203','h_post_158_0'])piece(id,false,0,0,'outer')
   for(const id of ['h_roof_left','h_roof_right'])piece(id,false,0,0,'eaves')
   for(let i=0;i<5;i++){
      const x=80+33*i,y=149-Math.round((x-44)/2)
      put('teal_curtain',art.banner(1),x,y-13,true,'prop')
   }
   for(const o of kit.objects.filter(o=>o.group==='back'))piece(o.id,false,0,0,'wood')
   plant('bamboo',444,186)
   zone='屋台'
   sideboard(false,-16,2)
   kitchen(false,-6,26,false,10)
   for(let i=0;i<4;i++){
     const x=195+i*40,y=184+i*20
     sprite('bench1',x,y)
     if(i===0||i===2){
       const key='g'+(i?1:0)+'_back_-1',c=meta[key],d=retouch(key,sprites[key])
       const seated=d.crop(0,0,d.w,d.h-13)
       seated.el(-c.dx,seated.h-3,9,3,'29253d')
       seated.bars('4c3b4a',-c.dx-6,seated.h-4,-c.dx+6)
       sprite('shadow',x,y,false,'floor',true)
       put(key+'_seated',seated,x+c.dx,y+c.dy-3,false,'prop',true)
       if(i===2)sprite('food0_2',306,178,false,'prop',true)
     }
   }
   zone='灯串'
   for(const [mx,my,width,drop] of [[42,137,205,10],[261,27,206,10]]){
     const start=mx===42?0:1,delta=start?105:-108
     const d=px(width,Math.abs(delta)+drop+3)
     for(let i=0;i<width;i++){
       const t=i/(width-1),y=Math.round((delta<0?-delta:0)+t*delta+4*drop*t*(1-t))
       d.p(i,y,'341d31');d.p(i,y+1,'6b403c')
       if(i%7===4)d.p(i,y+1,'ac6655')
     }
     put('cord',d,mx,my+(delta<0?delta:0),false,'neutral')
     for(let i=0;i<5;i++){
       const t=(i+.5)/6,x=Math.round(t*(width-1)),y=Math.round(my+t*delta+4*drop*t*(1-t))
       lantern(mx+x,y,(i+start)%2)
     }
   }
   lamp(39,137,3);lamp(469,133,4)
   zone='夜宵散桌'
   table(135,209,4,1,true,0,false,7,false)
   table(397,201,2,1,false,0,false,10,false)
   staff(209,244,true,1)
   plant('planter',278,272)
   plant('orange',70,198);plant('orange',358,236)
   finish()
 }else if(fall){
   floor()
   shell()
   zone='秋宴'
   mat(17,96,186,86,1)
   for(let [x,y] of [[65,117],[135,82],[208,45]])put('red_banner',art.banner(0),x,y,true)
   sideboard(false,-16,8)
   kitchen(false,0,0,true,11)
   plant('orange',72,201);plant('orange',438,198)
   for(let [x,y] of [[46,136],[111,99],[182,64],[450,126],[396,98]])lamp(x,y,2)
   zone='传菜道'
   staff(337,204,true,1)
   zone='长宴'
   for(let n=0;n<4;n++){
     const [x,y]=spot(54+n*36,144),k=[1,2,0,4][n],dish=[2,0,1,2][n],pose=[11,4,9,7][n],gx=x+17,gy=y-17
     const add=(s)=>piece('t_'+s+'1',false,x-371,y-216,'prop')
     add('shadow');sprite('bench1',x+25,y-14)
     add('legs')
     sprite('shadow',gx,gy,false,'floor',true)
     sprite('g'+k+'_'+(dish===2?3:dish)+'_body_'+pose,gx,gy,false,'prop',true)
     add('top');add('linen')
     meal(gx,gy,k,false,dish,pose)
     center('t_cup1',x-13,y-16)
     if(n===1||n===3)center('t_side1',x+15,y-17)
     else sprite('food1_2',x+14,y-17,false,'prop',true)
     if(n%2===0)sprite('bench1',x-27,y+13)
   }
   zone='点心席'
   table(390,201,-1,1,false,0,false,7,false)
   plant('bamboo',366,235)
   plant('planter',117,214)
   finish()
 }else{
   floor();shell()
   zone='雪窗'
   for(let i=0;i<3;i++)fence(7,34+52*i,50,43,true,'divider')
   for(let x of [68,125,179,225])lantern(x,45+Math.round((225-x)*.5),1)
   kitchen(false,0,0,true,6)
   plant('bamboo',430,201)
   zone='候客间'
   sideboard(false,0,0);plant('bamboo',91,199)
   mat(36,144,76,63,2);mat(144,85,62,87,2)
   fence(30,136,88,42,false,'divider')
   fence(134,104,68,43,true,'divider')
   zone='西暖阁'
   table(156,212,0,2,true,2,true,12)
   plant('planter',204,240)
   zone='东暖阁'
   table(328,230,1,1,false,1,true,10,false)
   plant('planter',293,248)
   plant('orange',379,229)
   staff(248,235,false,2)
   zone='门口'
   for(const [x,y] of [[39,136],[452,119],[407,93]])lamp(x,y,0)
   plant('bamboo',274,283)
   finish()
 }
 function sprinkle(count){
    const part=px(512,336)
    for(let j=0;j<count;j++){
      const x=R(510)+1,y=R(334)+1
      if(w){
        if(y>65&&Math.abs(x-256)<205&&y+Math.abs(x-256)*.5<305&&R(7)!==0)continue
        if(R(5)===0){part.bars('a8cbe4',x-1,y,x+1);part.p(x,y+1,'d6e7fb');part.p(x,y-1,'f5f9ff')}
        part.p(x,y,'ffffff')
      }else if(b){
        if(y>68&&y+Math.abs(x-256)*.5<304)continue
        part.el(x,y,2,1,'6b9357');part.bars('c7ed5d',x-1,y,x);part.p(x,y,'fff59e')
      }else{
        if(y<150&&x>44&&x<414)continue
        if(y>150&&Math.abs(x-256)*.5+y<295&&R(3))continue
        const color=a?'ffb7be':'d86b27'
        part.bars(color,x-1,y,x+1)
        part.p(x+1,y-1,a?'ffe0d7':'ffe17a')
        if(fall){part.p(x,y-1,'ef8632');part.p(x-1,y+1,'a94021')}
      }
    }
    put(w?'snow':b?'fireflies':a?'petals':'autumn_leaves',part,0,0,false,'neutral')
 }
 zone='节气';sprinkle(w?305:b?90:92)
 const textures=[...new Set(list.map(o=>o.texture))]
 const draw=withPeople=>{const d=px(512,336);for(const o of list)if(withPeople||!o.actor)house.compose(d,projectAssets[o.texture],o.x,o.y,o.flip);return d}
 const d=draw(true),empty=draw(false)
 scenes[version]=d
 emptyScenes[version]=empty
 if(draft){save('ArtQA/Draft-'+version+'.png',png(d,3));return}
 save(version+'.png',png(d,3));save(version+'-empty.png',png(empty,3))
 save('Godot/'+version+'.json',JSON.stringify({id:version,title:settings[version][0],width:512,height:336,objects:list},null,1))
 const sc=['[gd_scene load_steps='+(textures.length+1)+' format=3]','']
 for(let [i,t] of textures.entries())sc.push('[ext_resource type="Texture2D" path="res://textures/'+t+'.png" id="'+(i+1)+'"]')
 sc.push('','[node name="Room" type="Node2D"]')
 for(const o of list){
  sc.push('','[node name="'+o.id+'" type="Sprite2D" parent="."'+(o.actor?' groups=["people"]':'')+']','position = Vector2('+o.x+', '+o.y+')','texture = ExtResource("'+(textures.indexOf(o.texture)+1)+'")','centered = false','metadata/zone = "'+o.group+'"')
  if(o.flip)sc.push('flip_h = true')
 }
 save('Godot/'+version+'.tscn',sc.join('\n')+'\n')
 console.log(version,list.length,textures.length)
}
for(const id of Object.keys(settings))make(id)
if(draft)return
for(let [k,img] of Object.entries(projectAssets))save('Godot/textures/'+k+'.png',png(img))
save('Godot/project.godot',fs.readFileSync(path.join(root,'MapKit/project.godot'),'utf8').replace('Room.tscn','Runtime.tscn').replace('拼装素材室','四季厅堂'))
for(const [set,file] of [[scenes,'Compare'],[emptyScenes,'Compare-empty']]){
const {label,rect,draw,save:boardSave}=canvas(2120,1544)
rect(0,0,2120,1544,'#11262c')
Object.keys(scenes).forEach((v,i)=>{
 const x=24+(i%2)*1048,y=12+Math.floor(i/2)*765
 const [l,s]=settings[v],c=['#f6aab9','#63d0c7','#ffc273','#a1ccff'][i]
 rect(x,y+9,45,45,c);label(v,x+22,y+32,28,'#10232a',true,'center')
 label(l,x+62,y+31,31,P.light,true);label(s,x+1021,y+33,23,c,false,'right')
 draw(set[v],x,y+69,2)
})
boardSave('../FourRooms/'+file+'.png')
}
const manifest={project:'四季厅堂 · 等距餐厅样式集',version:1,viewport:[512,336],scenes:{}}
for(const id of Object.keys(settings)){
 const objects=JSON.parse(fs.readFileSync(path.join(dir,'Godot',id+'.json'),'utf8')).objects
 const groups={}
 for(const o of objects){
  if(!groups[o.group])groups[o.group]={objects:0,actors:0}
  groups[o.group].objects++
  if(o.actor)groups[o.group].actors++
 }
 manifest.scenes[id]={title:settings[id][0],subtitle:settings[id][1],description:settings[id][2],objects:objects.length,uniqueTextures:new Set(objects.map(o=>o.texture)).size,groups}
}
save('Godot/manifest.json',JSON.stringify(manifest,null,1))
module.exports={dir,settings,save}

