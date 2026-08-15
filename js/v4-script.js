const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
const header=$("#header"), menu=$("#menuToggle"), nav=$("#navLinks"), progress=$("#scrollProgress");
menu?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",open)});
$$(".nav-link,.nav-cta").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu?.setAttribute("aria-expanded","false")}));

function scrollUI(){const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max?scrollY/max*100:0)+"%";header.classList.toggle("scrolled",scrollY>15)}
addEventListener("scroll",scrollUI,{passive:true});scrollUI();

const sections=$$("main section[id]"), links=$$(".nav-link");
const sectionObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(l=>l.classList.toggle("active",l.getAttribute("href")==="#"+e.target.id))}),{rootMargin:"-35% 0px -55% 0px"});
sections.forEach(s=>sectionObs.observe(s));

const reveal=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in-view");reveal.unobserve(e.target)}}),{threshold:.1});
$$(".reveal").forEach((el,i)=>{el.style.transitionDelay=Math.min(i*35,280)+"ms";reveal.observe(el)});

// Custom cursor
const cur=$("#cursor"),ring=$("#cursorRing");
if(cur&&!reduce&&matchMedia("(pointer:fine)").matches){
  let tx=innerWidth/2,ty=innerHeight/2,rx=tx,ry=ty;
  addEventListener("pointermove",e=>{tx=e.clientX;ty=e.clientY;cur.style.left=tx+"px";cur.style.top=ty+"px"});
  const loop=()=>{rx+=(tx-rx)*.15;ry+=(ty-ry)*.15;ring.style.left=rx+"px";ring.style.top=ry+"px";requestAnimationFrame(loop)};loop();
  $$("a,button,.project-card,input,textarea,select").forEach(el=>{el.addEventListener("pointerenter",()=>ring.classList.add("hover"));el.addEventListener("pointerleave",()=>ring.classList.remove("hover"))});
}

// Magnetic controls
if(!reduce&&matchMedia("(pointer:fine)").matches) $$(".magnetic").forEach(el=>{
  el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.12}px,${(e.clientY-r.top-r.height/2)*.12}px)`});
  el.addEventListener("pointerleave",()=>el.style.transform="");
});

// Project tilt + pointer spotlight
if(!reduce&&matchMedia("(pointer:fine)").matches) $$(".project-card").forEach(card=>{
  card.addEventListener("pointermove",e=>{const r=card.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;card.style.setProperty("--mx",x+"px");card.style.setProperty("--my",y+"px");card.style.transform=`perspective(1000px) rotateX(${((y/r.height)-.5)*-4}deg) rotateY(${((x/r.width)-.5)*5}deg) translateY(-5px)`});
  card.addEventListener("pointerleave",()=>card.style.transform="");
});

// Filter system
$$(".filter").forEach(btn=>btn.addEventListener("click",()=>{const f=btn.dataset.filter;$$(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");$$(".project-card").forEach(card=>card.classList.toggle("hidden",f!=="all"&&!card.dataset.category.includes(f))) }));

// Typewriter command
const commands=["create interfaces","make it responsive","add meaningful motion","ship something useful"];
let ci=0,cp=0,deleting=false;
function type(){if(reduce)return;const el=$("#typedCommand");if(!el)return;const word=commands[ci];el.textContent=word.slice(0,cp);if(!deleting){cp++;if(cp>word.length){deleting=true;setTimeout(type,1000);return}}else{cp--;if(cp===0){deleting=false;ci=(ci+1)%commands.length}}setTimeout(type,deleting?35:75)} type();

// Text scramble
const scramble=$(".text-scramble");
if(scramble&&!reduce){const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";let busy=false;scramble.addEventListener("mouseenter",()=>{if(busy)return;busy=true;const target=scramble.dataset.text;let frame=0;const run=()=>{let out="";for(let i=0;i<target.length;i++){out+=i<frame?target[i]:(target[i]===" "?" ":chars[Math.floor(Math.random()*chars.length)])}scramble.textContent=out;frame+=.7;if(frame<target.length){requestAnimationFrame(run)}else{scramble.textContent=target;busy=false}};run()})}

// Particle network
const canvas=$("#particleCanvas"),ctx=canvas?.getContext("2d");
if(canvas&&ctx&&!reduce){
 let pts=[],w=0,h=0,dpr=1;
 const resize=()=>{dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);const count=Math.min(85,Math.floor(w*h/15000));pts=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,r:Math.random()*1.4+.3}))};
 resize();addEventListener("resize",resize,{passive:true});
 const draw=()=>{ctx.clearRect(0,0,w,h);for(const p of pts){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;ctx.fillStyle="rgba(167,139,250,.42)";ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const a=pts[i],b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d<105){ctx.strokeStyle=`rgba(139,92,246,${(1-d/105)*.10})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
 requestAnimationFrame(draw)};draw();
}

// Command palette
const palette=$("#commandPalette"),input=$("#commandInput"),list=$("#commandList");
function openPalette(){palette.classList.add("open");palette.setAttribute("aria-hidden","false");setTimeout(()=>input.focus(),30)}
function closePalette(){palette.classList.remove("open");palette.setAttribute("aria-hidden","true")}
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openPalette()}if(e.key==="Escape")closePalette()});
$("#cmdHint")?.addEventListener("click",openPalette);$(".palette-backdrop")?.addEventListener("click",closePalette);
$$(".command-list button").forEach(b=>b.addEventListener("click",()=>{document.querySelector(b.dataset.target)?.scrollIntoView({behavior:"smooth"});closePalette()}));
input?.addEventListener("input",()=>{const q=input.value.toLowerCase();$$(".command-list button").forEach(b=>b.style.display=b.textContent.toLowerCase().includes(q)?"grid":"none")});

// Theme mode: visual inversion, saved locally
const themeBtn=$("#themeBtn"), saved=localStorage.getItem("vm-mode");
if(saved==="light")document.body.classList.add("light-mode");
themeBtn?.addEventListener("click",()=>{document.body.classList.toggle("light-mode");localStorage.setItem("vm-mode",document.body.classList.contains("light-mode")?"light":"dark")});

// Contact form
const form=$("#inquiryForm"),status=$("#formStatus"),submit=$("#submitBtn");
const SCRIPT_URL="https://script.google.com/macros/s/AKfycby099f5FmoeHSO7bAscWKtj_pxXxt7Ocen6yzNBU8qB2Cs4yqF9dr5ehrDpzvG2R3oJ/exec";
form?.addEventListener("submit",async e=>{e.preventDefault();submit.disabled=true;status.textContent="Sending...";status.className="form-status";const data=new FormData(form),params=new URLSearchParams();data.forEach((v,k)=>params.append(k,v));try{await fetch(SCRIPT_URL+"?"+params.toString(),{method:"GET",mode:"no-cors"});status.textContent="Thanks! Your inquiry has been sent.";form.reset()}catch{status.textContent="Please email me directly — the form could not connect.";status.className="form-status error"}finally{submit.disabled=false}});

document.addEventListener("visibilitychange",()=>{document.title=document.hidden?"👋 Come back soon!":"Vasanth M — Digital Experiences"});
