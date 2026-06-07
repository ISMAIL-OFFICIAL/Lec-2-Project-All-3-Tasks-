const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let snake, food, enemies, particles;
let dx=1, dy=0;
let score=0, level=1;
let best = localStorage.getItem("best") || 0;

document.getElementById("best").innerText = best;

const grid = 20;
const size = canvas.width / grid;

let loop;
let speed = 120;

/* ---------- AUDIO ---------- */
function beep(freq){
  let c = new AudioContext();
  let o = c.createOscillator();
  let g = c.createGain();
  o.connect(g); g.connect(c.destination);
  o.frequency.value=freq;
  o.start();
  g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+0.2);
}

/* ---------- INIT ---------- */
function init(){
  snake=[{x:10,y:10}];
  food=random();
  enemies=createEnemies();
  particles=[];
  score=0;
  level=1;
}

/* ---------- FOOD ---------- */
function random(){
  return {
    x:Math.floor(Math.random()*grid),
    y:Math.floor(Math.random()*grid)
  };
}

/* ---------- ENEMIES ---------- */
function createEnemies(){
  return Array.from({length:level},()=>({
    x:Math.random()*grid|0,
    y:Math.random()*grid|0,
    dx:1,dy:0
  }));
}

function moveEnemies(){
  enemies.forEach(e=>{
    if(Math.random()<0.3){
      let dirs=[[1,0],[-1,0],[0,1],[0,-1]];
      let d=dirs[Math.random()*4|0];
      e.dx=d[0]; e.dy=d[1];
    }
    e.x=(e.x+e.dx+grid)%grid;
    e.y=(e.y+e.dy+grid)%grid;
  });
}

/* ---------- PARTICLES ---------- */
function boom(x,y){
  for(let i=0;i<10;i++){
    particles.push({
      x,y,
      vx:(Math.random()-0.5)*2,
      vy:(Math.random()-0.5)*2,
      life:20
    });
  }
}

/* ---------- MOVE ---------- */
function move(){
  let h={x:snake[0].x+dx,y:snake[0].y+dy};

  if(h.x<0||h.y<0||h.x>=grid||h.y>=grid) return end();

  snake.unshift(h);

  // self collision
  for(let i=1;i<snake.length;i++){
    if(h.x===snake[i].x && h.y===snake[i].y) return end();
  }

  // enemy collision
  enemies.forEach(e=>{
    if(e.x===h.x && e.y===h.y) end();
  });

  if(h.x===food.x && h.y===food.y){
    score+=10;
    beep(600);
    boom(h.x,h.y);
    food=random();

    if(score%50===0) levelUp();
  }else snake.pop();
}

/* ---------- LEVEL ---------- */
function levelUp(){
  level++;
  enemies=createEnemies();
  speed=Math.max(50,speed-10);
  clearInterval(loop);
  loop=setInterval(game,speed);
}

/* ---------- DRAW ---------- */
function draw(){
  ctx.clearRect(0,0,600,600);

  // food
  ctx.fillStyle="yellow";
  ctx.fillRect(food.x*size,food.y*size,size,size);

  // snake
  snake.forEach((s,i)=>{
    ctx.beginPath();
    ctx.fillStyle=i===0?"#00ffcc":"#00aa88";
    ctx.shadowBlur=10;
    ctx.shadowColor="#00ffcc";
    ctx.arc(s.x*size+10,s.y*size+10,8,0,Math.PI*2);
    ctx.fill();
  });

  // enemies
  ctx.fillStyle="red";
  enemies.forEach(e=>{
    ctx.fillRect(e.x*size,e.y*size,size,size);
  });

  // particles
  particles.forEach(p=>{
    ctx.fillStyle="white";
    ctx.fillRect(p.x*size,p.y*size,3,3);
    p.x+=p.vx;p.y+=p.vy;p.life--;
  });
  particles=particles.filter(p=>p.life>0);
}

/* ---------- GAME LOOP ---------- */
function game(){
  moveEnemies();
  move();
  draw();
  document.getElementById("score").innerText=score;
  document.getElementById("level").innerText=level;
}

/* ---------- CONTROL ---------- */
document.addEventListener("keydown",e=>{
  if(e.key==="w"||e.key==="ArrowUp") if(dy!==1){dx=0;dy=-1;}
  if(e.key==="s"||e.key==="ArrowDown") if(dy!==-1){dx=0;dy=1;}
  if(e.key==="a"||e.key==="ArrowLeft") if(dx!==1){dx=-1;dy=0;}
  if(e.key==="d"||e.key==="ArrowRight") if(dx!==-1){dx=1;dy=0;}
});

function dir(x,y){dx=x;dy=y;}

/* ---------- STATES ---------- */
function startGame(){
  document.getElementById("overlay").classList.add("hidden");
  document.getElementById("end").classList.add("hidden");

  init();
  clearInterval(loop);
  loop=setInterval(game,speed);
}

function end(){
  clearInterval(loop);

  if(score>best){
    best=score;
    localStorage.setItem("best",best);
  }

  document.getElementById("best").innerText=best;
  document.getElementById("endText").innerText="Game Over Score: "+score;
  document.getElementById("end").classList.remove("hidden");
}