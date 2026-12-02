// Botanical coordinates are shared by the stems, blossoms and pointer effects.
const clamp = v => Math.max(0, Math.min(1, v));
const smooth = v => { const t = clamp(v); return t*t*(3-2*t); };
const tau = Math.PI*2;
function seeded(seed) {
  return () => ((seed = (1664525*seed+1013904223) >>> 0) / 4294967296);
}
function blossom(scent, seed) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=360;
  const c=tile.getContext('2d'), rand=seeded(seed);
  const lily=scent.flower==='lily', rose=scent.flower==='rose';
  c.translate(180,184);c.scale(2.35,1.9+rand()*.36);c.rotate(rand()*.7-.35);
  const rings=lily?[3,3]:rose?[6,6,6,5,5,4,4]:[10,12,12,13,11,10,8];
  const phase=rand()*tau;
  rings.forEach((count,k)=>{
    const layer=k/(rings.length-1);
    const radius=lily?66-k*7:67*(1-layer*.85);
    for(let i=0;i<count;i++){
      const angle=phase+i*tau/count+k*(rose?.82:.61)+rand()*(rose?.35:.43);
      const r=radius*(.89+rand()*.19),w=r*(lily?.32:rose?.76:.53);
      c.save();c.translate(Math.sin(phase+k*.48)*layer*6,-layer*3);c.rotate(angle);
      c.beginPath();
      if(lily){
        c.moveTo(0,0);c.bezierCurveTo(-w*.86,-r*.22,-w*1.22,-r*.71,-w*.16,-r*.81);
        c.quadraticCurveTo(w*.37,-r*.96,w*.56,-r*1.05);
        c.bezierCurveTo(w*.62,-r*.81,w*1.26,-r*.42,0,0);
      }else if(rose){
        // A broad, swept lip overlaps the following petal like a scroll.
        c.moveTo(-w*.87,-r*.22);c.bezierCurveTo(-w*1.25,-r*.57,-w*.81,-r*1.05,-w*.15,-r);
        c.bezierCurveTo(w*.24,-r*.96,w*.76,-r*1.04,w*1.01,-r*.61);
        c.bezierCurveTo(w*.66,-r*.72,w*.11,-r*.40,-w*.22,-r*.21);
        c.quadraticCurveTo(-w*.69,-r*.09,-w*.87,-r*.22);
      }else{
        c.moveTo(0,-r*.18);c.bezierCurveTo(-w*.8,-r*.38,-w*1.23,-r*.83,-w*.77,-r*.91);
        for(let j=0;j<6;j++){
          const x=w*(-.77+j*.26),y=-r*(.9+.08*Math.sin((j+.5)*Math.PI/6)+.06*rand());
          c.quadraticCurveTo(x+w*.07,y-r*.11,x+w*.26,y);
        }
        c.bezierCurveTo(w*1.16,-r*.67,w*.53,-r*.30,0,-r*.18);
      }
      c.closePath();
      const g=c.createLinearGradient(-w*.28,-r*1.04,w*.15,-r*.13);
      const lit=Math.cos(angle+.8)>-.15;
      const colors=lily?['#fffbef','#e1e9ed','#acbdcd','#cdb894']:
        rose?[lit?'#ffabb2':'#ee778d',lit?'#de425d':'#b42a4c','#991436','#490e28']:
        [lit?'#fff5ed':'#f9d6d5',lit?'#f8cbcc':'#eab3c0','#dc91a9','#a66080'];
      [0,.16,.61,1].forEach((stop,j)=>g.addColorStop(stop,colors[j]));
      c.fillStyle=g;c.shadowColor=rose?'#44091d99':'#60344970';c.shadowBlur=2.6;c.fill();c.shadowBlur=0;
      c.save();c.clip();c.lineWidth=.48;
      for(let j=-5;j<=5;j++){
        c.strokeStyle=j%2?'#fff6ee48':'#70445a2e';
        c.beginPath();c.moveTo(rose?-w*.65:0,-r*.14);
        c.quadraticCurveTo(j*w*.08,-r*.54,j*w*.19+(lily?w*.3:0),-r*1.02);c.stroke();
      }
      if(lily){
        for(let j=0;j<26;j++){
          const y=.18+.49*rand(),x=(rand()-.5)*w*1.07;
          c.fillStyle='#885c50a8';c.beginPath();c.ellipse(x,-r*y,.33+rand()*.42,.65+rand()*.61,-.3,0,tau);c.fill();
        }
      }
      c.restore();c.restore();
    }
  });
  if(rose){
    c.beginPath();for(let i=0;i<=68;i++){const a=i*.14,r=.3+i*.085,x=r*Math.cos(a),y=r*Math.sin(a)*.78;i?c.lineTo(x,y):c.moveTo(x,y);}
    c.strokeStyle='#f58a9c';c.lineWidth=1.1;c.stroke();
  }else{
    for(let i=0;i<(lily?7:36);i++){
      const a=i*2.4+phase,r=lily?11+rand()*12:Math.sqrt(i)*1.13;
      const x=Math.cos(a)*r,y=Math.sin(a)*r-(lily?4:0);
      if(lily){c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(x*.4,y*.74,x,y);c.strokeStyle='#f2dab1';c.lineWidth=1.3;c.stroke();}
      c.fillStyle=lily?'#be854f':'#e0ab72';c.beginPath();c.ellipse(x,y,lily?3:1.04,lily?1.25:.63,a,0,tau);c.fill();
    }
  }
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
  // Unopened buds on arched side stems break up the silhouette.
  // Rounded eucalyptus sprays frame the lower flowers and leave the ribbon visible.
  if(!tall){
    const base=point(.18);
    stroke(base.x,base.y,52,-96,123,-145,stem,1);
    for(let i=1;i<=9;i++){
      const u=i/10,x=base.x+(123-base.x)*u,y=base.y+(-145-base.y)*u-8*Math.sin(u*Math.PI);
      const hand=i%2?1:-1,len=18-9*u;
      c.save();c.translate(x,y);c.rotate(hand*.86+.38);
      const leaf=c.createLinearGradient(-len*.48,0,len*.48,0);
      leaf.addColorStop(0,'#425951');leaf.addColorStop(.52,powder?'#9bab95':vanilla?'#7b907b':'#9ba9a4');leaf.addColorStop(1,'#586e66');
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-len,-len*.44,-len*.62,-len*1.25,0,-len*1.22);c.bezierCurveTo(len*.66,-len*1.1,len*.71,-len*.35,0,0);
      c.fillStyle=leaf;c.fill();stroke(0,-1,-1,-len*.5,0,-len,'#d9debc88',.55);c.restore();
    }
  }
  const budX=width*(tall?.58:.93),budY=-length*(tall?.88:.77);
  stroke(width*.22,-length*.49,budX-21,budY-14,budX,budY,stem,1.2);
  c.save();c.translate(budX,budY);c.rotate(tall?-.35:.64);
  const bud=c.createLinearGradient(-8,0,8,-2);
  bud.addColorStop(0,powder?'#985c76':vanilla?'#651c34':'#758996');
  bud.addColorStop(.52,powder?'#f6b9c9':vanilla?'#db536b':'#e6e5dc');bud.addColorStop(1,powder?'#d68ca8':vanilla?'#86253d':'#afbdc1');
  c.beginPath();c.moveTo(0,2);c.bezierCurveTo(-11,0,-10,-14,-2,powder?-18:-25);c.bezierCurveTo(10,-16,11,-4,0,2);c.fillStyle=bud;c.fill();
  stroke(-3,0,-7,-9,-2,-17,'#fff0d67a',.75);
  c.fillStyle='#678174';c.beginPath();c.moveTo(-7,-8);c.quadraticCurveTo(-2,-4,0,2);c.lineTo(7,-10);c.quadraticCurveTo(6,7,0,5);c.closePath();c.fill();c.restore();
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
    canvas.addEventListener('pointerdown',event=>this.tap(event));
  }
  start(scent){
    this.scent=scent;this.startTime=performance.now();this.sparks=[];this.hit=null;
    this.stems=arrangements[scent.flower];
    this.sprays=[-1,1,-1,1].map((side,i)=>noteSpray(scent.flower,side,i<2,193+i*19));
    this.tiles=this.stems.map((_,i)=>blossom(scent,104+i*63));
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
    const ink=scent.palette[3],bright=scent.palette[0];
    const heads=[];
    this.sprays.forEach((spray,i)=>{
      const g=smooth((t-1.4-i*.13)/1.65);
      if(!g)return;
      c.save();c.translate((i-1.5)*2,149);
      c.rotate(Math.sin(t*.75+i)*.012+(i<2?(i?1:-1)*.15:0));
      c.scale(g,g);c.drawImage(spray,i%2?-7:-183,-352,190,380);c.restore();
    });
    this.stems.forEach(([x,y,size,tilt],i)=>{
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
      const bloom=smooth((t-2.05-i*.105)/(scent.flower==='rose'?1.18:1.47));
      if(bloom)heads.push({x:end,y,size:size*bloom,tilt:tilt+sway*.008,i,bloom});
    });
    if(t>2){
      c.save();c.globalAlpha=smooth(t-2);
      const ribbon=c.createLinearGradient(-14,140,21,164);
      ribbon.addColorStop(0,'#705658');ribbon.addColorStop(.34,bright);ribbon.addColorStop(.54,'#78616b');ribbon.addColorStop(.8,bright);ribbon.addColorStop(1,'#69585d');
      c.fillStyle=ribbon;c.beginPath();c.moveTo(-9,138);c.lineTo(9,141);c.lineTo(8,148);c.lineTo(-8,144);c.closePath();c.fill();
      c.beginPath();c.moveTo(2,144);c.bezierCurveTo(20,146,11,164,34,168);c.quadraticCurveTo(12,169,10,157);c.quadraticCurveTo(7,149,2,147);c.fill();
      c.beginPath();c.moveTo(-3,144);c.bezierCurveTo(-24,150,-11,168,-24,179);c.quadraticCurveTo(-9,170,-12,158);c.quadraticCurveTo(-12,150,-1,147);c.fill();c.restore();
    }
    for(const head of heads){c.save();c.translate(head.x,head.y);c.rotate(head.tilt);c.scale(.45+.55*head.bloom,1);c.drawImage(this.tiles[head.i],-74.5*head.size,-74.5*head.size,149*head.size,149*head.size);c.restore();}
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
