const $p=(s,p=document)=>p.querySelector(s), $$p=(s,p=document)=>[...p.querySelectorAll(s)];
const reduceP=matchMedia('(prefers-reduced-motion: reduce)').matches;
// V4 command palette is preserved, but the navigation targets match port.html's complete sections.
const palette=$p('#commandPalette'), input=$p('#commandInput');
function openP(){palette?.classList.add('open');palette?.setAttribute('aria-hidden','false');setTimeout(()=>input?.focus(),30)}
function closeP(){palette?.classList.remove('open');palette?.setAttribute('aria-hidden','true')}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openP()}if(e.key==='Escape')closeP()});
$p('#cmdHint')?.addEventListener('click',openP);$p('.palette-backdrop')?.addEventListener('click',closeP);
$$p('.command-list button').forEach(b=>b.addEventListener('click',()=>{document.querySelector(b.dataset.target)?.scrollIntoView({behavior:reduceP?'auto':'smooth'});closeP()}));
input?.addEventListener('input',()=>{const q=input.value.toLowerCase();$$p('.command-list button').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(q)?'grid':'none')});
// Highlight nav links for all original sections.
const ids=['home','work','about','contact','method','skills'];
const navLinks=$$p('.nav-link');
const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){navLinks.forEach(l=>l.classList.toggle('active',l.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-35% 0px -55% 0px'});
ids.map(id=>document.getElementById(id)).filter(Boolean).forEach(s=>obs.observe(s));
// Contact form — same endpoint used by the V4 portfolio.
const form=$p('#inquiryForm'),status=$p('#formStatus'),submit=$p('#submitBtn');
const SCRIPT_URL='https://script.google.com/macros/s/AKfycby099f5FmoeHSO7bAscWKtj_pxXxt7Ocen6yzNBU8qB2Cs4yqF9dr5ehrDpzvG2R3oJ/exec';
form?.addEventListener('submit',async e=>{e.preventDefault();if(!submit)return;submit.disabled=true;if(status)status.textContent='Sending...';const data=new FormData(form),params=new URLSearchParams();data.forEach((v,k)=>params.append(k,v));try{await fetch(SCRIPT_URL+'?'+params.toString(),{method:'GET',mode:'no-cors'});if(status)status.textContent='Thanks! Your inquiry has been sent.';form.reset()}catch{if(status){status.textContent='Please email me directly — the form could not connect.';status.className='form-status error'}}finally{submit.disabled=false}});
// Gentle pointer spotlight on hybrid cards.
if(!reduceP&&matchMedia('(pointer:fine)').matches){$$p('.hybrid-feature,.port-skill,.why-card,.about-orbit-card,.code-art').forEach(card=>card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();card.style.setProperty('--mx',(e.clientX-r.left)+'px');card.style.setProperty('--my',(e.clientY-r.top)+'px')}));}
