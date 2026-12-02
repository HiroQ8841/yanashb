// Botanical coordinates are shared by the stems, blossoms and pointer effects.
const clamp = v => Math.max(0, Math.min(1, v));
const smooth = v => { const t = clamp(v); return t*t*(3-2*t); };
const tau = Math.PI*2;
function seeded(seed) {
  return () => ((seed = (1664525*seed+1013904223) >>> 0) / 4294967296);
}
// Each petal is a curled surface. Paint from the back of the flower forward.
function blossom(scent, seed, facing) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=256;
  const c=tile.getContext('2d'), rand=seeded(seed);
  c.translate(128,130);c.scale(1.8,1.8);
  const lily=scent.flower==='lily', rose=scent.flower==='rose';
  const rings=lily?[3,3]:rose?[6,7,6,6,5,4]:[11,12,12,11,10,8];
  const petals=[];
  const pitch=.69+.38*Math.cos(facing), sp=Math.sin(pitch), cp=Math.cos(pitch);
  const project=(x,y,z)=>[x,y*cp+z*sp,z*cp-y*sp];
  const offset=rand()*tau;
  rings.forEach((count,k)=>{
    const ring=k/(rings.length-1);
    for(let i=0;i<count;i++){
      const a=i*tau/count+k*.69+facing+offset+rand()*.21;
      const radius=(lily?58-k*8:54-39*ring)*(.9+.19*rand());
      const width=radius*(lily?.25:rose?.81:.59);
      const lift=lily?14:11+19*ring, phase=rand()*tau;
      const ca=Math.cos(a),sa=Math.sin(a);
      function pt(t,s){
        const belly=lily?Math.pow(Math.max(0,Math.sin(Math.PI*t)),.87):Math.sin(Math.PI*t*.83);
        const across=s*width*belly+(rose?width*t*t*.42:0);
        const radial=radius*(.07+.93*t)-(s*s*radius*(lily?.03:.24))*t;
        const ripple=Math.sin(phase+s*(rose?3:7))*t*t*(lily?.9:rose?1.8:3.3);
        const height=lift*t+(lily?19:9)*Math.sin(t*Math.PI)-5*s*s*belly+ripple;
        return project(ca*radial-sa*across,-height,sa*radial+ca*across);
      }
      const tip=s=>pt(lily?1-.23*s*s:1,s);
      petals.push({depth:pt(.61,0)[2],draw(){
        const root=pt(0,0), edge=tip(0), left=tip(-1), right=tip(1);
        c.beginPath();c.moveTo(...root.slice(0,2));
        c.bezierCurveTo(...pt(.28,-1).slice(0,2),...pt(.66,-1.15).slice(0,2),left[0],left[1]);
        for(let j=1;j<=20;j++){const v=tip(j/10-1);c.lineTo(v[0],v[1]);}
        c.bezierCurveTo(...pt(.65,1.15).slice(0,2),...pt(.26,.9).slice(0,2),root[0],root[1]);
        const g=c.createLinearGradient(root[0],root[1],edge[0]+.01,edge[1]);
        const light=.5+.5*Math.cos(a+1);
        g.addColorStop(0,lily?'#667982':rose?'#470e21':'#9b536d');
        g.addColorStop(.52,lily?'#acbdc7':rose?'#a3193f':'#e59db0');
        g.addColorStop(.87,lily?'#dce4e7':rose?(light>.49?'#d9445e':'#b82747'):'#f5c1cb');
        g.addColorStop(1,lily?'#fff9e9':rose?'#f48b92':'#ffe6e3');
        c.fillStyle=g;c.fill();
        c.save();c.clip();c.lineWidth=.42;c.strokeStyle=lily?'#6c748166':'#fff2e32d';
        for(let v=-3;v<=3;v++){
          const mid=pt(.54,v*.21),end=tip(v*.24);
          c.beginPath();c.moveTo(root[0],root[1]);c.quadraticCurveTo(mid[0],mid[1],end[0],end[1]);c.stroke();
        }
        if(lily){
          c.fillStyle='#885c529c';
          for(let j=0;j<21;j++){
            const p=pt(.25+rand()*.41,(rand()-.5)*1.3);
            c.beginPath();c.ellipse(p[0],p[1],.48,.76,a,0,tau);c.fill();
          }
        }
        c.restore();c.beginPath();c.moveTo(left[0],left[1]);
        for(let j=1;j<=20;j++){const v=tip(j/10-1);c.lineTo(v[0],v[1]);}
        c.strokeStyle=lily?'#fdffffb0':rose?'#ffbfbb92':'#ffe6dfbb';c.lineWidth=.79;c.stroke();
      }});
    }
  });
  const center=project(0,-(lily?5:18),0);
  petals.push({depth:center[2]+2,draw(){
    for(let j=0;j<(lily?7:26);j++){
      const a=j*2.4+facing,r=lily?12:Math.sqrt(j)*1.1;
      const p=project(r*Math.cos(a),lily?-19:-20,r*Math.sin(a));
      if(lily){c.beginPath();c.moveTo(center[0],center[1]);c.lineTo(p[0],p[1]);c.strokeStyle='#eee0b9';c.lineWidth=1;c.stroke();}
      c.fillStyle=lily?'#c89560':'#edb282';c.beginPath();c.ellipse(p[0],p[1],lily?2.5:.85,lily?1:.6,a,0,tau);c.fill();
    }
  }});
  petals.sort((a,b)=>a.depth-b.depth).forEach(p=>p.draw());
  return tile;
}
// Render the small botanical details once, then sway each spray as one layer.
function noteSpray(flower, side, tall, seed) {
  const tile=document.createElement('canvas');
  tile.width=380; tile.height=760;
  const c=tile.getContext('2d'), rand=seeded(seed);
  c.scale(2,2); c.translate(side<0?183:7,352); c.scale(side,1);
  const powder=flower==='peony', vanilla=flower==='rose';
  const length=tall?316:218, width=tall?68:143;
  const stem=powder?'#8b987c':vanilla?'#91825a':'#a18470';
  function stroke(x,y,cx,cy,endX,endY,ink,weight){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,endX,endY);
    c.strokeStyle=ink;c.lineWidth=weight;c.stroke();
  }
  function dot(x,y,r,ink){
    c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function detail(x,y,size){
    c.save();c.translate(x,y);c.rotate(rand()*1.1-.55);c.scale(size,size);
    if(powder){
      // Airy clusters of tiny florets dusted with pollen.
      for(let j=0;j<8;j++){
        const a=j*2.40, r=2+Math.sqrt(j)*1.7, px=Math.cos(a)*r, py=Math.sin(a)*r;
        stroke(0,3,px*.4,py*.6,px,py,'#afa58b',.45);
        for(let k=0;k<4;k++)dot(px+Math.cos(k*1.57)*.93,py+Math.sin(k*1.57)*.93,1.12,k%2?'#dfbac1':'#fff0e2');
        dot(px,py,.6,'#ca965f');
      }
    }else if(vanilla){
      // Five pale tepals and a curled, golden vanilla-orchid lip.
      for(let j=0;j<5;j++){
        c.save();c.rotate(j*tau/5);
        c.beginPath();c.moveTo(0,1);c.bezierCurveTo(-5,-4,-3,-10,0,-13);c.bezierCurveTo(4,-9,4,-3,0,1);
        c.fillStyle=j%2?'#c9b687':'#f5e1b1';c.fill();stroke(0,0,-.5,-5,0,-10,'#96885c',.45);c.restore();
      }
      c.fillStyle='#e4ac68';c.beginPath();c.ellipse(0,2.3,3.5,4.5,.1,0,tau);c.fill();dot(0,1.1,1.6,'#87542e');
    }else{
      // Star anise follicles, each enclosing a polished seed.
      for(let j=0;j<8;j++){
        c.save();c.rotate(j*tau/8);
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-3,-3,-2.7,-7,.6,-10);c.quadraticCurveTo(4,-3,0,0);
        c.fillStyle='#956747';c.fill();c.strokeStyle='#e7bb82';c.lineWidth=.65;c.stroke();
        c.fillStyle='#483329';c.beginPath();c.ellipse(0,-4.2,1.1,2.6,0,0,tau);c.fill();dot(-.3,-4.7,.65,'#f1c684');c.restore();
      }
    }
    c.restore();
  }
  const point=u=>({x:width*(.16*u+.84*u*u),y:-length*u});
  stroke(0,0,width*.08,-length*.5,width,-length,stem,powder?.95:1.65);
  for(let i=0;i<11;i++){
    const u=.27+i*.064, p=point(u), dir=i%2?1:-1;
    const span=(12+17*Math.sin(u*Math.PI))*dir, rise=18+rand()*21;
    const x=p.x+span, y=p.y-rise;
    stroke(p.x,p.y,p.x+span*.72,p.y-rise*.32,x,y,stem,.78);
    if(powder||i%3===1)detail(x,y,.49+rand()*.47);
    if(powder){
      detail(x-span*.33,y+5,.43);detail(x+4,y-4,.49);
    }else if(vanilla){
      if(i%3===0){
        stroke(x,y,x-5,y+10,x+1,y+23,'#976845',2.4);
        stroke(x+1,y,x-2,y+11,x+1,y+21,'#deb688',.55);
      }
    }else{
      stroke(x,y,x-6,y-7,x-4,y-14,stem,.66);
      stroke(x,y+3,x+5,y-1,x+8,y-8,stem,.66);
    }
  }
  detail(width,-length,.65);
  // Fine spun-sugar strands and resin beads catch light among the stems.
  for(let j=0;j<3;j++){
    const u=.35+j*.18,p=point(u);
    if(vanilla){dot(p.x+3,p.y+2,2.4,'#965626');dot(p.x+2.5,p.y+1.3,.9,'#ffd694');}
    else {
      c.beginPath();c.moveTo(p.x,p.y);c.bezierCurveTo(p.x+23,p.y-15,p.x-15,p.y-23,p.x+7,p.y-35);
      c.strokeStyle='#dcaa7499';c.lineWidth=.85;c.stroke();
    }
  }
  return tile;
}
const arrangements = {
  peony:[[-87,-107,.65,-.58],[34,-119,.87,.25],[110,-76,.57,.52],[-109,-35,.72,-.43],[60,-24,.87,.36],[-30,-59,1.03,-.16],[-37,9,.51,-.51]],
  rose:[[-54,-127,.59,-.37],[68,-85,.77,.41],[114,-38,.49,.59],[-99,-60,.66,-.53],[39,6,.72,.28],[-9,-66,1.06,-.23],[-59,-7,.63,-.41]],
  lily:[[-64,-125,.65,-.41],[45,-137,.75,.36],[116,-73,.65,.54],[-112,-39,.73,-.71],[58,-19,.92,.28],[-20,-65,1.04,-.14],[-42,9,.57,-.58]]
};
class Bouquet {
  constructor(canvas){
    this.canvas=canvas;this.c=canvas.getContext('2d');this.sparks=[];
    this.pref=matchMedia('(prefers-reduced-motion: reduce)');
    this.pref.addEventListener('change',()=>this.start(this.scent));
    new ResizeObserver(()=>this.draw(performance.now())).observe(canvas);
    this.angle=0;this.velocity=0;this.gesture=null;
    this.cache=new Map();
    canvas.addEventListener('pointerdown',e=>{
      if(this.gesture||e.button!==0)return;
      this.velocity=0;this.gesture={id:e.pointerId,start:e.clientX,last:e.clientX,time:e.timeStamp,moved:false};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      const g=this.gesture;
      if(!g||g.id!==e.pointerId)return;
      if(!g.moved&&Math.abs(e.clientX-g.start)<4)return;
      g.moved=true;
      const delta=(e.clientX-g.last)*tau/Math.max(240,canvas.clientWidth*.95);
      this.angle+=delta;this.velocity=Math.max(-4,Math.min(4,delta*1000/Math.max(8,e.timeStamp-g.time)));
      g.last=e.clientX;g.time=e.timeStamp;
      if(this.pref.matches)this.draw(performance.now());
    });
    const finish=e=>{
      const g=this.gesture;if(!g||g.id!==e.pointerId)return;
      this.gesture=null;
      if(e.type==='pointerup'&&!g.moved)this.tap(e);
      if(this.pref.matches||e.type!=='pointerup'||e.timeStamp-g.time>90)this.velocity=0;
    };
    for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finish);
    canvas.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
      e.preventDefault();this.velocity=0;
      this.angle=e.key==='Home'?0:this.angle+(e.key==='ArrowRight'?1:-1)*Math.PI/12;
      this.draw(performance.now());
    });

  }
  start(scent){
    this.scent=scent;this.startTime=performance.now();this.sparks=[];this.hit=null;
    this.angle=0;this.velocity=0;this.gesture=null;this.lastFrame=this.startTime;
    this.cache.clear();
    this.stems=[...arrangements[scent.flower],[-70,-69,.48,-.38],[85,-99,.47,.44],[12,-151,.4,.15],[16,-6,.51,.22]];
    this.depths=[-62,-58,-29,21,48,57,79,84,65,21,-81];
    this.sprays=[-1,1,-1,1,-1,1].map((side,i)=>noteSpray(scent.flower,side,i<2,193+i*19));

    cancelAnimationFrame(this.frame);this.draw(this.startTime);
  }
  tap(event){
    if(!this.scale||this.pref.matches)return;
    const box=this.canvas.getBoundingClientRect(),x=(event.clientX-box.left-this.ox)/this.scale,y=(event.clientY-box.top-this.oy)/this.scale;
    const now=performance.now();this.hit={x,y,now};
    for(let i=0;i<7;i++)this.sparks.push({x,y,a:Math.random()*tau,v:16+Math.random()*40,now});
  }
  draw(now){
    if(!this.scent)return;
    cancelAnimationFrame(this.frame);
    const {canvas,c,scent}=this, w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
    this.scale=Math.min(w/370,h/433,1.75);this.ox=w*.5;this.oy=h*.5+12*this.scale;
    c.translate(this.ox,this.oy);c.scale(this.scale,this.scale);
    const t=this.pref.matches?5:(now-this.startTime)/1000;
    const dt=Math.max(0,Math.min(.04,(now-this.lastFrame)/1000));
    this.lastFrame=now;
    if(!this.gesture&&!this.pref.matches){this.angle+=this.velocity*dt;this.velocity*=Math.exp(-5.3*dt);}
    const ca=Math.cos(this.angle),sa=Math.sin(this.angle);
    const ink=scent.palette[3],bright=scent.palette[0];
    const heads=[];
    this.sprays.forEach((spray,i)=>{
      const g=smooth((t-1.4-i*.13)/1.65);
      if(!g)return;
      c.save();c.translate((i-1.5)*2,149);
      c.rotate(Math.sin(t*.75+i)*.012+(i<2?(i?1:-1)*.15:0));
      const bearing=[-.32,.45,.32,-.28,1.15,-1.12][i];
      c.scale(g*Math.cos(this.angle+bearing),g*(i>3?.8:1));c.drawImage(spray,i%2?-7:-183,-352,190,380);c.restore();
    });
    const positions=this.stems.map(([sx,sy,size,tilt],i)=>{
      const sz=this.depths[i],z=sz*ca-sx*sa;
      return {x:sx*ca+sz*sa,y:sy+z*.17,size:size*(1+z*.0014),tilt,i,z};
    }).sort((a,b)=>a.z-b.z);
    positions.forEach(({x,y,size,tilt,i,z})=>{
      const growth=smooth((t-1.15-i*.07)/1.12);
      if(!growth)return;
      let sway=Math.sin(t*1.12+i*.8)*2;
      if(this.hit){
        const dt=(now-this.hit.now)/1000;
        sway+=Math.sin(dt*16)*Math.exp(-dt*3)*12*Math.exp(-Math.hypot(x-this.hit.x,y-this.hit.y)/85);
      }
      const end=x+sway,base=(i-3)*2;
      const point=u=>({x:(1-u)**2*base+2*(1-u)*u*(x*.20-7)+u*u*end,y:(1-u)**2*151+2*(1-u)*u*28+u*u*y});
      c.beginPath();c.moveTo(base,151);
      const top=point(growth);
      c.quadraticCurveTo(base+(x*.20-7-base)*growth,151+(28-151)*growth,top.x,top.y);
      c.strokeStyle=ink;c.lineWidth=2.1;c.stroke();
      for(let j=0;j<3;j++){
        const u=.22+j*.21+(i%3)*.022,p=point(u),g=smooth((growth-u)*4);
        if(!g)continue;
        c.save();c.translate(p.x,p.y);c.rotate((i+j)%2?.78:-.85);c.scale(g,g);
        const l=28+(i*11+j*7)%24;
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-9,-l*.4,-7,-l*.65,1,-l);c.quadraticCurveTo(16,-l*.46,0,0);
        const leaf=c.createLinearGradient(-7,0,8,0);leaf.addColorStop(0,ink);leaf.addColorStop(.48,ink);leaf.addColorStop(1,'#25312d');
        c.fillStyle=leaf;c.fill();c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,-l*.55,1,-l);c.strokeStyle='#d1d7bc66';c.lineWidth=.6;c.stroke();c.restore();
      }
      const bloom=smooth((t-1.95-i*.075)/(scent.flower==='rose'?1.18:1.47));
      if(bloom)heads.push({x:end,y,size:size*bloom,tilt:tilt*ca+Math.sin(i)*sa*.34+sway*.008,i,bloom,z});
    });
    if(t>2){
      c.save();c.globalAlpha=smooth(t-2);
      const ribbon=c.createLinearGradient(-14,140,21,164);
      ribbon.addColorStop(0,'#705658');ribbon.addColorStop(.34,bright);ribbon.addColorStop(.54,'#78616b');ribbon.addColorStop(.8,bright);ribbon.addColorStop(1,'#69585d');
      c.fillStyle=ribbon;c.beginPath();c.moveTo(-9,138);c.lineTo(9,141);c.lineTo(8,148);c.lineTo(-8,144);c.closePath();c.fill();
      c.beginPath();c.moveTo(2,144);c.bezierCurveTo(20,146,11,164,34,168);c.quadraticCurveTo(12,169,10,157);c.quadraticCurveTo(7,149,2,147);c.fill();
      c.beginPath();c.moveTo(-3,144);c.bezierCurveTo(-24,150,-11,168,-24,179);c.quadraticCurveTo(-9,170,-12,158);c.quadraticCurveTo(-12,150,-1,147);c.fill();c.restore();
    }
    for(const head of heads){
      const orientation=this.angle+head.i*2.4;
      const step=((Math.round(orientation*32/tau)%32)+32)%32;
      const key=(head.i%3)*32+step;
      if(!this.cache.has(key))this.cache.set(key,blossom(scent,104+(head.i%3)*63,step*tau/32));
      c.save();c.translate(head.x,head.y);c.rotate(head.tilt);
      c.scale(.45+.55*head.bloom,1);
      const r=70*head.size;c.drawImage(this.cache.get(key),-r,-r,r*2,r*2);c.restore();
    }
    c.font='9px monospace';c.fillStyle=scent.flower==='rose'?scent.palette[2]:bright;
    for(let i=0;i<38;i++){
      const speed=scent.flower==='rose'?14:scent.flower==='peony'?4:2;
      const x=Math.sin(i*87.37)*157+Math.sin(t*(scent.flower==='peony'?.44:.22)+i)*8;
      const y=155-((i*93.47+t*speed)%353);
      c.globalAlpha=smooth(t-2)*(.2+.45*(.5+.5*Math.sin(t+i)));
      if(i%8===0||scent.flower==='lily')c.fillText(['·','·','+','✦','*'][i%5],x,y);
      else {
        c.beginPath();c.ellipse(x,y,.6+(i%4)*.38,scent.flower==='rose'?2.2:.7,(t+i)*.6,0,tau);c.fill();
      }
    }
    this.sparks=this.sparks.filter(s=>(now-s.now)<1100);
    this.sparks.forEach(s=>{const age=(now-s.now)/1000;c.globalAlpha=clamp(1-age);c.fillText('✦',s.x+Math.cos(s.a)*s.v*age,s.y+Math.sin(s.a)*s.v*age-10*age);});
    c.globalAlpha=1;
    if(!this.pref.matches)this.frame=requestAnimationFrame(time=>this.draw(time));
  }
}
