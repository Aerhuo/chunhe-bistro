'use strict'
const px=require('../art/pixels.cjs')
const {ink,paint,stand,head,costume,shoeAt}=require('./waitress_base.cjs')
const arc=[[18,-22],[17,-21],[14,-19],[10,-17],[6,-16],[2,-15]]

function face(d,i){
 const hair=head(0,i+2)
 if(i<2){d.blit(hair,29,12);return}
 // The ponytail slips behind the shoulders as the face turns toward us.
 if(i<5)d.blit(hair.crop(0,9,10,13),[0,0,30,32,36][i],21)
 const x=i<4?39:38
 d.blit(hair.crop(10,0,22,7),x,12)
 if(i<4){
 paint(d,x,19,`
KNmmNNNmmnnNnsnNNNmmnK
KNmNNmmnnnssfffsNNNmnK
KNNnNmnnsffffffffsNnnK
KnnnnnnssfffffffffsnnK
.KnssnnsffffffffffsnnK
.KxtfnnsffffffffffsnxK
..KtsnnsffffffffffsnK
...KYknsffffffffffxK
....KkntsffffffffxK
.....KKxtsffffffxK
........kxtssffxK
..........kxxxx`)
 const u=x+(i===2?9:i===3?8:7)
 paint(d,u,21,'tt....tt\n........\njee...jee\nje....je\n.Ct....Ct\nppp....pp\n...s..s\n....CC')
 }else{
   paint(d,38,19,`
KNmmNNNmmnnNnsnNNNmmK
KNmNNmmnnssfffsNNNmnK
KNNnNmnssffffffssNnnK
KnnnnnsffffffffsnNnnK
.KnssnsfffffffffsnsnK
.KxtfnsfffffffffsntxK
..KtsnsfffffffffsnsK
...KYksfffffffffsxK
....KktsfffffffsxK
.....KKxtsffffsxK
.......kxtssffxK
........kxxxxxK`)
   paint(d,44,21,'tt....tt\n.........\njee...jee\nje....je\n.Ct....Ct\nppp....pp\n..s...s\n....CC')
 }
 if(i<5)d.blit(hair.crop(7,8,6,6),x-4+i,20)
}
function shoes(d,i){
 for(const side of [1,-1]){
   const x=48+side*(i<=2?3:4),y=62-(side===1?[0,2,2,1,0,0][i]:0)
   paint(d,x-3,y-11,'KxtssK\nKttssK\nKtssfK\nKssffK\nKssffK\nKywwwK\nKWiiWK\nKWWwwK')
   if(i<3)d.pic(x-4,y-4,shoeAt(4).join('/'),ink)
   else paint(d,x-4,y-4,'.KvWWyK\n.KrowwrK\nKvroooorK\nKuvrrrvuK\n.KKKKKKK')
 }
}
function sleeve(d,x,end,y,free,flip){
 const arm=px(96,72)
 for(let j=32;j<=y;j++){
   const c=Math.round(x+(end-x)*Math.min(1,(j-32)/(y-32)))
   const row=j===32?'..kkk':j===33?'.kOOok':j===34?'kOooork':
    j===y?'kuvvvuk':j>y-3?'krrrvvk':j>y-7?'kroorrk':'koooork'
   paint(arm,c-3,j,row)
 }
 if(free)paint(arm,end-3,y+1,'kuyyyuk\nkWWWWyk\nkyWwwyk\n.xtsstk\n.xsffsk\n..xfsx\n...xx')
 d.blit(arm,flip?1:0,0,flip)
}
function serve(d,i,x,y){
 // The palms stay under the lacquer edge, spreading as the second wrist emerges.
 const elbow=[0,46,45,43,41,39][i]
 const palm=x-(i<3?6:7)
 sleeve(d,44-(i>>1),elbow,y+3,false,false)
 d.rr(elbow-3,y,palm+1,y+6,ink.k,1)
 d.rr(elbow-2,y,palm,y+5,ink.v,1)
 d.box(elbow-2,y+1,palm-1,y+3,ink.o)
 d.box(elbow-1,y+4,palm-1,y+4,ink.r)
 paint(d,palm-3,y,'kyyk\nWwWk\nWiwk\nWiwk\nwywk\nyyuk\nkkk')
 require('./waitress_art.cjs').putTray(d,x,y)
  if(i>=3){
   paint(d,palm-2,y+4,'yWWw\nkywy')
   paint(d,x+6,y+4,'wWWy\nywyk')
 }
 paint(d,palm,y+2,'...xxxx\n.xsffstx\nxffssstx\nxtssstx\n.xxxxx')
 if(i>=3)paint(d,x+3,y+2,'..xxxx\n.xsfstx\nxtssffx\n.xtsstx\n..xxxx')
}
function pivot(n,loaded,grip=null){
 const last=loaded?11:5,flip=n>last/2
 const j=flip?last-n:n,i=loaded?j:[0,2,5][j]
 const [dx,dy]=grip||arc[i]
 const d=i?px(96,72):stand(loaded).image
 if(i){
   shoes(d,i)
   const x=48+dx,y=62+dy
   if(i<3)sleeve(d,42,loaded?36:39,loaded?y:43,!loaded,true)
   paint(d,40,29,`
......kttsfkk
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
...kuvvvvvvvuuk`)
   d.blit(costume(i<3?10:12),i<3?28:27,12)
   if(i>=3)sleeve(d,41,loaded?Math.max(33,96-x-7):38,loaded?y+3:43,!loaded,true)
   if(loaded)serve(d,i,x,y)
   else sleeve(d,41,38,43,true,false)
   if(i===5&&flip){
     const front=px(96,72)
     face(front,i)
     d.blit(front,1,0,true)
   }else face(d,i)
 }
 return {image:flip?d.crop(1,0,96,72,true):d,grip:loaded?[flip?-dx:dx,dy]:null}
}
module.exports={pivot}


