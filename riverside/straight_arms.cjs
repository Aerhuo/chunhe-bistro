'use strict'
// Front and rear share the same cuff, hand and five keyed sleeve silhouettes.
// Coordinates are relative to the centreline, 30 pixels above the soles.
const {ink}=require('./waitress_art.cjs')

// The advancing arm crosses the side seam. Neither wrist is animated by
// lengthening a sleeve. Highlights follow the fold just before the wrist.
const sweep=[0,0,0,1,1,2,3,3,4,4,4,4,4,3,3,2,1,1,0,0]
const palm=['xtssx','xsffx','xtfsx','.kxx.']
const cuff=['kuyyyuk','kwWWwyk','kywwwyk']
const cap=['....kkkk','..kOOook','.kOooork','.koooork']
const sections=[
 ['.krooork','.kroorrk','.kroorvk','kroorrvk','krorrvk','kroorvk','kroorvk','krrrvvk','kuvvvuk'],
 ['.krooork','.kroorrk','.kroorvk','.kroorvk','krorrvvk','kroorvk','kroorvk','krrrvvk','kuvvvuk'],
 ['.krooork','.kroorrk','.kroorvk','.kroorvk','.kroorvk','.krorrvk','.kroorvk','.krrrvvk','.kuvvvuk'],
 ['.krooork','.kroorrk','.kroorvk','.kroorvk','.kroorvk','.krroork','.kroorrk','.krrrvvk','.kuvvvuk'],
 ['.krooork','.kroorrk','.kroorvk','.kroorvk','.krroorrk','..krooork','..kroorrk','..krrrvvk','..kuvvvuk']
]
const binding=[0,0,1,1,2]
function lineSet(d,cx,side,x,y,rows,palette=ink){
 for(let j=0;j<rows.length;j++){
   const row=rows[j]
   for(let i=0;i<row.length;i++){
     if(row[i]!=='.')d.p(cx+side*(x-i),y+j,palette[row[i]])
   }
 }
}
function arms(d,cx,y,t,back,loaded){
 for(const side of [-1,1]){
   const rows=(x,j,art)=>lineSet(d,cx,side,x,y+j,art)
   const k=t<0?2:sweep[(t+(side>0?10:0))%20]
   if(loaded){
     // The far hands wrap around the tray, fully hidden from behind.
     rows(13,0,cap)
     rows(13,4,back?[
       '.krooork','.kroorrk','kroorrvk','kroorrvk','krroorvk',
       'kroorrvk','kroorrvk','.krrvvuk','.kuvvuk','..kuuk','...kk'
     ]:[
       '.krooork','.kroorrk','kroorrvk','kroorrvk','krroorvk',
       'krooorrrk','kroorrrvk','krorvvvuk','krrrvvuuk','.kuuuukk','..kkkk'
     ])
     if(!back)rows(10,10,['..kyyuk','.kyWWwk','kyWwwyk','kwwyyk','.kkk'])
     continue
   }
   rows(13,0,cap)
   rows(13,4,sections[k])
   const x=13-binding[k]
   rows(x,13,cuff)
   rows(x-1,16,palm)
 }
}
function fingertips(d,cx,y){
 for(const side of [-1,1]){
   lineSet(d,cx,side,10,y+1,['..xxx.','.xsffx','xsssstx','.xxxxx'])
 }
}
module.exports={arms,fingertips}
