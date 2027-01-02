#ifndef GAME_H
#define GAME_H
#include <stdint.h>
#define SW 480
#define SH 272
enum{B_UP=1,B_DOWN=2,B_LEFT=4,B_RIGHT=8,B_CROSS=16,B_CIRCLE=32,B_SQUARE=64,B_TRI=128,B_L=256,B_R=512,B_START=1024,B_SELECT=2048};
/* suara: urutannya sama dengan SND_NAMES */
enum{SND_CLICK,SND_COIN,SND_HIT,SND_BOOM,SND_attack,SND_defend,SND_giveup,SND_pedang,SND_pemanah,SND_penyihir,SND_win,SND_lose,SND_voice /* 18 buah */,SND_N=SND_voice+18};
#define SND_NAMES {0,0,0,0,"attack","defend","giveup","pedang","pemanah","penyihir","win","lose",\
 "v_miner1","v_miner2","v_miner3","v_sword1","v_sword2","v_sword3","v_archer1","v_archer2","v_archer3",\
 "v_spear1","v_spear2","v_spear3","v_mage1","v_mage2","v_mage3","v_giant1","v_giant2","v_giant3"}
typedef struct{int16_t page,x,y,w,h,ox,oy,adv;}Spr;
extern const Spr *SPR;
/* ---- disediakan platform (PSP / komputer) ---- */
/* gambar potongan sprite ke empat titik (kiri atas, kanan atas, kiri bawah, kanan bawah); mode 1 = siluet berwarna */
void p_tex(int page,float u0,float v0,float u1,float v1,const float *xy,uint32_t color,int mode);
void p_quad(const float *xy,const uint32_t *c); /* urutan titik sama */
/* ---- disediakan game ---- */
void game_init(void);
void game_frame(float dt,unsigned btn,float ax);
extern uint64_t game_sounds;   /* bit SND_* yang harus dibunyikan */
extern int game_music;         /* 0 diam, 1 menu, 2 perang */
extern int game_quit,game_dirty;
extern void *game_save; extern int game_save_size;
float game_sfxvol(void);
float game_bgmvol(void);
#endif
