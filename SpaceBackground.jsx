import React, { useEffect, useRef } from 'react';

export default function SpaceBackground() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf, W, H;
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);

    const stars = Array.from({length:380},()=>({ x:Math.random(), y:Math.random(), r:Math.random()*1.8+0.2, alpha:Math.random()*0.6+0.4, phase:Math.random()*Math.PI*2, speed:Math.random()*0.009+0.002, drift:(Math.random()-0.5)*0.00006, gold:Math.random()<0.22, blue:Math.random()<0.18 }));
    const shooters=[]; let shootCD=0;
    const spawnShot=()=>shooters.push({x:Math.random()*W*0.7,y:Math.random()*H*0.35,len:Math.random()*200+100,sp:Math.random()*16+10,alpha:1,angle:0.20+Math.random()*0.14});
    const holes=[{cx:0.14,cy:0.22,r:48,angle:0,speed:0.005,hue:260},{cx:0.84,cy:0.60,r:64,angle:2.1,speed:-0.0035,hue:200},{cx:0.50,cy:0.85,r:38,angle:0.8,speed:0.007,hue:30}];
    const nebulas=[{x:0.10,y:0.15,rw:0.32,rh:0.24,col:[100,30,200],a:0.09},{x:0.82,y:0.12,rw:0.28,rh:0.20,col:[180,90,20],a:0.08},{x:0.50,y:0.55,rw:0.35,rh:0.26,col:[30,90,200],a:0.08},{x:0.25,y:0.78,rw:0.26,rh:0.18,col:[150,20,180],a:0.07},{x:0.75,y:0.82,rw:0.22,rh:0.16,col:[20,160,120],a:0.06}];
    const particles=Array.from({length:55},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.2+0.3,vy:-(Math.random()*0.0003+0.0001),alpha:Math.random()*0.35+0.1,phase:Math.random()*Math.PI*2,gold:Math.random()<0.4}));

    const drawHole=(h)=>{
      h.angle+=h.speed;
      const x=h.cx*W,y=h.cy*H;
      const og=ctx.createRadialGradient(x,y,0,x,y,h.r*5);
      og.addColorStop(0,'transparent'); og.addColorStop(0.3,`hsla(${h.hue},70%,35%,0.04)`); og.addColorStop(0.6,`hsla(${h.hue},60%,25%,0.07)`); og.addColorStop(1,'transparent');
      ctx.beginPath(); ctx.arc(x,y,h.r*5,0,Math.PI*2); ctx.fillStyle=og; ctx.fill();
      for(let i=0;i<7;i++){
        const rr=h.r*(1.18+i*0.28);
        const pulse=Math.abs(Math.sin(h.angle*1.5+i*0.5));
        const a=Math.max(0,(0.28-i*0.033)*pulse);
        ctx.save(); ctx.translate(x,y); ctx.rotate(h.angle+i*0.22); ctx.scale(1,0.22+i*0.035);
        ctx.beginPath(); ctx.arc(0,0,rr,0,Math.PI*2);
        const dg=ctx.createLinearGradient(-rr,0,rr,0);
        dg.addColorStop(0,`hsla(${h.hue},80%,55%,${a*0.9})`); dg.addColorStop(0.35,`rgba(201,168,76,${a})`); dg.addColorStop(0.5,`rgba(255,200,80,${a*1.3})`); dg.addColorStop(0.65,`rgba(201,168,76,${a})`); dg.addColorStop(1,`hsla(${h.hue},80%,55%,${a*0.9})`);
        ctx.strokeStyle=dg; ctx.lineWidth=Math.max(0.4,1.8-i*0.22); ctx.stroke(); ctx.restore();
      }
      const eh=ctx.createRadialGradient(x,y,0,x,y,h.r);
      eh.addColorStop(0,'rgba(0,0,0,1)'); eh.addColorStop(0.75,'rgba(0,0,0,0.98)'); eh.addColorStop(0.9,'rgba(10,4,24,0.8)'); eh.addColorStop(1,'transparent');
      ctx.beginPath(); ctx.arc(x,y,h.r,0,Math.PI*2); ctx.fillStyle=eh; ctx.fill();
      ctx.beginPath(); ctx.arc(x,y,h.r*1.06,0,Math.PI*2);
      ctx.strokeStyle=`rgba(201,168,76,${0.12+0.07*Math.sin(h.angle*4)})`; ctx.lineWidth=1.2; ctx.stroke();
      if(Math.random()<0.03){for(let d of[-1,1]){ctx.beginPath();ctx.moveTo(x,y-h.r*0.8*d);ctx.lineTo(x+(Math.random()-0.5)*18,y-h.r*3.5*d);const jg=ctx.createLinearGradient(x,y,x,y-h.r*3.5*d);jg.addColorStop(0,'rgba(167,139,250,0.5)');jg.addColorStop(1,'transparent');ctx.strokeStyle=jg;ctx.lineWidth=1.4;ctx.stroke();}}
    };

    const draw=()=>{
      ctx.clearRect(0,0,W,H);
      const bg=ctx.createRadialGradient(W*0.4,H*0.3,0,W*0.5,H*0.5,Math.max(W,H));
      bg.addColorStop(0,'#060618'); bg.addColorStop(0.4,'#040410'); bg.addColorStop(1,'#02020A');
      ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
      nebulas.forEach(n=>{
        ctx.save();
        const g=ctx.createRadialGradient(n.x*W,n.y*H,0,n.x*W,n.y*H,n.rw*W);
        g.addColorStop(0,`rgba(${n.col.join(',')},${n.a})`); g.addColorStop(1,'transparent');
        ctx.scale(1,n.rh/n.rw); ctx.beginPath(); ctx.arc(n.x*W,n.y*H/(n.rh/n.rw),n.rw*W,0,Math.PI*2); ctx.fillStyle=g; ctx.fill(); ctx.restore();
      });
      holes.forEach(drawHole);
      stars.forEach(s=>{
        s.phase+=s.speed; s.x+=s.drift; if(s.x>1)s.x=0; if(s.x<0)s.x=1;
        const tw=0.35+0.65*Math.abs(Math.sin(s.phase)); const a=s.alpha*tw;
        const x=s.x*W,y=s.y*H;
        const col=s.gold?`rgba(230,190,80,${a})`:s.blue?`rgba(140,180,255,${a})`:`rgba(210,220,255,${a})`;
        if(s.r>1.2&&tw>0.88){const sp=s.r*6*tw;for(const ax of[[x-sp,y,x+sp,y],[x,y-sp,x,y+sp]]){const sg=ctx.createLinearGradient(...ax);sg.addColorStop(0,'transparent');sg.addColorStop(0.5,col);sg.addColorStop(1,'transparent');ctx.beginPath();ctx.moveTo(ax[0],ax[1]);ctx.lineTo(ax[2],ax[3]);ctx.strokeStyle=sg;ctx.lineWidth=0.7;ctx.stroke();}}
        const grd=ctx.createRadialGradient(x,y,0,x,y,s.r*2.5);grd.addColorStop(0,col);grd.addColorStop(1,'transparent');
        ctx.beginPath();ctx.arc(x,y,s.r*2.5,0,Math.PI*2);ctx.fillStyle=grd;ctx.fill();
        ctx.beginPath();ctx.arc(x,y,s.r*0.45,0,Math.PI*2);ctx.fillStyle=s.gold?`rgba(255,230,140,${a})`:`rgba(255,255,255,${a})`;ctx.fill();
      });
      particles.forEach(p=>{
        p.phase+=0.015; p.y+=p.vy; if(p.y<-0.05)p.y=1.05;
        const x=p.x*W+Math.sin(p.phase)*18,y=p.y*H;
        const a=p.alpha*(0.5+0.5*Math.sin(p.phase));
        ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);
        ctx.fillStyle=p.gold?`rgba(201,168,76,${a})`:`rgba(167,139,250,${a})`;ctx.fill();
      });
      shootCD--; if(shootCD<=0){spawnShot();shootCD=Math.floor(Math.random()*120)+80;}
      for(let i=shooters.length-1;i>=0;i--){
        const s=shooters[i];
        const ex=s.x+Math.cos(s.angle)*s.len,ey=s.y+Math.sin(s.angle)*s.len;
        const g=ctx.createLinearGradient(s.x,s.y,ex,ey);
        g.addColorStop(0,'transparent');g.addColorStop(0.4,`rgba(201,168,76,${s.alpha*0.5})`);g.addColorStop(1,`rgba(255,255,255,${s.alpha})`);
        ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(ex,ey);ctx.strokeStyle=g;ctx.lineWidth=1.8;ctx.stroke();
        s.x+=Math.cos(s.angle)*s.sp;s.y+=Math.sin(s.angle)*s.sp;s.alpha-=0.018;
        if(s.alpha<=0||s.x>W||s.y>H)shooters.splice(i,1);
      }
      raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);};
  },[]);

  return <canvas ref={canvasRef} style={{position:'fixed',inset:0,width:'100%',height:'100%',zIndex:0,pointerEvents:'none'}} />;
}
