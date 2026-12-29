// Rasterize one shaped run, preserving its baseline, then instance its visible cells.
import * as T from './vendor/three.module.min.js';

function mask(text, rows, threshold) {
  const surface = document.createElement('canvas');
  const ctx = surface.getContext('2d', {willReadFrequently: true});
  const font = '800 ' + (rows * 4) + 'px Baloo';
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const start = Math.ceil(Math.max(0, metrics.actualBoundingBoxLeft)) + 8;
  const baseline = rows * 6;
  surface.width = Math.ceil((start + metrics.actualBoundingBoxRight + 8) / 4) * 4;
  surface.height = rows * 10;
  if (surface.width > 8192 || metrics.actualBoundingBoxAscent >= baseline ||
      metrics.actualBoundingBoxDescent >= surface.height - baseline)
    throw Error('Glyph run too large: ' + text);
  ctx.font = font;
  ctx.fillText(text, start, baseline);
  const {width, height} = surface;
  const bitmap = ctx.getImageData(0, 0, width, height).data;
  const cells = [];
  const bounds = new T.Box2();
  for (let y = 0; y + 3 < height; y += 4) {
    for (let x = 0; x < width; x += 4) {
      let alpha = 0;
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++)
        alpha += bitmap[4 * ((y + dy) * width + x + dx) + 3];
      if (alpha < threshold * 16 * 255) continue;
      const point = new T.Vector2(x / 4, y / 4);
      cells.push(point);
      bounds.expandByPoint(point);
    }
  }
  if (bounds.isEmpty()) throw Error('Empty text mask: ' + text);
  return {cells, bounds};
}

export function wordCubes(text, options) {
  const {cells, bounds} = mask(text, options.rows, options.thr);
  const center = bounds.getCenter(new T.Vector2());
  const rows = bounds.max.y - bounds.min.y + 1;
  const columns = bounds.max.x - bounds.min.x + 1;
  const shade = new T.Color(options.out);
  const top = new T.Color(options.c1), bottom = new T.Color(options.c2);
  const blocks = [], edges = new Map();
  for (const {x,y} of cells) {
    const color = top.clone().lerp(bottom, (y - bounds.min.y)/rows);
    blocks.push({x,y,z:1,color});
    for (const [i,j] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]])
      edges.set((x+i)+','+(y+j), {x:x+i,y:y+j,z:0,color:shade});
  }
  blocks.push(...edges.values());
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(), new T.MeshBasicMaterial(), blocks.length
  );
  mesh.grid = [bounds.min.y, bounds.max.y, rows];
  mesh.w = columns / rows;
  mesh.frustumCulled = false;
  const matrix = new T.Matrix4();
  blocks.forEach((b,i) => {
    mesh.setColorAt(i, b.color);
    b.phase = (Math.sin(78.233 * b.y + 12.9898 * b.x + options.seed) + 1) / 2;
  });
  mesh.at = (time, start, out) => {
    mesh.visible = time >= start && time < out + options.outDur;
    if (!mesh.visible) return;
    blocks.forEach(({x,y,z,phase},i) => {
      const k = T.MathUtils.smoothstep(time, start + .38*phase*options.inDur, start + options.inDur);
      const drop = T.MathUtils.smoothstep(time, out, out + options.outDur);
      const travel = (1-k)*options.spread + drop*options.sp2;
      const size = Math.max(.0001, k * (1-drop)) / rows;
      const dx = travel * (phase - .5 + options.from[0]);
      const dy = travel * (.8 - phase + options.from[1]) - drop*drop*options.grav;
      matrix.makeScale(size, size, size*(z ? 1 : 2));
      matrix.setPosition((x-center.x)/rows+dx, (center.y-y)/rows+dy,
                         (z ? 1.5 : 0)/rows + travel*(phase + options.from[2]));
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  return mesh;
}
