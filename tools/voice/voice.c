/* Runs the SVOX Pico speech engine without an operating system: the two voice
   files are read from memory, and speech is returned as 16 kHz samples. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "picoapi.h"
#define KEEP(name) __attribute__((export_name(#name)))

/* Files, as far as the engine uses them. "t" is text analysis, "s" is sound. */
typedef struct {unsigned char *data;long size,at;int end;} Mem;
static Mem mem[2];
FILE *fopen(const char *name,const char *mode){
  Mem *m=&mem[*name=='s'];
  if(!m->data||*mode!='r')return NULL;
  m->at=0;m->end=0;return (FILE*)m;
}
int fclose(FILE *f){return 0;}
size_t fread(void *to,size_t size,size_t n,FILE *f){
  Mem *m=(Mem*)f;size_t left=(m->size-m->at)/size;
  if(n>left){n=left;m->end=1;}
  memcpy(to,m->data+m->at,n*size);m->at+=n*size;return n;
}
int fseek(FILE *f,long by,int from){
  Mem *m=(Mem*)f;long at=by+(from==SEEK_SET?0:from==SEEK_CUR?m->at:m->size);
  if(at<0||at>m->size)return -1;
  m->at=at;m->end=0;return 0;
}
long ftell(FILE *f){return ((Mem*)f)->at;}
int fgetpos(FILE *f,fpos_t *at){*(long*)at=ftell(f);return 0;}
int fsetpos(FILE *f,const fpos_t *at){return fseek(f,*(const long*)at,SEEK_SET);}
int feof(FILE *f){return ((Mem*)f)->end;}
int ferror(FILE *f){return 0;}
void clearerr(FILE *f){((Mem*)f)->end=0;}
int fflush(FILE *f){return 0;}
size_t fwrite(const void *from,size_t size,size_t n,FILE *f){return 0;}
int remove(const char *name){return -1;}

#define MEMORY 2500000
#define LONGEST (16000*8)
static pico_System sys;
static pico_Resource parts[2];
static short out[LONGEST];
static const pico_Char *voice=(const pico_Char*)"voice";

KEEP(room) void *room(int which,int size){mem[which].size=size;return mem[which].data=malloc(size);}
KEEP(text) void *text(void){static char line[256];return line;}
KEEP(samples) short *samples(void){return out;}
KEEP(load) int load(void){
  int bad=pico_initialize(malloc(MEMORY),MEMORY,&sys);
  if(!bad)bad=pico_createVoiceDefinition(sys,voice);
  for(int i=0;i<2&&!bad;i++){
    char name[PICO_MAX_RESOURCE_NAME_SIZE];
    bad=pico_loadResource(sys,(const pico_Char*)(i?"s.bin":"t.bin"),&parts[i]);
    if(!bad)bad=pico_getResourceName(sys,parts[i],name);
    if(!bad)bad=pico_addResourceToVoiceDefinition(sys,voice,(const pico_Char*)name);
  }
  return bad;
}
/* Speaks the line in text() and returns how many samples it made. */
KEEP(speak) int speak(void){
  pico_Engine engine;
  if(pico_newEngine(sys,voice,&engine))return 0;
  const pico_Char *at=text();
  int left=strlen((const char*)at)+1,made=0,state;
  while(left>0){
    pico_Int16 sent=0,got,type;
    if(pico_putTextUtf8(engine,at,left,&sent))break;
    left-=sent;at+=sent;
    do{
      short part[64];
      state=pico_getData(engine,part,sizeof part,&got,&type);
      int n=got/2;
      if(n>LONGEST-made)n=LONGEST-made;
      memcpy(out+made,part,n*2);made+=n;
    }while(state==PICO_STEP_BUSY);
    if(state!=PICO_STEP_IDLE)break;
  }
  pico_disposeEngine(sys,&engine);
  return made;
}
