const screens = ['welcome','yearScreen','wishScreen','finalScreen'];
const $ = (id) => document.getElementById(id);
function showScreen(id) {
  screens.forEach(name => $(name).classList.toggle('hidden', name !== id));
  window.scrollTo({top:0,behavior:'smooth'});
}
$('flowerButton').addEventListener('click', () => showScreen('yearScreen'));
$('startButton').addEventListener('click', () => { showScreen('yearScreen'); burst(); });
$('revealWish').addEventListener('click', () => { showScreen('wishScreen'); setupScratch(); burst(); });
$('finalReveal').addEventListener('click', () => { showScreen('finalScreen'); burstMany(); });
$('watchAgain').addEventListener('click', restart);
$('againFinal').addEventListener('click', restart);
function restart() { showScreen('welcome'); clearScratch(); }

// A small original melody is generated locally; no external audio file is needed.
let audioCtx, melodyTimer, musicOn = false, noteIndex = 0, volume = 0.35;
const notes = [523.25,659.25,783.99,659.25,587.33,698.46,783.99,698.46];
function playNote() {
  if (!musicOn || !audioCtx) return;
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = 'sine'; osc.frequency.value = notes[noteIndex++ % notes.length];
  gain.gain.setValueAtTime(0.0001,audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*.055),audioCtx.currentTime+.04);
  gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.48);
  osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime+.5);
}
$('musicToggle').addEventListener('click', async () => {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') await audioCtx.resume();
  musicOn = !musicOn;
  $('musicToggle').textContent = musicOn ? '♫ Music On' : '♫ Music Off';
  $('musicToggle').setAttribute('aria-pressed', String(musicOn));
  if (musicOn) { playNote(); melodyTimer = setInterval(playNote,520); }
  else clearInterval(melodyTimer);
});
$('volume').addEventListener('input', e => { volume = Number(e.target.value)/100; });

// Scratch-to-reveal canvas
const scratch = $('scratchCanvas');
const ctx = scratch.getContext('2d');
let drawing = false, scratched = false;
function setupScratch() {
  const rect = scratch.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  scratch.width = Math.max(1,Math.floor(rect.width*dpr));
  scratch.height = Math.max(1,Math.floor(rect.height*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const grad = ctx.createLinearGradient(0,0,rect.width,rect.height);
  grad.addColorStop(0,'#d6a5e9'); grad.addColorStop(.5,'#8760b5'); grad.addColorStop(1,'#e8b7d8');
  ctx.globalCompositeOperation='source-over'; ctx.fillStyle=grad; ctx.fillRect(0,0,rect.width,rect.height);
  ctx.fillStyle='#fff1ff'; ctx.font='600 17px DM Sans, sans-serif'; ctx.textAlign='center';
  ctx.fillText('✨  SCRATCH HERE  ✨',rect.width/2,rect.height/2);
  ctx.font='12px DM Sans, sans-serif'; ctx.fillText('Reveal your New Year wish',rect.width/2,rect.height/2+25);
  ctx.globalCompositeOperation='destination-out'; scratched=false;
}
function scratchAt(e) {
  const r=scratch.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
  ctx.beginPath(); ctx.arc(x,y,22,0,Math.PI*2); ctx.fill();
  if (!scratched) { scratched=true; }
}
scratch.addEventListener('pointerdown',e=>{drawing=true;scratch.setPointerCapture(e.pointerId);scratchAt(e);});
scratch.addEventListener('pointermove',e=>{if(drawing)scratchAt(e);});
scratch.addEventListener('pointerup',()=>drawing=false);
scratch.addEventListener('pointercancel',()=>drawing=false);
function clearScratch(){ctx.clearRect(0,0,scratch.width,scratch.height);}
window.addEventListener('resize',()=>{if(!$('wishScreen').classList.contains('hidden'))setupScratch();});

// Lightweight canvas fireworks
const canvas=$('fireworks'), fx=canvas.getContext('2d'); let particles=[];
function resizeFx(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;fx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}
window.addEventListener('resize',resizeFx); resizeFx();
function burst(x=innerWidth*(.2+Math.random()*.6),y=innerHeight*(.15+Math.random()*.45)){
  const colors=['#ffd6ee','#ffe6a8','#c8b5ff','#ffffff','#ff9bd2'];
  for(let i=0;i<65;i++){const a=Math.PI*2*i/65, speed=1.2+Math.random()*3.6;
    particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:55+Math.random()*25,max:80,color:colors[Math.floor(Math.random()*colors.length)],size:1+Math.random()*2});}
}
function burstMany(){for(let i=0;i<5;i++)setTimeout(()=>burst(),i*280);}
function animate(){
  fx.clearRect(0,0,innerWidth,innerHeight);
  particles=particles.filter(p=>p.life>0);
  for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.vx*=.99;p.life--;
    fx.globalAlpha=Math.max(0,p.life/p.max);fx.fillStyle=p.color;fx.beginPath();fx.arc(p.x,p.y,p.size,0,Math.PI*2);fx.fill();}
  fx.globalAlpha=1;requestAnimationFrame(animate);
}
animate();
setInterval(()=>{if(!document.hidden && Math.random()>.35)burst();},2200);

// Support a natural upward swipe on the year screen.
let touchStartY=0;
$('yearScreen').addEventListener('touchstart',e=>touchStartY=e.changedTouches[0].screenY,{passive:true});
$('yearScreen').addEventListener('touchend',e=>{if(touchStartY-e.changedTouches[0].screenY>55){showScreen('wishScreen');setupScratch();burst();}},{passive:true});
