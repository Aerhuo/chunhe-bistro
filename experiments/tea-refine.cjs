'use strict'
// Isolated costume B design study. Origin matches the restaurant test map.
const {px,png,fs,path,canvas,meta,assert}=require('../kit/core.cjs')
const {dish,bodyB,headB,mapSample}=require('./tea-cast.cjs')
const ink={
 K:'2a2031',k:'3d2332',n:'292336',N:'383047',m:'4c3f59',a:'69546c',b:'896579',c:'ba8184',
 u:'793344',v:'a33b45',r:'cc4245',o:'e95547',O:'ff8154',h:'ffab65',
 t:'d9795c',s:'ffac7c',f:'ffd19d',F:'ffe5b9',p:'f98c78',x:'a64e48',
 y:'e1a664',w:'ffd28a',W:'fff0c2',i:'fff8dc',d:'af6753',g:'235458',G:'387b77',L:'67b093',
 Y:'ffbf4c',e:'402237',j:'703240',C:'ae4e4e',l:'786481',z:'584e6d',S:'473e5e',B:'2f2a44'
}
const out=path.resolve(__dirname,'../preview/CastStudy/Refine')
fs.mkdirSync(out,{recursive:true})
const file=(name,d,zoom=1)=>fs.writeFileSync(path.join(out,name+'.png'),png(d,zoom))
const canvasPx=()=>px(48,54)
function paint(d,x,y,rows){
 for(const [i,row] of rows.trim().split(/\s+/).entries()) {
   for(const [j,s] of Array.from(row).entries()){
     if(s==='.') continue
     assert(ink[s] && x+j<d.w && y+i<d.h,[s,x+j,y+i].join())
     d.p(x+j,y+i,ink[s])
   }
 }
}
const feet=[19,50]
const grip=meta.s0_carry_1.grip
const bowl=[feet[0]+grip[0]+meta.food0_2.dx,feet[1]+grip[1]+meta.food0_2.dy]
function legs(d,moving){
 const put=(x,y,s)=>paint(d,x,y,s)
 if(moving){
  put(6,39,`
.......KBBBBK....KBBBBK
......KBBBKK.....KBBBBBK
.....KNsstK.......KtxssK
....KttssK........KtssfK
...KsywwK.........KtsffK
...KWWiWK.........KywWWK
..KrwwwK..........KwiWWK
.KurowyK..........KrwWyvKK
.KurooyK..........Kvrooorrk
..Kvrroork........Kurrvrrvk
...KKuvvvk.........KKKKKKK
.....KKKK
`)
 }else{
  put(12,38,`
.KSBBBBKK.BBBBBK
.KBBBBBK.KBBBBBK
.KBxxxtK.KBxxxtK
..KtsssK..KtsffK
..KssffK..KtsffK
..KssffK..KtsffK
..KtsffK..KtssfK
..KywwwK..KwWWWK
..KwiWWK..KwiiWK
..KwWWyK..KrwWWuKK
..KvrwrrK.Kroooorrk
.krroooorkKuvrrrruK
.KuvrrvvuK.KKKKKKK
..KKKKKKK
`)
 }
}
function skirt(d,moving){
 const put=(x,y,s)=>paint(d,x,y,s)
 if(moving) put(7,28,`
........KKKKKKKKKKKK
.......KBSBBBSSSSSBK
......KBSzBBSSSzSSBBK
......KSzzBBSSSzSSSBK
.....KBSzzBBSSSzSSSBK
....KSSzzSBSSSSzzSSBBK
....KSzzSBBSzzSSzSSSBK
...KBSzSBBSSzzSSzSSSBK
..KBSzSSBBSSzzSSzSSSBBK
..KSzSSBBSSzzSSSzSSSSBK
.KBzSSBBSzzzzSSSzzSSSBK
KSSSBBBSzzzzSSSSzzSSSBK
KBBBBBSSzSSSSSSSSSSSSBK
.KKKKKBBBBBBBBBBBBBBBBK
.....KKKKKKKKKKKKKKKKK
`)
 else put(10,28,`
.....KKKKKKKKKKKK
....KBBBSSSSSSSBBK
....KBSBBSSzSSSSBK
...KBSzBSSSzSSSSBK
...KBSzBSSSzSSSSBBK
...KSzSBBSSzSSSSSBK
..KBSzSBBSSzSSSzSBK
..KBSzSBBSSzSSSzSSK
..KSzSSBBSSzSSSzSBK
.KBSzSSBBSSzSSSzSSBK
.KBzzSSBBSSzSSSzSSBK
.KSzzSSBSSzzSSSzzSBK
KBSzSSBBSSzzSSSSzSBK
KBBBBBBBBBBBBBBBBBBK
.KKKKKKKKKKKKKKKKKK
`)
}
function jacket(d){
 const put=(x,y,s)=>paint(d,x,y,s)
 // Neck and contrasting folded collar. Use the same V on all three poses.
 put(12,15,`
......kkkkkk
......ktsstk
......kxtssk
.....kkttsfkk
...kkoWkfsfWwkk
..koorwWkfwWrooK
.kooorryWkWrooorK
.koorrorwWrooorvk
.koorrrorroooruvk
.krrrrrrooorruvk
..kvrroooorrvvuk
..kvrroorrvvvruk
..kurrorrrrrvvuk
...kuvvvvvvvuuk
...kkuuuuuuuukk
`)
 put(12,28,`
..KyyyyyyyyyyyyKK
..KywWWWWWWWWWWyK
..KdywwwwwwwwwyyK
.KwyKWiiiWWWWWWWK
KyyukyWiiWWWWWWWyK
kwukuWiiiWWWWWWWwK
kwkKyWiiWWWwWWWWWK
KykwWWiWWWWwWWWWWK
KkKyWWWWWWWwWWWWWK
..KywWWWWWWWWWWWyK
..KdyrrrrrrrrrryK
...Kyyyyyyyyyyyk
....kkkkkkkkkkk
`)
 // Two rows of running stitch on the apron.
 d.dots(ink.d,17,36,21,36,25,36)
 d.dots(ink.y,18,36,22,36,26,36)
 d.line(ink.u,14,27,18,27,18,26)
}
function idle(d){
 // Far sleeve sits under the belt, wrist and palm just clear of the skirt.
 paint(d,26,20,`
.rk
.ork
.rrk
.rrk
.vrk
.vrk
.vrk
.vrk
.uvk
.uvk
.uvk
.uyk
.uwk
.yyk
.xsk
.xfk
.xxk
`)
 paint(d,10,20,`
....kkk
...kOook
..kOooork
..koooork
..koooorrk
.krooorrvk
.kroorrvk
.kroorrvk
.kroorrvk
kroorrvvk
kroorrvuk
kroorruk
krrrvvuk
kuuwyyk
.kwWWyk
.kWwwyk
..xtssk
..xsffx
..xtfsx
...kxx
`)
}
function carry(d){
 paint(d,25,21,`
.rk
.ork
.ork
.rrk
.vrokk
.vrrrkkwkkxx
.uvrrrwyytsfx
..kuvvwwxtssx
...kkkkkkkkk
`)
 // Both hands and the lacquer tray belong to the pose. Food is an interchangeable sprite.
 paint(d,23,27,`
....kkkkkkkkkkkkkkkkkkk
.kkkuuvrrrrvvvvvvvvvvvuk
kuvvvvvrrrrrrrrrrrrrrvvuk
KuuuuuuuuuuuuuuuuuuuuuuK
.KKKKKKKKKKKKKKKKKKKKK
`)
 d.bars(ink.h,27,29,45)
 paint(d,11,20,`
....kk
...kOOkk
..kOooork
.kooooork
.koooorrk
.krooorrk
.krroorrk
.krooorrrkk
.krooooorrrkkykk
.kroooooooorWwWk
.kroooooooorWiwk...xxxx
.krrrooooorvWiwkxxsffstx
.krvrrrrrrrvwywxffsssstx
.kurvvvvvrvuyyxtssssttx
..kuuuuuuuukkkkxxxxxxx
...kkkkkkkk
`)
}
function greet(d){
 paint(d,21,21,`
....kkk
....krrk
....koook
....korok
...kroork
..kroorrk
.kyroorrk
.kWyrrvvk
..kWWvvuk
...kkkuk
`)
 paint(d,11,20,`
....kk
...kOOkk
..kOooork....x
.kooooork...xsx
.koooorrk..xfsx
.krooorrykkfftx
.krooorrWwksstx
.kroooorowWkxk
.kroooooooywk
.krrroooorrk
.krrrooorrvk
.kurrrrvvuk
..kuvvvvuk
...kkkkkk
`)
}
function uniform(pose){
 const d=canvasPx()
 legs(d,pose===1)
 skirt(d,pose===1)
 jacket(d)
 ;[idle,carry,greet][pose](d)
 return d
}

function small(pose){
 const d=canvasPx()
 // Tied hair. The loose locks turn slightly on a long step.
 if(pose===1)paint(d,1,9,`
......KKKKK
....KKmammnK
..KKmabamnnnK
.KmabaamnknK
.KmammmnK..K
KmamnmnK
KmnmnnnK
KmnKnnnK
KnK.KnnmK
K.K..KKnnK
.......KKK
`)
 else paint(d,4,9,`
....KKKKK
...KmammnK
..KmbamnKnK
.KmbamnK..K
.KmamnnK
KmammnnK
KmmnmnK
KmnnmnK
KnnKnnK
.KnKnnmK
.KK.KnmmK
.K...KnK
......K
`)
 // Skull x11..29. Ear in front of the ribbon. Chin is over the collar.
 paint(d,11,0,`
.......KKKKKK
.....KKNNmmmNKK
...KKNmaaaaaammK
..KNmabbbaaammmmK
.KNmaacbammNmabbmK
.KmamammNmNNNmaamnK
KNmmmmNNmmnNnnmmmnK
KNmmNNNmmnNnfsnNNmnK
KNmNNNmmnnssfffsNNnK
KNNnNNmmnsfffffsssK
KnnnnNnnsffffffffsx
.KnnssNnnsffffffffx
.KnxtfnNnsffffffffx
..KntsNnsfffffffffx
...KYtknssfffffffst
....Knnkxtsffffffx
.....KK..kxtsfffx
..........kxxxtx

`)
 paint(d,8,8,`
..uoru
.urooou
.uoYWYu
..roYru
..YKur
..w
`)
 // Narrow upper lids and a dark warm iris. The far eye sits next to the cheek edge.
 paint(d,19,13,'ppsf...fp')
 if(pose===2){
   paint(d,19,11,'.ee....ee\nj..j..j..')
   paint(d,23,14,'jjj\n.oo')
 }else{
   paint(d,19,9,'.tt....tt')
   paint(d,19,11,pose===1?'jee....ee\n.tj....tj':'.ee....ee\n.je....je')
   paint(d,22,14,pose===1?'....\n.CC':'s..s\n.CC')
 }
 return d
}

// Follow the two steps with a soft turn at each end. Sweep the bend down
// from the tie, moving the tip by no more than one pixel per exposure.
const hairSwing=[0,0,1,1,1,0,-1,-2,-2,-1,0,0,1,1,1,0,-1,-2,-2,-1]
function paintHairTail(d,x,y,art,phase){
 const rows=art.trim().split('\n')
 for(let i=0;i<rows.length;i++){
   const sway=i<5?0:i<8?Math.sign(phase):Math.max(-x,phase)
   paint(d,x+sway,y+i,rows[i].replace(/\r$/,''))
 }
}
function head(pose,step=0){
 const d=canvasPx()
 const hair=hairSwing[step%hairSwing.length]
 // Tied hair. The loose locks turn slightly on a long step.
 if(pose===1)paintHairTail(d,1,9,`
......KKKKK
....KKmammnK
..KKmabamnnnK
.KmabaamnknK
.KmammmnK..K
KmamnmnK
KmnmnnnK
KmnKnnnK
KnK.KnnmK
K.K..KKnnK
.......KKK
`,hair)
 else paintHairTail(d,3,9,`
....KKKKK
...KmammnK
..KmbamnKnK
.KmbamnK..K
.KmamnnK
KmammnK
KmmnmnK
KmnnmnK
KnnKnnK
KnnKnnmK
.KKKnnnK
.....KK
`,hair)
 // Keep the temples centered over the collar, soft edge at the jaw.
 paint(d,10,0,`
.......KKKKKKK
.....KKNNmmmmmKK
...KKNmmaaaaammNK
..KNmmabbbbaammmmKK
.KNmmabcbaamNNmaabmK
.KmammaammNNNNmmaamnK
KNmmmmNNNmmnNNnnmmmnK
KNmmNNNmmmnNnnsnNNmmnK
KNmNNNmmmnnnssfffsNNnK
KNNnNNmmnnssfffffsssK
KnnnnNnnnsfffffffffsx
.KnnssNnnsfffffffffsx
.KnxtfnNnsffffffffffx
..KntsNNnsffffffffffx
...KYtknnsffffffffffx
....Knnknssffffffffx
.....KKkkxtsffffffx
.........kxtssfffx
...........kxxxxx
`)
 paint(d,7,8,`
...uo
.uuroru
.uoYWYu
..roYr
..YKuu
..w
`)
 paint(d,19,14,'pppf....pp')
 if(pose===2){
   paint(d,19,12,'.ee.....ee\nj..j...j..')
   paint(d,23,15,'jjju\n.oo')
 }else{
   paint(d,19,9,'.tt....tt')
   // Keep the open-eye pixels constant. A blink is drawn as a separate,
   // explicit overlay below, so the eye highlights never alternate.
   paint(d,19,11,'.jee...jee\n.je....je\n..Ct....Ct')
   paint(d,22,15,'.s..s\n..CC')
 }
 return d
}

function actor(p,drawHead=head){const d=uniform(p); d.blit(drawHead(p),0,0); if(p===1)d.blit(dish,...bowl);return d}
function baseline(p){let d=bodyB(p,null); d.blit(headB(p),3,0); if(p===1)d.blit(dish,29,16);return d}

function gallery(){
 const poses=['idle','carry','welcome']
 const ids=poses.map((p,i)=>actor(i))
 const scene=mapSample(1,ids[1])
 const layers=px(3*48,3*54)
 for(let i=0;i<3;i++){
    const d=ids[i]
    file('B-'+poses[i],d)
    layers.blit(uniform(i),i*48,0)
    layers.blit(head(i),i*48,54)
    if(i===1) layers.blit(dish,i*48+bowl[0],108+bowl[1])
    const composite=canvasPx()
    for(let j=0;j<3;j++) composite.blit(layers.crop(i*48,54*j,48,54),0,0)
    assert(d.a.every((c,k)=>c===composite.a[k]),'reassembled sprite mismatch')
 }
 file('Layers',layers)
 file('Aisle',scene,5)
 const art=canvas(1320,858)
 const {rect,label,draw}=art
 const dark='#342a34',ivory='#fff0d7',rose='#9d3c46',pine='#236355',muted='#805c50'
 rect(0,0,1320,858,dark)
 label('春和小馆',32,41,27,ivory,true)
 label('服务员   /   B 稿修订',183,42,21,'#e0c4b3')
 label('人物放大 6 倍     ·     餐厅静态试摆 3 倍',1287,42,18,'#e0c4b3',false,'right')
 rect(22,80,1276,402,ivory)
 const spots=[151,421,738]
 for(let i=0;i<3;i++){
   const x=spots[i]
   const shadow=px(38,7)
   shadow.el(19,3,i===1?16:13,3,'e8cba9')
   draw(shadow,x-19*6,108+47*6,6)
   draw(ids[i],x-19*6,108,6)
   label(['等候','端面','招呼客人'][i],x+(i===1?30:0),449,20,muted,true,'center')
 }
 rect(854,104,2,348,'#edd2b3')
 draw(scene,878,126,3)
 label('餐厅过道',1076,449,20,muted,true,'center')
 const reference=[baseline(0),actor(0,small),ids[0]]
 const panels=['原 B  ·  头部已右移 2 像素','上一稿  ·  头偏小','修订稿  ·  放宽 2 像素，加高 1 像素']
 for(let i=0;i<3;i++){
   const x=22+430*i
   rect(x,503,416,333,ivory)
   rect(x,503,416,62,i===2?pine:'#ead4b9')
   label(panels[i],x+208,534,i===2?20:21,i===2?ivory:'#6d423a',true,'center')
   draw(reference[i].crop(0,0,35,26),x-1,595,8)
   draw(reference[i],x+257,595,4)
 }
 art.save('../CastStudy/Refine/Compare.png')
}
if(require.main===module)gallery()
module.exports={head,uniform,actor,feet,bowl,parts:{ink,paint,jacket,skirt,carry}}

