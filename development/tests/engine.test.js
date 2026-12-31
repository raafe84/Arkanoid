const test=require("node:test");
const assert=require("node:assert/strict");
const E=require("../src/engine.js");
const {Game,layout,WIDTH,HEIGHT,PY,R,BX,BY,DX,BW,BH}=E;
function playing(){const g=new Game();g.action();g.action();return g;}
test("20 original unique levels with breakable blocks",()=>{
 const seen=new Set();for(let n=1;n<=20;n++){let l=layout(n);assert.equal(l.length,60);assert(l.some(x=>x>0));assert(l.every(v=>[-1,0,1,2,3].includes(v)));seen.add(l.join(","));}assert.equal(seen.size,20);
 assert(layout(20).some(x=>x>1));assert(layout(20).some(x=>x===-1));
});
test("start, serve, pause and resume",()=>{const g=new Game();assert.equal(g.status,"ready");g.action();assert.equal(g.status,"serve");g.moveTo(160);assert.equal(g.balls[0].x,160);g.action();assert.equal(g.status,"playing");g.pause();let s=JSON.stringify(g.frame());g.tick(.1);assert.equal(JSON.stringify(g.frame()),s);g.toggle();assert.equal(g.status,"playing");});
test("paddle clamps to both sides",()=>{let g=playing();g.moveTo(-100);assert.equal(g.paddle,g.paddleWidth/2);g.moveTo(9999);assert.equal(g.paddle,WIDTH-g.paddleWidth/2);});
test("ball bounces off both side walls",()=>{let g=playing(),b=g.balls[0];b.x=R+1;b.y=360;b.vx=-350;b.vy=-20;g.step(.01);assert(b.vx>0&&b.x>=R);b.x=WIDTH-R-1;b.vx=350;g.step(.01);assert(b.vx<0&&b.x<=WIDTH-R);});
test("paddle returns descending ball",()=>{let g=playing(),b=g.balls[0];b.x=g.paddle+30;b.y=PY-R-1;b.vx=5;b.vy=350;g.step(.01);assert(b.vy<0);assert(b.vx>0);});
test("brick hit bounces, damages and scores",()=>{let g=playing();g.bricks.fill(0);g.bricks[0]=2;g.bricks[1]=1;let b=g.balls[0];b.x=BX+BW/2;b.y=BY+BH+R+1;b.vx=0;b.vy=-350;g.step(.01);assert.equal(g.bricks[0],1);assert.equal(g.score,10);assert(b.vy>0);b.x=BX+BW/2;b.y=BY+BH+R+1;b.vy=-350;g.step(.01);assert.equal(g.bricks[0],0);assert.equal(g.score,40);});
test("steel obstacle does not disappear or score",()=>{let g=playing();g.bricks[0]=-1;let b=g.balls[0];b.x=BX+BW/2;b.y=BY+BH+R+1;b.vx=0;b.vy=-350;g.step(.01);assert.equal(g.bricks[0],-1);assert.equal(g.score,0);assert(b.vy>0);});
test("losing ball costs life; all lives exhausted ends game",()=>{let g=playing();for(let n=2;n>=0;n--){g.balls=[{x:100,y:HEIGHT+R+2,vx:0,vy:300}];g.step(.01);assert.equal(g.lives,n);assert.equal(g.status,n?"serve":"over");if(n)g.launch();}});
test("cleared level unlocks next without losing score",()=>{let g=playing();g.bricks.fill(0);g.bricks[0]=-1;g.step(.01);assert.equal(g.status,"cleared");assert.equal(g.unlocked,2);let score=g.score;g.action();assert.equal(g.level,2);assert.equal(g.score,score);assert.equal(g.status,"serve");});
test("progress restricts level selection and difficulty increases",()=>{let g=new Game();g.selectLevel(1);assert.equal(g.level,1);g.progress(900,20);g.selectLevel(99);assert.equal(g.level,20);assert.equal(g.best,900);assert(g.speed()>290);assert(g.baseWidth<178);});
test("all bonus types and limits",()=>{let g=playing(),original=g.paddleWidth;g.applyBonus("wide");assert(g.paddleWidth>original);g.wideTime=.001;g.step(.01);assert.equal(g.paddleWidth,original);let v=Math.hypot(g.balls[0].vx,g.balls[0].vy);g.applyBonus("slow");assert(Math.hypot(g.balls[0].vx,g.balls[0].vy)<v);g.applyBonus("multi");g.applyBonus("multi");g.applyBonus("multi");assert.equal(g.balls.length,3);g.applyBonus("life");assert.equal(g.lives,4);g.applyBonus("points");assert.equal(g.score,150);});
test("falling bonus is collected only at paddle",()=>{let g=playing();g.bonuses=[{x:g.paddle,y:PY-1,kind:"points"}];g.step(.01);assert.equal(g.score,150);assert.equal(g.bonuses.length,0);});
test("long simulated game remains finite and bounded",()=>{let g=playing();for(let i=0;i<10000;i++){if(g.status==="serve")g.launch();if(g.status==="cleared"||g.status==="over"||g.status==="won")g.action();if(g.balls.length)g.moveTo(g.balls[0].x);g.tick(.033);assert(g.balls.length<=3);assert(g.bricks.every(v=>[-1,0,1,2,3].includes(v)));assert(g.balls.every(b=>[b.x,b.y,b.vx,b.vy].every(Number.isFinite)));assert(g.score>=0&&g.lives>=0);}});
