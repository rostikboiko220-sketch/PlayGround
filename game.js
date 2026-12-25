const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,DPR=1; function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)} addEventListener('resize',resize);resize();
const TAU=Math.PI*2,keys={},mouse={x:0,y:0,down:false};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault();if(e.key==='Escape'&&state==='playing')pause=!pause});
addEventListener('keyup',e=>keys[e.key.toLowerEqualCase()] = false);
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});addEventListener('mousedown',()=>mouse.down=true);addEventListener('mouseup',()=>mouse.down=false);
let state='weapon',pause=false,room=1,gameTime=0,shake=0,slow=0,particles=[],projectiles=[],effects=[]; 
const weapons={
  blade:{name:'Stygian Blade',sub:'Balanced',color:'#d9ecff',accent:'#71c7ff',cool:0.34,damage:24,speed:0,range:72},
  spear:{name:'Adamant Spear',sub:'Precision',color:'#ffef9a',accent:'#ffb13b',cool:0.7,damage:36,speed:620,range:520},
  fists:{name:'Twin Fists',sub:'Relentless',color:'#ffa8d6',accent:'#ff4d91',cool:0.18,damage:16,speed:0,range:58}
};
let weapon=weapons.blade,player;
function newPlayer(){return{x:W/2,y:H/2,r:18,hp:100,maxHp:100,energy:100,maxEnergy:100,angle:0,inv:0,attack:0,dash:0,dashes:1,fireCd:0,crit:0}};
player=newPlayer();
function arena(){const pad=Math.min(W,H)*.12;return{x:pad,y:pad+38,w:W-pad*2,h:H-pad*2-38}}
let enemies=[],reward=null; 
function spawnWave(){enemies=[];let n=Math.min(3+room,9);for(let i=0;i<n;i++){let edge=i%4,a=arena(),x,y;if(edge===0){x=a.x+70+Math.random()*(a.w-140);y=a.y+55}else if(edge===1){x=a.x+a.w-55;y=a.y+70+Math.random()*(a.h-140)}else if(edge===2){x=a.x+70+Math.random()*(a.w-140);y=a.y+a.h-55}else{x=a.x+55;y=a.y+70+Math.random()*(a.h-140)}let tank=i>0&&i%4===0;enemies.push({x,y,r:tank?22:16,hp:tank?70+room*8:38+room*5,maxHp:tank?70+room*8:38+room*5,speed:tank?42:68+room*2,tank,cd:Math.random(),hit:0,shot:0,phase:Math.random()*6})}}
function chooseWeapon(w){weapon=w;state='playing';room=1;player=newPlayer();spawnWave();}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function angle(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}
function burst(x,y,c,n=12){for(let i=0;i<n;i++){let a=Math.random()*TAU,s=Math.random()*180;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.25+Math.random()*.5,max:.75,c,size:2+Math.random()*4})}}
function damageEnemy(e,v){e.hp-=v;e.hit=.12;burst(e.x,e.y,weapon.accent,5);if(e.hp<=0){burst(e.x,e.y,'#ef7a64',18);e.dead=true}}
function attack(){if(player.fireCd>0)return;player.fireCd=weapon.cool;player.attack=.16;
 if(weapon.spear){let a=angle(player,mouse);projectiles.push({x:player.x+Math.cos(a)*25,y:player.y+Math.sin(a)*25,vx:Math.cos(a)*weapon.speed,vy:Math.sin(a)*weapon.speed,r:5,life:1.1,damage:weapon.damage,pierce:0})}
 else{let a=angle(player,mouse),range=weapon.range,hit=false;for(let e of enemies){if(e.dead)continue;let d=dist(player,e),da=Math.abs(Math.atan2(Math.sin(angle(player,e)-a),Math.cos(angle(player,e)-a)));if(d<range+e.r&&da<(weapon.fists?.65:.9)){let crit=Math.random()<.18;damageEnemy(e,weapon.damage*(crit?1.7:1));if(crit)effects.push({x:e.x,y:e.y-30,text:'CRIT',life:.7,c:'#fff3a6'});hit=true}}effects.push({x:player.x+Math.cos(a)*range*.55,y:player.y+Math.sin(a)*range*.55,a,life:.18,range,weapon:weapon===weapons.fists?'fist':'blade'})}
}
function update(dt){if(state!== 'playing'||pause)return;gameTime+=dt;shake=Math.max(0,shake-dt*20);slow=Math.max(0,slow-dt);player.fireCd-=dt;player.inv=Math.max(0,player.inv-dt);player.attack=Math.max(0,player.attack-dt);player.dash=Math.max(0,player.dash-dt);player.hit=Math.max(0,(player.hit||0)-dt);
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
 if(keys[' ']&&player.dash<=0&&player.dashes>0){player.dash=.18;player.inv=.28;player.dashes=0;player.vx=dx*620;player.vy=dy*620;burst(player.x,player.y,'#70c6ff',8)}
 if(player.dash>0){player.x+=player.vx*dt;player.y+=player.vy*dt}else{let sp=210+(weapon===weapons.fists?18:0);player.x+=dx*sp*dt;player.y+=dy*sp*dt} 
 let aa=arena();player.x=Math.max(aa.x+player.r,Math.min(aa.x+aa.w-player.r,player.x));player.y=Math.max(aa.y+player.r,Math.min(aa.y+aa.h-player.r,player.y));
 if(keys.shift&&player.dashes===0){}
 if(mouse.down)attack();
 for(let p of projectiles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;for(let e of enemies){if(!e.dead&&p.life>0&&dist(p,e)<p.r+e.r){damageEnemy(e,p.damage);p.life=0;shake=4;break}}}
 projectiles=projectiles.filter(p=>p.life>0&&p.x>0&&p.x<W&&p.y>0&&p.y<H);
 for(let e of enemies){if(e.dead)continue;e.hit=Math.max(0,e.hit-dt);e.cd-=dt;e.phase+=dt*2;let a=angle(e,player),d=dist(e,player);if(d>(e.tank?56:52)){e.x+=Math.cos(a)*e.speed*dt;e.y+=Math.sin(a)*e.speed*dt}else if(e.cd<=0&&e.tank){e.cd=1.2;let ba=angle(e,player);projectiles.push({x:e.x,y:e.y,vx:Math.cos(ba)*240,vy:Math.sin(ba)*240,r:7,life:3,damage:12,enemy:true})}
 if(d<e.r+player.r&&player.inv<=0&&player.dash<=0){if(player.hp<=0)return;player.hp-=12;player.inv=1;player.hit=.15;shake=9;burst(player.x,player.y,'#ff5e73',12);if(player.hp<=0){state='dead'}}}
 enemies=enemies.filter(e=>!e.dead);for(let p of projectiles){if(p.enemy&&p.life>0&&dist(p,player)<p.r+player.r&&player.inv<=0){p.life=0;player.hp-=p.damage;player.inv=.8;shake=7;burst(player.x,player.y,'#ff5e73',10);if(player.hp<=0)state='dead'}}
 for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}particles=particles.filter(p=>p.life>0);
 for(let f of effects)f.life-=dt;effects=effects.filter(f=>f.life>0);
 if(enemies.length===0&&state==='playing'){state='reward';reward={choices:threeRewards()}}
}
function threeRewards(){let pool=['+20 Max Health','Healing Surge','Fury — +25% Damage','Mercury Sandals — Speed','Iron Soul — Damage Resist'];return pool.sort(()=>Math.random-.5).slice(0,3)}
function draw(){ctx.clearRect(0,0,W,H);let sx=shake?((Math.random-.5)*shake):0,sy=shake?((Math.random-.5)*shake):0;ctx.save();ctx.translate(sx,sy);
 drawArena(); if(state==='weapon')drawWeaponSelect();else{drawGame();if(state==='reward')drawReward();if(state==='dead')drawDead();if(pause)drawPause()}ctx.restore();requestAnimationFrame(loop)}
function drawArena(){let g=ctx.createRadialGradient(W/2,H/2,40,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'#282137');g.addColorStop(.55,'#171320');g.addColorStop(1,'#080912');ctx.fillStyle=g;ctx.fillRect(-20,-20,W+40,H+40);let a=arena();ctx.fillStyle='#11111a';ctx.beginPath();ctx.roundRect(a.x,a.y,a.w,a.h,34);ctx.fill();ctx.strokeStyle='#46384d';ctx.lineWidth=3;ctx.stroke();ctx.save();ctx.beginPath();ctx.roundRect(a.x,a.y,a.w,a.h,34);ctx.clip();ctx.globalAlpha=.12;ctx.strokeStyle='#8a728a';ctx.lineWidth=1;for(let x=a.x;x<a.x+a.w;x+=48){ctx.beginPath();ctx.moveTo(x,a.y);ctx.lineTo(x,a.y+a.h);ctx.stroke()}for(let y=a.y;y<a.y+a.h;y+=48){ctx.beginPath();ctx.moveTo(a.x,y);ctx.lineTo(a.x+a.w,y);ctx.stroke()}ctx.restore();}
function drawGame(){ctx.textAlign='center';ctx.fillStyle='#efe1b5';ctx.font='700 14px Georgia';ctx.fillText('ROOM '+room+'  ·  '+Math.max(enemies.length,0)+' REMAIN',W/2,60);drawHud();for(let e of enemies)drawEnemy(e);for(let p of projectiles)drawProjectile(p);drawPlayer();for(let p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,TAU);ctx.fill()}ctx.globalAlpha=1;for(let f of effects){ctx.globalAlpha=Math.min(1,f.life*3);ctx.fillStyle=f.c||'#fff';ctx.font='700 18px Georgia';ctx.fillText(f.text||'',f.x,f.y);ctx.globalAlpha=1}}
function drawHud(){let x=28,y=38;ctx.fillStyle='#080910';ctx.beginPath();ctx.roundRect(x,y,210,64,12);ctx.fill();ctx.strokeStyle='#54485a';ctx.stroke();ctx.fillStyle='#d65d68';ctx.fillRect(x+22,y+18,166*(player.hp/player.maxHp),10);ctx.fillStyle='#1d1d26';ctx.fillRect(x+22,y+18,166,10);ctx.fillStyle='#d65d68';ctx.fillRect(x+22,y+18,166*(Math.max(0,player.hp)/player.maxHp),10);ctx.fillStyle='#6a96b2';ctx.fillRect(x+22,y+36,166*(player.dashes>0?1:0),5);ctx.fillStyle='#d7cdb2';ctx.font='14px Georgia';ctx.fillText('ASHPHASE',x+105,y+57)}
function drawPlayer(){ctx.save();ctx.translate(player.x,player.y);if(player.inv>0&&Math.floor(player.inv*15)%2)ctx.globalAlpha=.45;if(player.hit)ctx.scale(1.12,1.12);ctx.rotate(player.dash>0?angle(player,mouse):0);ctx.fillStyle='#191827';ctx.beginPath();ctx.arc(0,0,20,0,TAU);ctx.fill();ctx.fillStyle=weapon.accent;ctx.beginPath();ctx.arc(-7,-5,13,0,TAU);ctx.fill();ctx.fillStyle='#f1d8c3';ctx.beginPath();ctx.arc(-3,-9,8,0,TAU);ctx.fill();ctx.fillStyle='#2a1d28';ctx.beginPath();ctx.moveTo(-11,-13);ctx.lineTo(7,-16);ctx.lineTo(-1,-5);ctx.fill();ctx.restore();}
function drawEnemy(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,e.r*.9,20,7,0,0,TAU);ctx.fill();ctx.fillStyle=e.hit?'#fff4ed':(e.tank?'#9d3e58':'#bf5064');ctx.beginPath();ctx.moveTo(0,-e.r);ctx.lineTo(e.r*.9,-e.r*.15);ctx.lineTo(e.r*.75,e.r*.7);ctx.lineTo(0,e.r);ctx.lineTo(-e.r*.75,e.r*.7);ctx.lineTo(-e.r*.9,-e.r*.15);ctx.closePath();ctx.fill();ctx.fillStyle='#351827';ctx.beginPath();ctx.arc(-e.r*.28,-e.r*.15,e.r*.16,0,TAU);ctx.arc(e.r*.28,-e.r*.15,e.r*.16,0,TAU);ctx.fill();ctx.fillStyle='#ef6d83';ctx.beginPath();ctx.arc(-e.r*.28,-e.r*.15,2,0,TAU);ctx.arc(e.r*.28,-e.r*.15,2,0,TAU);ctx.fill();ctx.fillStyle='#351b25';ctx.fillRect(-20,-e.r-15,40,5);ctx.fillStyle='#eb6e70';ctx.fillRect(-20,-e.r-15,40*(e.hp/e.maxHp),5);ctx.restore()}
function drawProjectile(p){ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle=p.enemy?'#ff8269':weapon.accent;ctx.shadowBlur=12;ctx.shadowColor=ctx.fillStyle;ctx.beginPath();ctx.arc(0,0,p.r,0,TAU);ctx.fill();ctx.restore()}
function drawWeaponSelect(){ctx.fillStyle='#090912';ctx.fillRect(0,0,W,H);let grd=ctx.createRadialGradient(W/2,H*.42,20,W/2,H*.42,Math.max(W,H)*.55);grd.addColorStop(0,'#332844');grd.addColorStop(1,'#090912');ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#cdbb91';ctx.font='18px Georgia';ctx.fillText('CHOOSER OF THE UNDERWORLD',W/2,70);ctx.fillStyle='#f3ead3';ctx.font='700 34px Georgia';ctx.fillText('Choose an Aspect',W/2,112);let cards=[{w:weapons.blade,x:W/2-300,icon:'blade'},{w:weapons.spear,x:W/2,icon:'spear'},{w:weapons.fists,x:W/2+300,icon:'fists'}];if(W<760)cards.forEach((c,i)=>c.x=W/2+(i-1)*Math.min(W*.29,150));let cardW=Math.min(220,W*.26);for(let c of cards){let y=Math.max(H*.28,180);ctx.fillStyle='#171722';ctx.beginPath();ctx.roundRect(c.x-cardW/2,y,cardW,Math.min(330,H*.48),18);ctx.fill();ctx.strokeStyle=c.w.accent;ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle=c.w.accent;ctx.lineWidth=3;ctx.beginPath();if(c.icon==='blade'){ctx.moveTo(c.x-12,y+175);ctx.lineTo(c.x+42,y+85);ctx.lineTo(c.x+48,y+79)}else if(c.icon==='spear'){ctx.moveTo(c.x-38,y+180);ctx.lineTo(c.x+38,y+78)}else{ctx.moveTo(c.x-44,y+165);ctx.lineTo(c.x-4,y+98);ctx.moveTo(c.x+44,y+165);ctx.lineTo(c.x+4,y+98)}ctx.stroke();ctx.fillStyle=c.w.color;ctx.font='700 20px Georgia';ctx.fillText(c.w.name,c.x,y+220);ctx.fillStyle='#aaa0af';ctx.font='15px Georgia';ctx.fillText(c.w.sub,c.x,y+248);ctx.fillStyle='#75657c';ctx.font='13px Georgia';ctx.fillText(c.icon==='blade'?'Swift close-range strikes':c.icon==='spear'?'Ranged piercing throw':'Rapid close-range combo',c.x,y+282)}ctx.fillStyle='#766c7d';ctx.font='13px Georgia';ctx.fillText('WASD / ARROWS · MOUSE · SPACE TO DASH',W/2,H-30);
}
function drawReward(){ctx.fillStyle='rgba(6,6,12,.88)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#d9c997';ctx.font='700 34px Georgia';ctx.fillText('ROOM CLEARED',W/2,90);ctx.fillStyle='#eee5c9';ctx.font='17px Georgia';ctx.fillText('Choose a blessing',W/2,122);let bw=Math.min(240,W*.28);for(let i=0;i<reward.choices.length;i++){let x=W/2+(i-1)*(bw+18),y=H/2-100;ctx.fillStyle='#171722';ctx.beginPath();ctx.roundRect(x-bw/2,y,bw,200,14);ctx.fill();ctx.strokeStyle='#8f7b9c';ctx.stroke();ctx.fillStyle='#efe3b8';ctx.font='700 16px Georgia';ctx.fillText(reward.choices[i],x,y+105)}}
function drawPause(){ctx.fillStyle='rgba(6,6,12,.82)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#eee5c9';ctx.font='700 42px Georgia';ctx.fillText('PAUSED',W/2,H/2)}
function drawDead(){ctx.fillStyle='rgba(8,7,12,.88)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#f05f66';ctx.font='700 44px Georgia';ctx.fillText('FALLEN',W/2,H/2-40);ctx.fillStyle='#d8caa7';ctx.font='18px Georgia';ctx.fillText('The Underworld remembers.',W/2,H/2);ctx.fillStyle='#a896c2';ctx.font='15px Georgia';ctx.fillText('Press R to rise again',W/2,H/2+45)}
canvas.addEventListener('click',e=>{
  let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(state==='weapon'){
    let cards=[{w:weapons.blade,x:W/2-300},{w:weapons.spear,x:W/2},{w:weapons.fists,x:W/2+300}],cw=Math.min(220,W*.26);
    if(W<760)cards.forEach((c,i)=>c.x=W/2+(i-1)*Math.min(W*.29,150));
    for(let c of cards)if(Math.abs(x-c.x)<cw/2&&y>Math.max(H*.28,180)&&y<Math.max(H*.28,180)+Math.min(330,H*.48))chooseWeapon(c.w);
  }else if(state==='reward'){
    let bw=Math.min(240,W*.28);
    for(let i=0;i<reward.choices.length;i++){
      let bx=W/2+(i-1)*(bw+18);
      if(Math.abs(x-bx)<bw/2&&y>H/2-100&&y<H/2+100){
        let text=reward.choices[i];
        if(text.includes('Health')){player.maxHp+=20;player.hp=Math.min(player.maxHp,player.hp+20)}
        if(text.includes('Healing'))player.hp=Math.min(player.maxHp,player.hp+50);
        if(text.includes('Fury'))weapon.damage*=1.25;
        room++;state='playing';player.dashes=1;spawnWave();break;
      }
    }
  }else if(state==='dead'){state='weapon';room=1}
});
addEventListener('keydown',e=>{if(e.key.toLowerCase()=='r'&&state==='dead'){state='weapon';room=1}});
let last=performance.now();function loop(now){let dt=Math.min(.033,(now-last)/1000);last=now;update(dt);draw();}requestAnimationFrame(loop);
