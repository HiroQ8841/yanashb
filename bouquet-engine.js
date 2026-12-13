// Layout on a 380 × 570 stage, in back-to-front order.
// Each flower has a centre, radius, inclination, roll and bloom start time.
const arrangements = {
  // The last pair anchors each curved extension to its own branch.
  peony: [
    [168,86,38,.78,.11,1.81,144,200],
    [75,144,37,.96,-.74,2.14,84,200],
    [292,126,33,1.05,.60,2.12,274,200],
    [224,147,48,.46,.49,1.92,226,200],
    [312,218,35,.96,1.12,2.13,297,246],
    [75,253,43,.61,-.94,2.19,127,296],
    [139,174,82,.6,-.38,1.93,185,215],
    [152,302,33,.93,-.9,2.29,172,349],
    [229,244,74,.53,.35,2.12,195,323]
  ],
  rose: [
    [241,60,35,.87,.48,1.88,178,230],
    [142,111,45,.73,-.68,1.94,149,230],
    [302,146,40,.62,.75,2.06,239,230],
    [318,222,34,.91,1.04,2.22,290,230],
    [92,186,47,.68,-.72,2.04,151,257],
    [95,273,38,.58,-.47,2.14,162,352],
    [223,150,62,.56,.52,1.95,180,230],
    [244,301,38,.77,.61,2.21,210,356],
    [165,227,84,.42,-.25,2.04,181,325],
    [63,121,26,.36,-.4,2.13,149,230,'vanilla'],
    [291,263,27,.32,.6,2.44,241,328,'vanilla']
  ],
  lily: [
    [204,56,42,.69,.36,1.79,185,200],
    [119,98,51,.67,-.52,1.86,164,200],
    [279,114,48,.57,.72,1.96,211,200],
    [54,165,44,.82,-.79,2.1,82,200],
    [325,177,40,.69,1.06,2.18,282,200],
    [306,242,46,.61,.82,2.25,313,250],
    [205,160,74,.57,.17,1.92,232,200],
    [104,221,73,.72,-.62,2.05,138,200],
    [215,263,80,.54,.55,2.21,192,317]
  ]
};

// Trim only bare stalk tips. The new, growing ends meet the receptacles
// of the moving flowers, even before their outer petals are visible.
const foliageBounds = {
  peony: [[0,0],[79,0],[79,200],[279,200],[279,246],[304,246],[304,0]],
  rose: [[0,0],[57,0],[57,166],[122,166],[122,230],[327,230],[327,0]],
  lily: [[0,200],[301,200],[301,250],[380,250]]
};

const foundations = new Map();

function foliage(kind) {
  if (!foundations.has(kind)) {
    const image = new Image();
    image.src = 'assets/' + kind + '.webp';
    foundations.set(kind, image);
  }
  return foundations.get(kind);
}

function glow(c, x, y, radius, colour, strength) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, colour + '00');
  c.save();
  c.globalAlpha *= strength;
  c.fillStyle = gradient;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  c.restore();
}

function star(c, x, y, radius, colour) {
  c.save();
  c.translate(x, y);
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(0,-radius);
  for (let i=0; i<4; i++) {
    c.quadraticCurveTo(0,0,radius,0);
    c.rotate(PI/2);
  }
  c.fill();
  c.restore();
}

function stamens(c, h) {
  if (h.kind === 'rose') return;
  const lily = h.kind === 'lily';
  const peony = h.kind === 'peony';
  const radius = h.radius;
  const reveal = smooth((h.opening - (lily ? .54 : .69)) / .3);
  if (!reveal) return;
  const seed = seeded(h.seed);
  const centre = (lily ? .07 : -.31) * radius * sin(h.pitch);
  c.save();
  c.translate(0, centre);
  c.scale(radius / 60, radius / 60);
  c.globalAlpha *= reveal;
  glow(c, 0, 0, lily ? 21 : 12, '#ffc678', .82);
  c.lineCap = 'round';
  const count = lily ? 7 : peony ? 55 : 9;
  for (let i=0; i<count; i++) {
    const direction = i * 2.4 + h.seed;
    const spread = lily ? 13 + seed()*8 : peony ? 4+seed()*7 : 8;
    const x = spread*cos(direction)*reveal;
    const y = (spread*sin(direction)*cos(h.pitch) - (lily ? 17 : 1))*reveal;
    c.lineWidth = lily ? 1.06 : .55;
    c.strokeStyle = lily ? '#ffe4ad' : '#ffc784';
    c.beginPath();
    c.moveTo(0,1);
    c.quadraticCurveTo(x*.28,y*.8,x,y);
    c.stroke();
    c.beginPath();
    c.ellipse(x,y,lily ? 3.1 : .98,lily ? 1.27 : .6,direction,0,tau);
    c.fillStyle = i%2 ? '#f5ae5d' : '#d48943';
    c.fill();
    c.fillStyle = '#fff3c7';
    c.beginPath();
    c.arc(x-.32,y-.54,lily ? .84 : .47,0,tau);
    c.fill();
  }
  c.restore();
}

// Fine, suspended trails follow the negative space around each silhouette.
function fragranceTrail(c, flower, time) {
  const trails = {
    peony: [[40,270, -17,161, 52,94],[219,113, 314,85, 247,23],[293,289, 356,316, 368,220]],
    rose: [[28,217, 3,99, 123,48],[247,151, 392,128, 293,51],[75,355, 10,344, 18,228]],
    lily: [[26,125, 62,62, 130,28],[262,65, 367,63, 358,143],[280,341, 353,344, 367,281]]
  };
  const colour = {rose:'#ffaf5d', peony:'#ffc6c0', lily:'#d5edff'}[flower];
  const random = seeded(734);
  const reveal = smooth((time-2.6)/1.77);
  if (!reveal) return;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [x0,y0,mx,my,x1,y1] of trails[flower]) {
    const count = flower === 'lily' ? 8 : 26;
    for (let i=0; i<count; i++) {
      const t = (i+random())/count;
      const jitter = 4+18*random();
      const flicker = .5+.5*sin(time*1.77 + 37*t + x0);
      const x = x0*(1-t)**2 + 2*t*(1-t)*mx + t*t*x1 + jitter*(random()-.5) + 2*sin(time+t*8);
      const y = y0*(1-t)**2 + 2*t*(1-t)*my + t*t*y1 + jitter*(random()-.5) + 3*cos(time*.74+i);
      const size = .32 + random()**2*1.38;
      c.globalAlpha = smooth((reveal-t)*5)*(.24+.72*flicker);
      if (size>1) glow(c,x,y,size*6,colour,.38);
      if (flower === 'lily' || i%11 === 0) {
        star(c,x,y,2+size*2.7,'#fff6dc');
      } else {
        c.fillStyle = colour;
        c.beginPath();
        c.arc(x,y,size,0,tau);
        c.fill();
      }
    }
  }
  c.restore();
}

class Bouquet {
  constructor(canvas) {
    this.canvas = canvas;
    this.c = canvas.getContext('2d');
    this.atlas = new PetalAtlas();
    this.pref = matchMedia('(prefers-reduced-motion: reduce)');
    this.pref.addEventListener('change', () => this.start(this.scent));
    new ResizeObserver(() => this.draw(performance.now())).observe(canvas);
    canvas.addEventListener('pointerdown', event => this.tap(event));
  }

  start(scent) {
    this.scent = scent;
    this.startTime = performance.now();
    this.sparks = [];
    this.hit = null;
    this.canvas.setAttribute('aria-label', {
      peony:'Девять пудрово-розовых пионов',
      rose:'Девять алых роз и две орхидеи ванили',
      lily:'Девять серебристых лилий'
    }[scent.flower]);
    this.base = foliage(scent.flower);
    this.base.onload = () => this.draw(performance.now());
    this.heads = arrangements[scent.flower].map(([x,y,radius,pitch,roll,start,stemX,stemY,kind],i) => ({
      x,y,radius,pitch,roll,start,stemX,stemY, kind:kind || scent.flower,
      seed: 145 + i*83, tint: (.36 + i*.62)%1,
      duration: Math.min(4.5-start, 1.12 + radius*.016),
      opening: 0
    }));
    this.atlas.prepare(this.heads);
    this.draw(performance.now());
  }

  tap(event) {
    if (!this.scale || this.pref.matches) return;
    const box = this.canvas.getBoundingClientRect();
    const x = (event.clientX - box.left - this.ox) / this.scale;
    const y = (event.clientY - box.top - this.oy) / this.scale;
    const now = performance.now();
    this.hit = {x, y, now};
    for (let i=0; i<7; i++) {
      this.sparks.push({x,y,angle:Math.random()*tau,speed:14+Math.random()*46,now});
    }
  }

  branches(time) {
    const c = this.c;
    const rise = smooth((time-.84)/.80);
    if (!rise) return;
    const hasLeaves = this.base.naturalWidth > 0;
    for (const h of this.heads) {
      const t = smooth((time-1.29)/(h.start-1.61));
      if (!t) continue;
      const x = hasLeaves ? h.stemX : 190, y = hasLeaves ? h.stemY+3 : 455;
      const tipX = h.x + h.sway - sin(h.roll)*h.radius*.058;
      const tipY = h.y + cos(h.roll)*h.radius*.058;
      const bendX = x + (tipX - x)*.33;
      const bendY = y + (tipY - y)*.75;
      const midX = x + t*(bendX - x);
      const midY = y + t*(bendY - y);
      c.beginPath();
      c.moveTo(x,y);
      c.quadraticCurveTo(midX,midY,midX + t*((1-t)*bendX+t*tipX-midX),midY + t*((1-t)*bendY+t*tipY-midY));
      c.strokeStyle = this.scent.flower === 'lily' ? '#626b74' : '#545631';
      c.lineWidth = 2.8;
      c.stroke();
      c.strokeStyle = '#e6deb18c';
      c.lineWidth = .73;
      c.stroke();
    }
    if (!hasLeaves) return;
    c.save();
    c.beginPath();
    for (const [x,y] of foliageBounds[this.scent.flower]) c.lineTo(x,y);
    if (this.scent.flower !== 'lily') c.lineTo(380,0);
    c.lineTo(380,570);
    c.lineTo(0,570);
    c.closePath();
    c.clip();
    if (rise >= 1) {
      c.drawImage(this.base,0,0,380,570);
    } else {
      this.mask ||= document.createElement('canvas');
      if (this.mask.height !== 1140) {
        this.mask.width = 760;
        this.mask.height = 1140;
      }
      const m = this.mask.getContext('2d');
      m.setTransform(2,0,0,2,0,0);
      m.clearRect(0,0,380,570);
      m.drawImage(this.base,0,0,380,570);
      const y = 470 - rise * 554;
      const edge = m.createLinearGradient(0,y,0,y+82);
      edge.addColorStop(0,'transparent');
      edge.addColorStop(1,'black');
      m.globalCompositeOperation = 'destination-in';
      m.fillStyle = edge;
      m.fillRect(0,0,380,570);
      m.globalCompositeOperation = 'source-over';
      c.globalAlpha = smooth(rise*6);
      c.drawImage(this.mask,0,0,380,570);
    }
    c.restore();
  }

  flowers(time) {
    const c = this.c;
    for (const h of this.heads) h.opening = clamp((time-h.start)/h.duration);
    if (time < 1.48) return;
    this.atlas.paint();
    this.heads.forEach((h,index) => {
      const appear = smooth((time - h.start + .32)/.26);
      if (!appear) return;
      const sway = h.sway;
      c.save();
      c.translate(h.x+sway,h.y+sin(time*.88+h.seed)*.78);
      c.rotate(h.roll+sway*.008);
      c.globalAlpha = appear;
      const extent = h.radius*(.38+.75*smooth(h.opening*2.7));
      glow(c,2,6,extent,'#080208',.93);
      glow(c,0,0,extent*1.30,this.scent.palette[0],.11);
      this.atlas.flower(c,index);
      stamens(c,h);
      const pulse = sin(PI*h.opening);
      if (pulse > .01) {
        c.globalCompositeOperation = 'lighter';
        glow(c,0,-h.radius*.12,h.radius*.55,'#ffb374',.23*pulse);
      }
      c.restore();
    });
  }

  dust(time, now) {
    const c = this.c;
    const lily = this.scent.flower === 'lily', rose = this.scent.flower === 'rose';
    const colour = rose ? '#ffb060' : lily ? '#f0f7ff' : '#ffcccd';
    const random = seeded(91);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i=0; i<68; i++) {
      const x = 190 + (i%2 ? 1 : -1)*(68+random()*111) + sin(time*.5+i)*6;
      const y = 408 - (random()*382 + time*(rose ? 12 : 3))%382;
      const pulse = .5+.5*sin(time*(lily ? 1.66 : 1.1)+i*4.77);
      const size = .32 + random() ** 3 * (lily ? 1.6 : 1.1);
      c.globalAlpha = smooth(time-1.6)*(.09+.79*pulse);
      if (size>1) glow(c,x,y,size*6,colour,.38);
      if (lily && i%4===0) star(c,x,y,1+size*pulse*3.4,colour);
      else {
        c.fillStyle = colour;
        c.beginPath();
        c.arc(x,y,size*.8,0,tau);
        c.fill();
      }
    }
    this.sparks = this.sparks.filter(s => now-s.now<1100);
    for (const spark of this.sparks) {
      const age = (now-spark.now)/1100;
      const distance = spark.speed * (1-(1-age)**3);
      c.globalAlpha = 1-age;
      const x = spark.x + cos(spark.angle)*distance;
      const y = spark.y + sin(spark.angle)*distance - age*14;
      glow(c,x,y,12,colour,.42);
      star(c,x,y,5*(1-age),colour);
    }
    c.restore();
  }

  draw(now) {
    if (!this.scent) return;
    cancelAnimationFrame(this.frame);
    const {canvas,c} = this;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2.5);
    const pixelsWide = Math.round(width*dpr), pixelsHigh = Math.round(height*dpr);
    if (canvas.width!==pixelsWide || canvas.height!==pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    c.setTransform(dpr,0,0,dpr,0,0);
    c.clearRect(0,0,width,height);
    const narrow = matchMedia('(max-width:700px)').matches;
    const compact = narrow && window.innerHeight <= 700;
    const margin = narrow ? (compact ? 20 : 54) : 0;
    this.scale = Math.min(width/380, Math.max(1,height-margin)/557);
    this.ox = (width-380*this.scale)/2;
    this.oy = margin + (height-margin-570*this.scale)/2;
    c.translate(this.ox,this.oy);
    c.scale(this.scale,this.scale);
    if (this.hit && now-this.hit.now>2100) this.hit = null;
    const time = this.pref.matches ? 5 : (now-this.startTime)/1000;
    for (const h of this.heads) {
      h.sway = sin(time*1.07+h.seed)*1.38;
      if (this.hit) {
        const age = (now-this.hit.now)/1000;
        h.sway += sin(age*15)*Math.exp(-age*3)*14*Math.exp(-Math.hypot(h.x-this.hit.x,h.y-this.hit.y)/82);
      }
    }
    this.branches(time);
    this.flowers(time);
    fragranceTrail(c, this.scent.flower, time);
    this.dust(time,now);
    if (!this.pref.matches) this.frame = requestAnimationFrame(t=>this.draw(t));
  }
}
