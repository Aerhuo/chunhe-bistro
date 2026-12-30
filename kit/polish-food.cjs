'use strict'
// Each sprite is painted in the same bottom-centred coordinates as the server's grip.
const px=require('../art/pixels.cjs')
const colors={
 K:'55313a',D:'314253',B:'326581',b:'569baf',c:'94cccb',i:'d7e8ce',w:'fff2d1',W:'fffcee',
 a:'90412e',s:'bd5a2b',o:'e37d29',m:'ffad38',y:'ffda56',h:'fff3a3',
 G:'245c43',g:'579533',l:'add744',r:'ac2623',R:'ee3920',P:'ff7650',
 k:'82402e',t:'bb713e',u:'de9e5d',v:'f8ca88',f:'ffe7b4',T:'336f6b',j:'57a893'
}
function art(d,x,y,...rows){d.pic(x,y,rows.join('/'),colors)}
function soup(d,n){
 art(d,0,0,
 '.......KKKKK',
 '....KKKWWWWWKKK',
 '...KWWWcccccWWWK',
 '..KWiccbbbbbcciWK',
 '.KWicciiiiiiiiccWK',
 'KWicciwwwwwwwwiccWK',
 'KWiiwwwwWWWWwwwiiwK',
 'DiWwwwwwwwwwwwwwicD',
 '.DbWWWWWWWWWWWWicD',
 '..DBbbccccccccbBD',
 '...DiWWibWibWicD',
 '....DciiiiiiibD',
 '.....DBbbbbBBD',
 '......DDDDDDD')
 if(!n)return
 art(d,2,3,
 '....aaaaaaa',
 '..aasooooosaa',
 '.asoyyyomyyosa',
 'asoymooyyooymoa',
 '.sooyyyoomyyos')
 if(n===1){
   art(d,3,5,'mhymmgloyy','oyyhyGgmyh')
   return
 }
 art(d,2,1,
 '.....v..u',
 '.GlG.vfuvf.WWW',
 'glgg.ufuvfWwwwW',
 'GggGg.vuvuWmmmw',
 '.GGGlG.uufWmmoW',
 'yyohhyyyomwwww')
}
function rice(d,n){
 const y=d.h-11
 art(d,0,y,
 '.......KKKKKKK',
 '...KKKKWWWWWWWKKKK',
 '.KKWWWWccccccciiiwKK',
 'KWWibcciwwwwwiccbciwK',
 'KWicwwwwwwwwwwwwwicwK',
 'DiWiwwwwfffffffwwiwiD',
 'DciWWWWWWWWWWWWWWiccD',
 '.DBccciiiiiiiiiccbBD',
 '...DBbbcccccccbbBD',
 '.....DBBBBBBBBBD',
 '......DDDDDDDDD')
 if(!n)return
 if(n===2)art(d,2,y-1,
 '.....aaaaaaa',
 '...aohhhyyymoa',
 '..amhyyPPRyyymo',
 'GlgmmyRRrRRyPRmoa',
 'lgGmPRRmyrRRRymoa',
 'GgGoRryyyyrmyyoaa',
 '..asommmmmmmooa',
 '....aasssssaa')
 else art(d,3,y-1,
 '....aaa',
 '..aohhyo',
 '.amhyPRmo',
 'ammyRRrmsv',
 'amPRRmysufg',
 'aoRryyosfou.v',
 '.sommmotv.g',
 '...aaa')
}
function bun(d,x,y){
 art(d,x-3,y,
 '..uWu',
 '.tWvwt',
 'tWWuWfu',
 'vWwfwwv',
 'vwwwwfv',
 '.tuuvt')
}
function bamboo(d,n){
 const y=d.h-12
 art(d,0,y,
 '......KKKKKKK',
 '...KKKvvfffvvKKK',
 '.KKvvuutttttuuvvKK',
 'KvfutkaaaaakkkttuvK',
 'KvtkkututututukktuK',
 'KuvfttututututufvuK',
 'KtvvffvvvvvvvffvutK',
 'KsttuuvvvvvvvuuttkK',
 'KuuvtuutuuuutuuuttK',
 'KttuuvvuvvvvvuuutkK',
 '..KKtttttttttttKK',
 '......KKKKKKK')
 if(n===2){bun(d,5,y-1);bun(d,13,y-1)}
 if(n)bun(d,9,y+2)
}
function cup(d,onTable=true){
 if(onTable)d.el(6,10,6,2,'a65534')
 art(d,1,0,
 '...KKK',
 '.KKWWWKK',
 'KWumomuwK',
 'DwiWWWicD',
 'DbciiicbD',
 'DTjcjjjTD',
 'DTjWjjcTD',
 'DTjcWcjTD',
 '.DTjjjTD',
 '..DBBBD')
}
function pickles(d){
 d.el(11,7,10,4,'a65534')
 d.el(10,6,10,4,'314253')
 d.el(10,5,10,4,'326581')
 d.el(10,5,9,3,'d7e8ce')
 d.el(10,4,9,3,'fffcee')
 d.el(10,4,7,2,'569baf')
 d.el(10,4,6,2,'fff2d1')
 art(d,4,0,
 '...GglG',
 '.GgllgG..GggG',
 'GlhlgG.PPRllgG',
 'ggggG.PRRrGggG',
 '.GGGGlhlgGGGG',
 '....GgggG',
 '.....GGG')
}
module.exports=function(key,d,meta){
 const f=/^food([012])_([012])$/.exec(key)
 const paint=f?[soup,rice,bamboo][+f[1]]:/^t_side[012]$/.test(key)&&d.w===22&&d.h===12?pickles:/^t_cup[012]$/.test(key)&&d.w===13&&d.h===13?cup:null
 if(!paint)return d
 const out=px(d.w,d.h)
 paint(out,f?+f[2]:true)
 return out
}
module.exports.cup=cup

