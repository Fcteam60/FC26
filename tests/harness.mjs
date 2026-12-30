/* Sahte DOM ile tüm betikleri index.html sırasıyla tek global kapsamda yükler (test yardımcısı) */
import fs from "fs";import vm from "vm";import path from "path";
export function boot(root){
  const mkEl=()=>new Proxy(function(){}, {get:(t,k)=>k==="style"?new Proxy({}, {get:(t,p)=>typeof p==="string"?(()=>{}):undefined,set:()=>true}):k==="classList"?{add(){},remove(){},toggle(){},contains(){return false}}:k==="dataset"?{}:k==="getContext"?()=>new Proxy({}, {get:()=>()=>({width:10})}):k==="querySelectorAll"?()=>[]:k==="children"||k==="childNodes"?[]:(()=>mkEl()), set:()=>true, apply:()=>mkEl()});
  const doc={getElementById:()=>mkEl(),createElement:()=>mkEl(),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(t,f){(this.L=this.L||[]).push([t,f])},body:mkEl(),documentElement:mkEl(),fonts:{check:()=>true,load:async()=>{}}};
  const ls={};const ctx={console,document:doc,navigator:{userAgent:"node"},localStorage:{getItem:k=>ls[k]??null,setItem:(k,v)=>{ls[k]=String(v)},removeItem:k=>{delete ls[k]}},setTimeout,clearTimeout,performance,Image:class{},Date,Math,matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame:f=>setTimeout(f,0),indexedDB:undefined,location:{href:"",hash:""},addEventListener(){},removeEventListener(){},scrollTo(){},innerWidth:400,devicePixelRatio:1};
  ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  const order=[...html.matchAll(/<script src="([^"?]+)\?v=[^"]+" defer>/g)].map(m=>m[1]);
  const errs=[];
  for(const f of order){try{new vm.Script(fs.readFileSync(path.join(root,f),"utf8"),{filename:f}).runInContext(ctx)}catch(e){errs.push(f+": "+e.message.slice(0,140))}}
  return {ctx,errs,order};
}
