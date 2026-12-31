/* Arkanoid: original brick-breaking game engine; ES5 for Qt Quick 2.0. */
var WIDTH=716, HEIGHT=680, COLS=10, ROWS=6, MAX_LEVEL=20;
var BX=16, BY=32, DX=69, DY=34, BW=63, BH=27;
var R=10, PY=626, PH=24, STEP=1/120;
var COLORS=["#ef8c94","#f9bf69","#75ddcb","#76aef8","#9fa6ff","#43b9ca"];
var BONUS=["wide","slow","multi","life","points"];
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function layout(level) {
    level=clamp(Math.floor(level),1,MAX_LEVEL);
    var out=[], style=(level-1)%5, tier=Math.floor((level-1)/5);
    for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){
        var on=style===0 ? r<3+tier : style===1 ? r<=Math.min(c,9-c)+tier :
            style===2 ? (r+c+level)%3!==0 && r<4+tier :
            style===3 ? (r===0||r===2||c===1||c===8||(r+c)%2===0)&&r<4+tier :
            (r<2||Math.abs(c-4.5)+r<=5+tier||r===5&&c%3===0);
        // Sparse steel islands, never a solid barrier. The lowest row has no steel.
        var steel=on&&level>=11&&r>=1&&r<=3&&c>=1&&c<=8&&(r*11+c*7+level)%17===0;
        var hp=!on?0:steel?-1:(level>=6&&((c*3+r+level)%5===0)?2:1);
        if(hp===2&&level>=16&&(r+c)%2===0)hp=3;
        out.push(hp);
    }
    // A level-specific breakable marker guarantees a distinct layout and reachable target.
    out[50+(level-1)%10]=1+(level>10?1:0);
    return out;
}
function Game(){
    this.best=0; this.unlocked=1; this.level=1; this.score=0; this.lives=3;
    this.status="ready"; this.paddle=WIDTH/2; this.baseWidth=178; this.paddleWidth=178;
    this.wideTime=0; this.bricks=layout(1); this.balls=[]; this.bonuses=[]; this.hits=0;
    this.accum=0; this.notice=""; this.noticeTime=0;
    this.serveBall();
}
Game.prototype.progress=function(best,unlocked){
    this.best=Math.max(0,Number(best)||0);
    this.unlocked=clamp(Math.floor(Number(unlocked)||1),1,MAX_LEVEL);
};
Game.prototype.speed=function(){return Math.min(560,290+(this.level-1)*12);};
Game.prototype.serveBall=function(){
    this.balls=[{x:this.paddle,y:PY-R-2,vx:0,vy:0}]; this.bonuses=[]; this.accum=0;
};
Game.prototype.startLevel=function(level,reset){
    level=clamp(Math.floor(Number(level)||1),1,this.unlocked);
    if(reset){this.score=0;this.lives=3;}
    this.level=level;this.bricks=layout(level);this.hits=0;this.notice="";this.noticeTime=0;
    this.baseWidth=Math.max(102,178-(level-1)*4);this.paddleWidth=this.baseWidth;
    this.paddle=WIDTH/2;this.wideTime=0;this.status="serve";this.serveBall();
};
Game.prototype.launch=function(){
    if(this.status!=="serve")return false;
    var b=this.balls[0],s=this.speed(); b.vx=s*.42;b.vy=-Math.sqrt(s*s-b.vx*b.vx);
    this.status="playing";return true;
};
Game.prototype.action=function(){
    if(this.status==="ready"||this.status==="over"||this.status==="won"){this.startLevel(this.level,true);return;}
    if(this.status==="cleared"){this.startLevel(this.level+1,false);return;}
    if(this.status==="serve")this.launch();
    else if(this.status==="paused"){this.status="playing";this.accum=0;}
};
Game.prototype.pause=function(){if(this.status==="playing"){this.status="paused";this.accum=0;}};
Game.prototype.toggle=function(){if(this.status==="playing")this.pause();else if(this.status==="paused")this.action();};
Game.prototype.selectLevel=function(delta){
    if(this.status!=="ready"&&this.status!=="won"&&this.status!=="over")return;
    this.level=clamp(this.level+delta,1,this.unlocked);this.bricks=layout(this.level);
    this.baseWidth=Math.max(102,178-(this.level-1)*4);this.paddleWidth=this.baseWidth;
    this.paddle=WIDTH/2;this.serveBall();
};
Game.prototype.moveTo=function(x){
    if(this.status!=="playing"&&this.status!=="serve")return;
    this.paddle=clamp(x,this.paddleWidth/2,WIDTH-this.paddleWidth/2);
    if(this.status==="serve")this.balls[0].x=this.paddle;
};
Game.prototype.move=function(dx){this.moveTo(this.paddle+dx);};
Game.prototype.points=function(n){this.score+=n;this.best=Math.max(this.best,this.score);};
Game.prototype.applyBonus=function(kind){
    if(kind==="wide"){this.paddleWidth=Math.min(245,this.baseWidth+60);this.wideTime=12;this.moveTo(this.paddle);this.notice="Większa paletka";}
    else if(kind==="slow"){for(var i=0;i<this.balls.length;i++){var ball=this.balls[i],v=Math.sqrt(ball.vx*ball.vx+ball.vy*ball.vy);var factor=v>0?Math.min(1,Math.max(180/v,.76)):1;ball.vx*=factor;ball.vy*=factor;}this.notice="Wolniejsza piłka";}
    else if(kind==="multi"){
        if(this.balls.length&&this.balls.length<3){
            var b=this.balls[0],s=Math.max(185,Math.sqrt(b.vx*b.vx+b.vy*b.vy));
            this.balls.push({x:b.x,y:b.y,vx:-s*.65,vy:-s*.76});
        }
        this.notice="Dodatkowa piłka";
    } else if(kind==="life"){this.lives=Math.min(9,this.lives+1);this.notice="Dodatkowe życie";}
    else if(kind==="points"){this.points(150);this.notice="+150 punktów";}
    this.noticeTime=2;
};
Game.prototype.hit=function(i){
    if(this.bricks[i]<0)return;
    this.bricks[i]--;this.points(this.bricks[i]===0?30:10);
    if(this.bricks[i]===0){
        this.hits++;
        if(this.hits%6===0&&this.bonuses.length<6){
            var kind=BONUS[(Math.floor(this.hits/6)+this.level-2)%BONUS.length];
            this.bonuses.push({x:BX+(i%COLS)*DX+BW/2,y:BY+Math.floor(i/COLS)*DY+BH/2,kind:kind});
        }
    }
};
Game.prototype.remaining=function(){var n=0;for(var i=0;i<this.bricks.length;i++)if(this.bricks[i]>0)n++;return n;};
Game.prototype.stepBall=function(b,d){
    var ox=b.x,oy=b.y;b.x+=b.vx*d;b.y+=b.vy*d;
    if(b.x<R){b.x=R;b.vx=Math.abs(b.vx);}
    if(b.x>WIDTH-R){b.x=WIDTH-R;b.vx=-Math.abs(b.vx);}
    if(b.y<R){b.y=R;b.vy=Math.abs(b.vy);}
    if(b.vy>0&&oy+R<=PY&&b.y+R>=PY&&Math.abs(b.x-this.paddle)<=this.paddleWidth/2+R){
        var off=clamp((b.x-this.paddle)/(this.paddleWidth/2),-1,1);
        var speed=Math.min(560,Math.max(180,Math.sqrt(b.vx*b.vx+b.vy*b.vy)*1.012));
        b.vx=off*speed*.84;if(Math.abs(b.vx)<34)b.vx=(b.vx<0?-1:1)*34;
        b.vy=-Math.sqrt(speed*speed-b.vx*b.vx);b.y=PY-R-.1;
    }
    if(b.y>HEIGHT+R)return false;
    for(var i=0;i<this.bricks.length;i++){
        if(this.bricks[i]===0)continue;
        var x=BX+(i%COLS)*DX,y=BY+Math.floor(i/COLS)*DY;
        var nx=clamp(b.x,x,x+BW),ny=clamp(b.y,y,y+BH);
        if((b.x-nx)*(b.x-nx)+(b.y-ny)*(b.y-ny)>R*R)continue;
        // Move clear before reflecting, preventing repeated damage while overlapping.
        var left=ox<=x-R,right=ox>=x+BW+R,top=oy<=y-R,bottom=oy>=y+BH+R;
        if(left&&b.vx>0){b.x=x-R-.1;b.vx=-Math.abs(b.vx);}
        else if(right&&b.vx<0){b.x=x+BW+R+.1;b.vx=Math.abs(b.vx);}
        else if(top&&b.vy>0){b.y=y-R-.1;b.vy=-Math.abs(b.vy);}
        else if(bottom&&b.vy<0){b.y=y+BH+R+.1;b.vy=Math.abs(b.vy);}
        else {
            var a=[Math.abs(b.x-(x-R)),Math.abs(b.x-(x+BW+R)),Math.abs(b.y-(y-R)),Math.abs(b.y-(y+BH+R))];
            var k=0;for(var j=1;j<4;j++)if(a[j]<a[k])k=j;
            if(k===0){b.x=x-R-.1;b.vx=-Math.abs(b.vx);}else if(k===1){b.x=x+BW+R+.1;b.vx=Math.abs(b.vx);}
            else if(k===2){b.y=y-R-.1;b.vy=-Math.abs(b.vy);}else{b.y=y+BH+R+.1;b.vy=Math.abs(b.vy);}
        }
        this.hit(i);break;
    }
    return true;
};
Game.prototype.step=function(d){
    if(this.wideTime>0){this.wideTime-=d;if(this.wideTime<=0){this.paddleWidth=this.baseWidth;this.moveTo(this.paddle);}}
    if(this.noticeTime>0){this.noticeTime-=d;if(this.noticeTime<=0)this.notice="";}
    for(var i=this.balls.length-1;i>=0;i--)if(!this.stepBall(this.balls[i],d))this.balls.splice(i,1);
    if(this.remaining()===0){
        this.points(200);this.unlocked=Math.min(MAX_LEVEL,Math.max(this.unlocked,this.level+1));
        this.status=this.level===MAX_LEVEL?"won":"cleared";this.bonuses=[];return;
    }
    if(!this.balls.length){
        this.lives--;this.paddleWidth=this.baseWidth;this.wideTime=0;
        if(this.lives<=0){this.status="over";this.bonuses=[];}
        else{this.status="serve";this.serveBall();}return;
    }
    for(var j=this.bonuses.length-1;j>=0;j--){
        var p=this.bonuses[j],old=p.y;p.y+=165*d;
        if(old<=PY&&p.y>=PY&&Math.abs(p.x-this.paddle)<this.paddleWidth/2+15){this.applyBonus(p.kind);this.bonuses.splice(j,1);}
        else if(p.y>HEIGHT+20)this.bonuses.splice(j,1);
    }
};
Game.prototype.tick=function(dt){
    if(this.status!=="playing")return;
    this.accum+=clamp(Number(dt)||0,0,.1);
    while(this.accum>=STEP&&this.status==="playing"){this.accum-=STEP;this.step(STEP);}
};
Game.prototype.frame=function(){
    return {level:this.level,unlocked:this.unlocked,score:this.score,best:this.best,lives:this.lives,status:this.status,
        bricks:this.bricks.slice(),paddle:this.paddle,paddleWidth:this.paddleWidth,notice:this.notice,
        balls:this.balls.map(function(b){return {x:b.x,y:b.y};}),
        bonuses:this.bonuses.map(function(b){return {x:b.x,y:b.y,kind:b.kind};})};
};
if(typeof module!=="undefined")module.exports={Game:Game,layout:layout,MAX_LEVEL:MAX_LEVEL,WIDTH:WIDTH,HEIGHT:HEIGHT,PY:PY,R:R,BX:BX,BY:BY,DX:DX,DY:DY,BW:BW,BH:BH};
