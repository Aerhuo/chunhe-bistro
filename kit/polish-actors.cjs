'use strict'
// Detail stamps are in portrait coordinates. Keep every transparent pixel,
// including the gaps between the overlapping hand, crockery and body layers.
function brush(d,x0,y0,sign=1){
 const at=(x,y)=>d.get(x0+x*sign,y0+y)
 function row(x,y,...colors){
   for(const c of colors){
     if(c && x0+x*sign>=0 && x0+x*sign<d.w && at(x,y))d.p(x0+x*sign,y0+y,c)
     x++
   }
 }
 return {at,row}
}
function tint(d,map,from=0,to=d.h){
 const pairs=Object.entries(map).map(([a,b])=>[parseInt(a,16),parseInt(b,16)])
 for(const [a,b] of pairs)for(let i=from*d.w;i<to*d.w;i++)if(d.a[i]===a)d.a[i]=b
}
function server(d,clip,n){
 if(clip==='reach')return
 const reverse=clip==='turn'&&n>=3||clip==='pivot'&&n>=6
 const front=clip==='turn'&&n>0&&n<5||clip==='pivot'&&n>=3&&n<=8
 const rotate=clip.startsWith('rotate')?n:0
 const rear=clip.startsWith('back')||rotate>=2
 const left=reverse?d.a.slice(0,d.w).findLastIndex(Boolean):d.a.findIndex(Boolean)
 // The centre of the seven-pixel crown stays attached through the entire pivot.
 const {row}=brush(d,left,0,reverse?-1:1)
 tint(d,{'293149':'343043','414c63':'56475c','62708a':'887188','241d30':'271f30','2b263b':'302638',
  'ffd593':'ffdab0','ffa96d':'ffae7c','da754a':'de7455','a92a2b':'a82b43','e44126':'dd3540','ff7840':'ff6446','ffb05a':'ffb658'},0,22)
 row(1,2,'967183','ce998a','a17d8b')
 row(-1,3,'967183','a78290')
 row(4,2,'70536d')
 if(!rear){
   const eyes=front?[0,7]:rotate===1?[7]:[2,8]
   for(const x of eyes){
     row(x-1,12,'ffbf8e','9a5147','9a5147')
     row(x,14,'2e1a31','fff6d8')
     row(x,15,'28182d','301a2d')
     row(x,16,'41213a','78423d')
     row(x-1,17,'f58c76','ff9a77','ffb787')
   }
   if(front){
     row(6,12,'9a5147','9a5147','ffbf8e')
     row(3,17,'ffc28d','ffedbd')
     row(3,19,'9f4146','9f4146','a44243')
     row(6,18,'ac4b45')
     row(0,6,'ffcf76','fff5bb','ffcf76')
     row(1,5,'ffdb8c');row(1,7,'ffdb8c')
   }else if(!rotate){
     row(8,12,'9a5147','9a5147')
     row(5,17,'ffedbc','ffc290')
     row(5,19,'a13b44','a13b44','a13b44');row(8,18,'b44a48')
     row(-1,7,'ffcf76','fff5bb','ffcf76')
     row(0,6,'ffdb8c');row(0,8,'ffdb8c')
     row(-3,10,'56475c','896778');row(-5,11,'56475c','756075')
     row(-2,17,'ffefaa')
   }
 }else{
   row(4,10,'51455d','69546a','51455d')
   row(2,11,'51455d','51455d')
   row(1,15,'2b2233','2b2233')
 }
 // Topstitch the pocket using the existing seam as its local origin.
 tint(d,{'338179':'208879','276460':'1b6664','49978a':'46ac90','77b9a0':'88d5aa'},20,Math.min(d.h,40))
 for(let y=27;y<39;y++)for(let x=1;x<d.w-1;x++){
   if(d.get(x,y)===0xffcf7e&&d.get(x,y-1)===0x88d5aa){
    const step=reverse?-1:1
    for(const [a,b,c] of [[-1,0,'ffe4a4'],[-2,1,'ffd589'],[-1,1,'fff9d1'],[0,1,'ffd589'],[-1,2,'fca96d']]){
     if(d.get(x+step*a,y+b)===0x208879)d.p(x+step*a,y+b,c)
    }
   }
 }
}
function guest(d,m,id,clip,n){
 const k=id%3,alt=id>=3,walking=clip==='walk'||clip==='back',rear=clip==='back'
 const shirt=[
 ['273453','425f91','568bc3','8ccae5','bbe7ed'],['87303b','ba4534','e96436','ffad46','ffdb75'],
 ['1f2b42','2c435e','36687b','5a9297','91b8ac'],['304a3b','527657','78a66f','b4cf83','dce5aa'],
 ['50345f','75518b','a077b3','c6a3d2','e6cfeb'],['4a3440','755461','a4787b','c69c91','e3c4a6']
 ][id]
 if(clip==='hand')return
 const delta=walking?([0,0,1,1,0,0,-1,-1][n]||0):n<6?0:n<9?-1:n<=14?-2:n<18?-1:0
 const {row}=brush(d,(walking?48:-48)+delta-m.dx,-[14,15,13][k],walking?-1:1)
 const blink=n===-2||n>=10&&n<=15
 if(k===0){
   const [dark,mid,lit,glint]=alt?['2b3030','485443','85915d','c5c886']:['272036','403b5a','666993','a1a9cd']
   tint(d,alt?{'252d36':dark,'465744':mid,'76805b':lit,'a9ad78':glint,'262541':'343d36'}:
    {'201e36':dark,'323456':mid,'535983':lit,'7691b3':glint},0,23)
   row(40,21,mid,lit,lit,mid)
   row(44,19,lit,glint,glint,lit)
   row(48,18,mid,mid)
   row(50,21,mid,lit,lit,mid)
   row(52,22,lit,mid,mid)
   row(39,23,mid,mid)
   row(48,22,mid,mid,mid)
   if(rear){
     row(42,24,lit,lit,mid)
     row(51,24,lit,lit,mid)
     row(47,29,mid,mid,mid);row(49,30,mid)
   }else{
     row(45,23,mid,mid);row(53,24,mid,mid)
     row(38,26,'763d40','763d40','ffbf88')
     row(45,26,'ffbf88','763d40','763d40','763d40')
     if(!blink){
       row(38,28,'ffca91','2c1d34','fff8d7')
       row(45,28,'2c1d34','fff8d7','2c1d34','ffca91')
       for(const x of [39,45]){
        row(x,29,'2d2031','2b1f36');row(x,30,'44293c','724456')
       }
       row(47,29,'382337');row(47,30,'704153')
     }else{
       row(38,29,'ffdda3','332439','ffdda3')
       row(45,29,'ffdda3','332439','332439','ffdda3')
     }
     row(38,31,'ef8865','ffab78');row(47,31,'ffa877','ef8865','f59469')
     row(43,31,'ffedc1')
   }
 }else if(k===1){
   const [dark,mid,lit,glint]=alt?['57334f','805075','ac7198','efacc1']:['752f37','a73e30','cd5631','ff9756']
   tint(d,alt?{'5e2a31':'42253e','542638':'49233e','563c70':dark,'80599d':mid,'a97bc0':lit,'d1a7df':glint,'51283b':'44243f','a33d2d':mid,'dd6836':lit}:
    {'763039':dark,'bc4b31':mid,'dc6031':lit,'ff9e4b':glint},0,30)
   row(42,19,lit,glint,'ffeaba',glint)
   row(45,18,glint,glint,lit)
   row(40,21,glint,lit)
   const braid=rear?54:58
   row(braid-1,26,lit,lit,mid);row(braid,27,glint,lit)
   row(braid-1,31,lit,lit,mid);row(braid,32,glint,lit)
   if(!rear){
     row(46,22,lit,lit,mid);row(48,23,lit,mid,mid)
     row(51,25,mid,lit,mid);row(52,26,mid,lit)
     row(37,27,'ffce94','98494b','98494b','ffce94')
     if(!blink){
       row(37,28,'ffe0ab','ffe0ab','ffe0ab','ffe0ab')
       row(37,29,'532335','3b1f30','fffbe1','532335')
       row(45,28,'ffe0ab','522138','522138','522138','522138')
       row(45,29,'381c30','fffbe1','381c30','ffca91')
       row(45,30,'381c30','421a31','381c30')
       row(45,31,'692c37','b85a3c','7c3834')
       row(38,30,'381c30','401d31');row(38,31,'682933','a04d38')
     }
     row(38,32,'fa8a6e','ff9d78','ffb58a');row(48,32,'ffb58a','fa8a6e','fa8a6e')
     row(42,31,'ffbd87','fff1be')
   }
 }else{
   const [shadow,light]=alt?['9297a9','f6f1df']:['b29b91','fff6d9']
   tint(d,{'4b4759':'59505c','685563':'665265','50313f':'59313b','ffe8ac':'ffdfac','fff9db':'fff6dc'},0,25)
   row(46,17,light,light);row(47,20,shadow,shadow)
   row(52,18,light,light);row(52,21,shadow,shadow)
   row(40,18,light,light)
   if(!rear){
     for(const a of [39,48]){
       row(a-2,25,'986449','7e5347','7e5347','986449')
       row(a+1,27,'fffdf0','fffdf0');row(a+2,28,'fffdf0')
       row(a+1,30,'f7bc83','e89265')
       if(!blink){row(a-2,28,'ffdfac','352136','352136');row(a-1,29,'352136','644054')}
     }
     row(41,30,'ffd594','ffa666')
     row(39,34,'e9d1ad','fff1cd','ead3ad')
     row(45,34,'ead3ad','fff1cd','fff1cd','e5cbaa')
   }
 }
 // Anchor coat details to the torso under the moving portrait.
 const y=(walking?([0,-1,-1,0][n%4]||0)-3:0)-m.dy-62
 const coat=brush(d,(walking?48+delta:-48)-m.dx,y,walking?-1:1)
 const seam=(x,y,c)=>{if(shirt.includes(coat.at(x,y)?.toString(16)))coat.row(x,y,c)}
 if(!rear){
   for(let i=0;i<4;i++){seam(50-i,37+i,shirt[0]);seam(51-i,37+i,shirt[3])}
   for(const v of [41,44]){
    seam(45,v,shirt[0]);seam(46,v,'ffda87')
   }
   if(k===1){seam(49,39,'ffebaa');seam(50,39,'ffebaa')}
 }else{
   for(let i=0;i<7;i++)seam(46+i,39,shirt[1])
   for(let i=0;i<3;i++)seam(43+i,40-i,shirt[3])
 }
}
function chef(d){
 const {row}=brush(d,d.a.findIndex(Boolean)+2,1)
 row(-6,5,'f7e6c7','ffedcd');row(-6,6,'f4d7b7','e4b792')
 row(4,5,'f8dfba','ffedc9');row(4,6,'eac198','f8dfba')
 row(-8,10,'edc999','ea3841','fa5238','ff9248','eac59c')
 row(-8,11,'edc999','c92e38','dd3b30','c92e38','edc999')
 row(-9,19,'e67e55','fd9961');row(1,19,'ffab6e','ef8258','ef8455')
 row(-8,20,'5b3032','673735','512832');row(-3,20,'643435','713e35','5a3034')
 row(6,13,'653530','633731')
}
module.exports=function polishActors(key,d,meta){
 const parts=key.split('_'),n=Number(parts.at(-1))
 if(/^s[01]_/.test(key))server(d,parts[1],n)
 else if(/^g[0-5]_/.test(key))guest(d,meta,Number(key[1]),parts.at(-2),n)
 else if(/^chef/.test(key))chef(d)
 return d
}

