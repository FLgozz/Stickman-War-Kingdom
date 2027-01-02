TARGET = PerangPatung
OBJS = psp.o game.o
CFLAGS = -O2 -G0 -Wall -Wno-misleading-indentation
LIBS = -lpspaudiolib -lpspaudio -lpspgu -lpspge -lpspdisplay -lpspctrl -lpsppower -lm

EXTRA_TARGETS = EBOOT.PBP
PSP_EBOOT_TITLE = Perang Patung
PSP_EBOOT_ICON = ICON0.PNG
PSP_EBOOT_PIC1 = PIC1.PNG

PSPSDK = $(shell psp-config --pspsdk-path)
include $(PSPSDK)/lib/build.mak
