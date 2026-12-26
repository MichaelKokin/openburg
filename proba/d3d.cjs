// d3d.cjs <куда> <какая часть> <на сколько частей> [proba] — сколько Direct3D собирает каждый вариант шейдера
const pw=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');const[,,out,ch,na,br]=process.argv;fs.mkdirSync(out,{recursive:true});const V=require('./d3d_var.cjs'),RE=fs.readFileSync(path.join(__dirname,'d3d.txt'),'utf8').trim(),Z=RE==='gruppy'?V.G:V.Z,MERKA=RE==='gruppy'?[['мерка: dy петли','dy',V.P.dy[0],V.petli(V.P.dy[1])]]:[];
const LOG=path.join(out,'d3d-'+ch+'.txt'),L=s=>{console.log(s);fs.appendFileSync(LOG,s+'\n')};const moi=[...MERKA,...Z.filter((_,i)=>i%na==ch)];
http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end('<!doctype html><canvas id=c></canvas>')}).listen(0,async function(){
 const b=await pw.chromium.launch(br==='proba'?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}:{channel:'chrome',args:['--ignore-gpu-blocklist','--use-angle=d3d11','--enable-unsafe-swiftshader','--disable-gpu-shader-disk-cache']});
 const p=await b.newPage();await p.goto('http://localhost:'+this.address().port+'/');
 await p.evaluate(()=>{window.gl=document.getElementById('c').getContext('webgl2');window.E=gl.getExtension('KHR_parallel_shader_compile');window.D=gl.getExtension('WEBGL_debug_shaders')});
 const t0=Date.now();
 for(const[m,n,v,f]of moi){if(Date.now()-t0>50*6e4){L('дальше не успели');break}
  const q=await p.evaluate(async([v,f])=>{const a=performance.now(),p=gl.createProgram(),H=[];for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);H.push(h)}gl.linkProgram(p);while(E&&!gl.getProgramParameter(p,E.COMPLETION_STATUS_KHR)&&performance.now()-a<4e5)await new Promise(r=>setTimeout(r,10));const ok=gl.getProgramParameter(p,gl.LINK_STATUS),ms=performance.now()-a,e=ok?'':(gl.getProgramInfoLog(p)||'')+(gl.getShaderInfoLog(H[1])||'');const h=D?.getTranslatedShaderSource(H[1])||'';gl.deleteProgram(p);return{ms,ok,e:e.slice(0,600),n:h.length,h}},[v,f]).catch(e=>({ms:-1,ok:false,e:e.message.slice(0,300),n:0,h:''}));
  L([m,(q.ms/1e3).toFixed(1)+' с',q.ok?'':'НЕ СОБРАЛСЯ '+q.e,q.n].join(' · '));
  if(/^(st|st\+|dy) (как есть|петли|все петли)$/.test(m)&&q.h)fs.writeFileSync(path.join(out,m.replace(/ /g,'_')+'.hlsl.txt'),q.h)}
 await b.close().catch(()=>{});process.exit()});
