'use strict'

// Seated body behind the furniture, forearms above. Foot origin (48,62).
const px=require('../art/pixels.cjs')
const ink='332439'
const shirt=[['273453','425f91','568bc3','8ccae5','bbe7ed'],
             ['87303b','ba4534','e96436','ffad46','ffdb75'],
             ['1f2b42','2c435e','36687b','5a9297','91b8ac']]
const skin=[['aa5347','e99569','ffc48a','ffdda3'],
            ['b74d44','f59a67','ffbd81','ffe0ab'],
            ['85443d','c07250','eea368','ffcc88']]

// Shared crown and complexion for the two viewing angles.
const locks=[
 ['252238','393954','575979','777d9f','a5adc4'],
 ['61293b','92383b','bc5037','e57a45','ffb75a'],
 ['564954','847078','a89993','dbcebf','fff0d7']
]
function portrait(d,k){
 const [n,m,h,l,w]=locks[k]
 const [x,t,s,f]=skin[k]
 const palette={K:'2a2031',e:'382339',j:'583047',C:'ae4e4e',
   p:'f98c78',Y:'ffbf4c',W:'fff0c2',G:'235458',g:'387b77',L:'67b093',
   n,m,h,l,w,x,t,s,f}
 return (u,v,rows)=>d.pic(u,v,rows.trim().split(/\s+/).join('/'),palette)
}
const cuts=[
`.............KKK
.........KKKKhmK
......KKKmmhhmmnKK
....KKmmhhhhhmnmmmKK
...KmmhlllhhmmmmhmmnK
..KmhlwhhmmmnmmmhhlmnK
.KmhhmmmmmnmmnmmhhhmnK
.KmmmmmnmmmnnnmmmmmmnK
KmmnnmmmnnnssnnmmmmnnK
KnnmmnnnnssffssnnmmnnK
.KnnnnssfffffffsnnnnK
.KnssfffffffffffsnnnK
..KfffffffffffffsnnKK
..KfffffffffffffsnnK
..KfffffffffffffsnK
..KffffffffffffssnK
...KffffffffffssnK
`,
`........KKKKKK
......KKmhhhhmKK
....KKmhhllllhhmKK
...KmhhllwwlhhhmmmK
..KmhlwhhhhmmmmhhhmK
.KmhlhhmmmmmnhhhllhmK
.KmhhmmmmmnmnmmhhhhmK
KmhmmmnnmmnsnnmmmhmmnK
KmmmnmmnnnsfsnnmmhmmnK
KmmnnnnssffffssnmmmmnK
KnmnnsfffffffffsnmmnnK
.KnsfffffffffffsnmmnK
.KsffffffffffffsnmnK
.KfffffffffffffsnmnK
.KfffffffffffffsnmnK
.KffffffffffffssnnK
..KffffffffffsssnK
`,
`.......KKKKKKK
.....KKhlwwwllKK
...KKhlwwwlllllhKK
..KhlwwlllhhhhlllhK
.KhlwllhhmmmmhhlllhK
.KhllhhmmnnnnmmhhllhK
KhlhhmmnsssssnnmhhllK
KhhmmnssffffffsnmhlhK
KhmmnsfffffffffsnmhhK
KhmnsffffffffffsnmhhK
.KmnfffffffffffsnmhhK
.KnffffffffffffsnmhmK
.KfffffffffffffsnhmK
.KfffffffffffffsnhmK
.KffffffffffffssnhnK
.KfffffffffffsssnmK
..KfffffffffssstnK
`]
function head(d,k,close){
 const paint=portrait(d,k)
 if(k===1)paint(53,18,`
....KKKK
..KKmhhmK
.KmhlhlhmK
KmhllhhhmK
KmhhmmhhmnK
.KmmnmhhmnK
..KnKnmhmnK
....KnmhmnK
....KnmhmnK
....KnhhmnK
...KnmhmnK
...KnhmmnK
..KnmhmnnK
..KnmmnnK
.KnmnnnK
.KnnnKK
..KKK`)
 paint(37,24,`
...xxxxxxxxxxxx
..xssssssssssssx
.xffffffffffffssx
.xffffffffffffssx
.xffffffffffffssx
.xffffffffffffssx
.xffffffffffffstx
.xffffffffffffstx
..xffffffffffsstx
..xsffffffffsstx
...xssffffssstx
....xxtsssstxx
......xxxxxx`)
 paint(k===0?36:37,16,cuts[k])
 paint(53,27,`
.KKK
KssfK
KtxtK
KsftK
xttK
.KK`)
 if(k===1){
   paint(53,19,'.GG..GG/GLLGGgG/GggYWYG/.GGYYGG/..GggG')
   paint(54,32,'Y')
 }
 if(k===2){
   paint(39,25,'mmm....mmmm/hh......hhh')
   paint(37,27,`
..nnnn...nnnnn
.nffffnnnfffffnnn
.nffffnfnfffffn
.nffffnfnfffffn
..nnnn...nnnnn`)
   paint(39,28,close?'ffff...ffff/.ee.....ee/.ss.....ss':'.ee.....ee/.je.....je')
   paint(43,30,'sft/stx')
   paint(40,32,'..hlllh/.hllwlllh/hhm...mhh')
 }else{
   paint(40,26,k===0?'tt.....ttt':'.tt....tt')
   paint(40,28,close?'............/.ee....ee/j..j..j..j':
     k===0?'.ee....ee/.je....je/.ss....ss':'jee....jee/.je....je/.ss....ss')
   paint(39,31,k===0?'ss.......sss':'pp.......ppp')
 }
 paint(43,33,k===2?'jjj':'CC')
 if(k!==2)paint(42,32,'s..s')
}
function segment(d,x,y,u,v,r,color){
 const steps=Math.max(1,Math.abs(x-u),Math.abs(y-v))
 for(let j=0;j<=steps;j++)d.el(Math.round(x+(u-x)*j/steps),Math.round(y+(v-y)*j/steps),r,r,color)
}
function hand(d,k,x,y){
 const [a,b,c,f]=skin[k]
 d.pic(x-3,y-2,'.kkkk./kffcck/kcccbk/.bbbak/..kkk.',{k:ink,a,b,c,f})
}
function arm(d,k,x,y,ex,ey,hx,hy,far=false){
 const [a,b,c,h,l]=shirt[k], base=far?b:c, light=far?c:h
 const vx=Math.sign(hx-ex),vy=Math.sign(hy-ey)
 const u=hx-vx,v=hy-vy
 for(const [r,col] of [[3,ink],[2,far?a:b]]){
   segment(d,x,y,ex,ey,r,col);segment(d,ex,ey,u,v,r,col)
 }
 segment(d,x-1,y,ex-1,ey-1,1,base)
 segment(d,ex,ey-1,u,v-1,1,base)
 d.bars(base,x-1,y-2,x+1,x,y,x+1)
 d.bars(light,x-1,y-2,x,x-2,y-1,x-1,x-2,y,x-2)
 if(Math.abs(hx-ex)>Math.abs(hy-ey)){
   d.line(a,u-vx,v-2,u-vx,v+2)
   d.line(k===1?'fff0bb':light,u-2*vx,v-2,u-2*vx,v+1)
 }else{
   d.bars(a,u-2,v,u+2)
   d.bars(k===1?'fff0bb':light,u-2,v-1,u+1)
 }
 hand(d,k,hx,hy)
}

// Local origin (48,34). The walk and sit cels use the same tailoring.
const tops=[
`.....kkkkkkk
...kkabWWwbakk
..kbhlhWWwhhcbk
.kchhbhWiWhbccbk
.kchbchWiWhcbcak
.kccbchWiWhbbcak
.kcccbhWiWhccbak
.kbccbhWiWhllbak
..kccbhWiWhbbbak
..kbcchWWWbccbak
..kbcbhWWWbcbbak
..kabbhwwwbbbbak
..kaaaaaaaaaaak
...kkkkkkkkkkk`,
`.....kkkkkkk
...kkWWwwWWwkk
..kbhWWwwWWwcbk
.kcchWWrwWWcccbk
.kccraaoaarccbak
.kcbrroYorrccbak
..kccrrarrccbak
..kbcccccccbbak
..kaaaaaaaabaak
..kwwWWwwwwwbak
..kbbbbbbbbbbaak`,
`.....kkkkkkkk
...kkabWWwwwbkk
..kbcchWwwhhccbk
.kbccchhwhcccbak
.kccchbhhccccbak
.kcbbhccccccbbak
.kcchwwYwcccbbak
.kcchccccccbbbak
.kcbhccccccccbak
.kcbhwwYwcccbbak
.kbbhcccccbbbbak
.kbchccccccbbbak
.kbchwwYwbbbbaak
..kbhbbbbbaaaaak
...kaaaaaaaaakk
....kkkkkkkkk`]
function clothing(d,k,back=false){
 const [a,b,c,h,l]=shirt[k]
 const map={k:ink,a,b,c,h,l,Y:'ffe790',W:'fff0c2',w:'edbe78',i:'fff8dc',r:'a3323c',o:'ff7160'}
 const rows=back?`....kkkkkkkk
...kabbccbbakk
..kbcchhhcccbak
.kbccchhhccccbak
.kbccccccccccbak
.kbcccccccccbbak
.kbbcccccccbbbak
..kbcccccccbbak
..kbbcccccbbbak
..kbbbbbbbbbbak
..kbccccccbbbak
..kbbbbbbbbbaak
..kaaaaaaaaaaak
...kkkkkkkkkkk`:tops[k]
 d.pic(40,34,rows.replace(/ /g,'').split('\n').join('/'),map)
 if(k===1){
   d.pic(38,42,`
...kaaaaaaaaaaak/
...kwwWWWwwwwwbk/
..kbbbcbbbbbbbak/
..kchhcccbchccbak/
.kbchhcccbchccbak/
.kchhcccbchhccbbak/
kbchhcccbchhcccbbak/
kbchhccbbchccccbbak/
kbcchccbbcccccbbbak/
kwwcccbbbbbbbbbbwak/
.kbwwWWWWwwwwwwbak/
..kaabbbbbbbbbaak/
....kkkkkkkkkkk`.replace(/\s/g,''),map)
   if(back)d.pic(44,41,'ka....ak/kbkakkbk/kccWhcck/kbbaabbk/.kb..bk.',map)
 }
 if(back&&k===2)d.pic(41,45,'kbbbbbbbbbbbaak/kbbbccbbbbbaaak/.kaaaaaaaaaaak/..kkkkkkkkkkk',map)
}

// Four contact poses are held at the lips to keep the chin and utensil
// moving together. Hand, utensil tip and trailing noodle in local pixels.
const bites=[
 [44,42,32,42,0],[44,42,31,43,0],[44,41,30,43,0],[44,40,30,42,1],
 [44,39,31,40,3],[44,38,32,38,5],[45,38,34,36,7],[46,38,36,35,7],
 [48,38,38,34,7],[49,38,40,34,6],[50,38,41,34,5],[50,38,41,34,3],
 [50,38,41,34,1],[50,38,41,34,0],[49,38,40,34,0],[48,38,39,34,0],
 [47,38,37,35,0],[46,39,35,36,0],[45,39,34,38,0],[44,40,33,39,0],
 [44,41,32,40,0],[44,42,32,41,0],[44,42,32,42,0],[44,42,32,42,0]
]
function utensils(d,k,t,rice,bun){
 const [hx,hy,tip,y,l]=bites[t]
 const x=tip-(t<=4||t>=20?3:t===5||t===19?2:t===6||t===18?1:0)
 arm(d,k,54,39,51+Math.round((hx-44)/3),45-Math.round((42-hy)/2),hx,hy)
 if(rice){
   // A short blue enamel spoon with a single scoop, empty on the way back.
   const v=y+(t<4?1:0)
   d.line('344359',x,v,hx+2,hy)
   d.line('a1d5bd',x,v-1,hx+2,hy-1)
   d.el(x,v,2,1,'344359')
   d.bars('a1d5bd',x-1,v,x+1)
   if(t>=2&&t<11){
     d.bars('d35d24',x-1,v,x+1)
     d.bars('ffd54e',x-1,v-1,x+1)
     d.p(x-1,v-1,'fff6af')
   }
 }else{
   if(bun&&t>=2&&t<=11){
     const r=t<10?3:2
     d.el(x,y,r,2,'aa572d');d.el(x,y-1,r,2,'ffda85')
     d.bars('fff4ba',x-1,y-3,x+1,x-2,y-2,x)
     d.p(x+1,y-2,'efad51')
   }else if(!bun&&l){
     // The strand trails the tip until it clears the rim.
     const trail=Math.min(Math.floor(l/2),Math.max(0,x-30))
     const u=x-trail,v=y+l,m=y+Math.floor(l/2)
     d.line('b35b2e',x-1,y,u-1,m,u-1,v)
     d.line('ffdf80',x,y,u,m,u,v)
     if(l>2)d.line('fff6bc',x+1,y+1,u+1,m,u+1,v-1)
   }
   const gap=t<2||t>=19?2:1
   d.line('623032',x,y,hx+4,hy+1)
   d.line('79302e',x,y-gap,hx+4,hy-2)
   d.p(hx+3,hy-2,'d85a33')
 }
 hand(d,k,hx,hy)
}
function teaCup(d,k,t){
 const rise=[0,0,1,2,3,4,5,6,7,8,8,8,8,8,8,8,7,6,5,4,3,2,1,0][t]
 const x=48-Math.round(rise*.75),y=41-rise
 arm(d,k,44,39,45,44-Math.round(rise*.6),x-3,y+3)
 d.rr(x-4,y,x+4,y+6,ink,2);d.rr(x-3,y+1,x+3,y+5,'66b8a0')
 d.box(x-2,y+1,x,y+4,'dff5c9');d.el(x,y,4,1,ink)
 d.bars('fff3c2',x-3,y,x+3);d.bars('995135',x-2,y,x+2)
 arm(d,k,54,39,55,44-Math.round(rise*.4),x+5,y+3)
}
module.exports=function diner(kind,n,food=kind===2?2:0){
 const body=px(96,72),front=px(96,72)
 const k=kind,waiting=n<0,t=waiting?0:n%24
 const tea=food===2
 const dx=waiting?0:t<6?0:t<9?-1:t<=14?-2:t<18?-1:0
 const dy=t>=7&&t<=14?1:0
 const shut=n===-2||t>=10&&t<=15
 const {rr,bars,p}=body
 // Knees project toward the table. The waist stays inside the jacket width.
 const pants=['384c72','ba4534','54404d'][k],shadow=['253452','87303b','432737'][k]
 for(const [x,h] of [[39,58],[45,61]]){
   rr(x-2,47,x+3,h,ink,2)
   rr(x-1,48,x+2,h-1,k===1?'ffac7c':pants,1)
   rr(x-4,h-2,x+3,h+1,ink,1)
   bars(k===0?'7289ba':k===1?'d45535':'99583d',x-3,h-1,x+2)
 }
 rr(37,45,54,51,ink,3)
 rr(38,46,53,50,pants,2)
 bars(shadow,40,50,51,46,49,52)
 if(k===1)bars('ffdb75',41,48,51)
 clothing(body,k)
 body.shift(dx,dy,()=>{
   head(body,k,shut)
   if(!tea&&t>=9&&t<=12){rr(42,32,44,34,ink);bars('f57252',42,34,44)}
   else if(!tea&&t>=13&&t<=17)bars('953c34',43,33,44)
 })
 if(waiting){
   arm(front,k,45,39,45,42,44,44)
   arm(front,k,54,39,55,44,50,45)
 }else if(tea){
   teaCup(front,k,t)
 }else{
   // The far arm goes behind the bowl. The near wrist stays beyond its rim.
   arm(body,k,41,39,40,42,40,44)
   utensils(front,k,t,food===1,food===3)
 }
 return {body,front}
}
// Reuse the original cuffs and hand shapes for the tea service atlas.
module.exports.arm=arm
module.exports.clothing=clothing

module.exports.head=head
module.exports.portrait=portrait
module.exports.hairPalette=locks

// Start with the seated rest cel. Keep the upper lip and eyes registered
// while the jaw opens. The elder's lip sits under the moustache.
module.exports.speak=function speak(k,shape){
 const {body}=module.exports(k,-1)
 const mouth={d:'492337',r:'8f3942',t:'ed7966'}
 const lips=k===2
   ? ['','ddd/.r.','ddd/dtd','ddd/rrr']
   : ['','dd/rr','.r./ddd/rtr','ddd/rtr']
 if(shape)body.pic(43,k!==2&&shape===2?32:33,lips[shape],mouth)
 return body
}

