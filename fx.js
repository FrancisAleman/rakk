/* Rakk effects: motion and vibration layered over the app.
   Motion runs only while <html> has class "fx" (Settings > Effects, on by
   default). That class also lifts the app's Reduce Motion calm, because
   the person turned Effects on in Rakk itself. Vibration has its own switch. */
(function(){
"use strict";
const root=document.documentElement;
root.classList.add("fx");
const FX={haptics:true};
window.RakkFX=FX; /* "FX" is taken by the exercise catalog in index.html */
FX.on=()=>root.classList.contains("fx");
FX.apply=(effects,haptics)=>{root.classList.toggle("fx",effects!==false);FX.haptics=haptics!==false;};

const PLATE=["#d23a3a","#2f6fd6","#e5b015","#2fae74","#ecebe6"];
const GOLD=["#e5b015","#ffd85a","#fff1b8","#c98f06"];

/* ---------- vibration ----------
   iPhone ignores navigator.vibrate. Since iOS 18, flipping an
   <input type=checkbox switch> gives a light system tap, and a click on its
   label flips it, so a hidden one stands in. It only works during a tap,
   so the rest timer's end can't buzz this way. */
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||
  (navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function tapOnce(){
  if(!isIOS&&navigator.vibrate){try{navigator.vibrate(14);}catch(e){}return;}
  try{
    const lab=document.createElement("label");lab.setAttribute("aria-hidden","true");lab.style.display="none";
    const inp=document.createElement("input");inp.type="checkbox";inp.setAttribute("switch","");
    lab.appendChild(inp);document.head.appendChild(lab);lab.click();document.head.removeChild(lab);
  }catch(e){}
}
FX.tap=(kind)=>{
  if(!FX.haptics)return;
  if(!isIOS&&navigator.vibrate){
    try{navigator.vibrate(kind==="success"?[14,80,22]:kind==="heavy"?[30,60,30,60,40]:14);}catch(e){}return;}
  tapOnce();
  if(kind==="success")setTimeout(tapOnce,110);
  if(kind==="heavy"){setTimeout(tapOnce,110);setTimeout(tapOnce,220);}
};

/* ---------- particles ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
FX.burst=(x,y,opt)=>{
  if(!FX.on())return;
  opt=opt||{};
  const n=opt.n||16,colors=opt.colors||GOLD,dist=opt.dist||80;
  const box=document.createElement("div");box.className="fx-burst";
  box.style.transform=`translate3d(${x}px,${y}px,0)`;
  for(let i=0;i<n;i++){
    const a=(i/n)*Math.PI*2+rnd(-.25,.25),d=rnd(dist*.55,dist);
    const p=document.createElement("i");if(Math.random()<.4)p.className="dot";
    p.style.setProperty("--c",pick(colors));
    p.style.setProperty("--dx",Math.round(Math.cos(a)*d)+"px");
    p.style.setProperty("--dy",Math.round(Math.sin(a)*d+(opt.fall?rnd(10,40):0))+"px");
    p.style.setProperty("--r",Math.round(rnd(-260,260))+"deg");
    p.style.setProperty("--t",rnd(.55,.85).toFixed(2)+"s");
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(()=>box.remove(),1000);
};
FX.burstFrom=(el,opt)=>{
  if(!el||!el.getBoundingClientRect)return;
  const r=el.getBoundingClientRect();FX.burst(r.left+r.width/2,r.top+r.height/2,opt);
};
FX.confetti=(n,colors)=>{
  if(!FX.on())return;
  const box=document.createElement("div");box.className="fx-confetti";
  for(let i=0;i<n;i++){
    const p=document.createElement("i");
    p.style.setProperty("--x",rnd(0,100).toFixed(1)+"%");
    p.style.setProperty("--c",pick(colors||PLATE));
    p.style.setProperty("--w",Math.round(rnd(6,10))+"px");
    p.style.setProperty("--h",Math.round(rnd(8,15))+"px");
    p.style.setProperty("--dx",Math.round(rnd(-80,80))+"px");
    p.style.setProperty("--r",Math.round(rnd(-540,540))+"deg");
    p.style.setProperty("--t",rnd(1.5,2.4).toFixed(2)+"s");
    p.style.setProperty("--d",rnd(0,.45).toFixed(2)+"s");
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(()=>box.remove(),3200);
};

/* restart a CSS animation class on an element */
function replay(el,cls,ms){
  if(!el)return;
  el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
  clearTimeout(el["_fx_"+cls]);
  el["_fx_"+cls]=setTimeout(()=>el.classList.remove(cls),ms||700);
}
FX.replay=replay;

/* ---------- 1. set check + plates on the bar ---------- */
FX.check=(btn)=>{
  FX.tap("light");
  if(!FX.on())return;
  replay(btn,"fx-pop",600);
  FX.burstFrom(btn,{n:10,colors:["#2fae74","#7be0ae","#ecebe6"],dist:46});
};
/* called by paintLoad with which plates were lit before the repaint */
FX.plates=(host,was)=>{
  if(!FX.on()||!host||!was||was.length!==host.children.length)return;
  let k=0;
  [...host.children].forEach((p,i)=>{
    if(p.classList.contains("on")&&!was[i]){
      p.style.animationDelay=(k++*60)+"ms";p.classList.add("fx-drop");
      setTimeout(()=>{p.classList.remove("fx-drop");p.style.animationDelay="";},800);
    }
  });
  if(k)setTimeout(()=>replay(document.getElementById("load"),"fx-clank",400),300);
};

/* ---------- 2. PR burst ---------- */
let prEl=null,prT=null;
FX.pr=(row,info)=>{
  FX.tap("success");
  if(!FX.on())return false;
  if(row){replay(row,"fx-prflash",1200);
    const b=row.querySelector(".done")||row;
    FX.burstFrom(b,{n:26,colors:GOLD,dist:120});}
  if(prEl){prEl.remove();clearTimeout(prT);}
  const el=document.createElement("div");el.className="fx-pr";
  el.setAttribute("role","status");
  el.innerHTML=`<span class="medal">PR</span><span class="k">NEW PERSONAL RECORD</span>
    <span class="n"></span><span class="v"></span>`;
  el.querySelector(".n").textContent=info.name||"";
  el.querySelector(".v").textContent=info.line||"";
  const go=()=>{if(!el.isConnected)return;el.classList.remove("in");el.classList.add("out");
    setTimeout(()=>el.remove(),320);if(prEl===el)prEl=null;};
  el.onclick=go;
  document.body.appendChild(el);prEl=el;
  requestAnimationFrame(()=>el.classList.add("in"));
  prT=setTimeout(go,3200);
  return true;
};

/* ---------- 4. finish celebration ---------- */
function parseDur(t){const p=t.split(":").map(Number);if(p.some(isNaN))return null;
  return p.reduce((a,v)=>a*60+v,0);}
function fmtDur(s,parts){s=Math.round(s);
  const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;
  return parts===3?`${h}:${String(m).padStart(2,"0")}:${String(x).padStart(2,"0")}`:`${m}:${String(x).padStart(2,"0")}`;}
FX.countUp=(el,to,fmt,ms)=>{
  if(!el)return;ms=ms||900;
  const t0=performance.now();
  const step=now=>{
    const k=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-k,3);
    el.textContent=fmt(to*e);
    if(k<1)requestAnimationFrame(step);else{el.textContent=fmt(to);if(el.classList)replay(el,"fx-count",300);}
  };
  el.textContent=fmt(0);requestAnimationFrame(step);
};
FX.finish=(box,prCount,sets)=>{
  if(!sets)return;
  FX.tap(prCount?"heavy":"success");
  if(!FX.on())return;
  box.querySelectorAll(".sum-cell b").forEach(b=>{
    const t=b.textContent.trim();
    if(t.includes(":")){const s=parseDur(t);if(s!=null){const parts=t.split(":").length;
      FX.countUp(b,s,v=>fmtDur(v,parts),1100);}}
    else{const n=Number(t.replace(/,/g,""));if(!isNaN(n)&&n>0)FX.countUp(b,n,v=>Math.round(v).toLocaleString(),1100);}
  });
  let i=0;
  box.querySelectorAll(".sum-h,.sum-pr,.sum-row").forEach(el=>{el.style.setProperty("--i",i++);el.classList.add("fx-in");});
  setTimeout(()=>FX.confetti(prCount?90:45,prCount?PLATE.concat(GOLD):PLATE),250);
};

/* ---------- 5. rest timer ring ---------- */
const RING=175.93;
let wasOver=false;
FX.timer=(left,total)=>{
  const ring=document.getElementById("t-ring"),tm=document.getElementById("timer");
  if(!ring||!tm)return;
  const frac=total>0?Math.max(0,Math.min(1,left/total)):0;
  ring.style.strokeDashoffset=(RING*(1-frac)).toFixed(2);
  const over=left<=0;
  tm.classList.toggle("ending",!over&&left<=5);
  tm.classList.toggle("over",over);
  if(over&&!wasOver&&tm.classList.contains("on"))replay(tm,"over-now",800);
  wasOver=over;
};
FX.timerStart=()=>{wasOver=false;};

/* ---------- 6. screen slides + nav ---------- */
const ORDER=["train","calendar","progress","fuel"];
let curView=null;
FX.view=(name,el)=>{
  const from=curView;curView=name;
  if(!el)return;
  el.classList.remove("fx-r","fx-l");
  if(from&&from!==name&&FX.on()){
    void el.offsetWidth;
    el.classList.add(ORDER.indexOf(name)>ORDER.indexOf(from)?"fx-r":"fx-l");
  }
  FX.pill();
};
FX.pill=()=>{
  const nav=document.getElementById("appnav");if(!nav)return;
  let pill=nav.querySelector(".nav-pill");
  if(!pill){pill=document.createElement("i");pill.className="nav-pill";pill.setAttribute("aria-hidden","true");nav.appendChild(pill);}
  const b=nav.querySelector('button[aria-current="true"]');if(!b)return;
  const x=b.offsetLeft+b.offsetWidth/2-14;
  pill.style.transform=`translateX(${Math.round(x)}px)`;
};
FX.navTap=(btn)=>{
  if(!btn||btn.getAttribute("aria-current")==="true")return;
  FX.tap("light");
  if(FX.on())replay(btn,"fx-bounce",500);
};
window.addEventListener("resize",()=>FX.pill());

/* ---------- 7. springy sheets ---------- */
let outT=null,dragged=false;
FX.sheetIn=(sh,bg)=>{
  clearTimeout(outT);outT=null;dragged=false;
  sh.style.transform="";sh.style.transition="";bg.style.opacity="";bg.style.transition="";
  sh.classList.remove("fx-drag");
  if(sh.classList.contains("fx-out")){
    sh.classList.remove("fx-out","on");bg.classList.remove("fx-out");void sh.offsetWidth;
  }
};
/* returns true when it took over closing */
FX.sheetOut=(sh,bg)=>{
  if(!FX.on()||!sh.classList.contains("on"))return false;
  const done=()=>{outT=null;sh.classList.remove("on","fx-out","fx-drag");bg.classList.remove("on","fx-out");
    sh.style.transform="";sh.style.transition="";bg.style.opacity="";bg.style.transition="";};
  if(dragged){dragged=false;
    sh.style.transition="transform .2s ease-in";sh.style.transform="translate3d(0,100%,0)";
    bg.style.transition="opacity .2s";bg.style.opacity="0";
    clearTimeout(outT);outT=setTimeout(done,210);return true;}
  sh.classList.add("fx-out");bg.classList.add("fx-out");
  clearTimeout(outT);outT=setTimeout(done,220);return true;
};
/* swipe a sheet down to close it */
FX.sheetDrag=(sh,bg,close)=>{
  let y0=0,x0=0,t0=0,dy=0,state=0; /* 0 idle, 1 deciding, 2 dragging, -1 ignore */
  sh.addEventListener("touchstart",e=>{
    state=-1;
    if(!FX.on()||e.touches.length!==1||sh.scrollTop>0)return;
    if(e.target.closest("input,textarea,select,video,canvas,[contenteditable],.no-drag"))return;
    y0=e.touches[0].clientY;x0=e.touches[0].clientX;t0=Date.now();dy=0;state=1;
  },{passive:true});
  sh.addEventListener("touchmove",e=>{
    if(state<1)return;
    const y=e.touches[0].clientY,x=e.touches[0].clientX;dy=y-y0;
    if(state===1){
      if(Math.abs(x-x0)>Math.abs(dy)&&Math.abs(x-x0)>8){state=-1;return;}
      if(dy<-4||sh.scrollTop>0){state=-1;return;}
      if(dy>8){state=2;sh.classList.add("fx-drag");sh.style.transition="none";bg.style.transition="none";}
      else return;
    }
    e.preventDefault();
    const d=Math.max(0,dy-8);
    sh.style.transform=`translate3d(0,${d}px,0)`;
    bg.style.opacity=String(Math.max(.15,1-d/(sh.offsetHeight||600)));
  },{passive:false});
  const end=()=>{
    if(state!==2){state=0;return;}
    state=0;
    const v=dy/Math.max(1,Date.now()-t0);
    if(dy>120||(v>.55&&dy>40)){dragged=true;FX.tap("light");close();}
    else{sh.style.transition="transform .42s var(--spring-soft)";sh.style.transform="";
      bg.style.transition="opacity .25s";bg.style.opacity="";
      setTimeout(()=>{if(!dragged){sh.classList.remove("fx-drag");sh.style.transition="";}},450);}
  };
  sh.addEventListener("touchend",end);sh.addEventListener("touchcancel",end);
};
/* iOS only shows :active press styles when the page listens for touches */
document.addEventListener("touchstart",()=>{},{passive:true});

/* ---------- 8. streak glow ---------- */
const FLAME=`<svg class="flame" viewBox="0 0 30 38" aria-hidden="true"><defs><linearGradient id="fxfl" x1="0" y1="1" x2="0" y2="0">
<stop offset="0" stop-color="#e5502a"/><stop offset=".55" stop-color="#f08a24"/><stop offset="1" stop-color="#ffd85a"/></linearGradient></defs>
<path fill="url(#fxfl)" d="M15 1c2 7 11 11 11 22a11 11 0 0 1-22 0c0-6 3-9 5-12 0 4 2 6 4 6-2-6 0-11 2-16z"/>
<path fill="#ffe9a8" opacity=".85" d="M15 20c1 3 5 5 5 10a5 5 0 0 1-10 0c0-3 2-5 3-7 0 2 1 3 2 3-1-2-1-4 0-6z"/></svg>`;
FX.streak=(box,cur)=>{
  const lead=box&&box.querySelector(".streak-lead");if(!lead)return;
  lead.insertAdjacentHTML("beforeend",FLAME);
  let seen=null;try{seen=localStorage.getItem("rakk-streak-seen");}catch(e){}
  const store=v=>{try{localStorage.setItem("rakk-streak-seen",String(v));}catch(e){}};
  if(seen===null||isNaN(+seen)||cur<+seen){store(cur);return;}
  if(cur>+seen){
    store(cur);
    if(!FX.on())return;
    const b=lead.querySelector("b"),num=b&&b.firstChild;
    if(num&&num.nodeType===3){
      const from=+seen;FX.countUp({set textContent(v){num.nodeValue=v;}},cur-from,v=>String(from+Math.round(v)),700);
    }
    replay(lead,"fx-up",700);
    const sp=lead.querySelector("span");
    if(sp)sp.insertAdjacentHTML("beforeend",'<span class="up">Streak up</span>');
    setTimeout(()=>FX.burstFrom(lead.querySelector(".flame")||lead,{n:22,colors:["#f08a24","#ffd85a","#e5502a","#e5b015"],dist:90}),450);
  }
};
})();
