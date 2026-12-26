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
module.exports={Z,petli,shum,P,N};
