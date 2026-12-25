const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('startBtn');
const scoreEl = document.getElementById('score');
const waveEl = document.getElementById('wave');
const hullEl = document.getElementById('hull');
const statusText = document.getElementById('statusText');
const flashEl = document.getElementById('flash');

const W = canvas.width, H = canvas.height;
let running=false, paused=false, score=0, wave=1, kills=0;
let player, invaders=[], bullets=[], enemyBullets=[], particles=[], buildings=[];
let keys={}, last=0, spawnTimer=0;

function resetGame(){
  score=0; wave=1; kills=0;
  player={x:W/2,y:H-78,w:52,h:26,hull:4,cooldown:0,invincible:0};
  invaders=[]; bullets=[]; enemyBullets=[]; particles=[];
  buildings=[];
  for(let i=0;i<5;i++) buildings.push({x:70+i*205,y:H-54,w:145,h:38-i%2*8,health:3});
  spawnWave(); updateHud();
}
function spawnWave(){
  invaders=[];
  const count=18+Math.min(wave*2,12);
  for(let i=0;i<count;i++){
    const col=i%6, row=Math.floor(i/6);
    invaders.push({x:115+col*145,y:62+row*82,w:62,h:38,dx:(row%2?-.45:.45)*(1+wave*.12),hp:1,phase:i*.8,type:i%3});
  }
  statusText.textContent='WAVE '+String(wave).padStart(2,'0')+' // AIRSPACE HOSTILE';
}
function updateHud(){
  scoreEl.textContent=String(score).padStart(6,'0'); waveEl.textContent=String(wave).padStart(2,'0'); hullEl.textContent=player.hull;
}
function rects(a,b){return a.x-a.w/2<b.x+b.w/2&&a.x+a.w/2>b.x-b.w/2&&a.y-a.h/2<b.y+b.h/2&&a.y+a.h/2>b.y-b.h/2}

function burst(x,y,color,count=12){for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=40+Math.random()*180;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.5+Math.random()*.5,color,size:2+Math.random()*4});}}

function update(dt){
  if(!running||paused)return;
  player.cooldown-=dt; player.invincible-=dt;
  let dir=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
  player.x=Math.max(35,Math.min(W-35,player.x+dir*340*dt));
  if((keys.Space||keys.Fire)&&player.cooldown<=0){bullets.push({x:player.x,y:player.y-30,vx:0,vy:-520,w:5,h:18});player.cooldown=.24;}

  for(const b of bullets)b.y+=b.vy*dt;
  spawnTimer-=dt;
  if(spawnTimer<=0&&invaders.length){
    const shooters=invaders.filter(v=>v.y>40).sort((a,b)=>b.y-a.y).slice(0,Math.min(3,invaders.length));
    const v=shooters[Math.floor(Math.random()*shooters.length)];
    enemyBullets.push({x:v.x,y:v.y+20,vx:(player.x-v.x)*.25,vy:210+wave*12,w:6,h:14});
    spawnTimer=Math.max(.28,1.15-wave*.07)*(0.7+Math.random()*0.7);
  }
  for(const b of enemyBullets){b.x+=b.vx*dt;b.y+=b.vy*dt;}

  let edge=false;
  for(const v of invaders){v.x+=v.dx*dt*35;v.phase+=dt*4;if(v.x>W-55||v.x<55)edge=true;}
  if(edge)for(const v of invaders){v.dx*=-1;v.y+=22;}

  for(let i=bullets.length-1;i>=0;i--)for(let j=invaders.length-1;j>=0;j--)if(rects(bullets[i],invaders[j])){
    burst(invaders[j].x,invaders[j].y,'#b7ed39',14); invaders.splice(j,1);bullets.splice(i,1);score+=150+kills%4*25;kills++;updateHud();break;
  }
  for(let i=enemyBullets.length-1;i>=0;i--){
    const b=enemyBullets[i];
    if(rects(b,player)&&player.invincible<=0){enemyBullets.splice(i,1);player.hull--;player.invincible=1.2;burst(player.x,player.y,'#ff4d3d',20);flashEl.classList.remove('active');void flashEl.offsetWidth;flashEl.classList.add('active');updateHud();if(player.hull<=0)return endGame(false);}
  }
  bullets=bullets.filter(b=>b.y>-30); enemyBullets=enemyBullets.filter(b=>b.y<H+30&&b.x>-30&&b.x<W+30);
  for(const b of enemyBullets)for(const s of buildings)if(s.health>0&&rects(b,{x:s.x+s.w/2,y:s.y-s.h/2,w:s.w,h:s.h})){};
  for(let i=enemyBullets.length-1;i>=0;i--)for(let j=buildings.length-1;j>=0;j--){const s=buildings[j];if(s.health>0&&rects(enemyBullets[i],{x:s.x+s.w/2,y:s.y-s.h/2,w:s.w,h:s.h})){enemyBullets.splice(i,1);s.health--;burst(enemyBullets[i]?.x||s.x,s.y,'#e8d35b',5);break;}}
  for(const v of invaders)if(v.y>H-100)return endGame(false);
  if(!invaders.length){wave++;score+=500;updateHud();if(wave>5)return endGame(true);spawnWave();}
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt;p.life-=dt;} particles=particles.filter(p=>p.life>0);
}

function drawBackground(){
  ctx.fillStyle='#09131b';ctx.fillRect(0,0,W,H);
  const grd=ctx.createLinearGradient(0,0,0,H);grd.addColorStop(0,'rgba(29,57,65,.38)');grd.addColorStop(.55,'rgba(9,19,27,0)');grd.addColorStop(1,'rgba(5,12,11,.8)');ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(105,145,139,.08)';ctx.lineWidth=1;
  for(let x=0;x<W;x+=60){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
  for(let y=0;y<H;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  ctx.fillStyle='#b9c1aa';
  for(let i=0;i<44;i++){const x=(i*173+37)%W,y=(i*67+19)%H;ctx.globalAlpha=.2+(i%4)*.12;ctx.fillRect(x,y,i%5===0?2:1,i%5===0?2:1);}ctx.globalAlpha=1;
  ctx.fillStyle='#26332f';ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=24){ctx.lineTo(x,H-72-Math.sin(x*.021)*12-Math.random()*2)}ctx.lineTo(W,H);ctx.fill();
}
function drawBuilding(s){if(s.health<=0)return;ctx.fillStyle='#26343a';ctx.fillRect(s.x,s.y-s.h,s.w,s.h);ctx.fillStyle='#162226';for(let y=s.y-s.h+8;y<s.y-5;y+=12)for(let x=s.x+10;x<s.x+s.w-8;x+=20)ctx.fillRect(x,y,8,5);ctx.fillStyle='#b7ed39';ctx.globalAlpha=.25;s.health<3&&ctx.fillRect(s.x+s.w*.2,s.y-s.h,6,s.h);ctx.globalAlpha=1;}
function drawPlayer(){const p=player;if(p.invincible>0&&Math.floor(p.invincible*10)%2)return;ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#b7ed39';ctx.beginPath();ctx.moveTo(0,-27);ctx.lineTo(18,-8);ctx.lineTo(30,12);ctx.lineTo(12,12);ctx.lineTo(8,22);ctx.lineTo(-8,22);ctx.lineTo(-12,12);ctx.lineTo(-30,12);ctx.lineTo(-18,-8);ctx.closePath();ctx.fill();ctx.fillStyle='#182016';ctx.fillRect(-8,-12,16,14);ctx.fillStyle='#eaffad';ctx.fillRect(-3,-24,6,8);ctx.restore();}
function drawInvader(v){ctx.save();ctx.translate(v.x,v.y);const bob=Math.sin(v.phase)*3;ctx.translate(0,bob);ctx.fillStyle='#d9ff72';const t=v.type;ctx.fillRect(-17,-13,34,26);ctx.fillRect(-24,-7,48,14);ctx.clearRect(-10,-7,6,5);ctx.clearRect(4,-7,6,5);ctx.fillStyle='#09131b';ctx.fillRect(-8,-8,5,5);ctx.fillRect(3,-8,5,5);ctx.fillStyle='#d9ff72';ctx.fillRect(-28,10,10,8);ctx.fillRect(18,10,10,8);if(t===1){ctx.fillRect(-10,-20,20,7)}else if(t===2){ctx.fillRect(-4,-24,8,12)}ctx.restore();}
function draw(){drawBackground();for(const s of buildings)drawBuilding(s);for(const v of invaders)drawInvader(v);drawPlayer();ctx.fillStyle='#eaffad';for(const b of bullets){ctx.fillRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h);ctx.globalAlpha=.25;ctx.fillRect(b.x-b.w*2,b.y,b.w*4,b.h*1.5);ctx.globalAlpha=1;}ctx.fillStyle='#ffb52e';for(const b of enemyBullets){ctx.fillRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h);ctx.fillStyle='#ff4d3d';ctx.fillRect(b.x-2,b.y+b.h/2,4,5);ctx.fillStyle='#ffb52e';}for(const p of particles){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size);}ctx.globalAlpha=1;}

function endGame(won){running=false;overlay.classList.add('visible');document.getElementById('title').innerHTML=won?'PLANET<br><em>CONQUERED</em>':'INVASION<br><em>FAILED</em>';document.getElementById('subtitle').textContent=won?`Sector secured. Final score: ${String(score).padStart(6,'0')}.`:`The human defenses held. Final score: ${String(score).padStart(6,'0')}.`;startBtn.innerHTML='REDEPLOY <span>→</span>';statusText.textContent=won?'SECTOR SECURED':'SIGNAL LOST';}
function start(){resetGame();running=true;overlay.classList.remove('visible');statusText.textContent='WAVE 01 // DESCENT ACTIVE';}
startBtn.addEventListener('click',start);
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowLeft','ArrowRight','Space'].includes(e.code))e.prevent.preventDefault?.();});
window.addEventListener('keyup',e=>keys[e.code]=false);
function bindTouch(id,code){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true});el.addEventListener('pointerup',e=>{e.preventDefault();keys[code]=false});el.addEventListener('pointercancel',()=>keys[code]=false);el.addEventListener('pointerleave',()=>keys[code]=false)}bindTouch('leftBtn','ArrowLeft');bindTouch('rightBtn','ArrowRight');bindTouch('fireBtn','Space');
resetGame();draw();
function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
