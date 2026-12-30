'use strict'
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const html=path.resolve(__dirname,'../春和小馆-河畔.html')
http.createServer((req,res)=>{
 if(req.url!=='/'||!['GET','HEAD'].includes(req.method)){
   res.writeHead(404);res.end();return
 }
 res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'})
 res.end(req.method==='GET'?fs.readFileSync(html):undefined)
}).listen(8774,'127.0.0.1',()=>console.log('http://127.0.0.1:8774/'))
