'use strict'
const px=require('../art/pixels.cjs')
const assert=require('node:assert/strict')
const ink={
 K:'2a2031',k:'3d2332',n:'292336',N:'383047',m:'4c3f59',a:'69546c',b:'896579',c:'ba8184',
 u:'793344',v:'a33b45',r:'cc4245',o:'e95547',O:'ff8154',h:'ffab65',
 t:'d9795c',s:'ffac7c',f:'ffd19d',F:'ffe5b9',p:'f98c78',x:'a64e48',
 y:'e1a664',w:'ffd28a',W:'fff0c2',i:'fff8dc',d:'af6753',g:'235458',G:'387b77',L:'67b093',
 Y:'ffbf4c',e:'402237',j:'703240',C:'ae4e4e',l:'786481',z:'584e6d',S:'473e5e',B:'2f2a44'
}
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
const bowl=[28,15]
// One shallow lacquer tray. Its well is centered on the foot of the bowl.
// 2:1 projected rim, warm inner bevel, narrow shaded front lip.
const trayFoot=[13,7]
function board(){
 const d=px(27,13)
 const oval=(y,spans,c)=>spans.forEach((r,i)=>d.box(13-r,y+i,13+r,y+i,c))
 oval(0,[5,8,10,12,13,13,13,13,12,11,10,8,5],'412333')
 oval(3,[9,11,12,12,12,11,10,8,5],'872e32')
 oval(1,[6,10,11,12,12,12,11,10,8,5],'dc6535')
 oval(2,[6,10,11,11,11,10,8,5],'632532')
 oval(2,[5,8,10,10,10,8,5],'973b30')
 oval(3,[5,8,9,8,5],'b75231')
 d.bars('ffb760',4,2,6,2,4,3,3,7,4,5,8,7,8,9,18,21,8,22,23,7,23)
 d.bars('f49049',9,10,17,19,9,20,5,1,8,9,1,15)
 d.bars('fbe09b',5,8,6,9,9,11)
 return d
}
const lacquer=board()
function putTray(d,x,y){
 d.blit(lacquer,x-trayFoot[0],y-trayFoot[1])
}
function carry(d,withTray=true){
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
 if(withTray)putTray(d,37,28)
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

module.exports={ink,paint,feet,bowl,carry,head,board,putTray,trayFoot}
