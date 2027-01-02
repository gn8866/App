const fs = require('fs');
const { spawn } = require('child_process');
const path = require('path');
const W=1280,H=720,FPS=24,SECONDS=26,N=4096;
const ff=process.env.FFMPEG_PATH || 'ffmpeg';
const out=path.join(__dirname,'lumen-currents.mp4');
const wav=path.join(require('os').tmpdir(),`lumen-currents-${process.pid}.wav`);
const sin=new Float32Array(N), glow=new Float32Array(2048);
for(let i=0;i<N;i++) sin[i]=Math.sin(i*2*Math.PI/N);
for(let i=0;i<2048;i++) glow[i]=Math.exp(-i/150);
const s=x=>sin[(Math.floor(x*N/(2*Math.PI))&4095)];
// Original atmospheric sound design, stereo filtered noise and drifting resonances.
const rate=48000, samples=rate*SECONDS, audio=Buffer.alloc(44+samples*4);
audio.write('RIFF',0);audio.writeUInt32LE(audio.length-8,4);audio.write('WAVEfmt ',8);
audio.writeUInt32LE(16,16);audio.writeUInt16LE(1,20);audio.writeUInt16LE(2,22);
audio.writeUInt32LE(rate,24);audio.writeUInt32LE(rate*4,28);audio.writeUInt16LE(4,32);
audio.writeUInt16LE(16,34);audio.write('data',36);audio.writeUInt32LE(samples*4,40);
let seed=9341,low=0,side=0;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
for(let i=0;i<samples;i++){
  const t=i/rate;low+=0.012*(rand()*2-1-low);side+=0.009*(rand()*2-1-side);
  const env=Math.min(1,t/2,(SECONDS-t)/2);
  const reson=0.022*Math.sin(2*Math.PI*110*t+2*Math.sin(t*.8)) + 0.012*Math.sin(2*Math.PI*164.8*t+3*Math.sin(t*.53));
  const a=env*(reson*(.65+.35*Math.sin(t*.7))+low*.42);
  audio.writeInt16LE(Math.round(Math.max(-1,Math.min(1,a+env*side*.1))*32767),44+4*i);
  audio.writeInt16LE(Math.round(Math.max(-1,Math.min(1,a-env*side*.1))*32767),46+4*i);
}
fs.writeFileSync(wav,audio);
const count=W*H, radius=new Float32Array(count), angle=new Uint16Array(count), vign=new Float32Array(count);
for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){
  const dx=(x-W/2)/(H/2),dy=(y-H/2)/(H/2);
  radius[k]=Math.sqrt(dx*dx*.72+dy*dy);
  angle[k]=(Math.floor((Math.atan2(dy,dx*.8485)+Math.PI)*N/(2*Math.PI)))&4095;
  vign[k]=Math.max(0,1-(dx*dx*.40+dy*dy*.56));
}
const stars=Array.from({length:280},()=>({x:Math.floor(rand()*(W-4))+2,y:Math.floor(rand()*(H-4))+2,p:rand()*6.28,b:rand()}));
const frame=Buffer.alloc(count*3), bands=Array.from({length:3},()=>new Float32Array(N));
const args=['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',`${W}x${H}`,'-r',String(FPS),'-i','pipe:0','-i',wav,'-c:v','libx264','-preset','veryfast','-threads','6','-pix_fmt','yuv420p','-b:v','20M','-minrate','20M','-maxrate','20M','-bufsize','40M','-x264-params','nal-hrd=cbr','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',out];
const proc=spawn(ff,args,{stdio:['pipe','ignore','inherit']});
proc.on('close',code=>{try{fs.unlinkSync(wav);}catch{} if(code)process.exitCode=code;else console.log('Encoded',out);});
proc.stdin.on('error',e=>{console.error(e);process.exitCode=1;});
async function render(){
 for(let f=0;f<FPS*SECONDS;f++){
  const t=f/FPS;
  for(let j=0;j<N;j++){
   const a=j*2*Math.PI/N;
   for(let b=0;b<3;b++) bands[b][j]=.40+b*.27+.085*s(3*a+t*.75+b*1.8)+.045*s(7*a-t*.9+b)+.035*s(2*a-t*.45);
  }
  for(let k=0,p=0;k<count;k++,p+=3){
   const r=radius[k],a=angle[k],v=vign[k];
   const d0=Math.abs(r-bands[0][a]),d1=Math.abs(r-bands[1][a]),d2=Math.abs(r-bands[2][a]);
   const g0=glow[Math.min(2047,Math.floor(d0*3500))],g1=glow[Math.min(2047,Math.floor(d1*3500))],g2=glow[Math.min(2047,Math.floor(d2*3500))];
   const core=Math.max(0,1-Math.min(d0,d1,d2)*100);
   frame[p]=Math.min(255,5+v*8+g0*30+g1*115+g2*32+core*105);
   frame[p+1]=Math.min(255,8+v*13+g0*130+g1*38+g2*76+core*100);
   frame[p+2]=Math.min(255,20+v*22+g0*102+g1*130+g2*105+core*90);
  }
  for(const st of stars){
   const b=(.55+.45*s(t*1.8+st.p))*(65+st.b*125);
   const p=(st.y*W+st.x)*3;
   for(let c=0;c<3;c++)frame[p+c]=Math.min(255,frame[p+c]+b);
   if(st.b>.92)for(const off of [-3,3,-W*3,W*3])for(let c=0;c<3;c++)frame[p+off+c]=Math.min(255,frame[p+off+c]+b*.32);
  }
  if(!proc.stdin.write(frame)) await new Promise(resolve=>proc.stdin.once('drain',resolve));
  if(f%120===0)console.log('Frame',f,'/',FPS*SECONDS);
 }
 proc.stdin.end();
}
render().catch(e=>{console.error(e);proc.kill();process.exitCode=1;});
