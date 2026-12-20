#include "liblouis.h"
static widechar src[4096],dst[32768];
const char *version(void){return lou_version();}
widechar *buffer(int i){return i ? dst:src;}
int convert(int len,int grade,int reverse){
 int n=len,m=32768;
 if(len<0||len>4096)return -1;
 static const char *tables[]={0,"/en-ueb-g1.ctb","/en-ueb-g2.ctb",0,"/es-g1.ctb","/fr-bfu-comp6.utb","/it-it-comp6.utb","/pt-pt-g1.utb"};
 if(grade<1||grade>7||grade==3)return -1;
 const char *table=tables[grade];
 int ok=reverse?lou_backTranslateString(table,src,&n,dst,&m,0,0,dotsIO):lou_translateString(table,src,&n,dst,&m,0,0,dotsIO);
 return ok&&n==len?m:-1;
}
