'use strict'
// Capture the individual drawing operations before they are flattened.
// Regenerate this small adapter when the original table art changes.
const fs=require('fs'),path=require('path')
let s=fs.readFileSync(path.join(__dirname,'../riverside/props.cjs'),'utf8').replace("require('./iso.cjs')","require('../riverside/iso.cjs')").replace("require('./world.js')","require('../riverside/world.js')")
function rep(a,b){if(!s.includes(a))throw Error(a);s=s.replace(a,b)}
rep("kind,leaveSpace=false){","kind,leaveSpace=false,part=''){")
rep("if(layer==='foot'){","if(layer==='foot'){\n   if(part==='shadow'){")
rep('stool(...sets[kind].rearSeat)',"}\n   if(part==='stool')stool(...sets[kind].rearSeat)\n   if(part==='legs'){")
rep("if(layer==='table'){","}\n if(layer==='table'){\n   if(part==='top'){")
rep('   // Woven linen', "   }\n   if(part==='linen'){\n   // Woven linen")
rep('   // Small porcelain', "   }\n   if(part==='side'){\n   // Small porcelain")
rep('   // Teacup', "   }\n   if(part==='cup'){\n   // Teacup")
rep('     el(44,46', '     el(44,46')
rep(" if(layer==='seat')"," }\n if(layer==='seat')")
s=s.slice(0,s.indexOf('function bowl(stage)'))+s.slice(s.indexOf('function cabinet()'),s.indexOf('module.exports='))
rep('function cabinet()', "function cabinet(part)")
rep('   top(8,85', "   if(part==='case'){\n   top(8,85")
rep('   top(7,102', "   }\n   if(part==='cloth'){\n   top(7,102")
rep('   for(let a=0;a<2;a++){', "   }\n   for(let a=0;a<2;a++){\n     if(part!=='stack'+a)continue")
s+=`
module.exports=function(){
 const result={}
 const add=(key,id,name,kind,d)=>(result[key]??=[]).push({id:'t_'+id,name,kind,d})
 for(const [id,n] of Object.entries({case:'餐边柜',cloth:'橘红桌旗',stack0:'青瓷碟叠 1',stack1:'青瓷碟叠 2'}))
    add('cabinet',id,n,id==='case'?'base':'prop',cabinet(id))
 for(let i=0;i<3;i++){
    const zone=['左','右','前'][i]+'桌'
    for(const [layer,items] of Object.entries({foot:{shadow:'投影',stool:'后凳',legs:'桌腿'},table:{top:'木桌面',linen:'桌旗',side:'小菜',cup:'茶杯'},seat:{seat:'前凳'}})){
      const key=layer==='table'&&i===2?'tableTea':layer+i
      for(const [id,n] of Object.entries(items))add(key,id+i,zone+' · '+n,['shadow','legs','top'].includes(id)?'base':'prop',diningLayer(layer,i,true,id))
    }
 }
 return result
}
`
fs.writeFileSync(path.join(__dirname,'props.cjs'),s)

