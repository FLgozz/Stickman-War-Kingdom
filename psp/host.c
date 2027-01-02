/* tes di komputer: gambar dengan perangkat lunak, mainkan otomatis, simpan tangkapan layar */
#include "game.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
void game_debug(int*);void game_test(int,int);
static uint8_t FB[SH][SW][3];static uint16_t *PG;
static void put(int x,int y,float r,float g,float b,float a){uint8_t *p=FB[y][x];a/=255;p[0]=p[0]+(r-p[0])*a;p[1]=p[1]+(g-p[1])*a;p[2]=p[2]+(b-p[2])*a;}
/* segitiga dengan atribut 6 per titik (u,v,r,g,b,a) */
static void tri(const float *x,const float *y,float at[3][6],int page,int mode){
 float d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2]);if(fabsf(d)<1e-6f)return;
 int x0=floorf(fminf(x[0],fminf(x[1],x[2]))),x1=ceilf(fmaxf(x[0],fmaxf(x[1],x[2]))),y0=floorf(fminf(y[0],fminf(y[1],y[2]))),y1=ceilf(fmaxf(y[0],fmaxf(y[1],y[2])));
 if(x0<0)x0=0;if(y0<0)y0=0;if(x1>SW)x1=SW;if(y1>SH)y1=SH;
 for(int j=y0;j<y1;j++)for(int i=x0;i<x1;i++){float px=i+.5f,py=j+.5f;
  float a=((y[1]-y[2])*(px-x[2])+(x[2]-x[1])*(py-y[2]))/d,b=((y[2]-y[0])*(px-x[2])+(x[0]-x[2])*(py-y[2]))/d,c=1-a-b;
  if(a<-1e-5f||b<-1e-5f||c<-1e-5f)continue;
  float v[6];for(int k=0;k<6;k++)v[k]=a*at[0][k]+b*at[1][k]+c*at[2][k];
  if(page<0){put(i,j,v[2],v[3],v[4],v[5]);continue;}
  float u=v[0]-.5f,w=v[1]-.5f;int iu=floorf(u),iv=floorf(w);float fu=u-iu,fv=w-iv,s[4]={0};
  for(int n=0;n<4;n++){int tu=iu+(n&1),tv=iv+(n>>1);if(tu<0||tv<0||tu>511||tv>511)continue;uint16_t q=PG[page*512*512+tv*512+tu];float wt=((n&1)?fu:1-fu)*((n>>1)?fv:1-fv);
   for(int k=0;k<4;k++)s[k]+=((q>>(k*4))&15)*17*wt;}
  if(mode)for(int k=0;k<3;k++)s[k]=255;
  put(i,j,s[0]*v[2]/255,s[1]*v[3]/255,s[2]*v[4]/255,s[3]*v[5]/255);
 }
}
static void quadraw(const float *xy,float at[4][6],int page,int mode){
 static const int t[2][3]={{0,1,2},{2,1,3}};
 for(int n=0;n<2;n++){float x[3],y[3],a[3][6];for(int i=0;i<3;i++){x[i]=xy[t[n][i]*2];y[i]=xy[t[n][i]*2+1];memcpy(a[i],at[t[n][i]],sizeof a[i]);}tri(x,y,a,page,mode);}
}
static void col(float *a,uint32_t c){a[2]=c&255;a[3]=c>>8&255;a[4]=c>>16&255;a[5]=c>>24;}
static int draw_on=0;
void p_tex(int page,float u0,float v0,float u1,float v1,const float *xy,uint32_t c,int mode){
 if(!draw_on)return;
 float a[4][6];for(int i=0;i<4;i++){a[i][0]=(i&1)?u1:u0;a[i][1]=(i&2)?v1:v0;col(a[i],c);}quadraw(xy,a,page,mode);
}
void p_quad(const float *xy,const uint32_t *c){if(!draw_on)return;float a[4][6]={0};for(int i=0;i<4;i++)col(a[i],c[i]);quadraw(xy,a,-1,0);}
static void shot(const char *n){FILE *f=fopen(n,"wb");fprintf(f,"P6 %d %d 255\n",SW,SH);fwrite(FB,1,sizeof FB,f);fclose(f);}
static void run(float sec,unsigned btn){for(int i=0;i<(int)(sec*30+.5f);i++)game_frame(1/30.f,btn,0);}
static void tap(unsigned b){run(.04f,b);run(.04f,0);}
static void snap(const char *n){draw_on=1;game_frame(1/30.f,0,0);draw_on=0;shot(n);}
void p_load(const char *path){
 FILE *f=fopen(path,"rb");fseek(f,0,SEEK_END);long n=ftell(f);rewind(f);uint8_t *d=malloc(n);if(fread(d,1,n,f)!=(size_t)n)exit(1);fclose(f);
 uint32_t np,ns;memcpy(&np,d+4,4);memcpy(&ns,d+8,4);SPR=(Spr*)(d+12);PG=(uint16_t*)(d+12+ns*16);
}
int main(int argc,char **argv){
 int v[10];p_load(argv[1]);game_init();(void)argc;(void)draw_on;
 run(2,0);snap("a0.ppm");tap(B_CROSS);run(.5f,0);snap("a1.ppm");tap(B_CROSS);snap("a2.ppm");
 game_test(0,0);game_test(4,0);run(.5f,0);game_test(2,3000);
 int sel=1;const int want[]={2,3,4,5,6,1,2,0};
 for(int i=0;i<8;i++){while(sel!=want[i]){tap(B_RIGHT);sel=(sel+1)%7;}tap(B_CROSS);run(.7f,0);}
 run(8,0);snap("a3.ppm");tap(B_TRI);run(14,0);game_test(3,700);run(.1f,0);snap("a4.ppm");
 tap(B_SELECT);run(1.5f,B_RIGHT);run(.15f,B_CROSS);snap("a5.ppm");tap(B_CIRCLE);tap(B_START);snap("a6.ppm");tap(B_CIRCLE);
 /* campaign sampai selesai dan zombie day */
 for(int mode=0;mode<2;mode++){
  game_test(0,mode?0x20:0x02);game_test(4,0);run(.2f,0);sel=1;int shots=0;
  for(int t=0;t<150;t++){game_debug(v);if(v[5])break;
   const int w[]={1,2,3,1,2,4,5,6};int k=t<2?0:w[t%8];while(sel!=k){tap(B_RIGHT);sel=(sel+1)%7;}tap(B_CROSS);if(!mode&&t==45)tap(B_TRI);run(5,0);
   if(t==40){game_test(3,mode?0:900);run(.1f,0);snap(mode?"a8.ppm":"a7.ppm");shots++;}
   if(t%15==0){game_debug(v);printf("mode %d t%d day %d wave %d my %d foe %d en %d gold %d pop %d\n",mode,t*5,v[1],v[7],v[2],v[3],v[4],v[8],v[9]);}}
  if(mode){tap(B_START);tap(B_DOWN);tap(B_CROSS);run(1.2f,0);snap("a10.ppm");}
  run(5,0);snap(mode?"a11.ppm":"a9.ppm");game_debug(v);printf("END mode %d screen %d over %d win %d day %d wave %d\n",mode,v[0],v[5],v[6],v[1],v[7]);
 }
 return 0;
}
