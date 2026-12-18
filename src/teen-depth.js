// Orthographic camera, +Z toward the learner, screen Y down. Project the
// front artwork as one plane, then fill the exposed faces of each solid.
const shellRim = [[0,-144],[63,-110],[83,-30],[98,116],[74,144],[-74,144],[-98,115],[-83,-30],[-64,-110]];
const armRim = [[1,-40],[18,-24],[18,27],[1,42],[-16,24],[-16,-30]];
const goldRim = armRim.map(([x,y]) => [-x,y]).reverse();
const solids = {
  shell: { rim: shellRim, depth: 62, inset: 0.79, rgb: [235,225,205] },
  teal: { rim: armRim, depth: 12, inset: 0.78, rgb: [54,186,182] },
  gold: { rim: goldRim, depth: 12, inset: 0.78, rgb: [248,196,70] },
};

export function depthSvg(part) {
  const { rim } = solids[part];
  const back = part === 'shell' ? `
    <path fill="#E7DDCB" d="M0-144 63-110 83-30 98 116 74 144H-74L-98 115 -83-30 -64-110Z"/>
    <path fill="#CFC2AD" d="M0-144 63-110 83-30 0 6 -83-30 -64-110Z"/>
    <path fill="#F7F0E1" d="M0-144V6L-83-30 -64-110Z"/>
    <path fill="#D8CCB7" d="M0 6 98 116 74 144H0Z"/>
    <path fill="#F5EEDF" d="M0 6 -98 115 -74 144H0Z"/>
    <path d="M0-85 29-68 29-33 0-16 -29-33 -29-68Z" fill="#163B59" stroke="#FFF7E5" stroke-width="5"/>
    <path d="M-13-59 -4-42" stroke="#F5C64E" stroke-width="7" stroke-linecap="round"/>
    <path d="M13-59 4-42" stroke="#52D9D1" stroke-width="7" stroke-linecap="round"/>
    <path d="M-23 88H23M-20 101H20M-16 114H16" stroke="#AB9C86" stroke-width="5" stroke-linecap="round"/>`
    : `<polygon points="${rim.join(' ')}" fill="${part === 'teal' ? '#269B9B' : '#DBAA36'}"/>
       <path stroke="#FFF3D5" stroke-width="3" d="M0-11V11"/>`;
  return `<g data-depth="${part}" display="none">
    <g data-back="${part}">${back}</g>
    <g stroke-width=".6" stroke-linejoin="round">${rim.map(() => `<path data-panel="${part}"/><path data-panel="${part}"/>`).join('')}</g>
  </g>`;
}

export function depthLayers(q, qa, part) {
  return {
    front: q(`[data-front="${part}"]`), back: q(`[data-back="${part}"]`),
    depth: q(`[data-depth="${part}"]`), panels: qa(`[data-panel="${part}"]`),
    model: solids[part], active: false,
  };
}

// R_y * R_x * R_z. The third row also gives the arm depth for occlusion.
export function orientation(yaw, pitch, roll = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw), p = Math.cos(pitch), t = Math.sin(pitch);
  const a = Math.cos(roll), b = Math.sin(roll);
  return [
    c*a + s*t*b, -c*b + s*t*a, s*p,
    p*b, p*a, -t,
    -s*a + c*t*b, s*b + c*t*a, c*p,
  ];
}

export function projectPoint(m, x, y, z) {
  return [m[0]*x + m[1]*y + m[2]*z, m[3]*x + m[4]*y + m[5]*z, m[6]*x + m[7]*y + m[8]*z];
}

function drawPanel(path, a, b, c, d, rgb, bevel) {
  const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
  const vx = d[0]-a[0], vy = d[1]-a[1], vz = d[2]-a[2];
  const nz = ux*vy - uy*vx;
  if (nz < 0.001) {
    path.setAttribute('display', 'none');
    return;
  }
  const nx = uy*vz - uz*vy, ny = uz*vx - ux*vz;
  const light = (-0.38*nx - 0.72*ny + 0.58*nz) / Math.hypot(nx,ny,nz);
  const shade = (bevel ? 0.74 : 0.82) + 0.22*light;
  const color = 'rgb(' + rgb.map(v => Math.round(v * shade)).join(',') + ')';
  path.setAttribute('display', 'inline');
  path.setAttribute('fill', color);
  path.setAttribute('stroke', color);
  path.setAttribute('d', 'M' + [a,b,c,d].map(v => v[0].toFixed(2) + ',' + v[1].toFixed(2)).join(' ') + 'Z');
}

export function projectSolid(layers, m) {
  if (!layers.front || (!m && !layers.active)) return;
  layers.active = Boolean(m);
  layers.depth.setAttribute('display', m ? 'inline' : 'none');
  if (!m) {
    layers.front.removeAttribute('transform');
    layers.front.setAttribute('display', 'inline');
    return;
  }
  const { depth, inset, rim, rgb } = layers.model;
  function plane(el, visible, scale, z) {
    el.setAttribute('display', visible ? 'inline' : 'none');
    if (visible) el.setAttribute('transform', 'matrix(' +
      [scale*m[0],scale*m[3],scale*m[1],scale*m[4],m[2]*z,m[5]*z].join(' ') + ')');
  }
  plane(layers.front, m[8] > 0.0001, 1, depth);
  plane(layers.back, m[8] < -0.0001, inset, -depth);
  const ring = (k,z) => rim.map(([x,y]) => projectPoint(m,k*x,k*y,z));
  const front = ring(1,depth), middle = ring(1,-depth*0.38), back = ring(inset,-depth);
  for (let i=0; i<rim.length; i++) {
    const j = (i+1) % rim.length;
    drawPanel(layers.panels[2*i], front[i],middle[i],middle[j],front[j],rgb,false);
    drawPanel(layers.panels[2*i+1], middle[i],back[i],back[j],middle[j],rgb,true);
  }
}
