// The cut stays fixed in SVG stage coordinates. Only the shell passes through
// its aperture; the floating hands can grip the lip and wave outside it.
export const ENTRANCE_SECONDS = 4.6;

export function entranceSvg(prefix) {
  return `
  <defs>
    <clipPath id="${prefix}-body-cut" clipPathUnits="userSpaceOnUse"><path data-entry="bodyMask"/></clipPath>
    <clipPath id="${prefix}-cut" clipPathUnits="userSpaceOnUse"><path data-entry="mask"/></clipPath>
    <radialGradient id="${prefix}-night">
      <stop stop-color="#154B68"/><stop offset="1" stop-color="#061932"/>
    </radialGradient>
  </defs>
  <g data-entry="opening" display="none" pointer-events="none">
    <path data-entry="hole" fill="url(#${prefix}-night)" stroke="#0B243E" stroke-width="6" stroke-linejoin="round"/>
    <g clip-path="url(#${prefix}-cut)" fill="#CBFFFF">
      <path d="M130 86h14m-7-7v14M241 67h10m-5-5v10M268 145h14m-7-7v14M120 195h10m-5-5v10" stroke="#ADF5EF" stroke-width="2"/>
      <circle cx="173" cy="55" r="2"/><circle cx="151" cy="129" r="2.5"/>
      <circle cx="220" cy="93" r="1.8"/><circle cx="255" cy="202" r="2.5"/>
    </g>
    <g stroke-linejoin="round" fill="none">
      ${['left','right'].map((side,i) => `<g>
        <path data-entry="${side}Fold" fill="${i ? '#DDB557' : '#298E99'}" opacity=".85"/>
        <path data-entry="${side}Facet" fill="${i ? '#FFDF86' : '#79E2DB'}" opacity=".75"/>
        <path data-entry="${side}Edge" stroke="${i ? '#FFE799' : '#91FFF0'}" stroke-width="3.5"/>
      </g>`).join('')}
      <path data-entry="seam" stroke="#D4FFF8" stroke-width="3" stroke-linecap="round"/>
    </g>
    <path data-entry="glint" d="M0-15 3-3 13 0 3 3 0 15 -3 3 -13 0 -3-3Z" fill="#FFFFE8"/>
  </g>
  <g data-entry="landing" display="none" fill="none" stroke-width="3" stroke-linecap="round">
    <path stroke="#80F7E4" d="M-87 0l-15-8m7 17h-19"/>
    <path stroke="#FFE596" d="M87 0l15-8m-7 17h19"/>
  </g>`;
}

export function entranceLayers(q) {
  const entries = {};
  for (const name of ['opening','bodyMask','mask','hole','seam','glint','landing','leftFold','leftFacet','leftEdge','rightFold','rightFacet','rightEdge']) {
    entries[name] = q(`[data-entry="${name}"]`);
  }
  entries.body = q('[data-layer="entry-body"]');
  return entries;
}

// A narrow tear at first, then a head-sized opening and finally a full stride.
// Each vertex holds x, y, half width at the peek and half width at the step.
const tear = [
  [207,12,0,0], [183,62,59,84], [204,87,78,110],
  [188,137,100,147], [206,181,89,131], [184,216,58,152],
  [201,242,0,133], [185,284,0,140], [206,322,0,112], [191,380,0,0],
];

export function entranceFrame(t) {
  const s = (start, end) => {
    const u = Math.max(0, Math.min(1, (t-start)/(end-start)));
    return u*u*(3-2*u);
  };
  const open = s(0.44,0.91) * (1-s(3.52,4.25));
  const peek = s(0.64,1.15) - 0.45*s(1.18,1.37) + 0.45*s(1.39,1.72);
  const look = s(1.56,1.82) - s(1.91,2.15);
  const raise = s(1.92,2.22) * (1-s(2.97,3.25));
  const wave = raise * Math.sin((t-2.1)*Math.PI*4.4);
  const brace = s(2.94,3.17) * (1-s(3.17,3.38));
  const stride = s(3.12,3.83);
  const air = Math.sin(Math.PI*stride);
  const land = s(3.78,3.92) * (1-s(3.92,4.14));
  const settle = s(3.88,4.48);
  const side = s(0.68,1.14) - s(1.6,2.06);
  const face = t < 1.97 ? 'wide' : t < 3.04 || t > 3.8 ? 'happy' : 'normal';
  return {
    open, spread: s(3.01,3.53), reveal: s(3.18,3.58),
    seam: s(0.02,0.44), close: s(4.25,4.45),
    x: 200 + 32*side + 12*look - 13*air + 8*land,
    y: 335 - 106*peek - 17*raise + 12*brace - 31*stride - 53*air + 12*land,
    scale: 0.70 + 0.10*peek + 0.20*stride + 0.045*air,
    roll: -18*side + 6*look - 5*raise + 6*brace - 11*air + 6*land,
    yaw: -0.30*side + 0.35*look + 0.21*air,
    pitch: -0.18*brace + 0.18*air - 0.21*land,
    gaze: -8*side + 10*look,
    eyes: settle > 0.55 ? 'normal' : face,
    mouth: settle > 0.55 ? 'line' : t < 1.94 ? 'round' : 'smile',
    blink: (t > 1.26 && t < 1.37) || (t > 3.86 && t < 3.97),
    // Grip first, swing the teal wrist twice, then counterbalance the step.
    lx: 25*(1-stride) - 42*raise + 19*wave - 23*air,
    ly: -6*(1-stride) - 90*raise + 6*wave - 22*air,
    lr: 22*(1-stride) + 36*wave - 28*air,
    rx: -21*(1-stride) + 13*air,
    ry: -10*(1-stride) + 20*air,
    rr: -22*(1-stride) + 32*air,
    teal: s(0.72,0.94), gold: s(1.5,1.78),
    leftGrip: 1-s(1.91,2.23), rightGrip: 1-s(2.98,3.4),
    shadow: s(3.17,3.83), impact: s(3.76,3.88) * (1-s(3.88,4.18)),
  };
}

// Lock a hand to the screen while the body ducks behind it. Blend back to
// the rig's local coordinates when the wrist lifts away from the edge.
export function gripPoint(f, left, x, y) {
  const grip = left ? f.leftGrip : f.rightGrip;
  const reach = left ? f.teal : f.gold;
  const edge = left ? 206-89*f.open : 206+89*f.open;
  const dx = edge + (left ? 1 : -1)*24*(1-reach) - f.x;
  const dy = 181 + 14*(1-reach) - f.y;
  const theta = -f.roll*Math.PI/180;
  const localX = (dx*Math.cos(theta)-dy*Math.sin(theta))/f.scale;
  const localY = (dx*Math.sin(theta)+dy*Math.cos(theta))/f.scale;
  return [x + (localX-x)*grip, y + (localY-y)*grip];
}

function entryPath(points) {
  return 'M' + points.map(([x,y]) => x.toFixed(2) + ',' + y.toFixed(2)).join(' ');
}

export function renderEntrance(els, frame) {
  const e = els.entry;
  if (!e.body) return;
  if (!frame) {
    if (!e.active) return;
    e.active = false;
    e.body.removeAttribute('clip-path');
    e.opening.setAttribute('display','none');
    e.landing.setAttribute('display','none');
    for (const el of [els.leafL,els.leafR]) el.removeAttribute('opacity');
    els.shadow.setAttribute('opacity','0.28');
    return;
  }
  e.active = true;
  const f = frame;
  els.leafL.setAttribute('opacity', f.teal);
  els.leafR.setAttribute('opacity', f.gold);
  els.shadow.setAttribute('opacity', 0.28*f.shadow);
  e.opening.setAttribute('display', 'inline');
  e.landing.setAttribute('display', f.impact ? 'inline' : 'none');
  e.landing.setAttribute('opacity', f.impact);
  e.landing.setAttribute('transform', `translate(200 346) scale(${1.34-0.28*f.impact})`);

  const seam = tear.map(([x,y]) => [x,y]);
  const tip = f.seam*(seam.length-1);
  const index = Math.min(Math.floor(tip), seam.length-2);
  const [sx,sy] = seam[index], [ex,ey] = seam[index+1];
  const spark = [sx+(ex-sx)*(tip-index),sy+(ey-sy)*(tip-index)];
  e.seam.setAttribute('d', entryPath([...seam.slice(0,index+1),spark]));
  e.seam.setAttribute('opacity', (1-f.close)*(1-Math.min(1,f.open*12)));
  if (f.open > 0 && f.spread < 1) {
    e.seam.setAttribute('d', entryPath(seam.slice(6)));
    e.seam.setAttribute('opacity', 1-f.spread);
  }
  e.glint.setAttribute('transform', `translate(${spark}) scale(${1-f.seam})`);

  const edges = [-1,1].map(sign => tear.map(([x,y,a,b]) => [x+sign*f.open*(a+(b-a)*f.spread),y]));
  const outline = entryPath([...edges[0], ...edges[1].slice().reverse()]) + 'Z';
  e.hole.setAttribute('d', outline);
  e.hole.setAttribute('opacity', Math.min(1,f.open*12));
  for (const [i,name] of ['left','right'].entries()) {
    const edge = edges[i];
    const folded = edge.map(([x,y],j) => [x+(i ? 1 : -1)*f.open*[0,18,6,29,12,20,5,11,4,0][j],y]);
    e[name+'Edge'].setAttribute('d', entryPath(edge));
    e[name+'Edge'].setAttribute('opacity', Math.min(1,f.open*8));
    e[name+'Fold'].setAttribute('d', entryPath([...edge,...folded.slice().reverse()])+'Z');
    e[name+'Facet'].setAttribute('d', [1,3,5,7].map(j => entryPath([edge[j-1],folded[j],edge[j]])+'Z').join(''));
  }
  e.mask.setAttribute('d', outline);
  if (f.reveal === 1) {
    e.body.removeAttribute('clip-path');
  } else {
    // Transform the stationary aperture back to the character's local space.
    // Keep the bottom of the coat behind the lower lip until the hop.
    const visible = edges.map((edge,i) => edge.slice(0,7).map(([x,y],j) => [
      x + (i ? 1 : -1)*f.reveal*210,
      y + (j < 4 ? -1 : 1)*f.reveal*130,
    ]));
    const rad = -f.roll*Math.PI/180;
    const local = [...visible[0],...visible[1].reverse()].map(([x,y]) => [
      ((x-f.x)*Math.cos(rad) - (y-f.y)*Math.sin(rad))/f.scale,
      ((x-f.x)*Math.sin(rad) + (y-f.y)*Math.cos(rad))/f.scale,
    ]);
    e.body.setAttribute('clip-path', `url(#${e.body.dataset.cut})`);
    e.bodyMask.setAttribute('d', entryPath(local)+'Z');
  }
}
