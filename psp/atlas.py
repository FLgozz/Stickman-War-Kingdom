"""Memotret gambar asli versi HP (dist/index.html) menjadi atlas sprite PSP: gfx.bin + gfx_ids.h.
   pakai: python3 atlas.py ../dist/index.html folder_keluaran [folder_font]"""
import sys,os,json,base64,struct,pathlib
from playwright.sync_api import sync_playwright

JS = r"""
() => {
const K=1.24, OUT=[], cvs=document.createElement('canvas'), ctx=cvs.getContext('2d',{willReadFrequently:true});
const oldG=g, oldClock=clock;
function trim(name,ox0,oy0,adv){
  const W=cvs.width,H=cvs.height,d=ctx.getImageData(0,0,W,H).data;
  let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>7){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0){x0=y0=x1=y1=0}
  const w=x1-x0+1,h=y1-y0+1,px=ctx.getImageData(x0,y0,w,h).data;
  let s='';for(let i=0;i<px.length;i+=32768)s+=String.fromCharCode.apply(null,px.subarray(i,i+32768));
  OUT.push({name,w,h,ox:Math.round(x0-ox0),oy:Math.round(y0-oy0),adv:adv||0,px:btoa(s)});
}
/* gambar di koordinat dunia; titik (0,0) = titik pasang sprite */
function shot(name,draw,box=[-150,-270,150,60],k=K){
  const [a,b,c,d]=box;cvs.width=Math.ceil((c-a)*k);cvs.height=Math.ceil((d-b)*k);
  ctx.setTransform(k,0,0,k,-a*k,-b*k);g=ctx;ctx.save();draw();ctx.restore();trim(name,-a*k,-b*k);
}
const base={team:1,face:1,anim:0,swing:0,mv:0,y:0,lane:0,flash:0,carry:0,state:'go',t:0,cd:1,skin:'none'};
/* ---- prajurit ---- */
for(const k of ['miner','sword','archer','spear','mage','giant','rock','minion']){
  const S_=(name,o,c)=>{clock=c||0;shot(name,()=>soldier(Object.assign({},base,{k},o)))};
  for(let i=0;i<4;i++)S_(`${k}_idle${i}`,k==='archer'?{t:1-i/3,cd:1}:{},i*.6);
  for(let i=0;i<8;i++)S_(`${k}_walk${i}`,{mv:1,anim:i*Math.PI/4/(k==='rock'?.7:1),t:1},i*.09);
  for(let i=0;i<6;i++)S_(`${k}_atk${i}`,{swing:.3*(1-(i+.5)/6),t:1},i*.05);
  S_(`${k}_air`,{y:-1,t:1});
}
for(let i=0;i<8;i++){clock=i*.1;shot(`miner_dig${i}`,()=>soldier(Object.assign({},base,{k:'miner',state:'dig',anim:i*.3,swing:.2})))}
for(let i=0;i<8;i++){clock=i*.09;shot(`miner_carry${i}`,()=>soldier(Object.assign({},base,{k:'miner',mv:1,anim:i*Math.PI/4,carry:30})))}
/* ---- monster (gambar aslinya menghadap kiri) ---- */
for(const k of ['shroom','toad','brute','zombie','zrun','zbom','zfat','zking']){
  const S_=(name,o,c)=>{clock=c||0;G={night:false};shot(name,()=>monster(Object.assign({},base,{k,team:-1,face:-1,mon:1},o)));G=null};
  for(let i=0;i<8;i++)S_(`${k}_walk${i}`,{anim:i*Math.PI/4},i*.07);
  for(let i=0;i<2;i++)S_(`${k}_atk${i}`,{swing:.2,anim:i*1.5},i*.13);
}
/* ---- benda di medan ---- */
clock=0;
for(let m=0;m<2;m++)[1,.5,.2].forEach((r,i)=>shot(`statue${m}_${i}`,()=>{ctx.translate(0,-GY);statue(0,m===0,r)}));
shot('castle',()=>{ctx.translate(-84,-GY);B(40,GY-140,88,140,'#3b4058');for(let i=0;i<4;i++)B(40+i*25,GY-154,14,16,'#3b4058');B(64,GY-50,34,50,'#14111c');B(84,GY-196,3,44,'#8a5a30');P([[87,GY-196],[120,GY-186],[87,GY-176]],'#1590ff')});
shot('house',()=>{ctx.translate(-(FOEBASE+75),-GY);B(FOEBASE+25,GY-120,100,120,'#2e1c33');P([[FOEBASE+25,GY-120],[FOEBASE+75,GY-185],[FOEBASE+125,GY-120]],'#3a2240');C(FOEBASE+75,GY-60,28,'#ff5a3c55')});
shot('mine',()=>{ctx.translate(0,-GY);const x=0;P([[x-26,GY],[x-14,GY-26],[x+4,GY-18],[x+16,GY-30],[x+28,GY]],'#57495a');gem(x-9,GY-17,7);gem(x+12,GY-20,9);gem(x+2,GY-7,5)});
for(let o=0;o<3;o++)shot(`tower${o}`,()=>{G={tower:{owner:[0,1,-1][o],p:0}};ctx.translate(-TOWER,-GY);drawTower();G=null},[-160,-270,160,30]);
for(let n=0;n<2;n++)shot(`grave${n}`,()=>{G={night:!!n};ctx.translate(0,-GY);zombieGrave(0);G=null});
/* hiasan: 6 makam/pohon mati, lalu 2 variasi untuk tiap peta campaign */
for(let i=0;i<6;i++)shot(`makam${i}`,()=>{const h=26+(i*29%22),px=0;ctx.translate(0,-GY);
  if(i%3===2){L(px,GY,px,GY-h*2.4,'#221a16',6);L(px,GY-h*1.6,px+18,GY-h*2.2,'#221a16',3);L(px,GY-h*1.2,px-16,GY-h*1.8,'#221a16',3)}
  else{B(px-11,GY-h,22,h,'#4a4e52');C(px,GY-h,11,'#4a4e52');L(px,GY-h-4,px,GY-h+12,'#25282c',3);L(px-6,GY-h+2,px+6,GY-h+2,'#25282c',3)}});
MAPS.forEach((m,mi)=>{for(let v=0;v<3;v++){const s=.7+(v*37%10)/14*1.4,i=v;clock=v*.4;
  shot(`deco${mi}_${v}`,()=>{const d=m.deco;
   if(d==='jamur'){const h=90*s;B(-8*s,-h,16*s,h,'#8d7ca6');ctx.fillStyle=i%2?'#7b2f92':'#a8437a';ctx.beginPath();ctx.ellipse(0,-h,48*s,34*s,0,Math.PI,0);ctx.fill();C(-20*s,-h-16*s,6*s,'#f0c6ff');C(12*s,-h-22*s,5*s,'#f0c6ff');C(28*s,-h-8*s,4*s,'#f0c6ff')}
   else if(d==='rawa'){ctx.fillStyle='#2f6b34';ctx.beginPath();ctx.ellipse(40,6,46,7,0,0,7);ctx.fill();L(0,0,-3,-95*s,'#1a2a1e',9*s);L(-2,-58*s,-30*s,-84*s,'#1a2a1e',5*s);L(-3,-78*s,24*s,-104*s,'#1a2a1e',4*s);L(24*s,-104*s,26*s,-82*s,'#4d6b24',2)}
   else if(d==='bara'){L(0,0,0,-100*s,'#14080a',11*s);L(0,-60*s,-28*s,-90*s,'#14080a',5*s);L(0,-75*s,26*s,-108*s,'#14080a',5*s);for(let k=0;k<3;k++){const fx=[0,-28,26][k]*s,fy=[-100,-90,-108][k]*s;P([[fx-9,fy],[fx,fy-24],[fx+9,fy]],'#ff6a18');P([[fx-4,fy],[fx,fy-12],[fx+4,fy]],'#ffd24a')}}
   else if(d==='tebing'){P([[-52*s,0],[-30*s,-110*s],[-12*s,-78*s],[8*s,-150*s],[30*s,-64*s],[55*s,0]],i%2?'#2b3247':'#1f2536');P([[8*s,-150*s],[-2*s,-113*s],[12*s,-120*s],[18*s,-106*s]],'#8d99b8')}
   else{const h=110*s;B(-12,-h,24,h,'#2a1238');B(-18,-h-10,36,10,'#43204f');B(-18,-8,36,8,'#43204f');if(v===0)P([[-12,-h*.7],[0,-h*.55],[12,-h*.7],[0,-h*.25]],'#8a1f4a');gem(0,-h-34,6)}})}});
/* siluet layar judul */
clock=0;for(const k of ['spear','archer','mage','sword'])shot(`sil_${k}`,()=>soldier({k,face:1,anim:0,swing:0},'#0d0712'));
shot('gem',()=>gem(0,0,9));
shot('disc',()=>C(0,0,32,'#fff'),[-34,-34,34,34]);
shot('glow',()=>{const r=ctx.createRadialGradient(0,0,0,0,0,32);r.addColorStop(0,'#ffffff');r.addColorStop(1,'#ffffff00');ctx.fillStyle=r;ctx.fillRect(-32,-32,64,64)},[-34,-34,34,34]);
shot('cloud',()=>{for(let j=0;j<4;j++)C(j*28,(j%2)*7,22-j*2,'#2b1b45')},[-30,-30,120,40]);
shot('arrow',()=>{L(-9,0,9,0,'#f6f1e2',2);P([[6,-3.5],[13,0],[6,3.5]],'#e8edf7');L(-9,0,-13,-3.5,'#1590ff',1.6);L(-9,0,-13,3.5,'#1590ff',1.6)},[-20,-10,20,10]);
shot('lance',()=>{L(-22,0,22,0,'#9a6432',3.5);P([[20,-5],[34,0],[20,5]],'#e8edf7')},[-30,-10,40,10]);
/* ---- antarmuka (koordinat layar PSP, 2x) ---- */
const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
const btn=(name,a,b,line,lw,r)=>shot(name,()=>{const gr=ctx.createLinearGradient(0,0,0,24);gr.addColorStop(0,a);gr.addColorStop(1,b);ctx.fillStyle=gr;rr(0,0,32,24,r);ctx.fill();ctx.strokeStyle=line;ctx.lineWidth=lw;rr(lw/2,lw/2,32-lw,24-lw,r-lw/2);ctx.stroke()},[0,0,32,24],2);
btn('btn','#323a5c','#1c2138','#3d466b',1.5,6);btn('btnon','#323a5c','#1c2138','#ffc43d',1.5,6);btn('btnred','#e8473a','#8f1d18','#ffc43d',1.5,6);btn('chip','#171b2ce8','#171b2ce8','#3d466b',1,5);
shot('logo',()=>{ctx.font="900 36px 'Grenze Gotisch', serif";ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.shadowColor='#ff6a2a';ctx.shadowBlur=16;ctx.fillStyle='#1a1012';ctx.fillText('Perang Patung',0,4);ctx.shadowBlur=0;ctx.fillText('Perang Patung',0,4);
  const gr=ctx.createLinearGradient(0,-17,0,16);gr.addColorStop(0,'#fff6de');gr.addColorStop(.45,'#b9ab93');gr.addColorStop(.55,'#6d6258');gr.addColorStop(1,'#d8c7a4');ctx.fillStyle=gr;ctx.fillText('Perang Patung',0,0)},[-126,-34,126,34],2);
{const im=document.querySelector('#intro img');shot('studio',()=>{ctx.beginPath();ctx.arc(0,0,62,0,7);ctx.clip();ctx.drawImage(im,-62,-62,124,124)},[-64,-64,64,64],2)}
/* ---- huruf ---- */
const FONTS=[['fs',"700 9px 'Chakra Petch', sans-serif",11],['fm',"700 12px 'Chakra Petch', sans-serif",15],['fb',"900 26px 'Grenze Gotisch', serif",32]];
for(const [n,font,h] of FONTS)for(let c=32;c<127;c++){
  const ch=String.fromCharCode(c);cvs.width=96;cvs.height=(h+4)*2;ctx.setTransform(2,0,0,2,0,0);ctx.font=font;ctx.textBaseline='middle';ctx.fillStyle='#fff';
  ctx.fillText(ch,4,h/2+1);const adv=Math.round(ctx.measureText(ch).width*2);trim(`${n}${c}`,8,0,adv);
}
g=oldG;clock=oldClock;G=null;
return OUT;
}
"""

def main(page_path,out,fontdir=None):
    os.makedirs(out,exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page(viewport={'width':480,'height':272})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(pathlib.Path(page_path).resolve().as_uri());pg.wait_for_function("document.querySelector('#intro img').complete")
        if fontdir:
            for fam,file,w in [('Chakra Petch','ChakraPetch-Bold.ttf','700'),('Grenze Gotisch','GrenzeGotisch.ttf','100 900')]:
                data=base64.b64encode(open(os.path.join(fontdir,file),'rb').read()).decode()
                pg.evaluate("async ([f,d,w])=>{const x=new FontFace(f,'url(data:font/ttf;base64,'+d+')',{weight:w});await x.load();document.fonts.add(x)}",[fam,data,w])
        spr=pg.evaluate(JS);b.close()
    if errs: raise SystemExit('error halaman: '+errs[0])
    # susun rak ke halaman 512x512, format 4444
    order=sorted(range(len(spr)),key=lambda i:-spr[i]['h'])
    pages=[];x=y=rowh=0
    def new(): pages.append(bytearray(512*512*2))
    new();place=[None]*len(spr)
    for i in order:
        s=spr[i];w,h=s['w'],s['h']
        assert w<=512 and h<=512,(s['name'],w,h)
        if x+w>512: x=0;y+=rowh+1;rowh=0
        if y+h>512: new();x=y=rowh=0
        place[i]=(len(pages)-1,x,y)
        px=base64.b64decode(s['px']);pg_=pages[-1]
        for j in range(h):
            row=bytearray(w*2)
            for k in range(w):
                r,gg,bb,a=px[(j*w+k)*4:(j*w+k)*4+4]
                struct.pack_into('<H',row,k*2,(r>>4)|((gg>>4)<<4)|((bb>>4)<<8)|((a>>4)<<12))
            pg_[((y+j)*512+x)*2:((y+j)*512+x+w)*2]=row
        x+=w+1;rowh=max(rowh,h)
    with open(os.path.join(out,'gfx.bin'),'wb') as f:
        f.write(struct.pack('<4sII',b'PPG1',len(pages),len(spr)))
        for i,s in enumerate(spr):
            f.write(struct.pack('<8h',place[i][0],place[i][1],place[i][2],s['w'],s['h'],s['ox'],s['oy'],s['adv']))
        for pg_ in pages: f.write(pg_)
    ids={s['name']:i for i,s in enumerate(spr)}
    first=['miner_idle0','fs32','fm32','fb32']
    names=[n for n in ids if not n[:2] in ('fs','fm','fb') or not n[2:].isdigit()]
    with open(os.path.join(out,'gfx_ids.h'),'w') as f:
        f.write('/* dibuat oleh atlas.py */\n')
        for n in names+['fs32','fm32','fb32']: f.write('#define SP_%s %d\n'%(n,ids[n]))
    print(len(spr),'sprite,',len(pages),'halaman')

main(*sys.argv[1:])
