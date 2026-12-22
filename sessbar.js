/* Rakk session bar: the picture at the top of a workout that changes with every
   finished set. Five of them; Settings > Session bar picks one.
   Drawn on a canvas at 390 units wide. With Effects off they still change, without motion. */
(function(){
"use strict";
const PI=Math.PI,TAU=PI*2,W=390;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const ease=t=>1-Math.pow(1-t,3),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
/* one color per exercise, same plate colors as the rest of the app */
const COL=['#C0342C','#2B5CC4','#E5B015','#1C8B57','#DEDCD6','#9AA3B2'],INK=['#fff','#fff','#15181c','#fff','#15181c','#15181c'];
let DENS=3;
function canvas(el,h){const c=document.createElement('canvas');c.width=W*DENS;c.height=h*DENS;el.append(c);const g=c.getContext('2d');g.scale(DENS,DENS);return[c,g];}
const off=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
/* runs until f returns false or the drawing is gone. Time only counts while the
   app is on screen, so locking the phone mid drop just pauses it. */
function loop(c,f){let id,p=0,t=0,on=true;
  const k=n=>{if(!on||!c.isConnected)return;const d=p?Math.min(.1,(n-p)/1000):0;p=n;t+=d;
    if(f(t,Math.min(.033,d))!==false)id=requestAnimationFrame(k);};
  id=requestAnimationFrame(k);return()=>{on=false;cancelAnimationFrame(id);};}
const rr=(g,x,y,w,h,r)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);};
const flat=p=>p.sets.flatMap(n=>Array.from({length:n},(_,j)=>({last:j===n-1})));
/* for drawings that only need to know how many sets are done */
const base=(el,plan,H,draw,anim)=>{const[c,g]=canvas(el,H);let stop=null,n=-1;
  return{set(st,an){const k=st.done.length;if(k===n)return;if(stop)stop();stop=null;const was=n;n=k;
    if(an&&k===was+1)stop=anim(k,c,g);else draw(k,g,c);}};};

/* ---------- the pile: every set drops a kettlebell stamped with its weight ----------
   Real balls with real weights, so it takes the sets themselves, not a count. */
function pile(el,plan){
  const H=136,F=H-7,N=plan.total,fit=Math.min(1,Math.pow(20/N,.6));
  /* size comes from the weight itself (in lb), so typing a new weight never resizes the others */
  const R=lb=>(13+10*Math.min(1,Math.pow(Math.max(0,lb)/225,.6)))*fit;
  const[c,g]=canvas(el,H);let B=[],stop=null;
  const near=i=>45+((i*137.5)%300);
  function step(dt){const q=8,h=dt/q;
    for(let z=0;z<q;z++){
      B.forEach(b=>{b.vy+=1500*h;b.vx*=.999;b.px=b.x;b.py=b.y;b.x+=b.vx*h;b.y+=b.vy*h;});
      for(let it=0;it<4;it++){
        for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){
          const a=B[i],b=B[j],m=a.r+b.r+1.2,dx=b.x-a.x,dy=b.y-a.y;
          if(dx>m||dx<-m||dy>m||dy<-m)continue;
          const d=Math.sqrt(dx*dx+dy*dy)||.01;
          if(d<m){const o=(m-d)/d,ma=b.r*b.r/(a.r*a.r+b.r*b.r);
            a.x-=dx*o*ma;a.y-=dy*o*ma;b.x+=dx*o*(1-ma);b.y+=dy*o*(1-ma);}
        }
        B.forEach(b=>{b.x=clamp(b.x,b.r+5,W-b.r-5);if(b.y>F-b.r)b.y=F-b.r;});
      }
      B.forEach(b=>{b.vx=(b.x-b.px)/h*.985;b.vy=(b.y-b.py)/h;if(b.y>=F-b.r-.1)b.vx*=.97;b.a+=(b.x-b.px)/b.r;b.a*=1-.6*h;});
    }
    return B.reduce((m,b)=>Math.max(m,Math.abs(b.vx)+Math.abs(b.vy)),0);}
  function handle(r){const hw=r*.62,ht=r*1.48;g.beginPath();g.moveTo(-hw,-r*.62);g.lineTo(-hw*.95,-ht*.86);
    g.quadraticCurveTo(-hw*.85,-ht,-hw*.45,-ht);g.lineTo(hw*.45,-ht);g.quadraticCurveTo(hw*.85,-ht,hw*.95,-ht*.86);g.lineTo(hw,-r*.62);g.stroke();}
  function paint(){
    g.clearRect(0,0,W,H);g.fillStyle='#3a404a';g.fillRect(0,F,W,2);g.lineJoin='round';
    if(!B.length){ /* nothing lifted yet: three empty outlines waiting on the floor */
      [105,195,285].forEach(x=>{g.save();g.translate(x,F-18);g.strokeStyle='#343a44';g.lineWidth=2;handle(17);
        g.fillStyle='#121418';g.beginPath();g.arc(0,0,17,0,TAU);g.fill();g.stroke();g.restore();});return;}
    B.forEach(b=>{g.save();g.translate(b.x,b.y);g.rotate(b.a);g.strokeStyle='#121418';g.lineWidth=b.r*.27+2.5;handle(b.r);
      g.lineWidth=b.r*.27;g.strokeStyle='#c4c9d1';handle(b.r);g.restore();});
    B.forEach(b=>{g.save();g.translate(b.x,b.y);g.rotate(b.a);
      g.fillStyle='#121418';g.beginPath();g.arc(0,0,b.r+1.2,0,TAU);g.fill();
      g.fillStyle=COL[b.e%6];g.beginPath();g.arc(0,0,b.r,0,TAU);g.fill();
      g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(0,0,b.r,.35,PI-.35);g.fill();
      g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(-b.r*.42,-b.r*.52,b.r*.24,b.r*.13,-.7,0,TAU);g.fill();
      const n=b.t.length,fs=b.r*(n<4?.82:n<5?.68:.55);
      g.fillStyle=INK[b.e%6];g.font=`600 ${fs}px Kanit,sans-serif`;g.textAlign='center';g.fillText(b.t,0,fs*.38);g.restore();});}
  const settle=()=>{for(let z=0;z<45;z++)step(.016);};
  function run(hop){return loop(c,(t,dt)=>{
    const v=step(dt||.016);
    if(hop&&t>.9){hop=false;B.forEach(b=>{b.vy=-250-Math.random()*220;b.vx=(Math.random()-.5)*160;});}
    paint();return !(!hop&&t>1.1&&v<3||t>5);});}
  return{set(st,an){
    if(stop)stop();stop=null;
    const want=new Map(st.done.map(d=>[d.id,d])),had=B.length;
    B=B.filter(b=>want.has(b.id));let moved=B.length!==had,fresh=0;
    B.forEach(b=>{const d=want.get(b.id),r=R(d.lb);b.t=d.t;b.e=d.e;if(Math.abs(r-b.r)>.01){b.r=r;moved=true;}want.delete(b.id);});
    want.forEach(d=>{const live=an&&want.size===1;
      B.push({id:d.id,e:d.e,t:d.t,r:R(d.lb),x:near(d.i),y:-26,vx:live?(Math.random()-.5)*50:((d.i*37)%50)-25,vy:60,a:(((d.i*53)%70)-35)/100});
      fresh++;if(!live)for(let z=0;z<40;z++)step(.016);});
    if(an&&(fresh===1||moved))stop=run(fresh===1&&st.done.length>=N);
    else{if(moved||fresh)settle();paint();}
  }};
}

/* ---------- the boulder: every set pushes it further up, the last sends it over ---------- */
function boulder(el,plan){const H=140,N=plan.total,top=292;const cum=[0];plan.sets.forEach(n=>cum.push(cum[cum.length-1]+n));
  const hill=x=>{if(x<=top){const t=clamp((x-20)/(top-20)),K=plan.sets.length,s=t*K,i=Math.floor(s),f=s-i;const st=(i+f*f*(3-2*f))/K;return 122-mix(t,st,.55)*78;}const t=clamp((x-top)/80);return 44+t*t*(3-2*t)*96;};
  const X=k=>38+(top-38)*k/N;const rk=(()=>{const r=rng(12);return Array.from({length:11},(_,i)=>{const a=i/11*TAU;return[Math.cos(a)*(.86+r()*.2),Math.sin(a)*(.86+r()*.2)];});})();
  const Rk=k=>13+7*k/N;
  function man(g,x,y,ph,push,cheer){const s='#ecebe6';g.strokeStyle=s;g.fillStyle=s;g.lineWidth=4;g.lineCap='round';g.lineJoin='round';const lean=push?.62:0,hx=x,hy=y-13,sx=hx+Math.sin(lean)*15,sy=hy-Math.cos(lean)*15;
    const leg=(p)=>{const f=Math.sin(p)*7,l=Math.max(0,Math.cos(p))*3.5,fx=hx-(push?7:0)+f,kx=(hx+fx)/2+3.5,ky=hy+7;g.beginPath();g.moveTo(hx,hy);g.lineTo(kx,ky);g.lineTo(fx,y-l+ (push?2:0));g.stroke();};leg(ph);leg(ph+PI);
    g.lineWidth=5;g.beginPath();g.moveTo(hx,hy);g.lineTo(sx,sy);g.stroke();g.lineWidth=3.4;g.beginPath();if(cheer){g.moveTo(sx-9,sy-12-cheer);g.lineTo(sx-6,sy-3);g.lineTo(sx,sy+1);g.lineTo(sx+6,sy-3);g.lineTo(sx+9,sy-12-cheer);}else{g.moveTo(sx,sy+1);g.lineTo(sx+12,sy-1);g.moveTo(sx,sy+1);g.lineTo(sx+11,sy+4);}g.stroke();g.beginPath();g.arc(sx+(push?3:0),sy-7,4.6,0,TAU);g.fill();}
  function rock(g,x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#8c929c';g.beginPath();rk.forEach((p,i)=>i?g.lineTo(p[0]*r,p[1]*r):g.moveTo(p[0]*r,p[1]*r));g.closePath();g.fill();g.fillStyle='#6b717b';g.beginPath();[3,4,5,6].forEach((i,z)=>z?g.lineTo(rk[i][0]*r,rk[i][1]*r):g.moveTo(rk[i][0]*r,rk[i][1]*r));g.closePath();g.fill();g.strokeStyle='#4f555f';g.lineWidth=1.4;g.lineCap='round';g.beginPath();g.moveTo(-r*.3,-r*.6);g.lineTo(-r*.05,-r*.15);g.lineTo(r*.35,-r*.05);g.moveTo(-r*.05,-r*.15);g.lineTo(-r*.2,r*.25);g.stroke();g.restore();}
  function scene(g,k,ph,roll,cheer){g.clearRect(0,0,W,H);const mx=X(k);
    g.fillStyle='#1d2127';g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=3)g.lineTo(x,hill(x));g.lineTo(W,H);g.fill();
    const ln=(a,b,c,w)=>{g.beginPath();for(let x=a;x<=b;x+=2)x===a?g.moveTo(x,hill(x)):g.lineTo(x,hill(x));g.strokeStyle=c;g.lineWidth=w;g.stroke();};ln(0,W,'#4a515d',2);if(k>0)ln(0,mx,'#e5b015',3);
    cum.slice(1,-1).forEach(n=>{const x=X(n),y=hill(x);g.strokeStyle=k>=n?'#e5b015':'#4a515d';g.lineWidth=2;g.beginPath();g.moveTo(x,y+5);g.lineTo(x,y+11);g.stroke();});
    g.strokeStyle='#a2a6ae';g.lineWidth=2;const fy=hill(top);g.beginPath();g.moveTo(top,fy);g.lineTo(top,fy-34);g.stroke();g.fillStyle='#C0342C';g.beginPath();const w=roll!=null?Math.sin(ph)*2:0;g.moveTo(top,fy-34);g.lineTo(top+17,fy-28+w);g.lineTo(top,fy-22);g.fill();
    const r=Rk(k);if(roll==null){const bx=mx+r*.75;rock(g,bx,Math.min(hill(bx),hill(bx+r*.6)+2,hill(bx-r*.5))-r*.9,r,mx/r);man(g,mx-r*.55-7,hill(mx-r*.55-7),ph,true);}
    else{if(roll<1){const bx=top+roll*118;rock(g,bx,hill(bx)-r*.9+Math.max(0,bx-350)*.6,r,bx/r*1.2);}man(g,top-12,hill(top-12),0,false,cheer);}}
  return base(el,plan,H,(k,g)=>scene(g,k,1,k>=N?1:null,k>=N?1:0),(k,c,g)=>loop(c,t=>{const d=.95;if(t<d){const u=t/d,e=u*u*(3-2*u);scene(g,k-1+e,1+t*17,null);return;}if(k<N){scene(g,k,1,null);return false;}const q=t-d;scene(g,k,t*9,clamp(Math.pow(q/1.15,2)),Math.abs(Math.sin(q*8))*5);return q<2.6;}));}

/* ---------- dominoes: one stands up per set (gold = last set of an exercise), the last topples them ---------- */
function domino(el,plan){const H=128,S=flat(plan),N=S.length,F=106,h=66,gap=Math.min(26,(W-118)/Math.max(1,N-1)),w=Math.min(12,gap*.6),X=i=>W-96-(N-1-i)*gap;const lag=Math.min(.055,1.2/N);const rest=Math.PI/2-Math.asin(clamp(w/ (gap),0,1))*.98;
  function dom(g,i,a,dy,al){const s=S[i],x=X(i);g.save();g.globalAlpha=al==null?1:al;g.translate(x+w/2,F+(dy||0));g.rotate(a);g.fillStyle=s.last?'#e5b015':'#ecebe6';rr(g,-w,-h,w,h,2);g.fill();g.fillStyle=s.last?'#a87f0c':'#aeb2b6';rr(g,-w*.35,-h,w*.35,h,[0,2,2,0]);g.fill();g.fillStyle='rgba(18,20,24,.55)';g.fillRect(-w,-h/2-.6,w,1.2);g.restore();}
  function bell(g,a,hit){g.save();g.translate(W-26,46);g.strokeStyle='#5a616d';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(18,F-46);g.lineTo(18,-22);g.lineTo(0,-22);g.stroke();g.translate(0,-20);g.rotate(a);g.fillStyle=hit?'#ffd45a':'#c99a12';g.beginPath();g.moveTo(-4,2);g.quadraticCurveTo(-9,8,-10,22);g.lineTo(-14,28);g.lineTo(14,28);g.lineTo(10,22);g.quadraticCurveTo(9,8,4,2);g.closePath();g.fill();g.beginPath();g.arc(0,31,3.6,0,TAU);g.fill();g.restore();
    if(hit){g.strokeStyle='#ffd45a';g.lineWidth=2.4;g.globalAlpha=clamp(hit);for(let i=0;i<7;i++){const q=-PI*.95+i*PI*.95/6-.05,r=22+(1-hit)*12;g.beginPath();g.moveTo(W-24+Math.cos(q)*r,44+Math.sin(q)*r);g.lineTo(W-24+Math.cos(q)*(r+8),44+Math.sin(q)*(r+8));g.stroke();}g.globalAlpha=1;}}
  function floor(g,k){g.clearRect(0,0,W,H);g.fillStyle='#2b3038';g.fillRect(0,F,W,3);for(let i=k;i<N;i++){g.fillStyle=S[i].last?'#8a6a12':'#3d434d';g.fillRect(X(i)-w/2,F-2,w,2);}}
  const fall=(i,t)=>{const q=(t-i*lag)/.26;if(q<=0)return 0;const m=i===N-1?1.02:rest;return m*Math.min(1,q*q);};
  function done(g,t){floor(g,N);for(let i=N-1;i>=0;i--)dom(g,i,fall(i,t));const q=t-(N-1)*lag-.14;bell(g,q>0?Math.sin(q*17)*.5*Math.exp(-q*1.6):0,q>0?clamp(1-q/1.1):0);}
  return base(el,plan,H,(k,g)=>{if(k>=N){done(g,9);return;}floor(g,k);for(let i=0;i<k;i++)dom(g,i,0);bell(g,0,0);},(k,c,g)=>loop(c,t=>{const i=k-1;if(t<.75){floor(g,k);for(let j=0;j<i;j++)dom(g,j,0);const u=clamp(t/.2),q=t-.2;dom(g,i,q>0?Math.sin(q*24)*.085*Math.exp(-q*6):-.12*(1-u),-52*(1-u*u),u*2);bell(g,0,0);return;}if(k<N){floor(g,k);for(let j=0;j<k;j++)dom(g,j,0);bell(g,0,0);return false;}done(g,t-.75);return t<(N-1)*lag+4;}));}

/* ---------- break the wall: every set knocks out a chunk and uncovers the day ---------- */
function wall(el,plan){const H=128,N=plan.total,r=rng(21);let P=[];const rows=N<=3?1:N<=10?2:N<=30?3:4,cols=Math.ceil(N/rows);for(let i=0;i<N;i++){const row=i%rows,cx=(Math.floor(i/rows)+.5+(row===1?.25:-.1))*(W/cols);P.push([cx+(r()-.5)*W/cols*.43,(row+.5)*H/rows+(r()-.5)*H/rows*.38]);}
  const cell=P.map((p,i)=>{let c=[[0,0],[W,0],[W,H],[0,H]];P.forEach((q,j)=>{if(i===j||!c.length)return;const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,nx=q[0]-p[0],ny=q[1]-p[1],o=[];c.forEach((a,k)=>{const b=c[(k+1)%c.length],da=(a[0]-mx)*nx+(a[1]-my)*ny,db=(b[0]-mx)*nx+(b[1]-my)*ny;if(da<=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}});c=o;});
    /* roughen edges the same way from both sides */
    const out=[];c.forEach((a,k)=>{const b=c[(k+1)%c.length];const edge=(a[0]<.1&&b[0]<.1)||(a[1]<.1&&b[1]<.1)||(a[0]>W-.1&&b[0]>W-.1)||(a[1]>H-.1&&b[1]>H-.1);out.push(a);if(!edge){const f=a[0]+a[1]*7<b[0]+b[1]*7,s=f?a:b,e=f?b:a,L=Math.hypot(e[0]-s[0],e[1]-s[1]),q=rng(Math.round(s[0]*13+s[1]*31+e[0]*7+e[1]*3)),m=[];for(let z=1;z<4;z++){const t=z/4,o=(q()-.5)*Math.min(7,L*.18);m.push([s[0]+(e[0]-s[0])*t-(e[1]-s[1])/L*o,s[1]+(e[1]-s[1])*t+(e[0]-s[0])/L*o]);}(f?m:m.reverse()).forEach(v=>out.push(v));}});return out;});
  const order=P.map((_,i)=>i),q=rng(5);for(let i=N-1;i>0;i--){const j=Math.floor(q()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  const D=2,[tex,tg]=off(W*D,H*D);{tg.scale(D,D);tg.fillStyle='#747a84';tg.fillRect(0,0,W,H);const t=rng(8);for(let i=0;i<5200;i++){tg.fillStyle=t()>.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.11)';tg.fillRect(t()*W,t()*H,.6+t()*1.6,.6+t()*1.3);}for(let i=0;i<24;i++){tg.fillStyle='rgba(20,22,26,.4)';tg.beginPath();tg.arc(t()*W,t()*H,.8+t()*1.6,0,TAU);tg.fill();}for(let i=0;i<14;i++){tg.fillStyle=t()>.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.06)';tg.beginPath();tg.ellipse(t()*W,t()*H,30+t()*60,10+t()*22,t()*3,0,TAU);tg.fill();}}
  const path=(g,i)=>{g.beginPath();cell[i].forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();};
  function under(g){g.fillStyle='#e5b015';g.fillRect(0,0,W,H);g.fillStyle='#15181c';let fs=120;g.font=`700 ${fs}px Kanit,sans-serif`;fs=Math.min(104,fs*(W-34)/g.measureText(plan.day).width);g.font=`700 ${fs}px Kanit,sans-serif`;const m=g.measureText(plan.day);g.textAlign='left';g.fillText(plan.day,(W-m.width)/2,(H-m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2+m.actualBoundingBoxAscent);}
  function paint(g,k,sh){g.clearRect(0,0,W,H);g.save();if(sh)g.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);under(g);const gone=new Set(order.slice(0,k));for(let i=0;i<N;i++)if(!gone.has(i)){g.save();g.translate(0,3.5);path(g,i);g.fillStyle='rgba(60,42,0,.55)';g.fill();g.restore();}
    for(let i=0;i<N;i++)if(!gone.has(i)){g.save();path(g,i);g.clip();g.drawImage(tex,0,0,W,H);g.restore();path(g,i);g.lineWidth=1;g.lineJoin='round';const near=order.slice(0,k).some(o=>Math.hypot(P[o][0]-P[i][0],P[o][1]-P[i][1])<78);g.strokeStyle=near?'rgba(18,20,24,.75)':'rgba(18,20,24,.16)';g.stroke();}g.restore();}
  return base(el,plan,H,(k,g)=>paint(g,k),(k,c,g)=>{const i=order[k-1],p=P[i];const bits=Array.from({length:16},()=>({x:p[0]+(Math.random()-.5)*30,y:p[1]+(Math.random()-.5)*24,vx:(Math.random()-.5)*220,vy:-90-Math.random()*120,r:1+Math.random()*3}));return loop(c,(t,dt)=>{paint(g,k,t<.16?5*(1-t/.16):0);g.save();g.translate(p[0]+t*20,p[1]-60*t+620*t*t);g.rotate(t*1.8);g.scale(1+t*.35,1+t*.35);g.translate(-p[0],-p[1]);path(g,i);g.clip();g.drawImage(tex,0,0,W,H);g.restore();g.fillStyle='#8a909a';bits.forEach(b=>{b.vy+=640*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;g.fillRect(b.x,b.y,b.r,b.r);});if(k===N&&t<.5){g.fillStyle=`rgba(255,255,255,${.8*(1-t/.5)})`;g.fillRect(0,0,W,H);}return t<1;});});}

/* ---------- sweat it out: the shirt soaks through, collar and underarms first ---------- */
function shirt(el,plan){const H=132,N=plan.total,qw=195,qh=66;const D=2,[tx,tg]=off(W*D,H*D);{const im=tg.createImageData(W*D,H*D),d=im.data,r=rng(31);let v=0;for(let y=0;y<H*D;y++)for(let x=0;x<W*D;x++){const i=(y*W*D+x)*4;v=v*.72+(r()-.5)*.9;const b=168+v*26+((y%4)<2?3:-3)+(r()-.5)*8;d[i]=b;d[i+1]=b+2;d[i+2]=b+6;d[i+3]=255;}tg.putImageData(im,0,0);}
  const nz=(()=>{const r=rng(77),n=24,a=Array.from({length:n*n},()=>r());return(x,y)=>{const X=x/9,Y=y/9,i=Math.floor(X),j=Math.floor(Y),f=X-i,h=Y-j,s=t=>t*t*(3-2*t),g=(a1,b1)=>a[((a1%n+n)%n)*n+((b1%n+n)%n)];return mix(mix(g(i,j),g(i+1,j),s(f)),mix(g(i,j+1),g(i+1,j+1),s(f)),s(h));};})();
  /* where a shirt really gets wet first: collar, underarms, chest, then all of it */
  const SP=[[97,14,0,44,1],[2,26,0,40,1],[193,26,0,40,1],[97,44,.18,46,1.05],[62,40,.38,40,.9],[134,42,.42,40,.9],[34,56,.55,44,1],[162,58,.58,44,1],[97,64,.6,60,1]];
  const[wc,wg]=off(qw,qh);const NZ=new Float32Array(qw*qh);for(let y=0;y<qh;y++)for(let x=0;x<qw;x++)NZ[y*qw+x]=nz(x,y)*.6+nz(x*2.3+40,y*2.3)*.4;
  function wet(f){const im=wg.createImageData(qw,qh),d=im.data;for(let y=0;y<qh;y++)for(let x=0;x<qw;x++){let m=-1;for(const[sx,sy,s0,R,k]of SP){const g=clamp((f-s0)/(1-s0));if(g<=0)continue;const r=R*(.36+.84*g)*(g<.12?g/.12:1),dx=(x-sx),dy=(y-sy)*(1.12-.25*g),v=1-Math.hypot(dx,dy)/r;if(v>m)m=v;}
      m+=(NZ[y*qw+x]-.5)*.34*(m>-.4?1:0);let a=clamp(m*9);if(f>=1)a=1;const rim=a>.05&&m<.17&&f<1?18:0;const i=(y*qw+x)*4;d[i]=46;d[i+1]=52;d[i+2]=64;d[i+3]=a*(142+rim+22*(NZ[y*qw+x]-.5));}wg.putImageData(im,0,0);}
  let dr=[];
  function paint(g,f){g.clearRect(0,0,W,H);g.drawImage(tx,0,0,W,H);let fs=120;g.font=`700 ${fs}px Kanit,sans-serif`;fs=Math.min(50,fs*230/g.measureText(plan.day).width);g.font=`700 ${fs}px Kanit,sans-serif`;g.textAlign='center';g.fillStyle='#a02d24';g.globalAlpha=.9;g.fillText(plan.day,W/2,98);g.globalAlpha=1;
    g.save();g.globalAlpha=.16;g.globalCompositeOperation='source-atop';g.drawImage(tx,40,40,W*D-80,H*D-80,0,0,W,H);g.restore();
    /* seams and folds */
    [[-1,0],[1,W]].forEach(([s,x])=>{g.strokeStyle='rgba(30,34,42,.4)';g.lineWidth=1.6;g.beginPath();g.moveTo(x-s*46,0);g.quadraticCurveTo(x-s*26,30,x-s*30,64);g.quadraticCurveTo(x-s*32,96,x-s*24,H);g.stroke();g.setLineDash([3,3]);g.strokeStyle='rgba(30,34,42,.28)';g.lineWidth=1;g.beginPath();g.moveTo(x-s*51,0);g.quadraticCurveTo(x-s*31,30,x-s*35,64);g.quadraticCurveTo(x-s*37,96,x-s*29,H);g.stroke();g.setLineDash([]);});
    if(f>0){wet(f);g.imageSmoothingQuality='high';g.drawImage(wc,0,0,W,H);}
    g.fillStyle='#121418';g.beginPath();g.ellipse(W/2,-16,58,38,0,0,TAU);g.fill();g.lineWidth=11;g.strokeStyle='#83888f';g.beginPath();g.ellipse(W/2,-16,63,43,0,0,TAU);g.stroke();g.lineWidth=1;g.strokeStyle='rgba(30,34,42,.35)';for(let a=.25;a<PI-.2;a+=.055){g.beginPath();g.moveTo(W/2+Math.cos(a)*58.5,-16+Math.sin(a)*38.5);g.lineTo(W/2+Math.cos(a)*67.5,-16+Math.sin(a)*47.5);g.stroke();}
    dr.forEach(d=>{const y=d.y;g.fillStyle='rgba(38,44,55,.42)';g.fillRect(d.x-1.5,d.y0,3,y-d.y0);g.fillStyle='rgba(225,236,250,.9)';g.beginPath();g.moveTo(d.x,y-7);g.quadraticCurveTo(d.x+4,y,d.x,y+3.4);g.quadraticCurveTo(d.x-4,y,d.x,y-7);g.fill();});}
  const f=k=>k/N;return base(el,plan,H,(k,g)=>{dr=[];paint(g,f(k));},(k,c,g)=>{const last=k===N,r=Math.random;dr=Array.from({length:last?13:1},(_,i)=>({x:last?22+i*29+r()*8:[150,238,60,330,195][k%5]+r()*14,y0:last?12+r()*50:34,y:last?12+r()*50:34,v:0,d:last?r()*.8:0}));return loop(c,(t,dt)=>{dr.forEach(d=>{if(t>d.d){d.v=Math.min(120,d.v+(40+90*r())*dt*3);d.y+=d.v*dt;}});dr=dr.filter(d=>d.y<H+8);paint(g,f(k-1+ease(clamp(t/.9))));return t<.95||dr.length>0;});});}

const LIST=[
  {id:"pile",name:"The pile",desc:"Every set drops a kettlebell with your weight on it. Heavier is bigger.",make:pile},
  {id:"boulder",name:"The boulder",desc:"You push it up the hill. The last set sends it over the top.",make:boulder},
  {id:"dominoes",name:"Dominoes",desc:"Every set stands one up. The last one knocks them all down.",make:domino},
  {id:"wall",name:"Break the wall",desc:"Every set knocks out a chunk until you break through.",make:wall},
  {id:"shirt",name:"Sweat it out",desc:"Your shirt soaks through as you work.",make:shirt}];
const find=id=>LIST.find(x=>x.id===id)||LIST[0];

/* state: {day, sets:[sets per exercise], done:[{id,i,e,t,lb}]}
   id = which set, i = its place in the plan, e = its exercise, t = text on it, lb = its weight */
function bar(el,density){
  let art=null,sig="",last="",cur=null;
  const api={
    paint(id,st,animate){
      const total=st.sets.reduce((a,b)=>a+b,0),s=JSON.stringify([find(id).id,st.day,st.key||"",st.sets]);
      const now=JSON.stringify(st.done);
      cur=[id,st];
      if(!total){el.replaceChildren();sig=last="";art=null;return;}
      if(s!==sig){DENS=density||3;el.replaceChildren();art=find(id).make(el,{day:st.day,sets:st.sets.filter(n=>n>0),total});sig=s;last="";animate=false;}
      if(now===last)return;
      last=now;art.set(st,animate);
    },
    redraw(){if(!cur)return;sig="";api.paint(cur[0],cur[1],false);}
  };
  /* the numbers are drawn in Kanit: draw again once it has loaded */
  if(document.fonts&&document.fonts.load&&!document.fonts.check("600 20px Kanit"))
    Promise.all(["600 20px Kanit","700 20px Kanit"].map(f=>document.fonts.load(f))).then(()=>api.redraw()).catch(()=>{});
  return api;
}
window.RakkBar={list:LIST,find,bar};
})();
