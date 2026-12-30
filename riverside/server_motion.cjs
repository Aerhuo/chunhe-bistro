'use strict'
// Only the four diagonal views are playable. Keep the gait phase when switching.
const headings=[2,6,10,14]
const states=[
 {id:'free',name:'空手',body:'walk',item:null},
 {id:'tray',name:'空托盘',body:'carry',item:null},
 {id:'clean',name:'净碗',body:'carry',item:'food0_0'},
 {id:'full',name:'上菜',body:'carry',item:'food@_2'},
 {id:'used',name:'脏碗',body:'carry',item:'leftovers@'}
]
function registerMotion(){
 const ref=(key,flip=false,behind=false)=>({key:'s0_'+key,flip,behind})
 const walks={},standing={}
 for(const body of ['walk','carry']){
   const loaded=body==='carry'
   const pose=(angle,t=-1)=>ref(body+Math.min(angle,16-angle)+'_'+t,angle>8,loaded&&Math.min(angle,16-angle)<2)
   for(const h of headings){
     walks[body+h]=Array.from({length:20},(_,i)=>pose(h,i))
     standing[body+h]=[pose(h)]
   }
 }
 return {headings,names:['右后','右前','左前','左后'],anchor:[48,62],states,standing,walks}
}
module.exports=registerMotion
