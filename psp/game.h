#ifndef GAME_H
#define GAME_H
#include <stdint.h>
#define SW 480
#define SH 272
#define STRIDE 512
enum{B_UP=1,B_DOWN=2,B_LEFT=4,B_RIGHT=8,B_CROSS=16,B_CIRCLE=32,B_SQUARE=64,B_TRI=128,B_L=256,B_R=512,B_START=1024,B_SELECT=2048};
enum{SF_CLICK=1,SF_COIN=2,SF_HIT=4,SF_BOOM=8};
void game_init(void);
/* satu frame: dt detik, tombol yang sedang ditekan, stik analog -1..1; menggambar ke fb */
void game_frame(uint32_t *fb,float dt,unsigned btn,float ax);
extern unsigned game_sfx;      /* bit SF_* yang harus dibunyikan */
extern int game_record;        /* rekor Zombie Day */
extern int game_record_dirty;
extern int game_quit;
#endif
