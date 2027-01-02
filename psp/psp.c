/* Bagian khusus PSP: grafis (GU), tombol, suara, simpanan. */
#include <pspkernel.h>
#include <pspdisplay.h>
#include <pspgu.h>
#include <pspctrl.h>
#include <psppower.h>
#include <pspaudiolib.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <malloc.h>
#include "game.h"

PSP_MODULE_INFO("PerangPatung",0,2,0);
PSP_MAIN_THREAD_ATTR(THREAD_ATTR_USER|THREAD_ATTR_VFPU);
PSP_HEAP_SIZE_KB(-1024);

static volatile int running=1;
static int exitCb(int a,int b,void *c){(void)a;(void)b;(void)c;running=0;return 0;}
static int cbThread(SceSize a,void *b){(void)a;(void)b;
 sceKernelRegisterExitCallback(sceKernelCreateCallback("exit",exitCb,NULL));sceKernelSleepThreadCB();return 0;}
static char dir[256];
static void path(char *out,const char *name){snprintf(out,320,"%s%s",dir,name);}

/* ---------- grafis ---------- */
static unsigned int __attribute__((aligned(16))) list[262144];
static uint8_t *pages;static int curPage=-1,curMode=-1;
typedef struct{float u,v;uint32_t c;float x,y,z;}TV;
typedef struct{uint32_t c;float x,y,z;}CV;
void p_tex(int page,float u0,float v0,float u1,float v1,const float *xy,uint32_t color,int mode){
 sceGuEnable(GU_TEXTURE_2D);
 if(page!=curPage){curPage=page;sceGuTexImage(0,512,512,512,pages+(size_t)page*512*512*2);}
 if(mode!=curMode){curMode=mode;sceGuTexFunc(mode?GU_TFX_ADD:GU_TFX_MODULATE,GU_TCC_RGBA);}
 TV *v=(TV*)sceGuGetMemory(4*sizeof(TV));
 for(int i=0;i<4;i++){v[i].u=(i&1)?u1:u0;v[i].v=(i&2)?v1:v0;v[i].c=color;v[i].x=xy[i*2];v[i].y=xy[i*2+1];v[i].z=0;}
 sceGuDrawArray(GU_TRIANGLE_STRIP,GU_TEXTURE_32BITF|GU_COLOR_8888|GU_VERTEX_32BITF|GU_TRANSFORM_2D,4,0,v);
}
void p_quad(const float *xy,const uint32_t *c){
 sceGuDisable(GU_TEXTURE_2D);
 CV *v=(CV*)sceGuGetMemory(4*sizeof(CV));
 for(int i=0;i<4;i++){v[i].c=c[i];v[i].x=xy[i*2];v[i].y=xy[i*2+1];v[i].z=0;}
 sceGuDrawArray(GU_TRIANGLE_STRIP,GU_COLOR_8888|GU_VERTEX_32BITF|GU_TRANSFORM_2D,4,0,v);
}
static void swizzle(uint8_t *dst,const uint8_t *src){ /* 512x512x16bit: blok 16 byte x 8 baris */
 for(int by=0;by<64;by++)for(int bx=0;bx<64;bx++)for(int j=0;j<8;j++){memcpy(dst,src+(by*8+j)*1024+bx*16,16);dst+=16;}
}
static int loadGfx(void){
 char p[320];path(p,"gfx.bin");FILE *f=fopen(p,"rb");if(!f)return 0;
 uint32_t h[3];if(fread(h,4,3,f)!=3)return 0;uint32_t np=h[1],ns=h[2];
 Spr *s=malloc(ns*sizeof(Spr));uint8_t *tmp=malloc(512*512*2);pages=memalign(16,(size_t)np*512*512*2);
 if(!s||!tmp||!pages||fread(s,sizeof(Spr),ns,f)!=ns)return 0;
 for(uint32_t i=0;i<np;i++){if(fread(tmp,1,512*512*2,f)!=512*512*2)return 0;swizzle(pages+(size_t)i*512*512*2,tmp);}
 fclose(f);free(tmp);SPR=s;sceKernelDcacheWritebackAll();return 1;
}
static void gfxInit(void){
 sceGuInit();sceGuStart(GU_DIRECT,list);
 sceGuDrawBuffer(GU_PSM_8888,(void*)0,512);sceGuDispBuffer(SW,SH,(void*)0x88000,512);
 sceGuOffset(2048-SW/2,2048-SH/2);sceGuViewport(2048,2048,SW,SH);sceGuScissor(0,0,SW,SH);sceGuEnable(GU_SCISSOR_TEST);
 sceGuDisable(GU_DEPTH_TEST);sceGuDisable(GU_CULL_FACE);sceGuShadeModel(GU_SMOOTH);
 sceGuEnable(GU_BLEND);sceGuBlendFunc(GU_ADD,GU_SRC_ALPHA,GU_ONE_MINUS_SRC_ALPHA,0,0);
 sceGuFinish();sceGuSync(0,0);sceDisplayWaitVblankStart();sceGuDisplay(GU_TRUE);
}

/* ---------- suara ---------- */
static const char *NAMES[SND_N]=SND_NAMES;
static struct{short *d;int n;}SMP[SND_N];
static struct{const short *d;int n,pos,syn,vol;unsigned phase;}V[8];
static volatile uint64_t pending;static volatile int wantMusic;
static SceUID music=-1;static int curMusic;
static unsigned seed=1;
static void loadSounds(void){
 char p[320],n[64];
 for(int i=0;i<SND_N;i++){if(!NAMES[i])continue;snprintf(n,64,"snd/%s.raw",NAMES[i]);path(p,n);
  FILE *f=fopen(p,"rb");if(!f)continue;fseek(f,0,SEEK_END);long len=ftell(f);rewind(f);
  SMP[i].d=malloc(len);if(SMP[i].d)SMP[i].n=fread(SMP[i].d,2,len/2,f);fclose(f);}
}
static void audioCb(void *buf,unsigned int n,void *ud){(void)ud;
 static short mono[2048];short *out=(short*)buf;unsigned half=n/2;if(half>2048)half=2048;
 int m=wantMusic,got=0,want=half*2;
 if(m!=curMusic){if(music>=0)sceIoClose(music);music=-1;curMusic=m;}
 for(int t=0;t<2&&m&&got<want;t++){
  if(music<0){char p[320];path(p,m==1?"menu.raw":"battle.raw");music=sceIoOpen(p,PSP_O_RDONLY,0);}
  if(music<0)break;int r=sceIoRead(music,(char*)mono+got,want-got);
  if(r>0)got+=r;else{sceIoClose(music);music=-1;}
 }
 memset((char*)mono+got,0,want-got);
 int sv=(int)(game_sfxvol()*256),bv=(int)(game_bgmvol()*256);
 uint64_t q=pending;pending=0;
 for(int id=0;id<SND_N;id++)if(q>>id&1){
  int syn=id<4?id+1:0;if(!syn&&!SMP[id].n)continue;
  int k=0,best=1<<30;for(int i=0;i<8;i++){int left=V[i].n-V[i].pos;if(left<best){best=left;k=i;}}
  static const int dur[4]={1100,3000,1300,9000};
  V[k].d=SMP[id].d;V[k].syn=syn;V[k].n=syn?dur[id]:SMP[id].n;V[k].pos=0;V[k].phase=0;V[k].vol=id>=SND_voice?200:256;
 }
 for(unsigned i=0;i<n;i++){
  int j=i/2,s=(unsigned)j<half?(mono[j]*bv)>>8:0;
  for(int k=0;k<8;k++){if(V[k].pos>=V[k].n)continue;int w;
   if(V[k].syn){static const int freq[4]={700,1250,180,70},vol[4]={4000,3000,2500,8000};int t=V[k].syn-1,a=vol[t]*(V[k].n-V[k].pos)/V[k].n;
    V[k].phase+=freq[t]*194783u/2;
    if(t>=2){seed=seed*1103515245+12345;w=((int)(seed>>16&0x7fff)-16384)*a/32768+(V[k].phase>>31?a/2:-a/2);}else w=V[k].phase>>31?a:-a;
   }else w=(V[k].d[V[k].pos]*V[k].vol)>>8;
   s+=(w*sv)>>8;if(i&1)V[k].pos++;}
  if(s>32767)s=32767;
  if(s<-32768)s=-32768;
  out[i*2]=out[i*2+1]=(short)s;
 }
}

int main(int argc,char **argv){
 if(argc>0){snprintf(dir,sizeof dir,"%s",argv[0]);char *s=strrchr(dir,'/');if(s)s[1]=0;else dir[0]=0;}
 int th=sceKernelCreateThread("cb",cbThread,0x11,0xFA0,PSP_THREAD_ATTR_USER,0);
 if(th>=0)sceKernelStartThread(th,0,0);
 scePowerSetClockFrequency(333,333,166);
 sceCtrlSetSamplingCycle(0);sceCtrlSetSamplingMode(PSP_CTRL_MODE_ANALOG);
 if(!loadGfx()){sceKernelExitGame();return 1;}
 loadSounds();gfxInit();

 char sav[320];path(sav,"simpan.dat");
 FILE *f=fopen(sav,"rb");
 if(f){unsigned char tmp[512];size_t r=fread(tmp,1,sizeof tmp,f);fclose(f);if(r==(size_t)game_save_size)memcpy(game_save,tmp,r);}
 game_init();
 pspAudioInit();pspAudioSetChannelCallback(0,audioCb,NULL);

 static const struct{unsigned psp,game;}MAP[]={
  {PSP_CTRL_UP,B_UP},{PSP_CTRL_DOWN,B_DOWN},{PSP_CTRL_LEFT,B_LEFT},{PSP_CTRL_RIGHT,B_RIGHT},
  {PSP_CTRL_CROSS,B_CROSS},{PSP_CTRL_CIRCLE,B_CIRCLE},{PSP_CTRL_SQUARE,B_SQUARE},{PSP_CTRL_TRIANGLE,B_TRI},
  {PSP_CTRL_LTRIGGER,B_L},{PSP_CTRL_RTRIGGER,B_R},{PSP_CTRL_START,B_START},{PSP_CTRL_SELECT,B_SELECT}};
 unsigned last=sceKernelGetSystemTimeLow();
 while(running&&!game_quit){
  SceCtrlData pad;sceCtrlPeekBufferPositive(&pad,1);
  unsigned b=0;for(unsigned i=0;i<sizeof MAP/sizeof *MAP;i++)if(pad.Buttons&MAP[i].psp)b|=MAP[i].game;
  float ax=(pad.Lx-128)/127.f;if(ax>-.3f&&ax<.3f)ax=0;
  unsigned now=sceKernelGetSystemTimeLow();float dt=(now-last)/1000000.f;last=now;if(dt>.05f)dt=.05f;

  sceGuStart(GU_DIRECT,list);
  sceGuTexMode(GU_PSM_4444,0,0,1);sceGuTexFilter(GU_LINEAR,GU_LINEAR);sceGuTexWrap(GU_CLAMP,GU_CLAMP);
  curPage=curMode=-1;
  game_frame(dt,b,ax);
  sceGuFinish();sceGuSync(0,0);

  wantMusic=game_music;if(game_sounds)pending|=game_sounds;
  if(game_dirty){game_dirty=0;f=fopen(sav,"wb");if(f){fwrite(game_save,1,game_save_size,f);fclose(f);}}
  sceDisplayWaitVblankStart();sceGuSwapBuffers();
 }
 pspAudioEndPre();pspAudioEnd();sceGuTerm();sceKernelExitGame();
 return 0;
}
