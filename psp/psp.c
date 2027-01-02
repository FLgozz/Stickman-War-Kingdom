/* Bagian khusus PSP: layar, tombol, suara, simpan rekor. */
#include <pspkernel.h>
#include <pspdisplay.h>
#include <pspge.h>
#include <pspctrl.h>
#include <psppower.h>
#include <pspaudiolib.h>
#include <stdio.h>
#include <string.h>
#include "game.h"

PSP_MODULE_INFO("PerangPatung",0,1,0);
PSP_MAIN_THREAD_ATTR(THREAD_ATTR_USER|THREAD_ATTR_VFPU);

static volatile int running=1;
static int exitCb(int a,int b,void *c){(void)a;(void)b;(void)c;running=0;return 0;}
static int cbThread(SceSize a,void *b){(void)a;(void)b;
 sceKernelRegisterExitCallback(sceKernelCreateCallback("exit",exitCb,NULL));sceKernelSleepThreadCB();return 0;}

/* ---------- suara: musik dari music.raw (22050 Hz mono) + efek sintetis ---------- */
static char musicPath[300],savePath[300];
static SceUID music=-1;
static volatile unsigned pending;
static struct{int left,total;unsigned phase,step;int vol,noise;}V[4];
static unsigned seed=1;
static void audioCb(void *buf,unsigned int n,void *ud){(void)ud;
 static short mono[4096];short *out=(short*)buf;unsigned half=n/2;if(half>4096)half=4096;
 int got=0,want=half*2;
 for(int tries=0;tries<2&&got<want;tries++){
  if(music<0)music=sceIoOpen(musicPath,PSP_O_RDONLY,0);
  if(music<0)break;
  int r=sceIoRead(music,(char*)mono+got,want-got);
  if(r>0)got+=r;else{sceIoClose(music);music=-1;} /* habis atau gagal: ulang dari awal */
 }
 memset((char*)mono+got,0,want-got);
 unsigned p=pending;pending=0;
 static const int dur[4]={2200,6000,2600,16000},freq[4]={700,1250,180,70},vol[4]={5000,3500,3500,9000},nz[4]={0,0,1,1};
 for(int i=0;i<4;i++)if((p>>i&1)&&V[i].left<=dur[i]/2){V[i].left=V[i].total=dur[i];V[i].phase=0;V[i].step=(unsigned)(freq[i]*97391.5);V[i].vol=vol[i];V[i].noise=nz[i];}
 for(unsigned i=0;i<n;i++){
  int s=i/2<half?mono[i/2]*3/4:0;
  for(int k=0;k<4;k++)if(V[k].left>0){
   int a=(int)((long long)V[k].vol*V[k].left/V[k].total),w;
   V[k].phase+=V[k].step;
   if(V[k].noise){seed=seed*1103515245+12345;w=((int)(seed>>16&0x7fff)-16384)*a/16384/2+(V[k].phase>>31?a/2:-a/2);}
   else w=V[k].phase>>31?a:-a;
   s+=w;V[k].left--;
  }
  if(s>32767)s=32767;if(s<-32768)s=-32768;
  out[i*2]=out[i*2+1]=(short)s;
 }
}

static uint32_t __attribute__((aligned(64))) back[STRIDE*SH];

int main(int argc,char **argv){
 char dir[256]="";
 if(argc>0){snprintf(dir,sizeof dir,"%s",argv[0]);char *s=strrchr(dir,'/');if(s)s[1]=0;else dir[0]=0;}
 snprintf(musicPath,sizeof musicPath,"%smusic.raw",dir);snprintf(savePath,sizeof savePath,"%srekor.dat",dir);

 int th=sceKernelCreateThread("cb",cbThread,0x11,0xFA0,PSP_THREAD_ATTR_USER,0);
 if(th>=0)sceKernelStartThread(th,0,0);
 scePowerSetClockFrequency(333,333,166);

 uint32_t *vram=(uint32_t*)(0x40000000|(unsigned)sceGeEdramGetAddr());
 sceDisplaySetMode(0,SW,SH);
 sceCtrlSetSamplingCycle(0);sceCtrlSetSamplingMode(PSP_CTRL_MODE_ANALOG);

 FILE *f=fopen(savePath,"rb");
 if(f){if(fread(&game_record,sizeof game_record,1,f)!=1)game_record=0;fclose(f);}

 game_init();
 pspAudioInit();pspAudioSetChannelCallback(0,audioCb,NULL);

 static const struct{unsigned psp,game;}MAP[]={
  {PSP_CTRL_UP,B_UP},{PSP_CTRL_DOWN,B_DOWN},{PSP_CTRL_LEFT,B_LEFT},{PSP_CTRL_RIGHT,B_RIGHT},
  {PSP_CTRL_CROSS,B_CROSS},{PSP_CTRL_CIRCLE,B_CIRCLE},{PSP_CTRL_SQUARE,B_SQUARE},{PSP_CTRL_TRIANGLE,B_TRI},
  {PSP_CTRL_LTRIGGER,B_L},{PSP_CTRL_RTRIGGER,B_R},{PSP_CTRL_START,B_START},{PSP_CTRL_SELECT,B_SELECT}};
 unsigned last=sceKernelGetSystemTimeLow();int page=0;
 while(running&&!game_quit){
  SceCtrlData pad;sceCtrlPeekBufferPositive(&pad,1);
  unsigned b=0;for(unsigned i=0;i<sizeof MAP/sizeof *MAP;i++)if(pad.Buttons&MAP[i].psp)b|=MAP[i].game;
  float ax=(pad.Lx-128)/127.f;if(ax>-.3f&&ax<.3f)ax=0;
  unsigned now=sceKernelGetSystemTimeLow();float dt=(now-last)/1000000.f;last=now;if(dt>.05f)dt=.05f;

  game_frame(back,dt,b,ax);
  if(game_sfx)pending|=game_sfx;
  if(game_record_dirty){game_record_dirty=0;f=fopen(savePath,"wb");if(f){fwrite(&game_record,sizeof game_record,1,f);fclose(f);}}

  uint32_t *dst=vram+page*STRIDE*SH;
  memcpy(dst,back,sizeof back);
  sceDisplayWaitVblankStart();
  sceDisplaySetFrameBuf((void*)((unsigned)dst&~0x40000000),STRIDE,PSP_DISPLAY_PIXEL_FORMAT_8888,PSP_DISPLAY_SETBUF_IMMEDIATE);
  page^=1;
 }
 pspAudioEndPre();pspAudioEnd();
 sceKernelExitGame();
 return 0;
}
