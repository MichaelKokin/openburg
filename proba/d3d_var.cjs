// варианты шейдеров для замера сборки в Direct3D: [метка, имя программы, вершинный, точечный]
const P=require('./d3d_progs.json');
const vst=s=>s.replace(/(precision highp sampler2DArray;)/,'$1uniform int uPv;');
const FOR=/for\(int (\w)=(-?\d+);\1(<=?)(\d+);\1\+\+\)/g;
// число шагов прячем от компилятора: uPv всегда ноль
const shum=s=>vst(s.replace('for(int i=0;i<5;i++){s+=a*vn(p)','for(int i=0;i<5+uPv;i++){s+=a*vn(p)'));
const petli=s=>vst(s.replace(FOR,(m,i,a,o,n,ofs)=>/^s\+=texture\(t/.test(s.slice(ofs+m.length))?m:`for(int ${i}=${a};${i}${o}${n}+uPv;${i}++)`));
const lampy=s=>vst(s.replace(/for\(int i=0;i<10;i\+\+\)/g,'for(int i=0;i<10+uPv;i++)'));
const bezShuma=s=>s.replace(/float fbm\(vec2 p\)\{.*?return s;\}/,'float fbm(vec2 p){return vn(p);}');
const tolko=(...l)=>s=>s.replace(/\bM==(\d+)\b/g,(m,k)=>l.includes(+k)?m:'false');
const bez=(...l)=>s=>s.replace(/\bM==(\d+)\b/g,(m,k)=>l.includes(+k)?'false':m);
const bezLamp=s=>s.replace(/for\(int i=0;i<10;i\+\+\)\{if\(i>=uLN\)break;/g,'for(int i=0;i<0;i++){');
const ii=(...f)=>s=>f.reduce((a,b)=>b(a),s);
const Z=[];const d=(m,n,f=s=>s)=>Z.push([m,n,P[n][0],f(P[n][1])]);
d('st как есть','st');d('st шум','st',shum);d('st все петли','st',petli);d('st лампы','st',lampy);d('st шум в одну октаву','st',bezShuma);d('st без ламп','st',bezLamp);
d('st без материалов','st',tolko());d('st без материалов, петли','st',ii(tolko(),petli));
d('dy как есть','dy');d('dy петли','dy',petli);d('stc как есть','stc');d('stc петли','stc',petli);d('dyc петли','dyc',petli);
d('st+ как есть','st+');d('st+ петли','st+',petli);d('dy+ петли','dy+',petli);d('stc+ петли','stc+',petli);d('dyc+ петли','dyc+',petli);
d('pp как есть','pp');d('pp петли','pp',petli);d('ppc петли','ppc',petli);d('pp+ петли','pp+',petli);d('tex как есть','tex');d('tex петли','tex',petli);d('sky','sky');d('post','post');d('ao','ao');d('glow','glow');d('sm','sm');d('nyg','nyg');
const N=[...new Set([...P.st[1].matchAll(/\bM==(\d+)\b/g)].map(m=>+m[1]))].sort((a,b)=>a-b);
for(const k of N)d('st только '+k+', петли','st',ii(tolko(k),petli));
for(const k of N)d('st без '+k+', петли','st',ii(bez(k),petli));
// ── группы материалов: каждая — отдельная программа
const gr=(l,ext)=>s=>{s=s.replace(/\bM==(\d+)\b/g,(m,k)=>l.includes(+k)?m:'false');if(!l.some(n=>n<16))s=s.replace(/\bM<16\b/g,'false');return l.length===1&&l[0]===23?s.replace('int M=vM;','const int M=23;'):s};
const R=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const GR={фактуры:R(0,15),мелочь:[16,17,18,19,21,24,25,26,27,28,29,30,33,34,94,96],'мелочь без снега':[16,17,18,19,21,24,25,26,27,28,29,30,33,34],стены:[37],окна:[38,20],'окна 38':[38],'окна 20':[20],город:[35,36],'город и окна 20':[35,36,20],вырезы:[22,39,40,41,90,92,97],листва:[22,90],решётки:[39,40,41,92,97],'вода и машины':[31,32,42,43,91,95],'вода':[31,32,91,95],машины:[42,43],стекло:[23],'стены и окна':[37,38],'фактуры и мелочь':[...R(0,15),16,17,18,19,21,24,25,26,27,28,29,30,33,34]};
const VESHI=[1,5,6,8,11,13,14,16,17,18,19,21,24,27,28,29,30];
const G=[];const g=(m,n,...f)=>G.push([m,n,P[n][0],ii(...f,petli)(P[n][1])]);
for(const n of['st','st+'])for(const k in GR)g(n+' '+k,n,gr(GR[k]));
for(const n of['dy','dy+']){const x=n==='dy'?[]:R(90,97);g(n+' вещи',n,gr([...VESHI,42,43,...x]));g(n+' вещи без машин',n,gr([...VESHI,...x]));g(n+' машины',n,gr([42,43]));g(n+' стекло',n,gr([23]));g(n+' гладкое',n,gr([1,5,6,8,11,13,14]));g(n+' блеск',n,gr([16,17,18,19,21,24,27,28,29,30]))}
g('stc','stc');g('stc+','stc+');
module.exports={Z,petli,shum,P,N,G,GR};
