/* Perang Patung - port PSP. Logika dan gambar, tanpa kode khusus PSP supaya bisa dites di komputer. */
#include "game.h"
#include "font.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

unsigned game_sfx; int game_record, game_record_dirty, game_quit;
static uint32_t *FB;
#define RGB(r,g,b) ((uint32_t)(0xFF000000u|((b)<<16)|((g)<<8)|(r)))

/* ---------- gambar ---------- */
static void hline(int x0,int x1,int y,uint32_t c){
 if(y<0||y>=SH)return; if(x0<0)x0=0; if(x1>SW)x1=SW;
 uint32_t *p=FB+y*STRIDE+x0; for(;x0<x1;x0++)*p++=c;
}
static void box(int x,int y,int w,int h,uint32_t c){for(int j=0;j<h;j++)hline(x,x+w,y+j,c);}
static void shade(int x,int y,int w,int h){ /* gelapkan setengah */
 for(int j=y<0?0:y;j<y+h&&j<SH;j++)for(int i=x<0?0:x;i<x+w&&i<SW;i++){uint32_t *p=FB+j*STRIDE+i;*p=((*p>>1)&0x7F7F7F)|0xFF000000u;}
}
static void disc(float cx,float cy,float r,uint32_t c){
 int ir=(int)(r+.5f); for(int dy=-ir;dy<=ir;dy++){int w=(int)sqrtf(fmaxf(0,r*r-dy*dy)+.5f);hline((int)cx-w,(int)cx+w+1,(int)cy+dy,c);}
}
static void line(float x0,float y0,float x1,float y1,int t,uint32_t c){
 float dx=x1-x0,dy=y1-y0; int n=(int)fmaxf(fabsf(dx),fabsf(dy))+1;
 if((x0<-20&&x1<-20)||(x0>SW+20&&x1>SW+20))return;
 for(int i=0;i<=n;i++){float u=(float)i/n;box((int)(x0+dx*u)-t/2,(int)(y0+dy*u)-t/2,t,t,c);}
}
static void tri(float x0,float y0,float x1,float y1,float x2,float y2,uint32_t c){
 int a=(int)fminf(y0,fminf(y1,y2)),b=(int)fmaxf(y0,fmaxf(y1,y2));
 float px[3]={x0,x1,x2},py[3]={y0,y1,y2};
 for(int y=a;y<=b;y++){float lo=1e9f,hi=-1e9f;
  for(int i=0;i<3;i++){int j=(i+1)%3;float ya=py[i],yb=py[j];
   if((y>=ya&&y<=yb)||(y>=yb&&y<=ya)){float x=fabsf(yb-ya)<.01f?px[i]:px[i]+(px[j]-px[i])*(y-ya)/(yb-ya);if(x<lo)lo=x;if(x>hi)hi=x;}}
  if(hi>=lo)hline((int)lo,(int)hi+1,y,c);}
}
static void text(int x,int y,const char *s,uint32_t c,int k){
 for(;*s;s++,x+=7*k){int ch=(unsigned char)*s-32;if(ch<0||ch>94)continue;
  for(int j=0;j<11;j++)for(int i=0;i<7;i++)if(FONT[ch][j]>>i&1){box(x+i*k+1,y+j*k+1,k,k,RGB(0,0,0));box(x+i*k,y+j*k,k,k,c);}}
}
static void ctext(int y,const char *s,uint32_t c,int k){text(SW/2-(int)strlen(s)*7*k/2,y,s,c,k);}

/* ---------- data (angka sama dengan versi HP) ---------- */
enum{MINER,SWORD,ARCHER,SPEAR,MAGE,GIANT,NU,SHROOM=NU,TOAD,BRUTE,ZOMBIE,ZRUN,ZBOM,ZFAT,ZKING,NK};
typedef struct{const char *n;int cost,mana,pop;float hp,dmg,rg,sp,cd;int gold,dmana;}Kind;
static const Kind K[NK]={
 {"Miner",75,0,1,80,4,30,55,1,0,0},{"Pedang",100,0,2,130,16,34,85,.7f,0,0},{"Panah",175,0,2,70,26,260,60,1.6f,0,0},
 {"Tombak",300,25,4,420,24,52,45,1.1f,0,0},{"Sihir",350,75,5,140,38,230,40,3,0,0},{"Raksasa",800,150,12,1700,75,75,28,2.2f,0,0},
 {"Jamur",0,0,0,75,9,30,62,1,14,0},{"Kodok",0,0,0,95,15,220,38,2,24,0},{"Golem",0,0,0,1500,55,80,24,2.4f,220,80},
 {"Zombie",0,0,0,85,10,30,40,1,12,0},{"Pelari",0,0,0,60,9,30,115,.7f,16,0},{"Peledak",0,0,0,110,0,32,52,1,26,0},
 {"Gendut",0,0,0,520,24,40,24,1.8f,60,25},{"Bos",0,0,0,3200,60,90,22,2.4f,400,120}};

#define WORLD 2600.f
#define MYBASE 150.f
#define FOEBASE 2450.f
#define VS .5f            /* satuan dunia ke piksel */
#define GY 222            /* garis tanah di layar */
#define MAXU 140
#define MAXS 64
typedef struct{int on,k,team,mine,state,tower;float x,y,vy,hp,max,t,anim,swing,stun,kb,skill,dig,carry,mv,flash;int face,lane;}Unit;
typedef struct{int on,type,team;float sx,sy,tx,x,y,p,dur,d;}Shot;
typedef struct{float x,r,t;}Fx;
static Unit U[MAXU]; static Shot S[MAXS]; static Fx F[16];
static struct{int zombie,wave,day,night,order,over,win,hero,qn,sel;float gold,mana,next,myhp,mymax,foehp,foemax,spawnT,msgT,overT;char msg[64];int q[200];}G;
static int menu,pmenu; static unsigned prev; static float cam,clockT;

static enum{TITLE,HELP,PLAY,PAUSE}screen;
static void say(const char *s){snprintf(G.msg,sizeof G.msg,"%s",s);G.msgT=2.5f;}
static float hardness(void){return G.zombie?1+.08f*(G.day-1):1;}
static int army(int team){return team>0;}
static Unit *spawn(int k,int team,float x){
 for(int i=0;i<MAXU;i++)if(!U[i].on){
  Unit *u=&U[i];memset(u,0,sizeof *u);u->on=1;u->k=k;u->team=team;u->face=team;u->x=x;u->lane=rand()%13-6;u->mine=-1;u->skill=3;u->anim=(float)(rand()%600)/100;
  float h=K[k].hp*(army(team)?1.25f:hardness()*(1+.07f*G.wave));u->hp=u->max=h;
  if(k==MINER&&team>0){int c[2]={0,0};for(int j=0;j<MAXU;j++)if(U[j].on&&j!=i&&U[j].mine>=0)c[U[j].mine]++;u->mine=c[0]<2?0:c[1]<2?1:-1;}
  return u;}
 return 0;
}
static int popNow(void){int p=0;for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team>0)p+=K[U[i].k].pop;return p;}
static int miners(void){int c=0;for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team>0&&U[i].k==MINER)c++;return c;}
static void buy(int k){
 if(popNow()+K[k].pop>50){say("Populasi penuh");return;}
 if(k==MINER&&miners()>=4){say("Semua tambang sudah penuh");return;}
 if(G.gold<K[k].cost){say("Gem ungu kurang");return;}
 if(G.mana<K[k].mana){say("Mana kurang (kalahkan musuh)");return;}
 if(spawn(k,1,MYBASE+20)){G.gold-=K[k].cost;G.mana-=K[k].mana;game_sfx|=SF_CLICK;}
}
static void addfx(float x,float r){for(int i=0;i<16;i++)if(F[i].t<=0){F[i]=(Fx){x,r,.35f};return;}}
static void newGame(int zombie){
 memset(U,0,sizeof U);memset(S,0,sizeof S);memset(F,0,sizeof F);memset(&G,0,sizeof G);
 G.zombie=zombie;G.gold=250;G.order=1;G.hero=-1;G.myhp=G.mymax=2000;G.foehp=G.foemax=zombie?1e9f:3600;G.next=zombie?20:25;G.day=1;G.wave=zombie?1:0;G.sel=SWORD;
 cam=0;screen=PLAY;
 spawn(MINER,1,MYBASE+20);spawn(MINER,1,MYBASE+40);spawn(SWORD,1,MYBASE+30);
 say(zombie?"Day 1: siapkan pasukan sebelum malam!":"Hancurkan patung monster!");
}

static void hurtU(Unit *t,float d){
 if(army(t->team)&&G.order==0&&t->x<MYBASE+30)d*=.4f;
 if(t->k==SPEAR)d*=.75f;
 t->hp-=d;t->flash=.1f;game_sfx|=SF_HIT;
}
static void hurtStatue(int side,float d){if(G.over)return;if(side>0)G.myhp-=d;else if(!G.zombie)G.foehp-=d;game_sfx|=SF_HIT;}
static int big(int k){return k==BRUTE||k==ZKING||k==GIANT;}
static void area(float x,float r,int team,float d,float kb){
 for(int i=0;i<MAXU;i++){Unit *t=&U[i];if(t->on&&t->team!=team&&fabsf(t->x-x)<r){hurtU(t,d);if(kb&&!big(t->k)){t->kb=team*kb;t->vy=-190;}}}
 if(fabsf(x-(team>0?FOEBASE:MYBASE))<r)hurtStatue(-team,d);
}
static void shoot(Unit *u,float tx,int type,float d){
 for(int i=0;i<MAXS;i++)if(!S[i].on){float sy=GY-(u->tower?72:20);
  S[i]=(Shot){1,type,u->team,u->x,sy,tx,u->x,sy,0,fmaxf(.2f,fabsf(tx-u->x)/480),d};return;}
}
static float damage(Unit *u){return K[u->k].dmg*(army(u->team)?2.2f:.6f*hardness()*(1+.05f*G.wave));}
static void attack(Unit *u,float tx,Unit *t){
 int isHero=G.hero>=0&&u==&U[G.hero];float d=damage(u)*(isHero?1.6f:1);
 u->t=K[u->k].cd*(isHero?.7f:1);u->swing=.3f;
 if(u->k==ZBOM){u->hp=0;return;}
 if(u->k==ARCHER)shoot(u,tx,0,d);else if(u->k==TOAD)shoot(u,tx,1,d);else if(u->k==MAGE)shoot(u,tx,2,d);
 else if(big(u->k)){area(tx,70,u->team,d,260);addfx(tx,70);game_sfx|=SF_BOOM;}
 else if(t)hurtU(t,d);else hurtStatue(-u->team,d);
}
/* sasaran terdekat: unit (*t) atau patung (t=NULL); kembalikan 0 kalau tidak ada */
static int nearest(Unit *u,float range,Unit **t,float *tx){
 float bd=range;int found=0;*t=0;
 for(int i=0;i<MAXU;i++){Unit *e=&U[i];if(e->on&&e->team!=u->team&&e->hp>0&&e->state!=9){float d=fabsf(e->x-u->x);if(d<bd){bd=d;*t=e;*tx=e->x;found=1;}}}
 float sx=u->team>0?FOEBASE:MYBASE,d=fabsf(sx-u->x)-30;
 if(d<bd&&!(G.zombie&&u->team>0)){*t=0;*tx=sx;found=1;}
 return found;
}
static int reach(Unit *u,Unit *t,float tx){return fabsf(tx-u->x)-(t?(big(t->k)?25:0):30)<=K[u->k].rg;}
static int step(Unit *u,float tx,float dt){
 float d=tx-u->x;if(fabsf(d)<3)return 0;u->mv=.12f;u->face=d>0?1:-1;u->x+=u->face*fminf(fabsf(d),K[u->k].sp*dt);u->anim+=dt*K[u->k].sp/9;return 1;
}
static void think(Unit *u,float dt,int slot){
 Unit *t;float tx=0;
 if(u->mine>=0){
  float mx=u->mine?400:310;int danger=0;
  for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team!=u->team&&fabsf(U[i].x-u->x)<150)danger=1;
  if(danger||G.order==0){if(!step(u,MYBASE-60,dt))u->state=9;else u->state=0;return;}
  if(u->state==9)u->state=0;
  if(u->state==0){if(!step(u,mx+((u-U)%2?18:-18),dt)){u->state=1;u->dig=3.2f;}}
  else if(u->state==1){u->face=1;u->anim+=dt*6;u->swing=fmodf(u->anim,2)<1?.2f:0;if((u->dig-=dt)<=0){u->state=2;u->carry=30;}}
  else if(!step(u,MYBASE+10,dt)){G.gold+=u->carry;u->carry=0;u->state=0;game_sfx|=SF_COIN;}
  return;
 }
 u->tower=0;
 int mine=army(u->team);
 if(u->k==ARCHER&&mine&&G.order==0){
  if(!step(u,MYBASE-55+(slot%3)*16,dt)){u->tower=1;u->face=1;if(nearest(u,430,&t,&tx)&&u->t<=0){u->t=K[ARCHER].cd;shoot(u,tx,0,damage(u));}}
  return;
 }
 int order=mine?G.order:2;
 float look=order==2?fmaxf(K[u->k].rg,300):K[u->k].rg+80;
 int has=(mine&&order==0)?0:nearest(u,look,&t,&tx);
 if(has&&reach(u,t,tx)){u->face=tx>u->x?1:-1;if(u->t<=0)attack(u,tx,t);return;}
 if(!mine){step(u,has?tx:MYBASE,dt);return;}
 float back=u->k==ARCHER?110:u->k==MAGE?160:0,row=(slot%13)*13;
 if(has&&t&&order!=0)step(u,tx,dt);
 else if(order==2)step(u,FOEBASE-40-row*.3f,dt);
 else if(order==1)step(u,(u->k==SPEAR||u->k==GIANT?660:u->k==SWORD?610:640-back)-row,dt);
 else step(u,MYBASE-80+row*.4f,dt);
}

static void addq(int k,int c){while(c-->0&&G.qn<200)G.q[G.qn++]=k;}
static int enemies(void){int c=0;for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team<0)c++;return c;}
static void waves(float dt){
 char m[64];
 if(!G.zombie){
  if((G.next-=dt)>0)return;
  int n=++G.wave,a=0;for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team>0&&U[i].k!=MINER)a++;
  int c=2+(int)(n*1.1f)+a/5;addq(SHROOM,c>22?22:c);if(n>=2)addq(TOAD,n/2>8?8:n/2);
  if(n%5==0){addq(BRUTE,n/5);say("GOLEM ARANG DATANG!");game_sfx|=SF_BOOM;}else{snprintf(m,64,"Gelombang %d",n);say(m);}
  if(n%2==0)G.gold+=(4+n>20?20:4+n)*10;
  G.next=fmaxf(20,32-n*.6f);return;
 }
 int d=G.day;
 if(!G.night){
  if((G.next-=dt)>0)return;
  G.night=1;G.wave=d;int from=G.qn;
  addq(ZOMBIE,4+d*3>40?40:4+d*3);addq(ZRUN,d-1>14?14:d-1);if(d>=3)addq(ZBOM,d/2>8?8:d/2);if(d>=4)addq(ZFAT,(d-2)/2>6?6:(d-2)/2);
  for(int i=G.qn-1;i>from;i--){int j=from+rand()%(i-from+1),x=G.q[i];G.q[i]=G.q[j];G.q[j]=x;}
  if(d%10==0){addq(ZKING,d/10);say("BOS ZOMBIE DATANG!");}else{snprintf(m,64,"Malam ke-%d! Zombie datang!",d);say(m);}
  game_sfx|=SF_BOOM;return;
 }
 if(G.qn||enemies())return;
 G.gold+=100+d*20;G.mana+=30;G.day++;G.night=0;G.next=20;snprintf(m,64,"Pagi! Day %d",G.day);say(m);game_sfx|=SF_COIN;
}
static void finish(int win){
 G.over=1;G.win=win;G.overT=0;G.hero=-1;
 if(G.zombie&&G.day>game_record){game_record=G.day;game_record_dirty=1;}
 game_sfx|=SF_BOOM;
}
static void update(float dt,unsigned btn,unsigned hit,float ax){
 if(G.msgT>0)G.msgT-=dt;
 if(G.over){G.overT+=dt;return;}
 G.gold+=dt*3;waves(dt);
 if(G.qn&&(G.spawnT-=dt)<=0){if(spawn(G.q[0],-1,FOEBASE-20)){memmove(G.q,G.q+1,--G.qn*sizeof(int));}G.spawnT=.55f;}
 float dir=ax+((btn&B_RIGHT)?1:0)-((btn&B_LEFT)?1:0);
 if(G.hero>=0){
  Unit *u=&U[G.hero];
  if(hit&(B_CIRCLE|B_SELECT))G.hero=-1;
  else{
   dir=dir>1?1:dir<-1?-1:dir;
   if(fabsf(dir)>.2f){u->mv=.12f;u->face=dir>0?1:-1;u->x=fminf(FOEBASE-35,fmaxf(60,u->x+dir*K[u->k].sp*1.5f*dt));u->anim+=dt*K[u->k].sp/6;}
   if((hit&B_SQUARE)&&u->y==0)u->vy=-330;
   if((btn&B_CROSS)&&u->t<=0){Unit *t;float tx;
    if(nearest(u,K[u->k].rg+60,&t,&tx)&&reach(u,t,tx)&&(tx-u->x)*u->face>=-10)attack(u,tx,t);
    else{u->swing=.3f;u->t=K[u->k].cd*.7f;if(u->k==ARCHER)shoot(u,u->x+u->face*K[u->k].rg,0,damage(u)*1.6f);if(u->k==MAGE)shoot(u,u->x+u->face*K[u->k].rg,2,damage(u)*1.6f);}}
   cam=u->x-SW/VS*.4f;
  }
 }else{
  if(hit&B_LEFT)G.sel=(G.sel+NU-1)%NU;
  if(hit&B_RIGHT)G.sel=(G.sel+1)%NU;
  if(hit&B_CROSS)buy(G.sel);
  if(hit&B_CIRCLE){G.order=0;say("Bertahan!");}
  if(hit&B_SQUARE){G.order=1;say("Tahan posisi!");}
  if(hit&B_TRI){G.order=2;say("SERANG!");}
  float pan=ax+((btn&B_R)?1:0)-((btn&B_L)?1:0);if(fabsf(pan)>.2f)cam+=pan*900*dt;
  if(hit&B_SELECT){ /* kendalikan prajurit terdekat dengan tengah layar */
   float mid=cam+SW/VS/2,best=1e9f;
   for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team>0&&U[i].k!=MINER&&fabsf(U[i].x-mid)<best){best=fabsf(U[i].x-mid);G.hero=i;}
   if(G.hero>=0)say("Dikendalikan: serangan +60%");
  }
 }
 int slot[2][NK];memset(slot,0,sizeof slot);
 for(int i=0;i<MAXU;i++){Unit *u=&U[i];if(!u->on)continue;
  u->t-=dt;u->swing-=dt;u->mv-=dt;u->flash-=dt;
  u->vy+=900*dt;u->y+=u->vy*dt;if(u->y>0){u->y=0;u->vy=0;}
  if(u->kb){u->x=fminf(WORLD-60,fmaxf(60,u->x+u->kb*dt));u->kb*=.9f;if(fabsf(u->kb)<8)u->kb=0;}
  if(i==G.hero)continue;
  if(u->stun>0){u->stun-=dt;continue;}
  think(u,dt,slot[u->team>0][u->k]++);
 }
 for(int i=0;i<MAXS;i++){Shot *s=&S[i];if(!s->on)continue;
  s->p+=dt/s->dur;float p=fminf(1,s->p);s->x=s->sx+(s->tx-s->sx)*p;s->y=s->sy+(GY-15-s->sy)*p-sinf(p*3.14159f)*25;
  if(p<1)continue;s->on=0;
  if(s->type==2){area(s->tx,75,s->team,s->d,240);addfx(s->tx,75);game_sfx|=SF_BOOM;continue;}
  Unit *best=0;float bd=70;for(int j=0;j<MAXU;j++)if(U[j].on&&U[j].team!=s->team&&fabsf(U[j].x-s->tx)<bd){bd=fabsf(U[j].x-s->tx);best=&U[j];}
  if(best)hurtU(best,s->d);else if(fabsf(s->tx-(s->team>0?FOEBASE:MYBASE))<45)hurtStatue(-s->team,s->d);
 }
 for(int i=0;i<MAXU;i++){Unit *u=&U[i];if(!u->on||u->hp>0)continue;
  u->on=0;if(G.hero==i)G.hero=-1;
  if(u->k==ZBOM){float d=45*(1+.05f*G.wave);for(int j=0;j<MAXU;j++)if(U[j].on&&U[j].team!=u->team&&fabsf(U[j].x-u->x)<85)hurtU(&U[j],d);if(fabsf(u->x-MYBASE)<100)hurtStatue(1,d*2);addfx(u->x,85);game_sfx|=SF_BOOM;}
  if(u->team<0){G.gold+=K[u->k].gold;G.mana+=K[u->k].dmana?K[u->k].dmana:(rand()%100<45?10:0);}
 }
 for(int i=0;i<16;i++)F[i].t-=dt;
 if(G.myhp<=0)finish(0);else if(G.foehp<=0)finish(1);
}

/* ---------- gambar dunia ---------- */
static int sx(float x){return (int)((x-cam)*VS);}
static void sky(int night,int zombie,float off){
 static const int P[3][4][3]={{{26,20,64},{107,42,88},{232,105,47},{42,20,32}},{{74,106,154},{138,166,188},{217,189,134},{60,60,40}},{{2,4,9},{10,22,32},{28,58,44},{5,8,6}}};
 const int(*c)[3]=P[!zombie?0:night?2:1];
 for(int y=0;y<GY;y++){float u=(float)y/GY*2;int a=u<1?0:1;u-=a;
  hline(0,SW,y,RGB((int)(c[a][0]+(c[a+1][0]-c[a][0])*u),(int)(c[a][1]+(c[a+1][1]-c[a][1])*u),(int)(c[a][2]+(c[a+1][2]-c[a][2])*u)));}
 disc(screen==TITLE||screen==HELP?440:340,screen==TITLE||screen==HELP?36:62,24,night&&zombie?RGB(214,255,192):RGB(255,210,122));
 for(int x=0;x<SW;x+=2){float q=(x+off*.2f)/65.f;int h=(int)(62+sinf(q)*17+sinf(q*2.3f)*8);box(x,GY-h,2,h,zombie?(night?RGB(15,32,24):RGB(76,85,64)):RGB(74,34,71));
  q=(x+off*.45f)/65.f+4;h=(int)(36+sinf(q)*15+sinf(q*2.3f)*7);box(x,GY-h,2,h,zombie?(night?RGB(8,19,14):RGB(53,60,44)):RGB(44,21,51));}
}
static void statue(int x,int mine,float ratio){
 if(x<-80||x>SW+80)return;
 uint32_t st=mine?RGB(150,155,175):RGB(120,80,130),dk=RGB(30,22,40),eye=mine?RGB(21,144,255):RGB(255,72,60);
 box(x-24,GY-12,48,12,RGB(90,90,110));tri(x-16,GY-12,x,GY-70,x+16,GY-12,st);disc(x,GY-68,12,st);
 disc(x-4,GY-70,3,dk);disc(x+5,GY-70,3,dk);box(x-4,GY-62,9,2,dk);box(x-11,GY-84,22,5,RGB(70,70,90));box(x-3,GY-92,6,8,eye);
 if(ratio<.66f)line(x-6,GY-46,x+3,GY-30,1,dk); if(ratio<.33f){line(x+3,GY-30,x-4,GY-14,1,dk);line(x+4,GY-66,x+9,GY-56,1,dk);}
 box(x-24,GY-108,48,5,RGB(0,0,0));box(x-24,GY-108,(int)(48*(ratio>0?ratio:0)),5,eye);
}
static void stickman(Unit *u,int x,int y){
 int f=u->face,k=u->k;float w=u->mv>0?sinf(u->anim)*4:0,s=k==GIANT?1.9f:1;
 uint32_t c=u->flash>0?RGB(255,255,255):RGB(12,10,18),o=RGB(246,241,226),band=RGB(21,144,255);
 #define X(a) (x+(int)((a)*s)*f)
 #define Y(b) (y+(int)((b)*s))
 int t=k==GIANT?4:2;
 line(X(0),Y(-14),X(-4+w),Y(0),t,c);line(X(0),Y(-14),X(4-w),Y(0),t,c);line(X(0),Y(-14),X(1),Y(-28),t+1,c);
 disc(X(2),Y(-34),6*s,o);disc(X(2),Y(-34),5*s,c);box(X(2)-(int)(5*s),Y(-37),(int)(11*s),2,band);
 int atk=u->swing>0;
 if(k==SWORD){line(X(1),Y(-25),X(9),Y(-22),t,c);if(atk)line(X(9),Y(-22),X(22),Y(-18),2,o);else line(X(9),Y(-22),X(15),Y(-38),2,o);}
 else if(k==ARCHER){line(X(1),Y(-25),X(11),Y(-24),t,c);line(X(11),Y(-34),X(15),Y(-24),2,RGB(170,110,50));line(X(15),Y(-24),X(11),Y(-14),2,RGB(170,110,50));line(X(11),Y(-34),X(atk?4:11),Y(-24),1,o);}
 else if(k==SPEAR){line(X(1),Y(-25),X(8),Y(-21),t,c);line(X(-4),Y(-21),X(atk?30:24),Y(atk?-21:-26),2,RGB(170,110,50));tri(X(atk?30:24),Y(atk?-25:-30),X(atk?37:31),Y(atk?-21:-27),X(atk?30:24),Y(atk?-18:-23),o);disc(X(8),Y(-19),6,RGB(140,150,170));disc(X(8),Y(-19),3,band);}
 else if(k==MAGE){tri(X(-6),Y(-39),X(2),Y(-52),X(10),Y(-39),RGB(48,66,150));line(X(1),Y(-25),X(10),Y(-22),t,c);line(X(11),Y(0),X(11),Y(-40),2,RGB(170,110,50));disc(X(11),Y(-43),atk?5:3,RGB(102,224,232));}
 else if(k==GIANT){line(X(1),Y(-25),X(9),Y(-18),t,c);line(X(9),Y(-18),X(atk?22:12),Y(atk?-8:-42),4,RGB(138,90,48));disc(X(atk?22:12),Y(atk?-8:-42),7,RGB(138,90,48));}
 else{line(X(1),Y(-25),X(9),Y(atk?-14:-26),t,c);line(X(9),Y(atk?-14:-26),X(14),Y(atk?-8:-36),2,RGB(170,110,50));line(X(9),Y(atk?-16:-38),X(19),Y(atk?-6:-34),2,o);box(X(2)-6,Y(-42),12,4,RGB(255,196,61));if(u->carry)disc(X(-7),Y(-20),4,RGB(190,90,255));}
 #undef X
 #undef Y
}
static void monster(Unit *u,int x,int y){
 int k=u->k,f=u->face,atk=u->swing>0;float w=u->mv>0?sinf(u->anim)*3:0;uint32_t fl=u->flash>0?RGB(255,255,255):0;
 if(k==SHROOM){line(x-2,y-7,x-4+w,y,3,RGB(216,201,168));line(x+2,y-7,x+4-w,y,3,RGB(216,201,168));box(x-4,y-16,9,9,fl?fl:RGB(216,201,168));disc(x,y-19,10,fl?fl:RGB(142,63,156));box(x-10,y-18,21,4,RGB(142,63,156));disc(x-4,y-23,2,RGB(230,183,238));disc(x+4,y-21,2,RGB(230,183,238));return;}
 if(k==TOAD){disc(x,y-10,11,fl?fl:RGB(79,158,98));disc(x-6,y-20,4,RGB(79,158,98));disc(x+4,y-20,4,RGB(79,158,98));disc(x-6,y-21,2,RGB(255,196,61));disc(x+4,y-21,2,RGB(255,196,61));box(x+(f<0?-11:1),y-10,10,atk?4:2,RGB(29,16,32));return;}
 if(k==BRUTE){uint32_t b=fl?fl:RGB(63,52,63);line(x-9,y-16,x-11+w,y,7,RGB(46,38,48));line(x+9,y-16,x+11-w,y,7,RGB(46,38,48));tri(x-22,y-16,x-2,y-60,x+22,y-20,b);box(x-14,y-34,30,20,b);line(x-6,y-46,x,y-28,2,RGB(255,122,42));disc(x+f*6,y-48,3,RGB(255,190,60));line(x+f*14,y-36,x+f*(atk?30:24),y-(atk?10:24),7,b);return;}
 float s=k==ZKING?2.1f:k==ZFAT?1.35f:1;
 uint32_t skin=fl?fl:k==ZKING?RGB(95,125,74):k==ZRUN?RGB(169,201,122):RGB(134,173,99);
 uint32_t cloth=k==ZKING?RGB(59,35,64):k==ZFAT?RGB(90,74,106):k==ZRUN?RGB(122,48,48):k==ZBOM?RGB(106,85,32):RGB(69,90,106);
 #define X(a) (x+(int)((a)*s)*f)
 #define Y(b) (y+(int)((b)*s))
 line(X(-1),Y(-11),X(-4+w),Y(0),3,RGB(46,48,64));line(X(1),Y(-11),X(4-w),Y(0),3,RGB(46,48,64));
 line(X(0),Y(-11),X(2),Y(-22),k==ZFAT?12:k==ZKING?11:6,cloth);
 if(k==ZBOM){disc(X(1),Y(-16),6,RGB(255,138,42));disc(X(1),Y(-16),3,RGB(255,224,102));}
 line(X(2),Y(-21),X(atk?14:11),Y(-18),3,skin);line(X(0),Y(-19),X(atk?12:9),Y(-14),3,skin);
 disc(X(3),Y(-28),5*s,skin);disc(X(5),Y(-29),1.3f*s,k==ZKING?RGB(255,59,42):RGB(255,233,90));
 if(k==ZKING)for(int i=0;i<3;i++)tri(X(-2+i*4),Y(-32),X(0+i*4),Y(-39),X(2+i*4),Y(-32),RGB(255,196,61));
 #undef X
 #undef Y
}
static void gem(int x,int y,int r){tri(x-r,y,x,y-r,x+r,y,RGB(214,150,255));tri(x-r,y,x,y+r,x+r,y,RGB(150,60,220));}
static void world(void){
 char s[80];
 sky(G.night,G.zombie,cam*VS);
 box(0,GY,SW,SH-GY,G.zombie?(G.night?RGB(11,17,12):RGB(42,36,24)):RGB(36,22,31));
 box(0,GY,SW,3,G.zombie?RGB(70,90,40):RGB(90,58,46));
 if(G.zombie)for(int i=0;i<20;i++){int x=sx(250+i*118+(i*47%50)),h=13+(i*29%11);if(x<-10||x>SW+10)continue;box(x-5,GY-h,11,h,RGB(74,78,82));disc(x,GY-h,5,RGB(74,78,82));box(x,GY-h-2,2,8,RGB(37,40,44));box(x-3,GY-h+1,8,2,RGB(37,40,44));}
 int bx=sx(40);box(bx,GY-70,44,70,RGB(59,64,88));for(int i=0;i<4;i++)box(bx+i*12,GY-77,7,8,RGB(59,64,88));box(bx+12,GY-25,17,25,RGB(20,17,28));
 statue(sx(MYBASE),1,G.myhp/G.mymax);
 if(G.zombie){int x=sx(FOEBASE);tri(x-20,GY,x+12,GY-66,x+48,GY,RGB(26,32,24));disc(x+12,GY-14,14,RGB(4,7,10));disc(x+7,GY-16,2,RGB(184,255,90));disc(x+17,GY-16,2,RGB(184,255,90));}
 else statue(sx(FOEBASE),0,G.foehp/G.foemax);
 for(int i=0;i<2;i++){int x=sx(i?400:310);tri(x-16,GY,x-2,GY-15,x+16,GY,RGB(87,73,90));gem(x-5,GY-9,4);gem(x+6,GY-11,5);}
 for(int lane=-6;lane<=6;lane++)for(int i=0;i<MAXU;i++){Unit *u=&U[i];if(!u->on||u->lane!=lane||u->state==9)continue;
  int x=sx(u->x);if(x<-60||x>SW+60)continue;int y=u->tower?GY-72:GY+u->lane/2+4+(int)(u->y*VS);
  if(u->team>0)stickman(u,x,y);else monster(u,x,y);
  int top=u->k==GIANT?84:u->k==ZKING?86:u->k==BRUTE?68:u->k==ZFAT?54:46;
  if(u->hp<u->max){box(x-8,y-top,16,2,RGB(0,0,0));box(x-8,y-top,(int)(16*fmaxf(0,u->hp/u->max)),2,u->team>0?RGB(95,224,106):RGB(255,83,72));}
  if(i==G.hero)tri(x-5,y-top-9,x+5,y-top-9,x,y-top-2,RGB(255,196,61));
 }
 for(int i=0;i<MAXS;i++)if(S[i].on){Shot *h=&S[i];int x=sx(h->x);if(h->type==2)disc(x,h->y,4,RGB(102,224,232));else if(h->type==1)disc(x,h->y,3,RGB(200,255,74));else{int d=h->tx>h->sx?6:-6;line(x-d,h->y,x+d,h->y,1,RGB(246,241,226));}}
 for(int i=0;i<16;i++)if(F[i].t>0){float r=F[i].r*VS*(1-F[i].t/.35f);disc(sx(F[i].x),GY-10,r*.7f,RGB(255,210,122));}
 /* HUD */
 for(int i=0;i<NU;i++){int x=3+i*55;shade(x,3,53,30);if(i==G.sel&&G.hero<0){box(x,3,53,2,RGB(255,196,61));box(x,31,53,2,RGB(255,196,61));}
  int ok=G.gold>=K[i].cost&&G.mana>=K[i].mana;text(x+2,6,K[i].n,ok?RGB(255,255,255):RGB(130,130,140),1);snprintf(s,80,"%d",K[i].cost);gem(x+7,24,4);text(x+14,19,s,RGB(215,155,255),1);}
 shade(336,3,141,30);snprintf(s,80,"%d",(int)G.gold);gem(344,11,4);text(352,6,s,RGB(215,155,255),1);snprintf(s,80,"M%d",(int)G.mana);text(404,6,s,RGB(102,224,232),1);
 snprintf(s,80,"Pop %d/50",popNow());text(340,19,s,RGB(255,255,255),1);
 if(G.zombie){if(G.night)snprintf(s,80,"Day %d Malam %d",G.day,G.qn+enemies());else snprintf(s,80,"Day %d Siang %ds",G.day,(int)G.next+1);}
 else snprintf(s,80,"Gel %d %ds",G.wave,(int)G.next+1);
 shade(SW-(int)strlen(s)*7-10,36,(int)strlen(s)*7+8,14);text(SW-(int)strlen(s)*7-6,38,s,RGB(255,233,160),1);
 static const char *O[3]={"BERTAHAN","TAHAN","SERANG"};shade(3,36,62,14);text(7,38,O[G.order],RGB(255,196,61),1);
 if(G.msgT>0)ctext(58,G.msg,RGB(255,240,200),1);
 shade(0,SH-15,SW,15);
 text(6,SH-13,G.hero>=0?"Stik:gerak  X:serang  Kotak:lompat  O:lepas":"X:rekrut  Segitiga/Kotak/O:perintah  L/R:kamera  SELECT:kendali",RGB(210,210,225),1);
}

/* ---------- layar ---------- */
static void panel(int y,const char *const *it,int n,int sel){
 for(int i=0;i<n;i++){int w=220,x=SW/2-w/2,yy=y+i*24;shade(x,yy,w,20);if(i==sel)box(x,yy,w,20,RGB(190,45,40));ctext(yy+5,it[i],RGB(255,255,255),1);}
}
void game_init(void){screen=TITLE;menu=0;prev=0;}
void game_frame(uint32_t *fb,float dt,unsigned btn,float ax){
 FB=fb;unsigned hit=btn&~prev;prev=btn;clockT+=dt;game_sfx=0;
 if(screen==TITLE||screen==HELP){
  sky(0,0,clockT*14);box(0,GY,SW,SH-GY,RGB(23,12,24));statue(38,1,1);statue(SW-38,0,1);
  Unit a={0};a.face=1;a.k=SPEAR;stickman(&a,82,254);a.k=ARCHER;stickman(&a,120,244);a.face=-1;a.k=MAGE;stickman(&a,398,254);a.k=SWORD;stickman(&a,360,244);
  ctext(20,"PERANG PATUNG",RGB(255,215,90),3);ctext(58,"Eclipeage studio - PSP",RGB(220,200,230),1);
  if(screen==HELP){shade(60,76,360,170);
   static const char *h[]={"Kiri/Kanan : pilih pasukan","X : rekrut","Segitiga : serang","Kotak : tahan posisi","O : bertahan","L/R atau stik : geser kamera","SELECT : kendalikan prajurit","START : jeda / menyerah"};
   for(int i=0;i<8;i++)text(110,86+i*17,h[i],RGB(255,255,255),1);ctext(228,"O : kembali",RGB(255,196,61),1);
   if(hit&(B_CIRCLE|B_CROSS))screen=TITLE;return;}
  char z[48];snprintf(z,48,"ZOMBIE DAY (rekor: Day %d)",game_record);
  const char *it[4]={"PERANG - Lembah Jamur",z,"CARA MAIN","KELUAR"};panel(94,it,4,menu);
  if(hit&B_UP)menu=(menu+3)%4;if(hit&B_DOWN)menu=(menu+1)%4;
  if(hit&(B_CROSS|B_START)){game_sfx|=SF_CLICK;if(menu<2)newGame(menu);else if(menu==2)screen=HELP;else game_quit=1;}
  return;
 }
 if(screen==PLAY){
  if((hit&B_START)&&!G.over){screen=PAUSE;pmenu=0;hit&=~B_START;}
  else update(dt,btn,hit,ax);
 }
 if(cam>WORLD-SW/VS)cam=WORLD-SW/VS;if(cam<0)cam=0;
 world();
 if(screen==PAUSE){
  shade(0,0,SW,SH);ctext(60,"JEDA",RGB(255,215,90),2);static const char *it[3]={"LANJUT","MENYERAH","MENU UTAMA"};panel(100,it,3,pmenu);
  if(hit&B_UP)pmenu=(pmenu+2)%3;if(hit&B_DOWN)pmenu=(pmenu+1)%3;
  if(hit&B_CROSS){if(pmenu==0)screen=PLAY;else if(pmenu==1){screen=PLAY;finish(0);}else screen=TITLE;}
  else if(hit&(B_START|B_CIRCLE))screen=PLAY;
  return;
 }
 if(G.over){
  char s[64];shade(0,0,SW,SH);ctext(70,G.win?"MENANG!":"KALAH",G.win?RGB(255,215,90):RGB(255,90,80),3);
  if(G.zombie){snprintf(s,64,"Bertahan sampai Day %d (rekor Day %d)",G.day,game_record);ctext(130,s,RGB(255,255,255),1);}
  else ctext(130,G.win?"Patung monster hancur.":"Patungmu runtuh.",RGB(255,255,255),1);
  if(G.overT>1){ctext(170,"X : ulangi     O : menu",RGB(255,196,61),1);if(hit&B_CROSS)newGame(G.zombie);else if(hit&B_CIRCLE)screen=TITLE;}
 }
}

/* untuk tes di komputer */
void game_debug(int *out){out[0]=screen;out[1]=G.day;out[2]=(int)G.myhp;out[3]=(int)G.foehp;out[4]=enemies();out[5]=G.over;out[6]=G.win;out[7]=G.wave;}
