'use strict'
const px=require('../art/pixels.cjs')
const pal={
 k:'281d30',n:'34273f',m:'453453',a:'5e4864',b:'816079',c:'ab7983',
 x:'914445',t:'e08262',s:'ffb887',f:'ffdaa9',i:'ffebc4',p:'fb927d',
 e:'381e30',j:'672f3d',d:'a34648',q:'95504b',w:'fff9dd',
 R:'962940',r:'da3439',o:'ff6046',Y:'ffbf4a',W:'fff0a3'
}
module.exports=function portrait(pose){
 const d=px(48,54)
 function stamp(x,y,rows){d.pic(x,y,rows.trim().split(/\s+/).join('/'),pal)}
 // A low sweep, turned out at its tip, below the hairpin.
 stamp(4,9,`
.....kkkkk
...kkmmaank
..kmabamnnk
.kmabamnkk
.kmamnkk
kmamnnk
kmmnnk
knmnnk
.knnnnk
.kknnmmk
...kknnak
.....kkk
`)
 // Side part at x23. The hairline frames the temple and leaves room for the ear.
 stamp(11,1,`
......kkkkkkk
....kkmaaaammkk
...kmabbbbaammnk
..kmabccbaamnmmmk
.kmabbaaammnmaammk
.kmaaaammmnsmmaank
kmammmmmnnsfsmmmnkk
kmmnnmmnnsfffssnnnk
kmnnmmnnsffffffssnk
knnnmnnsffffffffsk
knnntsnfffffffffsk
.knstsnsfffffffffx
.knxtsnssffffffffx
..knxtxssfffffffsx
...knnkxtsffffffx
....kk..xtsffffsx
.........xtssfsx
..........xxxxx
`)
 stamp(8,8,`
..RooR
.RorYrr
.RrYWYoR
..RoYrR
..YrR
..W
`)
 stamp(15,12,'stn/txn/Y')
 stamp(19,10,'sqq...qq')
 stamp(18,14,'spp.....pp')
 if(pose===2){
   stamp(18,12,'.ee....ee/e..e..e..')
   stamp(22,15,'jjjd/.oo')
 }else{
   stamp(18,12,pose===1?'jjee...ee/.wje...wj':'jewe...ee/.wje...wj')
   stamp(22,15,'..p/ddq')
 }
 return d
}

