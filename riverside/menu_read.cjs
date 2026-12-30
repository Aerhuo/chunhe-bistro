'use strict'
const diner=require('./diners.cjs')
const px=require('../art/pixels.cjs')

// Center of menu, visible width of left page, far and near grips.
// On frames 0..2 the flat book is on the table. Pull the nearest corner
// first, then lift the spine and bring the other hand up to open it.
const poses=[
 [34,39,0,44,44,50,45],
 [28,51,0,40,46,49,45],
 [28,51,0,36,48,48,46],
 [28,51,0,33,50,46,47],
 [31,49,0,31,49,43,48],
 [34,45,0,31,47,39,47],
 [38,40,1,33,42,42,43],
 [39,40,3,33,42,44,43],
 [39,40,5,32,42,45,43],
 [40,40,7,32,42,47,43],
 [40,40,9,31,42,48,43],
 [40,40,9,31,42,48,43],
 [40,40,9,31,42,48,43],
 [40,39,9,31,41,48,42],
 [40,39,9,31,41,48,42],
 [40,40,9,31,42,48,43],
 [40,40,9,31,42,48,43],
 [40,40,7,32,42,47,43],
 [41,41,4,35,43,47,44],
 [42,42,1,37,44,46,45],
 [43,43,0,39,45,47,46],
 [44,45,0,40,46,48,46],
 [45,47,0,42,46,49,46],
 [46,48,0,44,44,50,45]
]
const print={k:'252439',G:'20504c',g:'438b75',w:'fff2c5',s:'f5c57c',t:'d18a4f',
 r:'b44032',o:'ec7536',b:'844339',i:'fff8d9',h:'87aa4e'}
// Steam and a bowl of noodles on the left. The right page has a seal,
// two short rows of prices and a little plate of dumplings.
const spread=[
 '.kkkkkkkk..kkkkkkkk.',
 'kGwwwwwsskksswwwwwGk',
 'kGwrorwwsttswrrrowGk',
 'kGwwwwwisstswiiwwwGk',
 'kGwotoowsttswbbwtwGk',
 'kGhrrhoosttswbbwtwGk',
 'kGwiiiiwsttswwwwwsGk',
 'kGwggggwsttswiwiwsGk',
 'kGwwGGwwsttswoooosGk',
 'kGwwwwwwsttswwwwwsGk',
 'kGsbbsbssttswbbsbsGk',
 'kGsssssstGGtssssssGk',
 '.kkkkkkkkGGkkkkkkkk.',
 '.........kk.........'
]
function pages(d,x,y,w){
 const left=x-5-Math.floor(w/2)
 for(const [j,row] of spread.entries()){
   const skew=j<4?1:0
   for(let i=0;i<w+11;i++){
     const u=i<w?Math.floor(i*9/w):i-w+9
     if(print[row[u]])d.p(left+i+skew,y-6+j,print[row[u]])
   }
 }
}
const fingers=[
 ['aa5347','e99569','ffc48a','ffdda3'],
 ['b74d44','f59a67','ffbd81','ffe0ab'],
 ['85443d','c07250','eea368','ffcc88']
]
function grip(d,k,x,y,flip){
 const [a,b,c,f]=fingers[k]
 d.pic(x-2,y-2,'.kkk./kfcck/kcbk./kcbk./.kak.',{k:'492638',a,b,c,f},flip)
}
module.exports=function menuRead(k,n){
 const q=diner(k,-1)
 if(n===0||n===23)return q
 const {body,front}=q
 const [cx,y,w,left,v,right,u]=poses[n]
 const x=cx,l=left,r=right
 const lean=n<=3?-2:n<13||n>15?-1:0
 const drop=n>=6&&n<=19?1:0
 // Keep the seat fixed while the reader follows the two pages.
 body.box(30,10,64,36,0)
 diner.clothing(body,k)
 body.shift(lean,drop,()=>diner.head(body,k,n===7||n===19))
 front.a.fill(0)
 diner.arm(front,k,42,39,Math.round((l+41)/2),44,l+(n>=3&&n<22?2:0),v,true)
 diner.arm(front,k,54,39,Math.round((r+57)/2),45,r,u)
 if(n>=3){
   if(n<=4)require('./menu_give.cjs').flat(front,x,y)
   else if(w)pages(front,x,y,w)
   else{
     const book=px(96,72)
     require('./menu_give.cjs').book(book,x,y)
     // The closed booklet slips under the near edge of the counter.
     if(n>=20)book.box(0,48-(n-20)*2,95,71,0)
     front.blit(book,0,0)
   }
   if(n<22){
     grip(front,k,l,v,false)
     grip(front,k,r,u,true)
   }
 }
 return q
}
