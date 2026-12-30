'use strict'
// Character thumbnails, in source pixels. Standalone study – never writes to Godot.
const {px,png,fs,path,canvas,meta,sprites}=require('../kit/core.cjs')
const retouch=require('../kit/retouch.cjs')
const dir=path.resolve(__dirname,'../preview/CastStudy')
fs.mkdirSync(dir,{recursive:true})
const ink={
 k:'392637', K:'2d2232', h:'58303a', H:'84443f', a:'ad5e45', b:'d88858',
 x:'b25646', t:'ef996b', s:'ffbe85', f:'ffdaa2', F:'ffebbf', p:'f3876d',
 W:'fff7d8', w:'ffe5af', y:'edbd83', u:'c8845f', R:'942f36', r:'d04437',
 o:'fc6942', O:'ffa750', g:'204649', G:'226862', l:'36937c', L:'77be88',
 n:'302840', N:'454261', z:'676287', v:'aba0a1', Y:'ffd451'
}
function stamp(d,x,y,s,map=ink){d.pic(x+(d.ox||0),y+(d.oy||0),s.trim().split(/\s+/).join('/'),map)}
function headA(mood){
 const d=px(36,30)
 // Rounded crop, turned toward screen right. The tie is a silhouette, not a line on the face.
 stamp(d,0,0,`
....kkkkk
...kHaaHHkk.kkkkkkk
..kHabbaHHkkHHaHHHHkk
.kHaahHaHkHaaahhhHHHhk
.khHHHHhkHaaHHHHHHhhhkkk
.khHHhhkkHaaaabbaaHhkRork
.kHahaHHkHaabbaaHhRroYrRk
.kHbbahkrrooooorrroooRkk
khHaaHkroorrrrRRRrrrRhhhkk
khHHHkrrRRkkHHHHHkkkHHHahhk
.khHkkRkhHaaabbbaaHHHhaaaHhk
..kkkHhHaabbaaHaabbaHHHHHHhk
...kHHHaaHHaaHHHHaaaHHhHHhhhk
..kHHHaaHHHHHhfHHHHHhhshhkhhk
..khHHHHhHHhhssfhHHhhffshtkhk
..khHHhhHHhhsffffhhffffffftkk
..khhHhhHhhsffffffffffffffsk
..khhhkHhhsffffffffffffffffx
..khhksxhhfffffffffffffffffx
...khxfthhfffffffffffffffffx
...khxsshsfffffffffffffffffx
....kkxxhssfffffffffffffffsx
.....khhhhssffffffffffffffx
......kkkkxtssffffffffffsx
..........kxxssssssssssxx
.............xxxxxxxxxx
`)
 // Far eye is compressed in three-quarter view.
 if(mood===-1){d.dots('fff1ad',20,6,19,7,21,7,20,8);d.p(20,7,ink.O);d.bars('cc795a',7,3,8);return d}
 if(mood===2){
    d.line('492937',15,19,16,18,17,18,18,19)
    d.line('492937',23,19,24,18,25,19)
    d.bars('ba5343',20,21,21)
 }else{
    d.box(16,17,17,19,'402539');d.box(24,17,24,19,'402539')
    d.bars('74403a',16,19,17);d.p(24,19,'74403a')
 }
 d.bars(ink.p,13,20,15,25,20,26)
 d.dots('fff1ad',20,6,19,7,21,7,20,8);d.p(20,7,ink.O)
 d.bars('cc795a',7,3,8)
 return d
}
function bodyA(pose){
 const d=px(54,56);d.ox=2;d.oy=1
 // Heel, sole, leg and cuff are drawn together for each contact pose.
 if(pose===1)stamp(d,5,38,`
.....kkkkkkk...kkkkkkk
.....kNNNNNk..kNNNzzNk
....kNNNzzNk..kNNNNNzk
...kNNNNNNk...kNNNNNzk
..kNNNNNNk.....kNNNNNk
..kNNNNNk......kNNNNNk
.khkkkkk.......kwwwwwk
kHaHHHk........kyyywwkk
kHahhhk........kHaaaaaHkk
.kkhHhhk.......kHaHHHHaaHk
...kkkkk.......khhhhhhhhhk
................kkkkkkkkk
`)
 else stamp(d,7,38,`
....kkkkkkkkkkkkkkk
....kNNNzzNkkNNNzNk
....kNNNNNNkkNNNNNk
....kNNNNNk.kNNNNNk
....kNNNNNk.kNNNNNk
....kNNNNNk.kNNNNNk
....kwwwwwk.kyywwwk
....kyyywwk.kHaaaaHkk
...kHaaaaaHkkHaHHHaaHk
..kHaaHHHHhkKhhhhhhhhk
..khhhhhhhhk.kkkkkkkk
...kkkkkkkk
`)
 stamp(d,4,21,`
.........kkkkkkkk
........khhtstsstk
......kkWWkrRrrrorkk
.....kyWWWwkrYOrkWyyk
....kyWWWWWwkrRkWWWWwk
....kwWWWgGwwkkWWgGWWk
...kwWWWwgGwwwwWwgGwwk
...kyWWykgGgGGGGGgGkyk
....kyykkgGlllllllGkk
.....kkkgGGlllllllGk
......kgGGGllllllllGk
...kkkkGGGGllllllllGk
..kGYLGGGGlllllllllGk
..kglgGGGGllllllllllGk
...kkgGGGlllGGGGGGGlGk
....kgGGGlllGLLLllGlGk
....kgGGllllGllYllGllGk
...kgGGGlllllGGGGGlllGk
...kgGGllllllLLLLllllGk
...kggGGGGGGGGGGGGGGGgk
....kkggggggggggggggkk
......kkkkkkkkkkkkkk
`)
 if(pose===0)stamp(d,6,25,`
.....kk
....kWWkk
...kWWWWwk
..kWWWWWwk
..kWWWWwwk
..kWWWWwyk
..kWWWWwyk
.kwwwwwyyk
.kyyyyyyk
.kwWWwwk
.kkwwwyk
..xsssxk
..xfsstx
..xfsstx
...xttx
....xx
`)
 if(pose===2)stamp(d,6,25,`
.....kk
....kWWkk.....kk
...kWWWWk...kxffx
..kWWWWWk..kxffsk
..kWWWWWwkkxsfstx
..kWWWWWWykksstx
..kyWWWWWWwykkk
...kyWWWWWwyk
....kyyywwyk
.....kkkkkk
`)
 if(pose===1)stamp(d,8,25,`
...kkk
..kWWWkk
.kWWWWWwk..............kkkkk
.kwWWWWwk.............xffffsx
.kwWWWWWk..........kkktsfstx
.kwWWWWWwkkk...kkkkHaHHHhhkk
.kyWWWWWWWWwkkkHaaabbaaahhhhk
..kyWWWWWWWWykkkkhhhhhhhhkkk
...kyyywwWWwyxfffssssssxkk
....kkkyyywykxssssttttxk
.......kkkkkkkxxxxxxxkk
`)
 if(pose!==1)stamp(d,23,26,`
..kwk
..kWwk
..kWwyk
..kywyk
..kyyyk
..kwwk
..kttx
..kfsx
..xtsx
...xx
`)
 else {
   stamp(d,22,26,`
..kwyykxfsstx
..kwwyxtssstx
..kkkyyttttxx
kkkkkkkkkkkkkkkkkkkkkk
Hbbbbbbbbbbbbbbbbbbbbh
hHHHHHHHHHHHHHHHHHHhhk
kkkkkkkkkkkkkkkkkkkkk
fffsssssssssxkk
sssstttttttxk
xxxxxxxxxxxk
`)
 }
 if(pose===1){
    stamp(d,17,30,`
..wwyykk
WWWWwwyk
WWWWwwwkk
wwWWWWwyk
yyywwwyykxssssx
kkkyyykkxsstttx
...kkkkkxxxxxx
`)
    d.bars('542837',33,33,41,34,34,36)
    d.bars('a86347',29,34,33)
    d.bars('ffd8a1',29,33,31)
    d.bars('753e33',30,35,35)
    d.bars('d39c62',25,30,30,39,30,42)
    stamp(d,26,31,`
kkhhhhhhhhhhhhhhhhhk
ykkkkkkkkkkkkkkkkkk
yxffsssssxk
kxttttttxk
kxxxxxxxk
`)
    d.box(9,29,10,32,0)
    d.line(ink.k,11,27,10,28,10,33,12,35)
    d.box(11,28,12,32,ink.W)
    d.box(19,31,21,32,ink.w)
    d.p(11,33,ink.y)
    d.p(26,29,ink.g)
 }else{
    d.box(27,29,28,32,'88593e')
 }
 // A sprig stitched on the apron
 d.dots('ffe9a5',20,38,19,39,21,39,20,40);d.p(20,39,ink.O)
 d.dots(ink.L,21,40,22,39)
 d.blit(headA(pose),1,0)
 return d
}

const berry={...ink,k:'332639',n:'32283e',N:'463a51',z:'6a5264',v:'9b7170',R:'8d3343',r:'b8424b',o:'e7584c',O:'fc9364',x:'a95043',t:'dc7659',s:'ffad75',f:'ffd495'}
function headB(pose){
  const d=px(36,27)
  stamp(d,0,0,`
............kkkkkk
..........kkNNNNNNkk
........kkNzzzzzNNNNkk
.......kNNzzvvzNNNzzNNk
......kNzzNNNNNNNzzvzzNk
.....kNNNNNNNnNNNNNNNzzNk
.....kNzzNNNnnnNNNNNNNNNnkk
....knNNNNNnnnNnnNNnNNNNNnnk
...kkknNNnnnnNnnNnsnnNNNNnnk
..knNNknnnnnNnnNnsfsnnnnnnk
.kNzzNNkknnnnNnnsfffsnnnnk
.kNNnNnkrornnnsfffffffsnnk
.knNnnkroYrrnsffffffffffsk
..knnnkrorrtnsfffffffffffx
..knnknknkstnsfffffffffffx
.knnNnkknkstsnfffffffffffsx
.kNnNnknnnxtssssfffffffffx
.knNnnkknnnxtssssffffffffx
knnNnnk.knnnkxtsssffffffx
knnnnk...knnkkxttssffffx
.knnnk...kkk..kxtttssxx
..knnk..........xxxxxx
...knnk
....kk
`,berry)
 d.box(14,13,24,16,berry.f)
 d.box(16,17,23,17,berry.f)
 d.box(18,18,23,18,berry.f)
 if(pose===2){
   d.line('512438',15,15,16,14,17,14,18,15)
   d.line('512438',21,15,22,14,23,15)
   d.bars('aa473d',19,18,20)
 }else{
   d.bars('412034',15,13,17,22,13,23)
   d.bars('452537',16,14,17,23,14,23)
   d.p(17,15,'743843');d.p(23,15,'743843')
   d.bars('ba5849',20,18,21)
 }
 d.bars('f48a66',14,16,16,23,16,24)
 d.p(11,16,'ffde79')
 d.p(26,15,0);d.box(25,13,25,16,'b05d4b')
 d.p(24,13,'ffc68f');d.p(24,14,'ffc68f')
 d.bars('ffa966',8,12,9,10,10,11)
 d.p(10,12,'fff5b5');d.p(9,13,'ffd671');d.p(8,14,'e1654d')
 d.p(7,15,'f3aa67')
 return d
}
function bodyB(pose,drawHead=headB){
 const d=px(54,56)
 const art=(x,y,s)=>stamp(d,x,y,s,berry)
 if(pose===1)art(4,35,`
.......knNNNNNNNNNNNNnk
......knNNNNNnNNNzzNNnk
......knNNNNNnNNNzzNNnk
.....knNNNNNnnNNNNzNNnnk
.....knNNNNNnnNNNNzNNnnk
....knNNNNNnnnNNNNzNNnnk
....knNNNNNnnnNNNNNNNNnk
...knNNNNNnnnnNNNNNNNNnk
..knNNNNNnnnnnnNNNNNNNnnk
..knnnnnnnnnnnnnnnnnnnnnk
...kkkkkkkkkkkkkkkkkkkkk
...kyywk..........kwwwwk
..kuwwwk..........kyyywwkk
.kRHaaRk..........kRroorrRk
.kRrrRRk..........kRRRRRRRRk
..kRrRRRk.........kkkkkkkkkk
...kkkkkk
`)
 else art(10,35,`
...knNNNNnNNNNNNNnk
...knNNNNnNNNzNNNnk
...knNNNNnNNNzNNNnk
..knNNNNNnNNNzNNNnk
..knNNNNNnNNNzzNNnnk
..knNNNNnnNNNzzNNnnk
.knNNNNNnnNNNNzNNnnk
.knNNNNNnnNNNNNNNnnk
.knNNNNnnnNNNNNNNnnnk
.knnnnnnnnnnnnnnnnnnk
..kkkkkkkkkkkkkkkkkk
....kyyywk..kwwwwk
....kyywwk..kyywwwkk
....kRrorrkkkRrrorrrk
...kRrorrRRRkRRRRRRRk
...kRRRRRRRRRkkkkkkk
...kkkkkkkkkk
`)
 art(9,17,`
........kkkkkk
.......ktssfsxkk
......kkxtsstxWk
.....kOrkWfsxWWrkk
....kroookWwkWroork
...kroooookWwroooork
...krooorrrokooorrrk
..kroorrrooroorrrRrrk
..kroorrroooorrroorRk
..kroorrrroorrrooorRk
..krRrRrrrrrrrroorrRk
...kRrRRRRRRRRRRRRRk
...kRyyyywwwwwwwwyyk
...kuwwwwWWWWWWWWWyk
..kWyuuuuuuuuuuuuyyk
.kWWukywWWWWWWWWwwyk
.kWykkywWWWWWWWWWwwk
.kyk.kywwwWWWWWwWwwk
..k..kywwwWWWWWwWwwyk
.....kywwwWWWWwwWwwwk
....kuywwwWWWWwwWWwwk
....kyywwWWWWWwwWWwwk
....kyyywwwwwwwwwwwyk
....kuyyyyyyyyyyyyyyk
.....kkkkkkkkkkkkkkk
`)
 if(!pose){
   art(9,21,`
.....kkkk
....kOooork
...kOooooork
...kooooorrk
..kooooorrrk
..kroooorrRk
..kroooorrRk
.kroooorrRRk
.kroooorrRk
.kroooorrRk
krooorrrrRk
kroorrrRRk
krrroooRk
.krrwyyyk
..kRwwyk
...ksssk
...xfssx
...xfssx
....xtx
`)
   art(27,24,`
.k
.rk
.ork
.ork
.ork
.rrk
.rrk
.RRk
.yyk
.wwk
.ssx
.fsx
.tx
`)
 }else if(pose===1){
   art(11,21,`
....kk
..kkook
.kOooork
.kOooork
.koooorrk........kxyyxx
.krooorrk......kxffsssx
.krooorrk....kkkxttttxk
.kroooorrkkkkwwkkxxxxxxxxx
.kroooooorrrkyykhhhhhhhhhhhhhhhhkk
.kroooooooooowwkybbbbbbbbbbbbbbahk
.kroooooooooowwkhHHHHHHHHHHHHHHhhk
.krrroooooooowwkxkkkkkkkkkkkkkkkk
.krrrrrrroorrwwkffssssssx
.kRrrrrrrrrrrykxsstttttx
..kRRRRRRRRRkkkxxxxxxxk
...kkkkkkkkk
`)
 }else{
   art(11,21,`
....kk
..kkook
.kOooork.......k
.kOooork.....kxfk
.koooorrk...kxffx
.krooorrkyykxfssx
.kroooorrokykssx
.krooooooookykx
.kroooooooorkk
.krooooooorrk
.krrrooorrrRk
..krrRRRRRkk
...kkkkkkk
`)
 }
 if(pose===1){
    art(11,27,`
....rrrR
....rooork
....roooorkk
....rroooorrok
....rrroooorrk
....rrrrrrrRk
...rRRRRRRRk
..kRRRRRRRk
kk.kRRRRRk
`)
    d.line(berry.k,12,28,12,32,13,34,15,35,21,35,23,34)
    d.bars(berry.k,12,35,14,15,36,20)
    d.box(11,31,11,35,0)
    d.bars('ffd59c',30,33,32)
    d.bars('a05140',30,34,32)
    d.bars('542735',34,32,42)
    art(12,24,`
krooooork
kOooooork
kOooooorrk
kOoooorrrkk
kooooorrrrRkk
krooooorrrrork
kroooooooorrkyk
krrrooooooorkwk
kRrrrrrrrrrrkwk
.kRrrrrrrrRkkyk
..kRRRRRRRkkyk
...kkkkkkkkkk
`)
    d.box(10,23,11,35,0)
    d.p(12,34,berry.k)
    d.p(13,35,berry.k)
    d.line(berry.k,27,32,32,32,34,31)
    d.bars(berry.x,26,34,30)
    d.bars(berry.s,27,33,32)
    d.bars(berry.f,31,33,33)
    d.bars(berry.k,26,35,31,34,33,35)
    d.p(32,34,berry.x)
    d.p(33,34,berry.k)
    d.box(25,32,26,34,berry.w)
    d.box(27,32,27,34,berry.k)
    d.bars(berry.f,28,32,32,32,31,34)
    d.bars(berry.s,28,33,34)
    d.bars(berry.t,28,34,32)
    d.bars(berry.k,28,35,32,33,34,34)
    d.bars(berry.Y,35,29,36,40,29,41)
 }else{
    d.bars(berry.w,19,35,23,20,36,22)
 }
 d.bars(berry.R,16,38,27)
 d.bars(berry.o,19,38,27)
 d.dots(berry.Y,21,36,24,36,27,36)
 if(drawHead)d.blit(drawHead(pose),1,0)
 return d
}
const picks=[bodyA,bodyB]
const dish=retouch("food0_2",sprites.food0_2)
function get(style,n) {
 let s=picks[style](n)
 if(n===1)s.blit(dish,style===0?30:29,style===0?18:16)
 return s
}

const {PNG}=require(path.join(__dirname,'../tools/.sheets/node_modules/pngjs'))
const {compose}=require('../kit/tea-house.cjs')
const folder=path.resolve(__dirname,'../preview/FourRooms/Godot')
const room=JSON.parse(fs.readFileSync(path.join(folder,'A.json'),'utf8'))
function mapSample(j,actor=get(j,1)){
 const stage=px(512,336)
 for(const o of room.objects){
    if(o.actor)continue
    const t=PNG.sync.read(fs.readFileSync(path.join(folder,'textures',o.texture+'.png')))
    const d=px(t.width,t.height)
    d.alpha=new Uint8Array(d.a.length)
    for(let i=0;i<d.a.length;i++)if(t.data[i*4+3]){
      d.a[i]=t.data.readUIntBE(4*i,3)
      d.alpha[i]=t.data[i*4+3]
    }
    compose(stage,d,o.x,o.y,o.flip)
 }
 const st=retouch('shadow',sprites.shadow)
 compose(stage,st,249+meta.shadow.dx,205+meta.shadow.dy,false)
 stage.blit(actor,230,155)
 return stage.crop(189,136,132,90)
}
module.exports={bodyB,headB,berry,stamp,dish,get,mapSample}
if(require.main === module){
const board=canvas(1296,828)
const {rect,draw,label}=board
const c='#332d33',light='#ffedc9', muted='#cebaa9'
rect(0,0,1296,828,c)
label('春和小馆',36,39,25,light,true)
label('服务员造型试画',180,40,19,muted)
label('独立像素稿     /     静态场景试摆',1258,40,17,muted,false,'right')
for(let j=0;j<2;j++){
 let y=78+j*371
 const bg=j===0?'#f8e8c9':'#eee4d9',accent=j===0?'#22665b':'#9e3c47'
 rect(28,y,1240,356,bg)
 rect(28,y,7,356,accent)
 label(j?'B    花簪与短衫':'A    发髻与围裙',60,y+33,25,accent,true)
 label(j?'长身  ·  低马尾  ·  细眼':'圆脸  ·  高发髻  ·  点眼',289,y+34,18,'#795e53')
 for(let i=0;i<3;i++){
   const d=get(j,i),x=[143,380,637][i]
   let shadow=px(34,7)
   shadow.el(17,3,i===1?16:13,3,j===0?'dcbe9a':'d3bdb0')
   draw(shadow,x-84,y+284,5)
   draw(d,x-95,y+52,5)
   label(['等候','端面','招呼'][i],x,y+335,16,'#83634e',false,'center')
   fs.writeFileSync(path.join(dir,(j?'B':'A')+'-'+['idle','tray','greet'][i]+'.png'),png(d))
 }
 const crop=mapSample(j)
 draw(crop,842,y+40,3)
 label('放回餐厅看比例',1040,y+335,16,'#83634e',false,'center')
 fs.writeFileSync(path.join(dir,(j?'B':'A')+'-scene.png'),png(crop,3))
}
board.save('../CastStudy/Study.png')

const proof=canvas(1280,440)
proof.rect(0,0,1280,440,'#fff0d7')
proof.label('A    从轮廓到表情',32,34,24,'#37524b',true)
proof.label('同一颗头，保持相同的像素尺寸',1248,35,18,'#856854',false,'right')
const bare=headA(-1)
const solid=bare.crop(0,0,36,30)
solid.a.forEach((c,i)=>{if(c)solid.a[i]=0x563541})
const masses=bare.crop(0,0,36,30)
const col=Object.fromEntries(Object.entries(ink).map(([k,c])=>[k,parseInt(c,16)]))
masses.a.forEach((c,i)=>{
 if(!c)return
 if([col.R,col.r,col.o,col.O,col.Y,0xfff1ad].includes(c))masses.a[i]=col.r
 else if([col.t,col.s,col.f,col.x,col.F].includes(c))masses.a[i]=col.f
 else masses.a[i]=col.H
})
const exprs=[
 [solid,'01    剪影','用发髻和后脑勺交代朝向'],
 [masses,'02    色块','分开发色、头巾和肤色'],
 [bare,'03    明暗','发丝成束，脸颊留白'],
 [headA(0),'04    平常','近眼两格宽，远眼一格宽'],
 [headA(2),'05    招呼','弯起眼睛，露出小小的嘴']
]
for(const [i,[d,title,desc]] of exprs.entries()){
 const x=32+i*246
 proof.rect(x,70,232,244,'#f1dcb8')
 proof.draw(d,x+11,102,7)
 proof.label(title,x,347,21,'#26574b',true)
 proof.label(desc,x,385,17,'#6a4e44')
}
proof.save('../CastStudy/Process.png')
}

