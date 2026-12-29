// Расчёт света: для каждой вершины — свет ламп (RGB, с отскоками), видимость неба, свет диджейских приборов.
#include <cstdio>
#include <vector>
#include <cmath>
#include <algorithm>
#include <thread>
#include <atomic>
#include <cstdint>
#include <unordered_map>
using namespace std;struct V{float x,y,z;};
static V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}static V operator*(V a,float k){return{a.x*k,a.y*k,a.z*k};}static V mul(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}static V norm(V a){float l=sqrtf(dot(a,a));return l>1e-12f?a*(1/l):V{0,1,0};}
struct Rng{uint32_t s;float operator()(){s^=s<<13;s^=s>>17;s^=s<<5;return (s>>8)*(1.f/16777216.f);}};
struct Tri{V a,e1,e2;uint32_t v;uint8_t leaf;};struct Node{float lo[3],hi[3];int l,n;};
vector<V> P,N,C;vector<uint32_t> I;vector<uint8_t> K;vector<Tri> T;vector<Node> B;struct Light{V p,c;float r;int g;};vector<Light> L;vector<V> Pr;
static float comp(V a,int k){return k==0?a.x:k==1?a.y:a.z;}
int build(vector<Tri>&t,int s,int e){Node n;for(int k=0;k<3;k++){n.lo[k]=1e9;n.hi[k]=-1e9;}float cl[3]={1e9,1e9,1e9},ch[3]={-1e9,-1e9,-1e9};for(int i=s;i<e;i++){V v[3]={t[i].a,t[i].a+t[i].e1,t[i].a+t[i].e2};V c=(v[0]+v[1]+v[2])*(1/3.f);for(int k=0;k<3;k++){for(auto&q:v){n.lo[k]=min(n.lo[k],comp(q,k));n.hi[k]=max(n.hi[k],comp(q,k));}cl[k]=min(cl[k],comp(c,k));ch[k]=max(ch[k],comp(c,k));}}
 int id=B.size();B.push_back(n);if(e-s<=4){B[id].l=s;B[id].n=e-s;return id;}
 int ax=0;for(int k=1;k<3;k++)if(ch[k]-cl[k]>ch[ax]-cl[ax])ax=k;const int BN=16;float ext=ch[ax]-cl[ax];int m=(s+e)/2;auto cen=[&](const Tri&q){return comp(q.a+(q.e1+q.e2)*(1/3.f),ax);};
 if(ext>1e-7f){struct Bk{float lo[3],hi[3];int n;}b[BN];for(auto&q:b){q.n=0;for(int k=0;k<3;k++){q.lo[k]=1e9;q.hi[k]=-1e9;}}for(int i=s;i<e;i++){int q=min(BN-1,(int)((cen(t[i])-cl[ax])/ext*BN));b[q].n++;V v[3]={t[i].a,t[i].a+t[i].e1,t[i].a+t[i].e2};for(auto&w:v)for(int k=0;k<3;k++){b[q].lo[k]=min(b[q].lo[k],comp(w,k));b[q].hi[k]=max(b[q].hi[k],comp(w,k));}}
  float best=1e30;int bs=-1;for(int q=1;q<BN;q++){auto ar=[&](int f,int g,int&c){float lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9};c=0;for(int i=f;i<g;i++)if(b[i].n){c+=b[i].n;for(int k=0;k<3;k++){lo[k]=min(lo[k],b[i].lo[k]);hi[k]=max(hi[k],b[i].hi[k]);}}if(!c)return 0.f;float x=hi[0]-lo[0],y=hi[1]-lo[1],z=hi[2]-lo[2];return x*y+y*z+z*x;};int c1,c2;float a1=ar(0,q,c1),a2=ar(q,BN,c2);if(!c1||!c2)continue;float co=a1*c1+a2*c2;if(co<best){best=co;bs=q;}}
  if(bs>0){auto it=partition(t.begin()+s,t.begin()+e,[&](const Tri&q){return min(BN-1,(int)((cen(q)-cl[ax])/ext*BN))<bs;});m=it-t.begin();}}
 if(m<=s||m>=e)m=(s+e)/2;build(t,s,m);int r=build(t,m,e);B[id].l=r;B[id].n=0;return id;}
struct Hit{float t,u,v;int i;};
static bool trace(V o,V d,float tm,Hit*h,Rng&R){V iv={1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z)};int st[64],sp=0;st[sp++]=0;bool hit=false;while(sp){int id=st[--sp];const Node&n=B[id];float t0=0,t1=tm;{float a=(n.lo[0]-o.x)*iv.x,b=(n.hi[0]-o.x)*iv.x;t0=max(t0,min(a,b));t1=min(t1,max(a,b));a=(n.lo[1]-o.y)*iv.y;b=(n.hi[1]-o.y)*iv.y;t0=max(t0,min(a,b));t1=min(t1,max(a,b));a=(n.lo[2]-o.z)*iv.z;b=(n.hi[2]-o.z)*iv.z;t0=max(t0,min(a,b));t1=min(t1,max(a,b));}if(t0>t1)continue;
  if(n.n){for(int i=n.l;i<n.l+n.n;i++){const Tri&t=T[i];V p=cross(d,t.e2);float de=dot(t.e1,p);if(fabsf(de)<1e-12f)continue;float in=1/de;V s=o-t.a;float u=dot(s,p)*in;if(u<0||u>1)continue;V q=cross(s,t.e1);float v=dot(d,q)*in;if(v<0||u+v>1)continue;float w=dot(t.e2,q)*in;if(w<1e-4f||w>=tm)continue;if(t.leaf&&R()<.55f)continue;if(!h)return true;tm=w;h->t=w;h->u=u;h->v=v;h->i=i;hit=true;}}else{st[sp++]=n.l;st[sp++]=id+1;}}return hit;}
static V cosdir(V n,Rng&R){float a=6.2831853f*R(),r=sqrtf(R());V t=norm(fabsf(n.y)<.9f?cross(n,V{0,1,0}):cross(n,V{1,0,0})),b=cross(n,t);float z=sqrtf(max(0.f,1-r*r));return norm(t*(r*cosf(a))+b*(r*sinf(a))+n*z);}
static V cosdir2(V n,float u,float v){float a=6.2831853f*u,r=sqrtf(v);V t=norm(fabsf(n.y)<.9f?cross(n,V{0,1,0}):cross(n,V{1,0,0})),b=cross(n,t);return norm(t*(r*cosf(a))+b*(r*sinf(a))+n*sqrtf(max(0.f,1-v)));}
static unordered_map<int64_t,vector<int>> LG;static const float CS=4;static int64_t key(int x,int y,int z){return((int64_t)(x+20000)<<32)|((int64_t)(y+2000)<<16)|(z+20000);}
struct Out{V art;float sky,dj;};struct Acc{Out d,b;};// d — прямой свет ламп, b — отскоки и небо: их сглаживаем по-разному
// одна лампа из всех рядом, выбранная по вкладу: луч на отскок вместо луча на каждую лампу
static void direct(V p,V n,Rng&R,Out&o,V w,float ww,float md=.02f){auto it=LG.find(key(floorf(p.x/CS),floorf(p.y/CS),floorf(p.z/CS)));if(it==LG.end())return;float sm[2]={0,0},pm[2]={0,0},pe[2]={0,0};int pk[2]={-1,-1};
 for(int li:it->second){const Light&l=L[li];V q=l.p-p;float c=dot(q,n);if(c<=0)continue;float d2=dot(q,q),e=c/(sqrtf(d2)*max(d2,md)),m=e*max(l.c.x,max(l.c.y,l.c.z));int g=l.g?1:0;sm[g]+=m;if(R()*sm[g]<m){pk[g]=li;pm[g]=m;pe[g]=e;}}
 for(int g=0;g<2;g++)if(pk[g]>=0){const Light&l=L[pk[g]];if(sm[g]*max(w.x,max(w.y,w.z))<2e-5f)continue;float a=R()*6.283f,b=R()*2-1,s=sqrtf(1-b*b)*l.r;V d=l.p+V{cosf(a)*s,b*l.r,sinf(a)*s}-p;float ds=sqrtf(dot(d,d));d=d*(1/ds);if(dot(d,n)<=0||trace(p,d,ds-l.r-.02f,nullptr,R))continue;float e=pe[g]*sm[g]/pm[g];if(g)o.dj+=e*l.c.x*ww;else o.art=o.art+mul(l.c,w)*e;}}
// вода (WL — её уровень): отражает небо и стены по Френелю, чуть светится сама; так светлеют своды мостов
static bool JIT=false;static float WL=-1e9f;static bool water(V&x,V&d,V&w,bool hit,Hit&h,Rng&R){if(d.y>-1e-3f)return hit;float t=(WL-x.y)/d.y;if(t<=1e-3f||t>400||(hit&&h.t<=t))return hit;float c=1+d.y,F=.02f+.98f*c*c*c*c*c,k=F+.045f;x=x+d*t;x.y=WL+.002f;w=w*k;if(R()*k<F){d.y=-d.y;d=norm(d+V{(R()-.5f)*.16f,(R()-.5f)*.1f,(R()-.5f)*.16f});if(d.y<.004f)d.y=.004f;}else d=cosdir(V{0,1,0},R);return trace(x,d,400,&h,R);}
static Acc sample(V p,V n,int spp,uint32_t seed,int&bad,float jit=0){Rng R{seed*2654435761u+12345u|1};for(int i=0;i<4;i++)R();Acc o{{{0,0,0},0,0},{{0,0,0},0,0}};bad=0;int nd=0;float ru=R(),rv=R();
 for(int s=0;s<spp;s++){V x=p,m=n;if(jit>0){V t=norm(V{-n.z,0,n.x});x=x+t*((R()*2-1)*jit)+V{0,(R()*2-1)*jit*.6f,0}+n*.03f;}
   // редкая сетка (jit<0): свет берём не в одной точке, а по площадке вокруг неё, иначе угол под наличником или балконом чернит всю стену; за стену и за плиту не заходим — смотрим в 30 см над поверхностью
   else if(jit<0){V t=norm(fabsf(n.y)<.9f?cross(n,V{0,1,0}):cross(n,V{1,0,0})),e=cross(n,t),q=t*((R()*2-1)*-jit)+e*((R()*2-1)*-jit);float l=sqrtf(dot(q,q));if(l>.02f&&trace(x+n*.3f,q*(1/l),l,nullptr,R)){bad++;continue;}x=x+q+n*.004f;}
   V w{1,1,1};Out od{{0,0,0},0,0};direct(x,m,R,od,w,1);bool ok=true;
  for(int b=0;b<3;b++){float u=ru+s*.7548776662f,v=rv+s*.5698402910f;V d=b?cosdir(m,R):cosdir2(m,u-floorf(u),v-floorf(v));Hit h;bool ht=trace(x,d,400,&h,R);if(WL>-1e8f)ht=water(x,d,w,ht,h,R);if(!ht){if(d.y>-.02f)o.b.sky+=(w.x+w.y+w.z)/3*(.55f+.45f*max(0.f,1-d.y));break;}const Tri&t=T[h.i];uint32_t v0=t.v;uint32_t i0=I[v0*3],i1=I[v0*3+1],i2=I[v0*3+2];V gn=norm(cross(t.e1,t.e2));V sn=norm(N[i0]*(1-h.u-h.v)+N[i1]*h.u+N[i2]*h.v);if(dot(gn,sn)<0)gn=gn*-1;if(dot(gn,d)>0){if(b==0){bad++;if(jit<0)ok=false;}if(!t.leaf)break;gn=gn*-1;}
   V al=C[i0]*(1-h.u-h.v)+C[i1]*h.u+C[i2]*h.v;w=mul(w,al);float mx=max(w.x,max(w.y,w.z));if(mx<.02f)break;x=x+d*h.t+gn*.004f;m=gn;direct(x,m,R,o.b,w,(w.x+w.y+w.z)/3,.12f);}
   if(ok){o.d.art=o.d.art+od.art;o.d.dj+=od.dj;nd++;}}
 float k=1.f/(jit!=0?max(1,spp-bad):spp),kd=1.f/max(1,nd);o.d.art=o.d.art*kd;o.d.dj*=kd;o.b.art=o.b.art*k;o.b.sky*=k;o.b.dj*=k;return o;}
int main(int c,char**a){FILE*f=fopen(a[1],"rb");uint32_t h[4];if(fread(h,4,4,f)!=4)return 1;int spp=atoi(a[3]);if(const char*e=getenv("WL"))WL=atof(e);JIT=getenv("JIT")!=nullptr;uint32_t n=h[0],nt=h[1];P.resize(n);N.resize(n);C.resize(n);I.resize(nt*3);K.resize(n);auto rd=[&](void*p,size_t s){if(fread(p,1,s,f)!=s)exit(2);};rd(P.data(),n*12);rd(N.data(),n*12);rd(C.data(),n*12);rd(I.data(),nt*12);vector<float> lb(h[2]*8);rd(lb.data(),lb.size()*4);Pr.resize(h[3]);rd(Pr.data(),h[3]*12);rd(K.data(),n);fclose(f);
 for(uint32_t i=0;i<h[2];i++){float*q=&lb[i*8];L.push_back({{q[0],q[1],q[2]},{q[3],q[4],q[5]},q[6],(int)q[7]});}
 vector<V> cen(n,V{0,0,0});vector<int> cnt(n,0);
 // точку отсчёта сдвигаем внутрь от каждой кромки, иначе узкие карнизы ловят свет из-за стены
for(uint32_t i=0;i<nt;i++){V x=P[I[i*3]],y=P[I[i*3+1]],z=P[I[i*3+2]];for(int k=0;k<3;k++){uint32_t v=I[i*3+k];cnt[v]++;for(int e=1;e<3;e++){V d=P[I[i*3+(k+e)%3]]-P[v];float l=sqrtf(dot(d,d));if(l>1e-6f)cen[v]=cen[v]+d*(min(.03f,l*.3f)*.6f/l);}}if(K[I[i*3]]==19)continue;T.push_back({x,y-x,z-x,i,(uint8_t)(K[I[i*3]]==22)});}
 B.reserve(T.size()*2);build(T,0,T.size());printf("BVH %zu узлов, треуг %zu\n",B.size(),T.size());
 for(size_t i=0;i<L.size();i++){auto&l=L[i];float mx=max(l.c.x,max(l.c.y,l.c.z));float r=min(38.f,sqrtf(mx/.004f));int x0=floorf((l.p.x-r)/CS),x1=floorf((l.p.x+r)/CS),y0=floorf((l.p.y-r)/CS),y1=floorf((l.p.y+r)/CS),z0=floorf((l.p.z-r)/CS),z1=floorf((l.p.z+r)/CS);for(int x=x0;x<=x1;x++)for(int y=y0;y<=y1;y++)for(int z=z0;z<=z1;z++)LG[key(x,y,z)].push_back(i);}
 vector<Acc> O(n);vector<uint8_t> bd(n,0);const Acc Z{{{0,0,0},0,0},{{0,0,0},0,0}};float bx[6]={-1e9,1e9,-1e9,1e9,-1e9,1e9};if(const char*e=getenv("BOX"))sscanf(e,"%f,%f,%f,%f,%f,%f",bx,bx+1,bx+2,bx+3,bx+4,bx+5);// BOX=x0,x1,y0,y1,z0,z1 — пробный кусок
 auto in=[&](V p){return p.x>=bx[0]&&p.x<=bx[1]&&p.y>=bx[2]&&p.y<=bx[3]&&p.z>=bx[4]&&p.z<=bx[5];};
 vector<float> sp(n,0);{vector<int> c2(n,0);for(uint32_t i=0;i<nt;i++)for(int k=0;k<3;k++){uint32_t v=I[i*3+k];for(int e=1;e<3;e++){V d=P[I[i*3+(k+e)%3]]-P[v];sp[v]+=min(3.f,sqrtf(dot(d,d)));c2[v]++;}}for(uint32_t i=0;i<n;i++)if(c2[i])sp[i]/=c2[i];}// средний шаг сетки у вершины
 atomic<uint32_t> nx{0};auto wk=[&]{for(;;){uint32_t s=nx.fetch_add(512);if(s>=n)break;for(uint32_t i=s;i<min(n,s+512);i++){if(!cnt[i]||!in(P[i])){O[i]=Z;bd[i]=1;continue;}// сдвиг только вдоль поверхности: иначе на куполах и статуях точка проваливается внутрь
V g=cen[i];g=g-N[i]*dot(g,N[i]);float l=sqrtf(dot(g,g));if(l>.04f){g=g*(.04f/l);l=.04f;}V p=P[i]+g+N[i]*(.006f+.2f*l);int b;O[i]=sample(p,N[i],K[i]==20||K[i]==19?4:sp[i]<.05f?max(4,spp/3):sp[i]<.12f?max(5,spp/2):spp,i+7,b,K[i]==35?1.4f:JIT&&sp[i]>.9f&&K[i]!=19&&K[i]!=20&&K[i]!=22&&K[i]!=31?-min(1.1f,sp[i]*.35f):0.f);if(b>(K[i]==22?spp:(sp[i]<.05f?max(4,spp/3):sp[i]<.12f?max(5,spp/2):spp)*.5f))bd[i]=1;}if((s/512)%400==0){printf("%d%% ",(int)(100.0*s/n));fflush(stdout);}}};
 int nt2=thread::hardware_concurrency();{vector<thread> t;for(int i=0;i<nt2;i++)t.emplace_back(wk);for(auto&q:t)q.join();}
 // сглаживание шума: соседи с близкой нормалью
 unordered_map<int64_t,vector<uint32_t>> G;const float gs=.35f;auto gk=[&](int x,int y,int z){return((int64_t)(x+400000)<<40)|((int64_t)(y+2000)<<22)|(z+200000);};for(uint32_t i=0;i<n;i++)if(!bd[i])G[gk(floorf(P[i].x/gs),floorf(P[i].y/gs),floorf(P[i].z/gs))].push_back(i);
 vector<Out> S(n);auto add=[](Out&a,const Out&b,float e){a.art=a.art+b.art*e;a.sky+=b.sky*e;a.dj+=b.dj*e;};
 auto pass=[&](int mode){vector<Out> Q(n);nx=0;auto sm=[&]{Rng R{99991};for(;;){uint32_t s=nx.fetch_add(2048);if(s>=n)break;for(uint32_t i=s;i<min(n,s+2048);i++){const Out&me=mode?O[i].b:O[i].d;if(!in(P[i])){Q[i]=me;continue;}Out a{{0,0,0},0,0};float w=0;
   float rr=bd[i]?.35f:mode?min(1.25f,max(.17f,sp[i]*1.5f)):.17f,nm=bd[i]?.3f:.9f;int c=(int)ceilf(rr/gs);int x=floorf(P[i].x/gs),y=floorf(P[i].y/gs),z=floorf(P[i].z/gs);
   for(int dx=-c;dx<=c;dx++)for(int dy=-c;dy<=c;dy++)for(int dz=-c;dz<=c;dz++){if(c>1){V q{(x+dx+.5f)*gs-P[i].x,(y+dy+.5f)*gs-P[i].y,(z+dz+.5f)*gs-P[i].z};if(fabsf(dot(q,N[i]))>.36f)continue;}auto it=G.find(gk(x+dx,y+dy,z+dz));if(it==G.end())continue;size_t st=max<size_t>(1,it->second.size()/(c>1?12:60));for(size_t q=(i%st);q<it->second.size();q+=st){uint32_t j=it->second[q];if(j==i)continue;float nd=dot(N[i],N[j]);if(nd<nm)continue;V d=P[j]-P[i];float d2=dot(d,d);if(d2>rr*rr)continue;if(fabsf(dot(d,N[i]))>.05f&&!bd[i])continue;
     if(mode&&d2>.09f){float l=sqrtf(d2);V o=P[i]+N[i]*.05f;if(trace(o,d*(1/l),l-.02f,nullptr,R))continue;}
     float e=expf(-d2/(rr*rr)*(mode?2.2f:4.f))*nd*(mode?min(1.f,sp[j]/max(.02f,sp[i])+.15f):1.f);add(a,mode?O[j].b:O[j].d,e);w+=e;}}
   if(!bd[i]){add(a,me,1);w+=1;}Q[i]=w>0?Out{a.art*(1/w),a.sky/w,a.dj/w}:me;}}};{vector<thread> t;for(int i=0;i<nt2;i++)t.emplace_back(sm);for(auto&q:t)q.join();}for(uint32_t i=0;i<n;i++)(mode?O[i].b:O[i].d)=Q[i];};
 pass(0);for(int k=0;k<(spp>=48?2:3);k++)pass(1);for(uint32_t i=0;i<n;i++)S[i]=Out{O[i].d.art+O[i].b.art,O[i].b.sky,O[i].d.dj+O[i].b.dj};
  // спрятанные вершины редкой сетки: свет ближайших видимых точек той же плоскости
  if(JIT){unordered_map<int64_t,vector<uint32_t>> H;const float hs=1.5f;for(uint32_t i=0;i<n;i++)if(!bd[i]&&sp[i]>.25f)H[gk(floorf(P[i].x/hs),floorf(P[i].y/hs),floorf(P[i].z/hs))].push_back(i);
   nx=0;auto fw=[&]{for(;;){uint32_t s=nx.fetch_add(2048);if(s>=n)break;for(uint32_t i=s;i<min(n,s+2048);i++){if(!bd[i]||sp[i]<.5f||!in(P[i]))continue;Out a{{0,0,0},0,0};float w=0;int x=floorf(P[i].x/hs),y=floorf(P[i].y/hs),z=floorf(P[i].z/hs);
     for(int c=1;c<=2&&w<=0;c++)for(int dx=-c;dx<=c;dx++)for(int dy=-c;dy<=c;dy++)for(int dz=-c;dz<=c;dz++){auto it=H.find(gk(x+dx,y+dy,z+dz));if(it==H.end())continue;for(uint32_t j:it->second){if(dot(N[i],N[j])<.94f)continue;V d=P[j]-P[i];if(fabsf(dot(d,N[i]))>.12f)continue;float e=1/(dot(d,d)+.04f);add(a,S[j],e);w+=e;}}
     if(w>0)S[i]=Out{a.art*(1/w),a.sky/w,a.dj/w};}}};vector<thread> t;for(int i=0;i<nt2;i++)t.emplace_back(fw);for(auto&q:t)q.join();}
 // вершины внутри стен и колонн: берём свет у соседей по сетке
 {vector<uint8_t> ok(n,1);for(uint32_t i=0;i<n;i++)if(bd[i]&&S[i].sky<1e-4f&&S[i].art.x<1e-4f)ok[i]=0;for(int it=0;it<6;it++){vector<Out> A(n,Out{{0,0,0},0,0});vector<uint8_t> c2(n,0);for(uint32_t t=0;t<nt;t++)for(int k=0;k<3;k++){uint32_t v=I[t*3+k];if(ok[v])continue;for(int e=1;e<3;e++){uint32_t w=I[t*3+(k+e)%3];if(!ok[w]||c2[v]>200)continue;A[v].art=A[v].art+S[w].art;A[v].sky+=S[w].sky;A[v].dj+=S[w].dj;c2[v]++;}}int q=0;for(uint32_t i=0;i<n;i++)if(c2[i]){float k=1.f/c2[i];S[i]={A[i].art*k,A[i].sky*k,A[i].dj*k};ok[i]=1;q++;}if(!q)break;}}
 vector<float> pr(Pr.size()*6*5);nx=0;auto pw=[&]{for(;;){uint32_t i=nx.fetch_add(1);if(i>=Pr.size())break;V d[6]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};for(int k=0;k<6;k++){int b;if(!in(Pr[i]))continue;Acc q2=sample(Pr[i],d[k],spp*3,i*6+k+99,b);Out o{q2.d.art+q2.b.art,q2.b.sky,q2.d.dj+q2.b.dj};float*q=&pr[(i*6+k)*5];q[0]=o.art.x;q[1]=o.art.y;q[2]=o.art.z;q[3]=o.sky;q[4]=o.dj;}}};{vector<thread> t;for(int i=0;i<nt2;i++)t.emplace_back(pw);for(auto&q:t)q.join();}
 f=fopen(a[2],"wb");uint32_t hh[2]={n,(uint32_t)Pr.size()};fwrite(hh,4,2,f);fwrite(S.data(),sizeof(Out),n,f);fwrite(pr.data(),4,pr.size(),f);fclose(f);int nb=0;for(auto b:bd)nb+=b;printf("\nготово, закрытых вершин %d\n",nb);}
