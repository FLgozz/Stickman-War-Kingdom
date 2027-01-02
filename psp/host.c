/* tes di komputer: mainkan otomatis dan simpan tangkapan layar */
#include "game.h"
#include <stdio.h>
#include <stdlib.h>
void game_debug(int*);
static uint32_t fb[STRIDE*SH];
static void shot(const char *n){FILE *f=fopen(n,"wb");fprintf(f,"P6 %d %d 255\n",SW,SH);for(int y=0;y<SH;y++)for(int x=0;x<SW;x++)fwrite(&fb[y*STRIDE+x],1,3,f);fclose(f);}
static void run(float sec,unsigned btn){for(int i=0;i<sec*60;i++)game_frame(fb,1/60.f,btn,0);}
static void tap(unsigned b){run(.05f,b);run(.05f,0);}
int main(void){
 int d[8];game_init();run(1,0);shot("p0.ppm");
 for(int mode=0;mode<2;mode++){
  game_init();run(.1f,0);if(mode)tap(B_DOWN);tap(B_CROSS);run(3,0);
  int sel=1;
  for(int t=0;t<120;t++){
   game_debug(d);if(d[5])break;
   int want=(t<2)?0:(const int[]){1,2,3,1,2,4,5}[t%7];
   while(sel!=want){tap(B_RIGHT);sel=(sel+1)%6;} tap(B_CROSS);
   if(!mode&&t==50)tap(B_TRI);
   run(5,0);
   if(t==14)shot(mode?"p3.ppm":"p1.ppm");
   if(t==45)shot(mode?"p4.ppm":"p2.ppm");
   if(t%12==0){game_debug(d);printf("mode %d t %ds day %d wave %d myhp %d foehp %d enemies %d over %d win %d\n",mode,t*5,d[1],d[7],d[2],d[3],d[4],d[5],d[6]);}
  }
  game_debug(d);printf("END mode %d day %d myhp %d foehp %d over %d win %d\n",mode,d[1],d[2],d[3],d[5],d[6]);
  /* kendali langsung, jeda, menyerah */
  if(!d[5]){tap(B_SELECT);run(2,B_RIGHT);tap(B_SQUARE);run(1,B_CROSS);shot(mode?"p6.ppm":"p5.ppm");tap(B_CIRCLE);tap(B_START);shot("p7.ppm");tap(B_DOWN);tap(B_CROSS);run(2,0);shot("p8.ppm");}
 }
 printf("record %d\n",game_record);return 0;
}
