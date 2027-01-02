/* Perang Patung - port PSP. Aturan main disalin dari src/game.html, gambarnya dipotret dari versi HP (atlas.py).
   Tidak ada kode khusus PSP di sini supaya bisa dites di komputer. */
#include "game.h"
#include "gfx_ids.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

const Spr *SPR; uint64_t game_sounds; int game_music,game_quit,game_dirty;

#define RGBA(r,g,b,a) ((uint32_t)(((unsigned)(a)<<24)|((b)<<16)|((g)<<8)|(r)))
#define HEX(h) RGBA((h)>>16&255,(h)>>8&255,(h)&255,255)
#define HEXA(h,a) RGBA((h)>>16&255,(h)>>8&255,(h)&255,a)
#define WHITE 0xFFFFFFFFu
static uint32_t alpha(uint32_t c,float a){if(a<0)a=0;if(a>1)a=1;return (c&0xFFFFFF)|((uint32_t)((c>>24)*a)<<24);}
static float clampf(float v,float a,float b){return v<a?a:v>b?b:v;}
static float R(void){return (rand()&0x7FFF)/32768.f;}
static void play(int id){game_sounds|=(uint64_t)1<<id;}

/* ---------- simpanan ---------- */
typedef struct{uint32_t magic;int gems,pts,up[4],owned,skin[5],spell[3],camp,best,tour,zday,bgm,sfx;}Save;
static Save S;
void *game_save=&S; int game_save_size=sizeof S;
static void save(void){game_dirty=1;}
static void save_default(void){memset(&S,0,sizeof S);S.magic=0x50503031;S.gems=120;S.pts=2;S.owned=1;S.spell[0]=S.spell[1]=1;S.bgm=5;S.sfx=7;}
float game_sfxvol(void){return S.sfx/10.f;}
float game_bgmvol(void){return S.bgm/10.f;}

/* ---------- gambar dasar ---------- */
static void spr(int id,float x,float y,float sx,float sy,float ang,uint32_t col,int mode){
 const Spr *s=&SPR[id];float k=.5f,x0=s->ox*k*sx,x1=(s->ox+s->w)*k*sx,y0=s->oy*k*sy,y1=(s->oy+s->h)*k*sy,xy[8]={x0,y0,x1,y0,x0,y1,x1,y1};
 float mn=1e9f,mx=-1e9f,mny=1e9f,mxy=-1e9f,c=1,sn=0;
 if(ang){c=cosf(ang);sn=sinf(ang);}
 for(int i=0;i<4;i++){float a=xy[i*2],b=xy[i*2+1];xy[i*2]=x+a*c-b*sn;xy[i*2+1]=y+a*sn+b*c;
  if(xy[i*2]<mn)mn=xy[i*2];if(xy[i*2]>mx)mx=xy[i*2];if(xy[i*2+1]<mny)mny=xy[i*2+1];if(xy[i*2+1]>mxy)mxy=xy[i*2+1];}
 if(mx<0||mn>SW||mxy<0||mny>SH)return;
 p_tex(s->page,s->x,s->y,s->x+s->w,s->y+s->h,xy,col,mode);
}
static void quad(float x0,float y0,float x1,float y1,float x2,float y2,float x3,float y3,uint32_t a,uint32_t b,uint32_t c,uint32_t d){
 float xy[8]={x0,y0,x1,y1,x2,y2,x3,y3};uint32_t col[4]={a,b,c,d};p_quad(xy,col);
}
static void rect(float x,float y,float w,float h,uint32_t c){quad(x,y,x+w,y,x,y+h,x+w,y+h,c,c,c,c);}
static void tri(float x0,float y0,float x1,float y1,float x2,float y2,uint32_t c){quad(x0,y0,x1,y1,x2,y2,x2,y2,c,c,c,c);}
static void disc(float x,float y,float r,uint32_t c){spr(SP_disc,x,y,r/19.84f,r/19.84f,0,c,0);}
static void glow(float x,float y,float r,uint32_t c){spr(SP_glow,x,y,r/19.84f,r/19.84f,0,c,0);}
static void line(float x0,float y0,float x1,float y1,float w,uint32_t c){
 float dx=x1-x0,dy=y1-y0,l=sqrtf(dx*dx+dy*dy);if(l<.01f)return;float nx=-dy/l*w/2,ny=dx/l*w/2;
 quad(x0+nx,y0+ny,x1+nx,y1+ny,x0-nx,y0-ny,x1-nx,y1-ny,c,c,c,c);
}
/* tombol/panel: potongan 9 dari sprite 32x24 */
static void box(int id,float x,float y,float w,float h,uint32_t col){
 const Spr *s=&SPR[id];float cu=16,cd=8; /* sudut: 16 piksel atlas = 8 di layar */
 if(h<16)cd=h/2;if(w<16)cd=w/2;
 float us[4]={s->x,s->x+cu,s->x+s->w-cu,s->x+s->w},vs[4]={s->y,s->y+cu,s->y+s->h-cu,s->y+s->h},xs[4]={x,x+cd,x+w-cd,x+w},ys[4]={y,y+cd,y+h-cd,y+h};
 for(int j=0;j<3;j++)for(int i=0;i<3;i++){float xy[8]={xs[i],ys[j],xs[i+1],ys[j],xs[i],ys[j+1],xs[i+1],ys[j+1]};p_tex(s->page,us[i],vs[j],us[i+1],vs[j+1],xy,col,0);}
}
enum{FS,FM,FB};
static const int FBASE[3]={SP_fs32,SP_fm32,SP_fb32},FH[3]={11,15,32};
static float textw(int f,const char *s){float w=0;for(;*s;s++){int c=(unsigned char)*s;if(c>=32&&c<127)w+=SPR[FBASE[f]+c-32].adv/2.f;}return w;}
/* y = tengah baris; al: 0 kiri, 1 tengah, 2 kanan */
static void text(int f,float x,float y,const char *s,uint32_t col,int al){
 if(al)x-=textw(f,s)/(al==1?2:1);
 float top=floorf(y-(FH[f]/2+1));x=floorf(x);
 for(int pass=0;pass<2;pass++){float px=x+(pass?0:1),py=top+(pass?0:f==FB?3:1);uint32_t c=pass?col:alpha(HEX(0),(col>>24)/255.f*.85f);
  for(const char *p=s;*p;p++){int ch=(unsigned char)*p;if(ch<32||ch>126)continue;const Spr *g=&SPR[FBASE[f]+ch-32];if(ch!=32)spr(FBASE[f]+ch-32,px,py,1,1,0,c,0);px+=g->adv/2.f;}}
}
static void flat(int f,float x,float y,const char *s,uint32_t col){ /* tanpa bayangan */
 x-=textw(f,s)/2;float top=floorf(y-(FH[f]/2+1));for(;*s;s++){int ch=(unsigned char)*s;if(ch<32||ch>126)continue;if(ch!=32)spr(FBASE[f]+ch-32,floorf(x),top,1,1,0,col,0);x+=SPR[FBASE[f]+ch-32].adv/2.f;}
}
static void gemico(float x,float y,float r){spr(SP_gem,x,y,r/5.6f,r/5.6f,0,WHITE,0);}

/* ---------- data (sama dengan versi HP) ---------- */
enum{MINER,SWORD,ARCHER,SPEAR,MAGE,GIANT,ROCK,MINION,SHROOM,TOAD,BRUTE,ZOMBIE,ZRUN,ZBOM,ZFAT,ZKING,NK};
#define NBUY 7
typedef struct{const char *n;int c,m,pop;float hp,dmg,rg,sp,cd;int gold,mana;}Kind;
static const Kind K[NK]={
 {"Penambang",75,0,1,80,4,30,55,1,0,0},{"Pedang",100,0,2,130,16,34,85,.7f,0,0},{"Pemanah",175,0,2,70,26,260,60,1.6f,0,0},
 {"Perisai",300,25,4,420,24,52,45,1.1f,0,0},{"Penyihir",350,75,5,140,38,230,40,3,0,0},{"Raksasa",800,150,12,1700,75,75,28,2.2f,0,0},
 {"Batu Jalan",225,10,3,900,9,40,30,1.8f,0,0},{"Minion",0,0,0,60,8,30,80,.8f,0,0},
 {"Jamur",0,0,0,75,9,30,62,1,14,0},{"Kodok",0,0,0,95,15,220,38,2,24,0},{"Golem",0,0,0,1500,55,80,24,2.4f,220,80},
 {"Zombie",0,0,0,85,10,30,40,1,12,0},{"Pelari",0,0,0,60,9,30,115,.7f,16,0},{"Peledak",0,0,0,110,0,32,52,1,26,0},
 {"Gendut",0,0,0,520,24,40,24,1.8f,60,25},{"Bos",0,0,0,3200,60,90,22,2.4f,400,120}};
#define ANIM(k) {SP_##k##_idle0,SP_##k##_walk0,SP_##k##_atk0,SP_##k##_air}
static const int AN[8][4]={ANIM(miner),ANIM(sword),ANIM(archer),ANIM(spear),ANIM(mage),ANIM(giant),ANIM(rock),ANIM(minion)};
static const int MW[8]={SP_shroom_walk0,SP_toad_walk0,SP_brute_walk0,SP_zombie_walk0,SP_zrun_walk0,SP_zbom_walk0,SP_zfat_walk0,SP_zking_walk0};
static const int MA[8]={SP_shroom_atk0,SP_toad_atk0,SP_brute_atk0,SP_zombie_atk0,SP_zrun_atk0,SP_zbom_atk0,SP_zfat_atk0,SP_zking_atk0};
typedef struct{const char *name;uint32_t sky[4],hill[2],ground,edge,sun;int deco;}Map;
#define H_(x) HEX(0x##x)
static const Map BASEMAP={"Medan perang",{H_(1a1440),H_(6b2a58),H_(e8692f),H_(2a1420)},{H_(4a2247),H_(2c1533)},H_(24161f),H_(5a3a2e),H_(ffd27a),-1};
static const Map MAPS[5]={
 {"Lembah Jamur",{H_(141a4a),H_(4b2a7a),H_(c0609a),H_(241238)},{H_(3d2462),H_(281646)},H_(1d1430),H_(5a7a4a),H_(ffd9f0),0},
 {"Rawa Racun",{H_(06201f),H_(14483a),H_(7d9a3a),H_(0a1a14)},{H_(173c2e),H_(0d261d)},H_(14241a),H_(4d6b24),H_(d8ff7a),1},
 {"Hutan Bara",{H_(1c0606),H_(6e1408),H_(ff7a18),H_(210803)},{H_(3a0f0a),H_(220806)},H_(1c0b07),H_(a8401a),H_(ffb84a),2},
 {"Tebing Kelam",{H_(05070f),H_(1b2440),H_(55678c),H_(0a0d16)},{H_(222b42),H_(141a2a)},H_(12151f),H_(4a536c),H_(cfd8ee),3},
 {"Takhta Gerhana",{H_(04000a),H_(1c0432),H_(7a1038),H_(0a0210)},{H_(240a34),H_(14041f)},H_(100716),H_(8a1f4a),H_(ff3b5c),4}};
static const Map ZMAP[2]={
 {"Zombie Day",{H_(4a6a9a),H_(8aa6bc),H_(d9bd86),H_(2a2418)},{H_(4c5540),H_(353c2c)},H_(2a2418),H_(6b6a3a),H_(fff0b0),-2},
 {"Zombie Day",{H_(020409),H_(0a1620),H_(1c3a2c),H_(050806)},{H_(0f2018),H_(08130e)},H_(0b110c),H_(2f4a2a),H_(d6ffc0),-2}};
static const char *SKN[4]={"Asli","Bara","Beku","Vampir"},*SKD[4]={"Tanpa efek","Serangan membakar 3 detik","Serangan memperlambat musuh","Menyedot darah dari serangan"};
static const int SKC[4]={0,60,60,90};
static const char *SPN[3]={"Meteor","Penyembuhan","Badai Es"},*SPD[3]={"220 kerusakan ke monster di layar","Pulihkan seluruh pasukan","Bekukan monster 5 detik"};
static const int SPC[3]={30,20,25};
static const char *UPN[4]={"Kekuatan serangan","Darah pasukan","HP patung","Kecepatan tambang"},*UPD[4]={"+10% per level","+10% per level","+15% per level","+12% per level"};

/* ---------- keadaan pertandingan ---------- */
#define WORLD 2600.f
#define GY 360.f
#define MYBASE 150.f
#define FOEBASE 2450.f
#define TOWER 1300.f
#define SC .62f
#define OY (SH*.8f-GY*SC)
#define VW (SW/SC)
#define MAXU 180
#define MAXS 80
enum{M_CAMP,M_ENDLESS,M_ZOMBIE,M_TOUR};
enum{O_GARRISON,O_HOLD,O_TOWER,O_ATTACK};
typedef struct{int on,k,team,id,tower,hidden,mine,carry,state,skin,face,say;float x,y,vy,lane,hp,max,dmg,rg,sp,cd,t,anim,swing,slow,stun,burn,kb,skill,life,flash,mv,dig,sayT;}Unit;
typedef struct{int on,type,team,skin,src,srcid;float sx,sy,tx,x,y,d,p,dur;}Shot;
typedef struct{float x,r,t;}Fx;
typedef struct{float x,t;char s[20];uint32_t c;}Drop;
typedef struct{Unit u;float t;}Corpse;
typedef struct{float p;int owner;float spawn;}Tower;
static Unit U[MAXU];static Shot SH_[MAXS];static Fx FX[24];static Drop DR[16];static Corpse DEAD[32];
static struct{
 int mode,lvl,order,wave,over,win,hero,heroid,day,night,mine[2],qn,gainG,gainP,sel,spsel;
 float hard,gold,mana,next,myhp,mymax,foehp,foemax,spawnT,aiT,msgT,ct,chat,dir;
 Tower tw;char msg[96];uint8_t q[240];
}G;
static int uid;static float cam,clk,hitT;
static int screen,sel;static unsigned prev;static float loadT,loadTot,introT;static char loadName[32];static int tip;
enum{SCR_INTRO,SCR_TITLE,SCR_PLAYMENU,SCR_MAP,SCR_TOUR,SCR_ARMORY,SCR_SKINS,SCR_SHOP,SCR_SET,SCR_HELP,SCR_BATTLE,SCR_PAUSE,SCR_SPELL,SCR_RESULT};

static void say(const char *s){snprintf(G.msg,sizeof G.msg,"%s",s);G.msgT=2.5f;}
static const Map *mapNow(void){return G.mode==M_ZOMBIE?&ZMAP[G.night]:G.mode==M_CAMP?&MAPS[G.lvl]:&BASEMAP;}
static Unit *hero(void){if(G.hero<0)return 0;Unit *u=&U[G.hero];if(!u->on||u->id!=G.heroid){G.hero=-1;return 0;}return u;}
static int pop(void){int a=0;for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team>0)a+=K[U[i].k].pop;return a;}
static Unit *spawn(int k,int team,float x){
 for(int i=0;i<MAXU;i++)if(!U[i].on){
  Unit *u=&U[i];memset(u,0,sizeof *u);int mine=team>0;const Kind *b=&K[k];
  u->on=1;u->id=++uid;u->k=k;u->team=team;u->face=team;u->x=x;u->lane=R()*26-13;u->mine=-1;u->skill=3;u->anim=R()*6;u->life=k==MINION?18:1e9f;
  u->hp=u->max=b->hp*(mine?1.25f*(1+.1f*S.up[1]):(k==MINION?1:G.hard*(1+.07f*G.wave)));
  u->dmg=b->dmg*(mine?2.2f*(1+.1f*S.up[0]):.6f*G.hard*(1+.05f*G.wave));u->rg=b->rg;u->cd=b->cd;u->sp=b->sp*(mine?1:1+fminf(.5f,.02f*G.wave));
  if(mine&&k>=SWORD&&k<=GIANT)u->skin=S.skin[k-1];
  if(k==MINER&&mine)for(int m=0;m<2;m++)if(G.mine[m]<2){u->mine=m;u->carry=0;u->state=0;G.mine[m]++;u->dig=(float)(G.mine[m]-1);break;}
  return u;}
 return 0;
}
static void buy(int k){
 const Kind *b=&K[k];
 if(pop()+b->pop>50){say("Populasi penuh");return;}
 if(k==MINER&&G.mine[0]>=2&&G.mine[1]>=2){say("Semua tambang sudah penuh");return;}
 if(G.gold<b->c||G.mana<b->m){say(G.gold<b->c?"Gem ungu kurang":"Mana kurang (kalahkan musuh)");return;}
 if(!spawn(k,1,MYBASE+20))return;
 G.gold-=b->c;G.mana-=b->m;play(SND_CLICK);
 if(k==SWORD)play(SND_pedang);else if(k==ARCHER)play(SND_pemanah);else if(k==MAGE)play(SND_penyihir);
}
static void sfx_hit(void){if(hitT<=0){play(SND_HIT);hitT=.08f;}}
static void hurtStatue(int side,float d){if(G.over)return;sfx_hit();if(side>0)G.myhp-=d;else if(G.foemax<1e8f)G.foehp-=d;}
static void hurt(Unit *t,float d,Unit *src){
 if(t->team>0&&G.order==O_GARRISON&&t->x<MYBASE+30)d*=.4f;
 if(t->k==SPEAR)d*=.75f;
 t->hp-=d;t->flash=.1f;sfx_hit();
 if(src){if(src->skin==1)t->burn=3;if(src->skin==2)t->slow=2.5f;if(src->skin==3)src->hp=fminf(src->max,src->hp+d*.3f);}
}
static void addfx(float x,float r,float t){for(int i=0;i<24;i++)if(FX[i].t<=0){FX[i]=(Fx){x,r,t};return;}}
static int heavy(int k){return k==BRUTE||k==ZKING||k==GIANT||k==ROCK;}
static void area(float x,float r,int team,float d,float kb,Unit *src){
 for(int i=0;i<MAXU;i++){Unit *t=&U[i];if(t->on&&t->team!=team&&fabsf(t->x-x)<r){hurt(t,d,src);if(kb&&!heavy(t->k)){t->kb=team*kb;t->vy=-190;}}}
 if(fabsf(x-(team>0?FOEBASE:MYBASE))<r)hurtStatue(-team,d);
}
enum{S_ARROW,S_VENOM,S_ORB,S_SPEAR};
static void shoot(Unit *u,float tx,int type,float d){
 for(int i=0;i<MAXS;i++)if(!SH_[i].on){float sy=GY-(u->tower?150:38);
  SH_[i]=(Shot){1,type,u->team,u->skin,(int)(u-U),u->id,u->x,sy,tx,u->x,sy+u->y,d,0,fmaxf(.2f,fabsf(tx-u->x)/480)};return;}
}
static void attack(Unit *u,Unit *t,float tx){
 int isHero=u==hero();float d=u->dmg*(isHero?1.6f:1);
 u->t=u->cd*(isHero?.7f:1);u->swing=.3f;
 if(u->k==ZBOM){u->hp=0;return;}
 if(u->k==ARCHER)shoot(u,tx,S_ARROW,d);else if(u->k==TOAD)shoot(u,tx,S_VENOM,d);else if(u->k==MAGE)shoot(u,tx,S_ORB,d);
 else if(u->k==GIANT||u->k==BRUTE||u->k==ZKING){area(tx,70,u->team,d,260,u);addfx(tx,70,.3f);play(SND_BOOM);}
 else if(t)hurt(t,d,u);else hurtStatue(-u->team,d);
}
static int nearest(Unit *u,float range,Unit **t,float *tx){
 float bd=range;int f=0;*t=0;
 for(int i=0;i<MAXU;i++){Unit *e=&U[i];if(e->on&&e->team!=u->team&&e->hp>0&&!e->hidden){float d=fabsf(e->x-u->x);if(d<bd){bd=d;*t=e;*tx=e->x;f=1;}}}
 float sx=u->team>0?FOEBASE:MYBASE,d=fabsf(sx-u->x)-30;
 if(d<bd&&!(u->team>0&&G.foemax>1e8f)){*t=0;*tx=sx;f=1;}
 return f;
}
static int reach(Unit *u,Unit *t,float tx){return fabsf(tx-u->x)-(!t?30:t->k==BRUTE||t->k==ZKING||t->k==GIANT?25:0)<=u->rg;}
static int step(Unit *u,float tx,float dt){
 float d=tx-u->x;if(fabsf(d)<3)return 0;u->mv=.12f;u->face=d>0?1:-1;u->x+=u->face*fminf(fabsf(d),u->sp*dt*(u->slow>0?.45f:1));u->anim+=dt*u->sp/9;return 1;
}
static void think(Unit *u,float dt,int slot){
 int mine=u->team>0,order=mine?G.order:O_ATTACK;Unit *t=0;float tx=0;
 if(u->mine>=0){
  float mx=u->mine?400:310;int danger=0;
  for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team!=u->team&&fabsf(U[i].x-u->x)<150){danger=1;break;}
  u->hidden=0;
  if(danger||order==O_GARRISON){if(!step(u,MYBASE-60,dt))u->hidden=1;return;}
  if(u->state==0){if(!step(u,mx+((u-U)%2?18:-18),dt)){u->state=1;u->dig=3.2f/(1+.12f*S.up[3]);}}
  else if(u->state==1){u->face=1;u->anim+=dt*6;u->swing=fmodf(u->anim,2)<1?.2f:0;if((u->dig-=dt)<=0){u->state=2;u->carry=30;}}
  else if(!step(u,MYBASE+10,dt)){G.gold+=u->carry;u->carry=0;u->state=0;play(SND_COIN);}
  return;
 }
 u->tower=0;
 if(u->k==ARCHER&&mine&&order==O_GARRISON){
  if(!step(u,MYBASE-55+(slot%3)*16,dt)){u->tower=1;u->face=1;if(nearest(u,430,&t,&tx)&&u->t<=0){u->t=u->cd;shoot(u,tx,S_ARROW,u->dmg);}}
  return;
 }
 int freeu=!mine||order==O_ATTACK||u->k==MINION;
 float look=freeu?fmaxf(u->rg,300):u->rg+(order==O_HOLD?80:order==O_TOWER?150:0);
 int has=(mine&&order==O_GARRISON&&u->k!=MINION)?0:nearest(u,look,&t,&tx);
 if(u->k==MAGE&&mine&&(u->skill-=dt)<=0&&has){u->skill=11;for(int i=0;i<2;i++)spawn(MINION,1,u->x+20+i*18);addfx(u->x+30,36,.4f);}
 if(has&&reach(u,t,tx)){u->face=tx>u->x?1:tx<u->x?-1:u->team;if(u->t<=0)attack(u,t,tx);return;}
 if(u->k==SPEAR&&has&&t&&(u->skill-=dt)<=0&&fabsf(tx-u->x)<230){u->skill=7;shoot(u,tx,S_SPEAR,u->dmg*2);}
 if(!mine){step(u,has?tx:MYBASE,dt);return;}
 float back=u->k==ARCHER?110:u->k==MAGE?160:0,row=(slot%6)*17;
 if(has&&t&&order!=O_GARRISON)step(u,tx,dt);
 else if(order==O_ATTACK||u->k==MINION)step(u,FOEBASE-40-row*.3f,dt);
 else if(order==O_TOWER)step(u,TOWER-20-back*.4f-row*.6f,dt);
 else if(order==O_HOLD)step(u,(u->k==ROCK?700:u->k==SPEAR||u->k==GIANT?660:u->k==SWORD?610:640-back)-row,dt);
 else step(u,MYBASE-80+row*.4f,dt);
}

static void addq(int k,int c){while(c-->0&&G.qn<240)G.q[G.qn++]=k;}
static int enemies(void){int c=0;for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team<0)c++;return c;}
static void wave(void){
 char m[96];int n=++G.wave,a=0;for(int i=0;i<MAXU;i++)if(U[i].on&&U[i].team>0&&U[i].k!=MINER)a++;
 int c=2+(int)(n*1.1f)+a/5;addq(SHROOM,c>22?22:c);if(n>=2)addq(TOAD,n/2>8?8:n/2);
 if(n%5==0){addq(BRUTE,n/5);say("GOLEM ARANG DATANG!");play(SND_BOOM);}else{snprintf(m,96,"Gelombang %d",n);say(m);}
 if(n%2==0){int b=4+n>20?20:4+n;S.gems+=b;save();G.gold+=b*10;snprintf(m,96,"Bonus gelombang %d: +%d Gems Toko, +%d gem ungu",n,b,b*10);say(m);play(SND_COIN);}
 G.next=G.mode==M_TOUR?fmaxf(17,26-n):fmaxf(20,32-n*.6f);
}
static void zombieTick(float dt){
 char m[96];int d=G.day;
 if(!G.night){
  if((G.next-=dt)>0)return;
  G.night=1;G.wave=d;G.hard=1+.08f*(d-1);int from=G.qn;
  addq(ZOMBIE,4+d*3>40?40:4+d*3);addq(ZRUN,d-1>14?14:d-1);if(d>=3)addq(ZBOM,d/2>8?8:d/2);if(d>=4)addq(ZFAT,(d-2)/2>6?6:(d-2)/2);
  for(int i=G.qn-1;i>from;i--){int j=from+rand()%(i-from+1),x=G.q[i];G.q[i]=G.q[j];G.q[j]=x;}
  if(d%10==0){addq(ZKING,d/10);say("BOS ZOMBIE DATANG!");}else{snprintf(m,96,"Malam ke-%d! Zombie datang!",d);say(m);}
  play(SND_BOOM);return;
 }
 if(G.qn||enemies())return;
 int gems=(3+d>20?20:3+d)+(d%10==0?50:0);S.gems+=gems;save();G.gold+=100+d*20;G.mana+=30;G.day++;G.night=0;G.next=20;play(SND_COIN);
 snprintf(m,96,"Pagi! Day %d. Bonus +%d Gems Toko, +%d gem ungu",G.day,gems,100+d*20);say(m);
}
static void towerTick(float dt){
 Tower *tw=&G.tw;int a=0,b=0;
 for(int i=0;i<MAXU;i++){Unit *u=&U[i];if(u->on&&!u->hidden&&u->hp>0&&fabsf(u->x-TOWER)<140){if(u->team>0)a++;else b++;}}
 if(a&&!b)tw->p=fminf(1,tw->p+dt*.3f);else if(b&&!a)tw->p=fmaxf(-1,tw->p-dt*.3f);
 int was=tw->owner;
 if(tw->p>=1)tw->owner=1;else if(tw->p<=-1)tw->owner=-1;else if(tw->owner*tw->p<=0)tw->owner=0;
 if(tw->owner!=was){if(tw->owner>0){say("Tower tengah milikmu! +7 gem ungu per detik");play(SND_COIN);}else if(tw->owner<0){say("Musuh merebut tower tengah!");play(SND_BOOM);}}
 if(tw->owner>0)G.gold+=dt*7;else if(tw->owner<0&&G.mode!=M_ZOMBIE&&(tw->spawn+=dt)>=8){tw->spawn=0;addq(SHROOM,1);}
}
static void finish(int win){
 G.over=1;G.win=win;G.ct=0;G.hero=-1;int gems=0,pts=0;
 if(G.mode==M_ZOMBIE){if(G.day>S.zday)S.zday=G.day;gems=G.day*4;pts=G.day/3;}
 else if(G.mode==M_ENDLESS){if(G.wave>S.best)S.best=G.wave;gems=G.wave*4;pts=G.wave/3;}
 else if(win){gems=40+G.lvl*15;pts=2;if(G.mode==M_CAMP){if(G.lvl+1>S.camp)S.camp=G.lvl+1;}else if(G.lvl+1>S.tour)S.tour=G.lvl+1;}
 else gems=5;
 S.gems+=gems;S.pts+=pts;G.gainG=gems;G.gainP=pts;save();play(win?SND_win:SND_lose);play(SND_BOOM);
}
static void newGame(int mode,int lvl){
 memset(U,0,sizeof U);memset(SH_,0,sizeof SH_);memset(FX,0,sizeof FX);memset(DR,0,sizeof DR);memset(DEAD,0,sizeof DEAD);memset(&G,0,sizeof G);
 G.mode=mode;G.lvl=lvl;G.hard=mode==M_CAMP?1+lvl*.18f:mode==M_TOUR?(lvl==0?1:lvl==1?1.3f:1.65f):1;
 G.myhp=G.mymax=2000*(1+.15f*S.up[2]);G.foehp=G.foemax=mode==M_ENDLESS||mode==M_ZOMBIE?1e9f:3600*G.hard;
 G.gold=250;G.order=O_HOLD;G.next=mode==M_TOUR?16:25;G.hero=-1;G.aiT=8;G.sel=SWORD;G.chat=3;cam=0;
 spawn(MINER,1,MYBASE+20);spawn(MINER,1,MYBASE+20);spawn(SWORD,1,MYBASE+20);
 say(mode==M_ENDLESS?"Bertahanlah selama mungkin":"Hancurkan patung monster!");
 if(mode==M_ZOMBIE){G.day=1;G.wave=1;G.next=20;say("Day 1: siapkan pasukan sebelum malam!");}
 screen=SCR_BATTLE;loadT=loadTot=1.8f;tip=rand()%4;
 snprintf(loadName,32,"%s",mode==M_ZOMBIE?"Zombie Day":mode==M_CAMP?MAPS[lvl].name:"Menyiapkan pertempuran");
}
static void release(void){G.hero=-1;}
static void possess(void){
 float mid=cam+VW/2,best=1e9f;int bi=-1;
 for(int i=0;i<MAXU;i++){Unit *u=&U[i];if(u->on&&u->team>0&&!u->hidden&&u->k!=MINION){float d=fabsf(u->x-mid)+(u->k==MINER?2000:0);if(d<best){best=d;bi=i;}}}
 if(bi<0)return;G.hero=bi;G.heroid=U[bi].id;play(SND_CLICK);char m[96];snprintf(m,96,"%s dikendalikan: serangan +60%%",K[U[bi].k].n);say(m);
}
static void heroAct(int a){
 Unit *u=hero();if(!u)return;Unit *t;float tx;
 if(a==0&&u->y==0)u->vy=-330;
 if(a==1&&u->t<=0){
  if(nearest(u,u->rg+60,&t,&tx)&&reach(u,t,tx)&&(tx-u->x)*u->face>=-10)attack(u,t,tx);
  else{u->swing=.3f;u->t=u->cd*.7f;if(u->k==ARCHER)shoot(u,u->x+u->face*u->rg,S_ARROW,u->dmg*1.6f);if(u->k==MAGE)shoot(u,u->x+u->face*u->rg,S_ORB,u->dmg*1.6f);}
 }
 if(a==2&&u->skill<=0){
  if(u->k==SPEAR){shoot(u,u->x+u->face*240,S_SPEAR,u->dmg*3);u->skill=4;}
  if(u->k==MAGE){for(int i=0;i<2;i++)spawn(MINION,1,u->x+u->face*(25+i*18));u->skill=8;}
 }
}
static void cast(int k){
 if(!S.spell[k])return;S.spell[k]--;save();play(SND_BOOM);
 for(int i=0;i<MAXU;i++){Unit *u=&U[i];if(!u->on)continue;
  if(k==1&&u->team>0)u->hp=u->max;
  if(k==0&&u->team<0&&u->x>cam&&u->x<cam+VW){u->hp-=220;addfx(u->x,45,.5f);}
  if(k==2&&u->team<0)u->stun=5;}
 char m[32];snprintf(m,32,"%s!",SPN[k]);say(m);
}
static void chatter(float dt){
 for(int i=0;i<MAXU;i++)if(U[i].sayT>0)U[i].sayT-=dt;
 if((G.chat-=dt)>0)return;G.chat=3.5f+R()*4;
 int list[MAXU],n=0,kinds[6]={0};
 for(int pass=0;pass<2&&!n;pass++)for(int i=0;i<MAXU;i++){Unit *u=&U[i];if(u->on&&u->team>0&&!u->hidden&&u->k<=GIANT&&(pass||(u->x>cam&&u->x<cam+VW))){list[n++]=i;kinds[u->k]=1;}}
 if(!n)return;int ks[6],nk=0;for(int k=0;k<6;k++)if(kinds[k])ks[nk++]=k;
 int k=ks[rand()%nk],m=0,same[MAXU];for(int j=0;j<n;j++)if(U[list[j]].k==k)same[m++]=list[j];
 Unit *u=&U[same[rand()%m]];u->say=rand()%3;u->sayT=1.8f;play(SND_voice+k*3+u->say);
}
static void update(float dt,unsigned btn,float ax){
 if(G.msgT>0)G.msgT-=dt;
 for(int i=0;i<24;i++)FX[i].t-=dt;for(int i=0;i<16;i++)DR[i].t-=dt;for(int i=0;i<32;i++)DEAD[i].t-=dt;
 if(G.over){G.ct+=dt;return;}
 G.gold+=dt*3;
 if(G.mode==M_ZOMBIE)zombieTick(dt);else if((G.next-=dt)<=0)wave();
 towerTick(dt);
 if(G.qn&&(G.spawnT-=dt)<=0){G.spawnT=.55f;if(spawn(G.q[0],-1,FOEBASE-20))memmove(G.q,G.q+1,--G.qn);}
 if(G.mode==M_TOUR&&G.lvl>0&&(G.aiT-=dt)<=0){G.aiT=G.lvl==1?11:7;addq(R()<.3f?TOAD:SHROOM,1);if(G.lvl==2&&R()<.06f)addq(BRUTE,1);}
 int slot[2][NK];memset(slot,0,sizeof slot);
 for(int i=0;i<MAXU;i++){Unit *u=&U[i];if(!u->on)continue;
  u->t-=dt;u->swing-=dt;u->mv-=dt;u->flash-=dt;u->slow-=dt;u->life-=dt;
  if(u->burn>0){u->burn-=dt;u->hp-=9*dt;}
  u->vy+=900*dt;u->y+=u->vy*dt;if(u->y>0){u->y=0;u->vy=0;}
  if(u->kb){u->x=clampf(u->x+u->kb*dt,60,WORLD-60);u->kb*=.9f;if(fabsf(u->kb)<8)u->kb=0;}
  if(u==hero()){
   float dir=clampf(ax+((btn&B_RIGHT)?1:0)-((btn&B_LEFT)?1:0),-1,1);u->tower=0;u->hidden=0;
   if(fabsf(dir)>.15f){u->mv=.12f;u->face=dir>0?1:-1;u->x=clampf(u->x+dir*u->sp*1.5f*dt,60,FOEBASE-35);u->anim+=dt*u->sp/6;}
   cam=u->x-VW*.4f;u->skill-=dt;continue;
  }
  if(u->stun>0){u->stun-=dt;continue;}
  think(u,dt,slot[u->team>0][u->k]++);
 }
 for(int i=0;i<MAXS;i++){Shot *s=&SH_[i];if(!s->on)continue;
  s->p+=dt/s->dur;float p=fminf(1,s->p);s->x=s->sx+(s->tx-s->sx)*p;s->y=s->sy+(GY-30-s->sy)*p-sinf(p*3.14159f)*50;
  Unit *src=U[s->src].on&&U[s->src].id==s->srcid?&U[s->src]:0;
  if(s->y>GY-95){Unit *rock=0;for(int j=0;j<MAXU;j++)if(U[j].on&&U[j].k==ROCK&&U[j].team!=s->team&&U[j].hp>0&&fabsf(s->x-U[j].x)<26){rock=&U[j];break;}
   if(rock){s->p=1;s->tx=rock->x;addfx(rock->x,18,.2f);if(s->type!=S_ORB){hurt(rock,s->d*.5f,src);s->on=0;continue;}}}
  if(s->p<1)continue;s->on=0;
  if(s->type==S_ORB){for(int j=0;j<MAXU;j++)if(U[j].on&&U[j].team!=s->team&&fabsf(U[j].x-s->tx)<110){s->tx=U[j].x;break;}area(s->tx,75,s->team,s->d,240,src);addfx(s->tx,75,.35f);play(SND_BOOM);}
  else{Unit *best=0;float bd=70;for(int j=0;j<MAXU;j++)if(U[j].on&&U[j].team!=s->team&&!U[j].hidden&&fabsf(U[j].x-s->tx)<bd){bd=fabsf(U[j].x-s->tx);best=&U[j];}
   if(best)hurt(best,s->d,src);else if(fabsf(s->tx-(s->team>0?FOEBASE:MYBASE))<45)hurtStatue(-s->team,s->d);}
 }
 for(int i=0;i<MAXU;i++){Unit *u=&U[i];if(!u->on||(u->hp>0&&u->life>0))continue;
  u->on=0;
  for(int j=0;j<32;j++)if(DEAD[j].t<=0){DEAD[j].u=*u;DEAD[j].u.swing=0;DEAD[j].u.mv=0;DEAD[j].t=1.4f;break;}
  if(u->k==ROCK){for(int j=0;j<MAXU;j++)if(U[j].on&&U[j].team!=u->team&&fabsf(U[j].x-u->x)<95){hurt(&U[j],45,0);U[j].stun=1.5f;}addfx(u->x,95,.4f);play(SND_BOOM);}
  if(u->k==ZBOM){float d=45*(1+.05f*G.wave);for(int j=0;j<MAXU;j++)if(U[j].on&&U[j].team!=u->team&&fabsf(U[j].x-u->x)<85)hurt(&U[j],d,0);if(fabsf(u->x-MYBASE)<100)hurtStatue(1,d*2);addfx(u->x,85,.4f);play(SND_BOOM);}
  if(u->team<0){const Kind *b=&K[u->k];int m=b->mana?b->mana:(R()<.45f?10:0);G.gold+=b->gold;G.mana+=m;
   for(int j=0;j<16;j++)if(DR[j].t<=0){DR[j].x=u->x;DR[j].t=1;if(m){snprintf(DR[j].s,20,"+%d mana",m);DR[j].c=HEX(0x66e0e8);}else{snprintf(DR[j].s,20,"+%d",b->gold);DR[j].c=HEX(0xd79bff);}break;}}
  if(u->mine>=0)G.mine[u->mine]--;
  if(G.hero==i)release();
 }
 chatter(dt);
 if(G.myhp<=0)finish(0);else if(G.foehp<=0)finish(1);
}

/* ---------- gambar dunia ---------- */
static float X(float x){return (x-cam)*SC;}
static float Y(float y){return OY+y*SC;}
static void sky(float off,const Map *m){
 static const float st[4]={0,.4f,.66f,1};
 for(int i=0;i<3;i++)quad(0,st[i]*SH,SW,st[i]*SH,0,st[i+1]*SH,SW,st[i+1]*SH,m->sky[i],m->sky[i],m->sky[i+1],m->sky[i+1]);
 float base=Y(GY);
 glow(SW*.72f,base-150*SC,90*SC,alpha(m->sun,.55f));disc(SW*.72f,base-150*SC,46*SC,m->sun);
 if(m->deco==4)disc(SW*.72f,base-150*SC,39*SC,HEX(0x04000a));
 for(int i=0;i<7;i++){float x=fmodf(fmodf(i*263-off*.1f+clk*6,SW+300)+SW+300,SW+300)-150,y=50+fmodf(i*83,base*.5f);spr(SP_cloud,x,y,1/.62f,1/.62f,0,HEXA(0xffffff,76),0);}
 for(int n=0;n<2;n++){float p=n?.45f:.2f,h=n?70:120,px=0,py=0;
  for(int x=0;x<=SW+40;x+=20){float q=(x+off*p)/130+n*4,y=base-(h+sinf(q)*34+sinf(q*2.3f)*16)*SC;
   if(x){uint32_t c=m->hill[n];quad(px,py,x,y,px,SH,x,SH,c,c,c,c);line(px,py,x,y,1.2f,alpha(c,.6f));}px=x;py=y;}}
}
static void embers(void){
 for(int i=0;i<55;i++){float ex=fmodf(i*.6180339f,1),ey=fmodf(i*.381966f+i*i*.017f,1),s=.02f+fmodf(i*.137f,1)*.07f,r=.7f+fmodf(i*.293f,1)*2;
  float y=fmodf(fmodf(ey-clk*s,1)+1,1),x=ex*SW+sinf(clk+ey*20)*14;disc(x,y*SH,r,HEXA(0xffa040,(int)(y*255)));}
}
static void worldspr(int id,float x,float y){spr(id,X(x),Y(y),1,1,0,WHITE,0);}
static void bar(float cx,float y,float w,float h,float r,uint32_t c){rect(cx-w/2,y,w,h,HEXA(0,170));rect(cx-w/2,y,w*clampf(r,0,1),h,c);}
static int unitFrame(const Unit *u){
 if(u->team<0){int i=u->k-SHROOM;if(u->swing>0)return MA[i]+(int)(clk*8)%2;return MW[i]+((int)(u->anim/6.2832f*8))%8;}
 if(u->y<0)return AN[u->k][3];
 if(u->k==MINER&&u->state==1)return SP_miner_dig0+((int)(fmodf(u->anim/2.4f,1)*8))%8;
 if(u->swing>0){int f=(int)((1-u->swing/.3f)*6);return AN[u->k][2]+(f<0?0:f>5?5:f);}
 if(u->mv>0){if(u->k==MINER&&u->carry)return SP_miner_carry0+((int)(u->anim/6.2832f*8))%8;return AN[u->k][1]+((int)(u->anim*(u->k==ROCK?.7f:1)/6.2832f*8))%8;}
 if(u->k==ARCHER)return AN[u->k][0]+(int)(clampf(1-u->t/u->cd,0,1)*3+.5f);
 return AN[u->k][0]+((int)((clk+u->lane*.1f+3)/.6f))%4;
}
static void drawUnit(const Unit *u){
 if(u->hidden)return;
 float x=X(u->x),y=Y(u->tower?GY-148:GY+u->lane+u->y);if(x<-90||x>SW+90)return;
 int id=unitFrame(u),flip=u->team<0?(u->face>0?-1:1):(u->face<0?-1:1);
 if(u==hero()){tri(x-8*SC,y-104*SC,x+8*SC,y-104*SC,x,y-92*SC,HEX(0xffc43d));}
 spr(id,x,y,flip,1,0,WHITE,0);
 if(u->flash>0)spr(id,x,y,flip,1,0,HEXA(0xffffff,140),1);
 if(u->skin){static const uint32_t sc[4]={0,HEX(0xff7a2a),HEX(0x8fe6ff),HEX(0xe0305a)};glow(x,y-34*SC,26*SC,alpha(sc[u->skin],.4f));}
 if(u->stun>0||u->slow>0)disc(x,y-28*SC,24*SC,HEXA(0x9fe4ff,90));
 if(u->burn>0)disc(x+sinf(clk*20)*8*SC,y-(20+fmodf(clk*40,20))*SC,4*SC,HEX(0xff8a2a));
 if(u->hp<u->max){float h=u->k==ZKING?-178:u->k==BRUTE?-128:u->k==GIANT?-184:-90;bar(x,y+h*SC,32*SC,3,u->hp/u->max,u->team>0?HEX(0x5fe06a):HEX(0xff5348));}
 if(u->sayT>0){static const char *L[6][3]={{"Gems!","Kerja lagi.","Batu berkilau!"},{"Serbu!","Demi kerajaan!","Ayo tarung!"},{"Panah siap.","Aku melihat mereka.","Tembakan bagus!"},{"Tahan garis!","Tak ada yang lewat.","Perisai naik!"},{"Rasakan sihirku!","Demi bintang-bintang.","Mundur semua."},{"HANCURKAN!","Waktunya palu!","RAAAH!"}};
  const char *s=L[u->k][u->say];float w=textw(FS,s)+10,h=y-(u->k==GIANT?212:112)*SC;box(SP_chip,x-w/2,h-14,w,15,WHITE);rect(x-w/2+1,h-13,w-2,13,HEX(0xf6f1e2));tri(x-4,h,x+4,h,x,h+5,HEX(0xf6f1e2));flat(FS,x,h-7,s,HEX(0x14111c));}
}
static void statueDraw(int mine,float ratio,float collapse){
 float x=mine?MYBASE:FOEBASE;int st=ratio<.3f?2:ratio<.6f?1:0;int id=(mine?SP_statue0_0:SP_statue1_0)+st;
 if(collapse<0){worldspr(id,x,GY);return;}
 float k=collapse*collapse;spr(id,X(x)+(mine?-1:1)*k*22,Y(GY)+k*26,1,1-k*.35f,(mine?-1:1)*k*1.25f,alpha(WHITE,1-k*.25f),0);
 for(int i=0;i<14;i++){float a=fmodf(i*.381966f,1),t=clampf(collapse*1.4f-a*.4f,0,1);disc(X(x)+(a-.5f)*150*SC,Y(GY)-t*40*a-4,(6+14*t)*SC,HEXA(0x8a7a70,(int)(200*(1-t*.7f))));}
}
static void weather(const Map *m){if(m->deco==3&&fmodf(clk,6)<.14f){rect(0,0,SW,SH,HEXA(0xdfe8ff,64));line(SW*.6f,0,SW*.55f,SH*.18f,3,WHITE);line(SW*.55f,SH*.18f,SW*.63f,SH*.3f,2,WHITE);}}
static void world(void){
 const Map *m=mapNow();cam=clampf(cam,0,WORLD-VW);
 sky(cam*SC,m);weather(m);
 if(m->deco==-2){for(int i=0;i<20;i++){int x=250+i*118+(i*47%50);worldspr(SP_makam0+i%6,x,GY);}}
 else if(m->deco>=0){for(int i=0,x=230;x<WORLD-200;i++,x+=145){float px=x+(i*53%60);worldspr(SP_deco0_0+m->deco*3+i%3,px,GY-4);
   if(m->deco==1){float p=fmodf(clk*.6f+i*.37f,1);disc(X(px+24+(i*17%30)),Y(GY-p*44),(3+p*4)*SC,HEXA(0xc8ff4a,(int)(255*(1-p))));}
   if(m->deco==2)glow(X(px),Y(GY-110),(30+sinf(clk*9+i)*6)*SC,HEXA(0xff7a18,140));}}
 rect(0,Y(GY-6),SW,SH-Y(GY-6),m->ground);rect(0,Y(GY-6),SW,8*SC,m->edge);
 for(int x=20;x<WORLD;x+=57){float px=X(x);if(px>-10&&px<SW)rect(px,Y(GY+16+(x*7)%40),9*SC,2,HEX(0x3c2730));}
 worldspr(SP_castle,84,GY);worldspr(SP_house,FOEBASE+75,GY);
 worldspr(SP_tower0+(G.tw.owner>0?1:G.tw.owner<0?2:0),TOWER,GY);
 bar(X(TOWER),Y(GY-244),90*SC,5,fabsf(G.tw.p),G.tw.p>=0?HEX(0x1590ff):HEX(0xe8372f));
 float col=G.over?clampf(G.ct/2.4f,0,1):-1;
 statueDraw(1,G.myhp/G.mymax,G.over&&!G.win?col:-1);
 if(G.mode==M_ZOMBIE){worldspr(SP_grave0+G.night,FOEBASE,GY);}else statueDraw(0,G.foemax>1e8f?1:G.foehp/G.foemax,G.over&&G.win?col:-1);
 bar(X(MYBASE),Y(GY-210),90*SC,5,G.myhp/G.mymax,HEX(0x1590ff));
 if(G.mode!=M_ZOMBIE)bar(X(FOEBASE),Y(GY-210),90*SC,5,G.foemax>1e8f?1:G.foehp/G.foemax,HEX(0xe8372f));
 worldspr(SP_mine,310,GY);worldspr(SP_mine,400,GY);
 for(int i=0;i<32;i++)if(DEAD[i].t>0){Unit *u=&DEAD[i].u;float f=fminf(1,(1.4f-DEAD[i].t)*2.5f);int flip=u->team<0?(u->face>0?-1:1):(u->face<0?-1:1);
   spr(unitFrame(u),X(u->x),Y(GY+u->lane),flip,1,-u->face*f*f*1.5f,alpha(WHITE,fminf(1,DEAD[i].t*1.6f)),0);}
 {int ix[MAXU],n=0;for(int i=0;i<MAXU;i++)if(U[i].on){int j=n++;while(j>0&&U[ix[j-1]].lane>U[i].lane){ix[j]=ix[j-1];j--;}ix[j]=i;}
  for(int i=0;i<n;i++)drawUnit(&U[ix[i]]);}
 for(int i=0;i<MAXS;i++)if(SH_[i].on){Shot *s=&SH_[i];float x=X(s->x),y=Y(s->y);
  if(s->type==S_ORB){glow(x,y,18*SC,HEXA(0x66e0e8,150));disc(x,y,8*SC,HEX(0x8ff4fa));}else if(s->type==S_VENOM)disc(x,y,6*SC,HEX(0xc8ff4a));
  else spr(s->type==S_SPEAR?SP_lance:SP_arrow,x,y,s->tx>s->sx?1:-1,1,0,WHITE,0);}
 for(int i=0;i<24;i++)if(FX[i].t>0){float a=fminf(1,FX[i].t*3);disc(X(FX[i].x),Y(GY-20),FX[i].r*(1-FX[i].t)*SC,HEXA(0xffd27a,(int)(220*a)));}
 for(int i=0;i<16;i++)if(DR[i].t>0)text(FS,X(DR[i].x),Y(GY-40-(1-DR[i].t)*40),DR[i].s,DR[i].c,1);
 embers();
}
static void hud(void){
 char s[96];Unit *h=hero();
 for(int k=0;k<NBUY;k++){float x=3+k*68;int ok=G.gold>=K[k].c&&G.mana>=K[k].m;uint32_t a=ok?WHITE:HEXA(0xffffff,130);
  box(k==G.sel&&!h?SP_btnon:SP_btn,x,3,66,29,a);text(FS,x+33,11,K[k].n,alpha(HEX(0xf3ecdc),ok?1:.55f),1);
  if(K[k].m)snprintf(s,96,"%d +%dm",K[k].c,K[k].m);else snprintf(s,96,"%d",K[k].c);
  float w=textw(FS,s)+9;gemico(x+33-w/2+3,23,3.5f);text(FS,x+33-w/2+9,23,s,alpha(HEX(0xffc43d),ok?1:.55f),0);}
 float x=SW-3;
 #define CHIP(str,col,ico) {float w=textw(FS,str)+((ico)?20:10);x-=w;box(SP_chip,x,35,w,16,WHITE);if(ico)gemico(x+8,43,4);text(FS,x+((ico)?15:5),43,str,col,0);x-=3;}
 if(G.mode==M_ZOMBIE){if(G.night)snprintf(s,96,"Day %d - Malam - zombie %d",G.day,G.qn+enemies());else snprintf(s,96,"Day %d - Siang %ds",G.day,(int)ceilf(G.next));}
 else snprintf(s,96,"Gelombang %d - %ds",G.wave,(int)ceilf(G.next));
 CHIP(s,HEX(0xf3ecdc),0)
 snprintf(s,96,"Pop %d/50",pop());CHIP(s,HEX(0xf3ecdc),0)
 snprintf(s,96,"Mana %d",(int)G.mana);CHIP(s,HEX(0x66e0e8),0)
 snprintf(s,96,"%d",(int)G.gold);CHIP(s,HEX(0xd79bff),1)
 static const char *O[4]={"O Bertahan","[] Tahan","v Tower","/\\ Serang"};
 x=3;for(int i=0;i<4;i++){float w=textw(FS,O[i])+12;box(G.order==i?SP_btnon:SP_btn,x,35,w,16,WHITE);text(FS,x+w/2,43,O[i],G.order==i?HEX(0xffc43d):HEX(0xf3ecdc),1);x+=w+3;}
 if(G.msgT>0){if(textw(FB,G.msg)<SW-10)text(FB,SW/2,SH*.34f,G.msg,alpha(HEX(0xf3ecdc),G.msgT*2),1);else text(FM,SW/2,SH*.34f,G.msg,alpha(HEX(0xf3ecdc),G.msgT*2),1);}
 /* penggeser kamera */
 rect(SW/2-70,SH-7,140,3,HEXA(0,150));rect(SW/2-70,SH-7,140*cam/(WORLD-VW),3,HEX(0xffc43d));disc(SW/2-70+140*cam/(WORLD-VW),SH-5.5f,4,HEX(0xffc43d));
 if(h){ /* tombol aksi bulat seperti di HP */
  const char *n[3]={"Lompat","Pukul",h->k==SPEAR?"Lempar":h->k==MAGE?"Panggil":0},*b[3]={"[]","X","/\\"};
  int j=0;for(int i=2;i>=0;i--){if(!n[i])continue;float cx=SW-26-j*46,cy=SH-30;j++;disc(cx,cy,21,HEX(0x3d466b));disc(cx,cy,19,HEX(0x262c48));text(FS,cx,cy-5,n[i],HEX(0xf3ecdc),1);text(FS,cx,cy+8,b[i],HEX(0xffc43d),1);}
  disc(36,SH-34,27,HEXA(0xffffff,45));disc(36,SH-34,12,HEXA(0xffffff,200));text(FS,88,SH-16,"O Lepas",HEX(0xffc43d),0);
 }else{text(FS,4,SH-16,"X Rekrut  SELECT Kendali",HEXA(0xf3ecdc,170),0);text(FS,SW-4,SH-16,"^ Spell  START Jeda",HEXA(0xf3ecdc,170),2);}
}

/* ---------- menu ---------- */
static int hitb(unsigned hit,unsigned b){return (hit&b)!=0;}
static void nav(unsigned hit,int n,int cols){
 if(n<=0)return;
 if(cols>1){if(hit&B_LEFT)sel--;if(hit&B_RIGHT)sel++;if(hit&B_UP)sel-=cols;if(hit&B_DOWN)sel+=cols;}
 else{if(hit&B_UP)sel--;if(hit&B_DOWN)sel++;}
 sel=((sel%n)+n)%n;
}
static void button(float x,float y,float w,float h,const char *t,int focus,int red,int dis){
 uint32_t a=dis?HEXA(0xffffff,110):WHITE;
 box(red?SP_btnred:focus?SP_btnon:SP_btn,x,y,w,h,a);
 if(focus){float p=1+sinf(clk*6);rect(x-3-p,y+h/2-3,3,6,HEX(0xffc43d));rect(x+w+p,y+h/2-3,3,6,HEX(0xffc43d));if(red){rect(x+4,y+h-3,w-8,2,HEX(0xffe9a0));}}
 text(FM,x+w/2,y+h/2,t,alpha(focus?HEX(0xffd86a):HEX(0xf3ecdc),dis?.45f:1),1);
}
static void gemchip(void){char s[32];snprintf(s,32,"%d Gems",S.gems);float w=textw(FS,s)+24;box(SP_chip,SW-w-5,4,w,17,WHITE);gemico(SW-w+4,12.5f,4);text(FS,SW-w+12,12.5f,s,HEX(0x66e0e8),0);}
static void backdrop(void){
 clk+=0;sky(clk*14,&BASEMAP);float b=Y(GY);rect(0,b,SW,SH-b,HEX(0x170c18));
 spr(SP_statue0_0,SW/2,b,1.35f,1.35f,0,HEXA(0xffffff,140),0);
 static const int sil[4]={SP_sil_spear,SP_sil_archer,SP_sil_mage,SP_sil_sword};static const float sx[4]={.08f,.19f,.9f,.81f};
 for(int i=0;i<4;i++)spr(sil[i],SW*sx[i],SH-10-(i%2)*24,(i<2?1:-1)*1.55f,1.55f,0,WHITE,0);
 embers();
}
static void panel(const char *title){
 backdrop();gemchip();box(SP_chip,40,24,400,228,WHITE);text(FB,56,44,title,HEX(0xffc43d),0);text(FS,424,44,"O = Kembali",HEX(0xa9aec4),2);
}
/* baris: judul + keterangan + tombol */
static void row(int i,const char *t,const char *d,const char *btn,int dis){
 float y=66+i*36;rect(52,y-4,376,1,HEX(0x3d466b));text(FM,56,y+7,t,HEX(0xf3ecdc),0);text(FS,56,y+21,d,HEX(0xa9aec4),0);button(338,y+2,88,24,btn,sel==i,0,dis);
}
static void go(int s){screen=s;sel=0;}
static void menus(unsigned hit){
 char a[64],b[64];
 if((hit&B_CIRCLE)&&screen!=SCR_TITLE){play(SND_CLICK);go(screen==SCR_MAP||screen==SCR_TOUR?SCR_PLAYMENU:SCR_TITLE);return;}
 int ok=hitb(hit,B_CROSS)||hitb(hit,B_START);if(ok&&screen!=SCR_TITLE)play(SND_CLICK);
 switch(screen){
 case SCR_TITLE:{
  backdrop();gemchip();spr(SP_logo,SW/2,44,1,1,0,WHITE,0);text(FS,SW/2,76,"ECLIPEAGE STUDIO - PSP",HEX(0xffc43d),1);
  static const char *it[6]={"MAIN","GUDANG SENJATA","KOSTUM","TOKO","PENGATURAN","KELUAR"};
  nav(hit,6,2);
  for(int i=0;i<6;i++)button(34+(i%2)*210,94+(i/2)*33,202,28,it[i],sel==i,i==0,0);
  if(ok){play(SND_CLICK);if(sel==0)go(SCR_PLAYMENU);else if(sel==1)go(SCR_ARMORY);else if(sel==2)go(SCR_SKINS);else if(sel==3)go(SCR_SHOP);else if(sel==4)go(SCR_SET);else game_quit=1;}
  break;}
 case SCR_PLAYMENU:
  panel("Main");nav(hit,5,1);
  row(0,"Campaign","Taklukkan 5 wilayah","Peta",0);
  snprintf(a,64,"Rekor gelombang: %d",S.best);row(1,"Endless Survival",a,"Main",0);
  snprintf(a,64,"Tanpa tamat. Rekor: Day %d",S.zday);row(2,"Zombie Day",a,"Main",0);
  row(3,"Tournament","Lawan AI bertingkat","Pilih",0);row(4,"Cara Main","Tombol PSP","Lihat",0);
  if(ok){if(sel==0){go(SCR_MAP);sel=S.camp>4?4:S.camp;}else if(sel==1)newGame(M_ENDLESS,0);else if(sel==2)newGame(M_ZOMBIE,0);else if(sel==3)go(SCR_TOUR);else go(SCR_HELP);}
  break;
 case SCR_MAP:
  panel("Peta Wilayah");nav(hit,5,1);
  for(int i=0;i<5;i++){snprintf(a,64,"%d. %s",i+1,MAPS[i].name);row(i,a,i<S.camp?"Sudah ditaklukkan":i==S.camp?"Siap diserang":"Terkunci","Serang",i>S.camp);}
  if(ok&&sel<=S.camp)newGame(M_CAMP,sel);
  break;
 case SCR_TOUR:{
  panel("Tournament");nav(hit,3,1);static const char *n[3]={"Perunggu","Perak","Emas"};
  for(int i=0;i<3;i++)row(i,n[i],i<S.tour?"Sudah dimenangkan":i==S.tour?"Siap ditantang":"Terkunci","Lawan",i>S.tour);
  if(ok&&sel<=S.tour)newGame(M_TOUR,sel);
  break;}
 case SCR_ARMORY:
  panel("Gudang Senjata");nav(hit,4,1);snprintf(a,64,"Poin upgrade: %d",S.pts);text(FM,240,44,a,HEX(0x66e0e8),1);
  for(int i=0;i<4;i++){int l=S.up[i],c=1+l/2;snprintf(a,64,"%s Lv %d/5",UPN[i],l);if(l>=5)snprintf(b,64,"Maks");else snprintf(b,64,"%d poin",c);row(i,a,UPD[i],b,l>=5||S.pts<c);}
  if(ok){int l=S.up[sel],c=1+l/2;if(l<5&&S.pts>=c){S.pts-=c;S.up[sel]++;save();play(SND_COIN);}}
  break;
 case SCR_SKINS:{
  panel("Kostum");nav(hit,5,1);
  for(int i=0;i<5;i++){int cur=S.skin[i];snprintf(a,64,"%s: %s",K[i+1].n,SKN[cur]);int nx=(cur+1)%4;if(S.owned>>nx&1)snprintf(b,64,"%s",SKN[nx]);else snprintf(b,64,"%s - %d",SKN[nx],SKC[nx]);row(i,a,SKD[cur],b,!(S.owned>>nx&1)&&S.gems<SKC[nx]);}
  if(ok){int nx=(S.skin[sel]+1)%4;if(!(S.owned>>nx&1)){if(S.gems<SKC[nx])break;S.gems-=SKC[nx];S.owned|=1<<nx;}S.skin[sel]=nx;save();}
  break;}
 case SCR_SHOP:
  panel("Toko");nav(hit,3,1);
  for(int i=0;i<3;i++){snprintf(a,64,"%s (punya %d)",SPN[i],S.spell[i]);snprintf(b,64,"%d Gems",SPC[i]);row(i,a,SPD[i],b,S.gems<SPC[i]);}
  if(ok&&S.gems>=SPC[sel]){S.gems-=SPC[sel];S.spell[sel]++;save();play(SND_COIN);}
  break;
 case SCR_SET:{
  panel("Pengaturan");nav(hit,2,1);int *v=sel?&S.sfx:&S.bgm;
  if((hit&B_LEFT)&&*v>0){(*v)--;save();play(SND_CLICK);}if((hit&B_RIGHT)&&*v<10){(*v)++;save();play(SND_CLICK);}
  snprintf(a,64,"< %d >",S.bgm);row(0,"Musik","Kiri/Kanan untuk mengubah",a,0);snprintf(a,64,"< %d >",S.sfx);row(1,"Efek suara","Kiri/Kanan untuk mengubah",a,0);
  break;}
 case SCR_HELP:{
  panel("Cara Main");
  static const char *h[]={"Kiri/Kanan: pilih pasukan      X: rekrut","Segitiga: Serang      Kotak: Tahan","O: Bertahan      Bawah: rebut Tower tengah","Atas: pakai spell      START: jeda / menyerah","L/R atau stik: geser kamera","SELECT: kendalikan prajurit di tengah layar","Saat kendali: X pukul, Kotak lompat,","Segitiga lempar/panggil, O lepas"};
  for(int i=0;i<8;i++)text(FM,56,74+i*21,h[i],HEX(0xf3ecdc),0);
  break;}
 }
}
static void loadingScreen(void){
 float p=clampf(1-loadT/loadTot,0,1);
 quad(0,0,SW,0,0,SH,SW,SH,HEX(0x1c0f33),HEX(0x1c0f33),HEX(0x07040f),HEX(0x07040f));glow(SW/2,90,120,HEXA(0x2c1650,255));
 glow(SW/2,70,34+sinf(clk*6)*6,HEXA(0xa94bf0,200));quad(SW/2,50,SW/2+20,70,SW/2-20,70,SW/2,90,HEX(0xf2deff),HEX(0xa94bf0),HEX(0xa94bf0),HEX(0x5b189b));
 text(FB,SW/2,124,loadName,HEX(0xffc43d),1);
 box(SP_chip,80,152,320,14,WHITE);quad(83,155,83+314*p,155,83,163,83+314*p,163,HEX(0x7a2bd6),HEX(0xe4bcff),HEX(0x7a2bd6),HEX(0xe4bcff));
 char s[16];snprintf(s,16,"%d%%",(int)(p*100));text(FM,SW/2,182,s,HEX(0xf3ecdc),1);
 static const char *T_[4]={"Rebut tower tengah untuk tambahan gem ungu.","Setiap gelombang genap memberi bonus.","Tekan SELECT untuk mengendalikan prajurit.","Perisai menahan, pemanah menembak dari belakang."};
 text(FS,SW/2,214,T_[tip],HEX(0xa9aec4),1);
}
static void battle(float dt,unsigned btn,unsigned hit,float ax){
 if(loadT>0){loadT-=dt;loadingScreen();return;}
 if(screen==SCR_BATTLE){
  if((hit&B_START)&&!G.over){go(SCR_PAUSE);hit=0;}
  else if((hit&B_UP)&&!G.over&&!hero()){go(SCR_SPELL);hit=0;}
  else{
   if(!G.over){
    if(hero()){
     if(hit&(B_CIRCLE|B_SELECT))release();if(hit&B_SQUARE)heroAct(0);if(btn&B_CROSS)heroAct(1);if(hit&B_TRI)heroAct(2);
    }else{
     if(hit&B_LEFT)G.sel=(G.sel+NBUY-1)%NBUY;if(hit&B_RIGHT)G.sel=(G.sel+1)%NBUY;
     if(hit&B_CROSS)buy(G.sel);
     int o=hit&B_CIRCLE?O_GARRISON:hit&B_SQUARE?O_HOLD:hit&B_DOWN?O_TOWER:hit&B_TRI?O_ATTACK:-1;
     if(o>=0){G.order=o;play(o==O_GARRISON?SND_defend:o==O_ATTACK?SND_attack:SND_CLICK);}
     float pan=ax+((btn&B_R)?1:0)-((btn&B_L)?1:0);if(fabsf(pan)>.2f)cam+=pan*900*dt;
     if(hit&B_SELECT)possess();
    }
   }
   update(dt,btn,ax);
   if(G.over&&G.ct>2.8f){go(SCR_RESULT);hit=0;}
  }
 }else if(screen==SCR_RESULT)update(dt,0,0);
 world();
 if(screen==SCR_BATTLE&&!G.over)hud();
 if(screen==SCR_PAUSE){
  rect(0,0,SW,SH,HEXA(0,150));box(SP_chip,130,50,220,170,WHITE);text(FB,240,74,"Jeda",HEX(0xffc43d),1);
  nav(hit,3,1);button(150,96,180,30,"Lanjut",sel==0,0,0);button(150,134,180,30,"Menyerah",sel==1,0,0);button(150,172,180,30,"Keluar",sel==2,0,0);
  if(hit&(B_CIRCLE|B_START))screen=SCR_BATTLE;
  else if(hit&B_CROSS){play(SND_CLICK);if(sel==0)screen=SCR_BATTLE;else if(sel==1){screen=SCR_BATTLE;play(SND_giveup);finish(0);}else go(SCR_TITLE);}
 }else if(screen==SCR_SPELL){
  rect(0,0,SW,SH,HEXA(0,150));box(SP_chip,110,50,260,170,WHITE);text(FB,240,74,"Spell",HEX(0xffc43d),1);
  nav(hit,3,1);for(int i=0;i<3;i++){char s[48];snprintf(s,48,"%s x%d",SPN[i],S.spell[i]);button(140,96+i*38,200,30,s,sel==i,0,!S.spell[i]);}
  if(hit&(B_CIRCLE|B_START))screen=SCR_BATTLE;else if((hit&B_CROSS)&&S.spell[sel]){screen=SCR_BATTLE;cast(sel);}
 }else if(screen==SCR_RESULT){
  char s[96];G.ct+=0;rect(0,0,SW,SH,HEXA(0,140));box(SP_chip,80,40,320,192,WHITE);
  text(FB,240,70,G.win?"Menang!":"Kalah",G.win?HEX(0xffc43d):HEX(0xff6a5c),1);
  if(G.mode==M_ZOMBIE)snprintf(s,96,"Bertahan sampai Day %d (rekor Day %d)",G.day,S.zday);
  else if(G.mode==M_ENDLESS)snprintf(s,96,"Bertahan sampai gelombang %d (rekor %d)",G.wave,S.best);
  else snprintf(s,96,"%s",G.win?"Patung monster hancur.":"Patungmu runtuh. Tambah penambang lebih awal.");
  text(FS,240,104,s,HEX(0xf3ecdc),1);snprintf(s,96,"+%d Gems   +%d poin upgrade",G.gainG,G.gainP);text(FM,240,128,s,HEX(0x66e0e8),1);
  nav(hit,2,1);button(150,150,180,30,"Ulangi",sel==0,1,0);button(150,190,180,30,"Menu",sel==1,0,0);
  if(hit&B_CROSS){play(SND_CLICK);if(sel==0)newGame(G.mode,G.lvl);else go(SCR_TITLE);}
 }
}
static void intro(unsigned hit,float dt){
 introT+=dt;rect(0,0,SW,SH,HEX(0x05060b));
 float t=clampf(introT/1.1f,0,1),s=.2f+.8f*(1+2.70158f*powf(t-1,3)+1.70158f*powf(t-1,2));
 spr(SP_studio,SW/2,86,s,s,-(1-t)*2.8f,alpha(WHITE,t*2),0);
 float a=clampf((introT-.7f)/.7f,0,1);text(FB,SW/2,178+(1-a)*16,"Eclipeage studio GAME!",alpha(HEX(0xf3ecdc),a),1);
 text(FM,SW/2,208,"E C L I P E A G E   S T U D I O",alpha(HEX(0x1590ff),clampf((introT-1.1f)/.7f,0,1)),1);
 if(introT>1.6f)text(FS,SW/2,244,"Tekan X untuk mulai",alpha(HEX(0xa9aec4),.6f+.4f*sinf(clk*4)),1);
 if(introT>.5f&&(hit&(B_CROSS|B_START))){play(SND_CLICK);go(SCR_TITLE);}
}
void game_init(void){
 if(S.magic!=0x50503031)save_default();
 screen=SCR_INTRO;sel=0;prev=0;introT=0;loadT=0;
}
void game_frame(float dt,unsigned btn,float ax){
 unsigned hit=btn&~prev;prev=btn;clk+=dt;hitT-=dt;game_sounds=0;
 if(screen==SCR_INTRO){game_music=1;intro(hit,dt);}
 else if(screen<SCR_BATTLE){game_music=1;menus(hit);}
 else{game_music=G.over?0:2;battle(dt,btn,hit,ax);}
}
/* untuk tes di komputer */
void game_debug(int *o){o[0]=screen;o[1]=G.day;o[2]=(int)G.myhp;o[3]=(int)(G.foehp>1e8f?-1:G.foehp);o[4]=enemies();o[5]=G.over;o[6]=G.win;o[7]=G.wave;o[8]=(int)G.gold;o[9]=pop();}
void game_test(int what,int a){if(what==0)newGame(a>>4,a&15);else if(what==1)go(a);else if(what==2){G.gold+=a;G.mana+=a;}else if(what==3)cam=a;else if(what==4)loadT=0;else if(what==5)G.tw.p=a,G.tw.owner=a;}
