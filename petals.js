// Local coordinates: the stem ends at the origin, the blossom opens along +Z.
// u runs across a petal, v runs from its attachment to the free edge.
const PI = Math.PI;
const tau = PI * 2;
const {sin, cos, pow, sqrt} = Math;
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = value => {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
};

function seeded(seed) {
  return () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
}

function petalsFor(kind, seed) {
  const random = seeded(seed);
  const counts = {
    peony: [8, 9, 10, 11, 12, 9],
    rose: [5, 5, 5, 4, 4, 3, 3],
    lily: [3, 3],
    vanilla: [3, 2, 1]
  }[kind];
  const phase = random() * tau;
  const petals = [];
  counts.forEach((count, row) => {
    const layer = row / (counts.length - 1);
    const offset = phase + (kind === 'lily' ? row * PI / 3 : row * 1.81);
    for (let j = 0; j < count; j++) {
      const angle = offset + tau * (j + .14 * random()) / count;
      petals.push({
        kind, angle, layer, row,
        width: (1.25 + .16 * random()) * PI / count,
        height: .93 + .14 * random(),
        bend: random() - .5,
        phase: random() * tau
      });
    }
  });
  const duration = {lily:.36, vanilla:.41, rose:.255, peony:.245}[kind];
  // Reserve more time for the wide guard petals. The small inner folds
  // follow more closely so the whole bouquet still opens in 4.5 seconds.
  const pace = {peony:.66, rose:.76, lily:1, vanilla:1}[kind];
  petals.forEach((p, index) => {
    p.delay = pow(index / (petals.length - 1), pace) * (1 - duration);
    p.duration = duration;
  });
  return petals;
}

function openPoint(p, u, v) {
  const {kind, phase, layer, bend, width, row} = p;
  const edge = v ** 4;
  let r, z, angle = p.angle;
  if (kind === 'rose') {
    // Spiral shells with one rolled corner and a lip curling away from the core.
    const size = [1, .82, .63, .47, .33, .215, .107][row];
    const lip = smooth((v - .7) / .3);
    const fold = .5 + .5 * sin(u * 3.4 + phase);
    angle += width * u * 1.08 + (.47 + bend*.3) * v + .11 * lip * u;
    r = size * (.058 + .85 * v + .112 * sin(PI*v) + .116 * u * v);
    r += size * (.15 * fold - .19 * u * u + .14 * bend) * lip;
    z = (.67 + .13 * layer) * v - .45 * size * v ** 2;
    z += size * (.07 * sin(PI * v) - .26 * u * u * v + .1 * u * v);
    z += size * (.092 * cos(3 * u + phase) - .065 * fold + bend * .28) * edge;
  } else if (kind === 'peony') {
    // The crimp becomes finer towards the small, densely gathered inner petals.
    const size = [1, .89, .77, .62, .46, .31][row];
    const wave = (.53 + .49 * layer) * (sin(6 * u + phase + v) + .42 * sin(14 * u + phase) + .2 * sin(28 * u));
    angle += width * u + bend * v * .55 + .14 * sin(phase + 2 * v);
    r = size * (.045 + sin(v * (1.61 + layer * .57)) * (.96 - .19 * u * u));
    r += .028 * wave * v * v + .049 * cos(4 * u + phase) * edge;
    z = v * (.31 + .21 * layer + .36 * bend) + .095 * sin(PI * 1.6 * v);
    z += (.052 * wave - .23 * u * u + .046 * sin(4 * u + phase)) * v * v;
  } else {
    // A fluted throat, a sweeping midrib and a recurved tip.
    const orchid = kind === 'vanilla';
    const lip = orchid && row === 2;
    const length = orchid ? [1, .89, .48][row] : 1 - row * .12;
    const span = (orchid ? .32 : .216 + row * .063) * pow(Math.max(0, sin(PI * v)), orchid ? .6 : .88);
    r = length * (.025 + .99 * v + .075 * sin(PI * v));
    z = length * (.32 * sin(v * PI * 1.28) + (.24 + bend * .65) * v + .14 * row * v);
    z += span * (u * u * .36 + .24 * u * sin(phase + v * 5)) - .16 * edge;
    if (lip) z += .27 * v;
    const curl = (.14 + bend*.32) * (sin(v*PI) - edge*.95);
    const across = span * u + curl + bend*.43*v;
    return [r * cos(angle) - across * sin(angle), r * sin(angle) + across * cos(angle), z];
  }
  return [r * cos(angle) * p.height, r * sin(angle) * p.height, z * p.height];
}

function closedPoint(p, u, v) {
  const long = p.kind === 'lily';
  const radius = (long ? .13 : .26) * (1 - .78 * p.layer);
  const r = radius * (.15 + .85 * sin(PI * v));
  const angle = p.angle + u * p.width * .97 + v * .17;
  return [r * cos(angle), r * sin(angle), v * (long ? .85 : .66) * p.height];
}

// Each mesh has separate poses and timing. Surface normals are averaged
// along the length and width so the silk sheen follows the actual folds.
function petalMesh(head) {
  const petals = petalsFor(head.kind, head.seed);
  const large = head.radius >= 50;
  const columns = head.kind === 'peony' ? (large ? 30 : 18) : (large ? 22 : 14);
  const rows = head.kind === 'lily' ? 22 : (large ? 13 : 9);
  const stride = columns + 1;
  const count = stride * (rows + 1);
  const vertices = new Float32Array(petals.length * count * 14);
  const indices = new Uint16Array(petals.length * columns * rows * 6);
  let index = 0;
  let vertex = 0;
  for (const petal of petals) {
    const points = [];
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= columns; i++) {
        points.push(openPoint(petal, 2 * i / columns - 1, j / rows));
      }
    }
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= columns; i++) {
        const u = 2 * i / columns - 1, v = j / rows;
        const id = j * stride + i;
        const across = points[id + (i < columns ? 1 : 0)];
        const left = points[id - (i > 0 ? 1 : 0)];
        const tip = points[id + (j < rows ? stride : 0)];
        const base = points[id - (j > 0 ? stride : 0)];
        const ax = across[0] - left[0], ay = across[1] - left[1], az = across[2] - left[2];
        const bx = tip[0] - base[0], by = tip[1] - base[1], bz = tip[2] - base[2];
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const length = sqrt(nx * nx + ny * ny + nz * nz) || 1;
        vertices.set([...closedPoint(petal, u, v), ...points[id], nx/length, ny/length, nz/length,
          u, v, petal.delay, petal.layer, petal.phase], vertex * 14);
        if (j < rows && i < columns) {
          const next = vertex + stride;
          indices.set([vertex, vertex+1, next, next, vertex+1, next+1], index);
          index += 6;
        }
        vertex++;
      }
    }
  }
  return {vertices, indices, duration: petals[0].duration};
}

const petalVertex = `
attribute vec3 bud, openPose, normal;
attribute vec2 uv;
attribute vec3 detail;
uniform float time, duration;
uniform vec2 tilt;
varying vec3 surface;
varying float unfolding;
varying vec4 fibre;
void main(){
  float along = uv.y;
  // The heel moves first. The tip lags, lifting into an arc as it unfurls.
  float start = detail.x + .079*along + .026*uv.x;
  float t = smoothstep(start, start + duration - .105, time);
  unfolding=sin(t*3.14159);
  vec3 p = mix(bud, openPose, t);
  p.z += .19 * sin(t*3.14159) * along;
  vec3 n = mix(vec3(bud.xy*3.,.18),normal,smoothstep(.04,.9,t));
  surface = vec3(n.x, tilt.x*n.y+tilt.y*n.z, tilt.x*n.z-tilt.y*n.y);
  vec3 view = vec3(p.x, tilt.x*p.y+tilt.y*p.z, tilt.x*p.z-tilt.y*p.y);
  gl_Position = vec4(view.x*.79, (view.y-.23*tilt.y)*.79, -view.z*.54, 1.);
  fibre = vec4(uv,detail.yz);
}`;

const petalFragment = `
precision highp float;
varying vec3 surface;
varying float unfolding;
varying vec4 fibre;
uniform int species;
uniform float tint;
void main() {
  vec3 n = normalize(surface);
  if(n.z<0.) n=-n;
  float u=fibre.x, v=fibre.y, ring=fibre.z, seed=fibre.w;
  float side=abs(u);
  float top=smoothstep(.55,1.,v);
  float light=dot(n,vec3(-.44,.68,.58));
  float silk=pow(max(0.,dot(n,vec3(-.31,.45,.837))),12.);
  float rim=pow(1.-abs(n.z),2.);
  float threads=sin(91.*u + 4.*sin(4.*u+seed+v) + v*3.);
  float vein=sin(176.*u + sin(u*9.+v)*3.+seed);
  float textureLight=(.023*threads + .016*vein)*smoothstep(.15,.55,v);
  float line=max(smoothstep(.976,1.,v),.60*smoothstep(.967,1.,side));
  float sheen = pow(.5+.5*cos(u*5.1+seed),4.);
  float dust = fract(sin(dot(floor(vec2(u*131.,v*143.)), vec2(12.97,71.34))) * 4213.11);
  float glow=pow(v,9.) + .28*rim;
  vec3 colour;
  if(species==0){
    vec3 base=mix(vec3(.35,.059,.16),vec3(1.,.54,.66),.22+.78*v);
    base=mix(base,vec3(1.,.86,.80),.22*top+.24*tint+.115*sin(seed));
    colour=base*(.73+.27*light+textureLight+.06*tint)+vec3(1.,.83,.71)*(.16*silk+.26*glow);
    colour+=vec3(.38,.30,.23)*line+vec3(.065,.032,.011)*top;
    colour+=vec3(1.,.77,.57)*(.3*glow*sheen + .21*pow(v,5.)*silk);
  } else if(species==1){
    float bevel=.4*smoothstep(.74,1.,side)+.6*top;
    vec3 base=mix(vec3(.073,.004,.036),vec3(.54,.014,.115),pow(v,2.4)*(1.-.36*ring));
    float sweep = .45+.55*sin(seed+u*3.1);
    colour=base*(.67+.48*light+.23*tint+textureLight*1.35)+vec3(.09,.004,.014)*bevel;
    colour+=vec3(.78,.075,.121)*(.15*silk+.083*rim);
    colour+=vec3(.96,.18,.18)*pow(v,15.)*(.075+.28*sweep);
    colour+=vec3(.79,.48,.33)*line*(.18+.82*v)*(.47+.52*sweep);
    colour+=vec3(1.,.58,.33)*sheen*pow(v,20.)*.61;
    colour+=vec3(.19,.035,.054)*pow(v,5.)*silk;
    colour*=.76+.22*tint+.1*cos(seed+u);
    colour+=vec3(.58,.26,.23)*pow(v,33.)*sheen;
  } else {
    float midrib=exp(-19.*side);
    float edge=pow(side,5.);
    vec3 silver=mix(vec3(.18,.28,.435),vec3(.835,.907,.986),.36+.56*v+.17*tint);
    vec3 gold = vec3(1.,.66,.25);
    if(species==3){
      silver=ring>.9?gold:vec3(1.,.88,.67);
      line*=.5;
    }
    colour=mix(gold,silver,smoothstep(.02,.38,v));
    colour*=.58+.33*light+textureLight*1.75+.086*cos(u*6.+seed);
    colour+=vec3(1.,.92,.81)*(.22*midrib+.31*edge+.20*silk+.19*rim+.49*line);
    colour+=gold*.33*midrib*(1.-v);
    if(species==2 && dust>.986 && v>.15 && v<.50 && side<.74) colour*=vec3(.84,.6,.51);
  }
  colour += vec3(1.,.72,.47)*unfolding*pow(v,5.)*.32;
  colour *= .983+.033*dust;
  gl_FragColor=vec4(colour,1.);
}`;

// The atlas is updated only during the opening sequence. Once the last petal
// has settled the canvas compositor can sway each blossom independently.
class PetalAtlas {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.texture = document.createElement('canvas');
    this.snapshot = this.texture.getContext('2d');
    this.gl = this.canvas.getContext('webgl', {alpha:true, antialias:true, preserveDrawingBuffer:true});
    if (this.gl) this.setup();
    this.canvas.addEventListener('webglcontextlost', event => event.preventDefault());
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.setup();
      if (this.heads) this.prepare(this.heads);
    });
  }
  setup() {
    const gl = this.gl;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,petalVertex],[gl.FRAGMENT_SHADER,petalFragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(program));
      this.gl = null;
      return;
    }
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);

    this.locations = {};
    for (const name of ['tilt','time','duration','species','tint']) {
      this.locations[name] = gl.getUniformLocation(program, name);
    }
    this.attributes = ['bud','openPose','normal','uv','detail'].map(name=>gl.getAttribLocation(program,name));
    this.buffers = [];
  }
  prepare(heads) {
    this.heads = heads;
    this.finished = false;
    const gl = this.gl;
    if (!gl || gl.isContextLost()) return;
    for (const b of this.buffers) gl.deleteBuffer(b);
    this.buffers = [];
    // Pack the smaller blooms into smaller texture regions. Redrawing a
    // side flower should not cost the same as the frontmost rose.
    let width = 0, x = 0, y = 0, rowHeight = 0;
    const density = Math.max(3.2, Math.min(5.4, devicePixelRatio*2.6));
    for (const h of [...heads].sort((a,b)=>b.radius-a.radius)) {
      const size = Math.ceil(h.radius*density);
      if (x + size > 1024) {
        y += rowHeight;
        x = rowHeight = 0;
      }
      h.cell = {x, y, size};
      rowHeight = Math.max(rowHeight,size);
      x += size;
      width = Math.max(width,x);
    }
    this.texture.width = this.canvas.width = width;
    this.texture.height = this.canvas.height = y + rowHeight;
    const upload = (target, data) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(target,buffer);
      gl.bufferData(target,data,gl.STATIC_DRAW);
      this.buffers.push(buffer);
      return buffer;
    };
    this.draws = heads.map(head => {
      const {vertices, indices, duration} = petalMesh(head);
      return {
        vertices: upload(gl.ARRAY_BUFFER, vertices),
        indices: upload(gl.ELEMENT_ARRAY_BUFFER, indices),
        length: indices.length, duration
      };
    });
  }
  paint() {
    const gl = this.gl;
    if (!gl || gl.isContextLost() || this.finished) return;
    gl.enable(gl.SCISSOR_TEST);
    const loc = this.locations;
    this.draws.forEach((draw, index) => {
      const h = this.heads[index];
      if (draw.lastTime === h.opening) return;
      draw.lastTime = h.opening;
      const {x, size} = h.cell;
      const y = this.canvas.height - h.cell.y - size;
      gl.viewport(x, y, size, size);
      gl.scissor(x, y, size, size);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(loc.tilt,cos(h.pitch),sin(h.pitch));
      gl.uniform1f(loc.time,h.opening);
      gl.uniform1f(loc.duration,draw.duration);
      gl.uniform1i(loc.species,['peony','rose','lily','vanilla'].indexOf(h.kind));
      gl.uniform1f(loc.tint,h.tint);
      gl.bindBuffer(gl.ARRAY_BUFFER,draw.vertices);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,draw.indices);
      let offset = 0;
      this.attributes.forEach((location,i)=>{
        const components = i === 3 ? 2 : 3;
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location,components,gl.FLOAT,false,56,offset);
        offset += components*4;
      });
      gl.drawElements(gl.TRIANGLES,draw.length,gl.UNSIGNED_SHORT,0);
    });
    this.snapshot.globalCompositeOperation = 'copy';
    this.snapshot.drawImage(this.canvas,0,0);
    this.finished = this.heads.every(h=>h.opening>=1);
  }
  flower(c, index) {
    const h = this.heads[index];
    const half = h.radius / .79;
    if (this.gl && !this.gl.isContextLost()) {
      const {x, y, size} = h.cell;
      c.drawImage(this.texture,x,y,size,size,-half,-half,half*2,half*2);
    } else {
      drawCanvasPetals(c, h);
    }
  }
}

// When a browser blocks WebGL, project the same unfolding meshes by their
// outlines. Draw the far petals first and cache the resting pose.
function drawCanvasPetals(c, head) {
  const size = 320;
  const half = head.radius / .79;
  if (!head.sprite) {
    head.sprite = document.createElement('canvas');
    head.sprite.width = head.sprite.height = size;
    head.curves = outlinePetals(head);
  }
  if (head.lastOpening !== head.opening) {
    const paint = head.sprite.getContext('2d');
    paint.clearRect(0,0,size,size);
    const colours = {
      peony: ['#832e50','#e990ab','#ffded9','#fff1db'],
      rose: ['#2a0311','#90031c','#e42a48','#ff8d8a'],
      lily: ['#efbd76','#76899e','#e7eff8','#fff9ec'],
      vanilla: ['#b56322','#ffc37e','#fff4d7','#ffffed']
    }[head.kind];
    for (const {outline,tip} of head.curves) {
      const centre = outline[0];
      const edge = tip.project(head.opening);
      const start = centre.project(head.opening);
      const gradient = paint.createLinearGradient(start[0],start[1],edge[0],edge[1]);
      [0,.54,.93,1].forEach((stop,i)=>gradient.addColorStop(stop,colours[i]));
      paint.beginPath();
      for (const point of outline) {
        const [x,y] = point.project(head.opening);
        paint.lineTo(x,y);
      }
      paint.closePath();
      paint.fillStyle = gradient;
      paint.fill();
      paint.strokeStyle = colours[3]+'77';
      paint.lineWidth = .83;
      paint.stroke();
    }
    head.lastOpening = head.opening;
  }
  c.drawImage(head.sprite,-half,-half,half*2,half*2);
}

function outlinePetals(head) {
  const cp = cos(head.pitch), sp = sin(head.pitch);
  const petals = petalsFor(head.kind, head.seed);
  const order = p => {
    const [,y,z] = openPoint(p,0,.7);
    return cp*z - sp*y;
  };
  return petals.sort((a,b)=>order(a)-order(b)).map(p => {
    function sample(u,v) {
      const [x,y,z] = closedPoint(p,u,v);
      const [tx,ty,tz] = openPoint(p,u,v);
      return {
        project(opening) {
          const t = smooth((opening-p.delay-.079*v-.026*u)/(p.duration-.105));
          const height = z + (tz-z)*t + .19*sin(PI*t)*v;
          return [160+126*(x+(tx-x)*t), 160-126*(cp*(y+(ty-y)*t)+sp*(height-.23))];
        }
      };
    }
    const outline = [sample(0,0)];
    for (let i=1;i<=9;i++) outline.push(sample(-1,i/9));
    for (let i=1;i<=24;i++) outline.push(sample(i/12-1,1));
    for (let i=8;i>=0;i--) outline.push(sample(1,i/9));
    return {outline, tip:sample(0,1)};
  });
}
