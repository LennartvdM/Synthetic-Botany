// A cross-section of a rock scene at one x: ground (under the stage's surface), cliff and boulders, drawn in the (z, y) plane.
// usage: node runs/029-rocks/tools/section.cjs SCENE.json OUT.png x1,x2,...   (needs python3 with PIL to write the png)
const G = require('../geology.js'), fs = require('fs'), { execFileSync } = require('child_process');
const [file, out, xs] = process.argv.slice(2), o = JSON.parse(fs.readFileSync(file, 'utf8'));
const st = G.Stage(o.stage, o.seed || 1), cl = G.Cliff(st, o.cliff || {}, o.seed || 1), bo = G.Boulders(st, cl, o.boulders || {}, o.seed || 1);
const px = 0.012, X = (xs || '0').split(',').map(Number), z0 = st.zmin, z1 = st.zmax, W = Math.ceil((z1 - z0) / px);
let ymin = 9, ymax = -9; for (let z = z0; z <= z1; z += 0.05) for (const x of X) { const g = st.G(x, z); ymin = Math.min(ymin, g); ymax = Math.max(ymax, g); }
ymin -= 0.4; ymax += 0.6; const Hh = Math.ceil((ymax - ymin) / px), rows = [];
for (const x of X) { const img = Buffer.alloc(W * Hh * 3);
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const z = z1 - i * px, y = ymax - j * px; let c = [232, 225, 213];
    if (y < st.G(x, z)) c = [196, 187, 173];
    if (cl.sdf(x, y, z) < 0) { const k = cl.color(x, y, z); c = k.map((v) => Math.round(v * 255)); }
    for (const b of bo.L) if (Math.abs(b.c[0] - x) < 0.6 && bo.sd(b, [x, y, z]) < 0) { const k = bo.color(b, [x, y, z]); c = k.map((v) => Math.round(v * 200)); }
    if (Math.abs(y - st.G(x, z)) < px * 0.6) c = [60, 60, 60];
    img.set(c, (j * W + i) * 3); }
  rows.push(img); }
const raw = out + '.raw'; fs.writeFileSync(raw, Buffer.concat(rows));
execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
import sys
W,H,n=${W},${Hh},${X.length}; d=open('${raw}','rb').read(); ims=[]
for k in range(n):
  im=Image.frombytes('RGB',(W,H),d[k*W*H*3:(k+1)*W*H*3]); ImageDraw.Draw(im).text((6,4),'x = '+'${X.join(',')}'.split(',')[k],fill=(20,20,20)); ims.append(im)
o=Image.new('RGB',(W,H*n+4*(n-1)),(60,60,60))
for k,im in enumerate(ims): o.paste(im,(0,k*(H+4)))
o.save('${out}')`]);
fs.unlinkSync(raw); console.log('section', out, W + 'x' + Hh * X.length);
