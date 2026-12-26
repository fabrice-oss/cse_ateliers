export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = (x) => x * x * (3 - 2 * x),
  ink = '#101a27',
  white = '#fffdf3',
  gold = '#ffcd37';
export const bubble = (
  text,
  kind,
  x,
  y,
  size,
  on,
  off,
  tx = x + 90,
  ty = y + 190,
) => ({ text, kind, x, y, size, on, off, tx, ty });
export const scene = (image) => ({
  image,
  duration: 5,
  z1: 100,
  z2: 110,
  fx: 50,
  fy: 50,
  transition: 'fade',
  effect: 0.5,
  bubbles: [],
});
export function sample() {
  const durations = [5, 5.6, 5.4, 5.4, 2.4, 4.8, 9.2, 7.2],
    cameras = [
      [101, 111, 80, 59],
      [101, 116, 70, 5],
      [114, 101, 26, 29],
      [101, 128, 55, 55],
      [102, 119, 74, 40],
      [103, 128, 72, 67],
      [108, 108, 50, 35],
      [118, 101, 53, 55],
    ];
  const texts = [
    [
      bubble('ENTREPÔT NOVATEK  ·  8 H 12', 'plate', 375, 172, 28, 0, 4.6),
      bubble('À UN\nCHEVEU', 'title', 510, 404, 174, 0, 4.6),
    ],
    [
      bubble(
        'Encore un colis\net ma commande\nest prête.',
        'think',
        385,
        260,
        48,
        0.4,
        5.6,
        910,
        175,
      ),
    ],
    [
      bubble(
        'Il me reste trois\npalettes à charger.',
        'think',
        1160,
        238,
        48,
        0.5,
        5.4,
        645,
        224,
      ),
    ],
    [bubble('AU MÊME INSTANT…', 'plate', 283, 104, 32, 0, 2.5)],
    [bubble('STOP !', 'shout', 435, 449, 122, 0.1, 2.4)],
    [bubble('SKRIIIII !', 'sound', 780, 243, 135, 0, 1.5)],
    [
      bubble(
        'Malik ! Ça va ?\nJe ne t’ai pas vu !',
        'talk',
        485,
        140,
        46,
        0.3,
        4.5,
        526,
        355,
      ),
      bubble(
        'Ça va… Moi non plus,\nje ne t’ai pas vue.',
        'talk',
        1055,
        693,
        46,
        4.6,
        9.2,
        1055,
        400,
      ),
    ],
    [
      bubble(
        'Quels faits expliquent ce presque-accident ?\nQue proposez-vous pour éviter qu’il se reproduise ?',
        'end',
        800,
        745,
        53,
        0.6,
        7.2,
      ),
      bubble('À VOUS, ÉLUS DU CSE', 'plate', 305, 587, 29, 0.6, 7.2),
    ],
  ];
  return {
    name: 'À un cheveu',
    sound: true,
    scenes: durations.map((duration, i) => {
      const [z1, z2, fx, fy] = cameras[i];
      return {
        ...scene('bd' + (i + 1)),
        duration,
        z1,
        z2,
        fx,
        fy,
        transition: [1, 2, 3, 7].includes(i) ? 'wipe' : 'cut',
        effect: 0.3,
        bubbles: texts[i],
      };
    }),
  };
}
export const source = (id) =>
  id.length === 36
    ? '/api/studio/bd/images/' + id
    : '/studio/assets/' + id + '.webp';
export function track(scenes) {
  let total = 0;
  const starts = scenes.map((s) => {
    const n = total;
    total = Math.round((total + s.duration) * 100) / 100;
    return n;
  });
  const at = (t) =>
    Math.max(
      0,
      starts.findLastIndex((s) => s <= t + 0.000001),
    );
  return { starts, total, at };
}
function lettering(c, b, t, editing) {
  const { x, y, kind: k, tx, ty } = b,
    comic = ['think', 'talk'].includes(k),
    caption = k === 'end';
  const font = comic
    ? '"Comic Sans MS","Comic Sans",sans-serif'
    : '"Arial Black",system-ui,sans-serif';
  let size = b.size,
    lines,
    w,
    h;
  const measure = (s) => c.measureText(s).width;
  do {
    c.font = '900 ' + size + 'px ' + font;
    lines = [];
    for (const line of b.text.split('\n')) {
      let buf = '';
      for (const word of line.split(/\s+/)) {
        if (
          buf &&
          measure(buf + ' ' + word) > (comic ? 705 : caption ? 1500 : 1230)
        ) {
          lines.push(buf);
          buf = '';
        }
        buf += (buf ? ' ' : '') + word;
      }
      lines.push(buf);
    }
    w = caption
      ? 1600
      : Math.min(
          1560,
          Math.max(130, ...lines.map(measure)) *
            (comic ? 1.33 : k === 'shout' ? 1.57 : 1) +
            65,
        );
    h = Math.max(
      caption ? 300 : 0,
      lines.length * size * 1.18 * (comic ? 1.42 : k === 'shout' ? 1.68 : 1) +
        (comic ? 46 : 32),
    );
    if (h <= 855) break;
    size -= 2;
  } while (size >= 10);
  const cx = clamp(x, w / 2, 1600 - w / 2),
    cy = clamp(y, h / 2, 900 - h / 2),
    u = tx - cx,
    v = ty - cy;
  c.save();
  c.translate(cx, cy);
  const pop =
    editing || b.on === 0 ? 1 : 1 - (1 - clamp((t - b.on) / 0.22, 0, 1)) ** 3;
  c.globalAlpha *= pop;
  c.scale(0.78 + 0.22 * pop, 0.78 + 0.22 * pop);
  c.fillStyle = white;
  c.strokeStyle = ink;
  c.lineWidth = 5;
  c.lineJoin = 'round';
  const shape = () => {
    c.closePath();
    c.fill();
    c.stroke();
  };
  if (k === 'talk') {
    const a = Math.atan2(v / h, u / w);
    const ellipse = () => {
      c.beginPath();
      c.ellipse(0, 0, w / 2, h / 2, 0, 0, 2 * Math.PI);
    };
    ellipse();
    shape();
    if (((2 * u) / w) ** 2 + ((2 * v) / h) ** 2 > 1) {
      c.beginPath();
      c.moveTo(0.45 * w * Math.cos(a - 0.16), 0.45 * h * Math.sin(a - 0.16));
      c.lineTo(u, v);
      c.lineTo(0.45 * w * Math.cos(a + 0.16), 0.45 * h * Math.sin(a + 0.16));
      shape();
      ellipse();
      c.fill();
    }
  } else if (k === 'think' || k === 'shout') {
    const n = k === 'think' ? 260 : 32;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        r =
          k === 'think' ? 0.478 + 0.022 * Math.cos(13 * a) : i % 2 ? 0.37 : 0.5;
      c.lineTo(w * r * Math.cos(a), h * r * Math.sin(a));
    }
    shape();
    if (k === 'think')
      for (const [f, r] of [
        [0.8, 17],
        [0.94, 10],
      ]) {
        c.beginPath();
        c.arc(u * f, v * f, r, 0, Math.PI * 2);
        shape();
      }
  } else if (k === 'plate' || caption) {
    c.fillStyle = caption ? 'rgba(10,22,40,.97)' : gold;
    c.fillRect(-w / 2, -h / 2, w, h);
    if (!caption) c.strokeRect(-w / 2, -h / 2, w, h);
  } else {
    c.rotate(k === 'sound' ? -0.105 : -0.042);
    c.transform(1, 0, -0.09, 1, 0, 0);
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  lines.forEach((line, j) => {
    const dy = (j - (lines.length - 1) / 2) * size * 1.19,
      max = w * (comic ? 0.76 : k === 'shout' ? 0.66 : 0.92);
    c.fillStyle =
      k === 'shout'
        ? '#de2719'
        : k === 'sound'
          ? gold
          : k === 'title' || caption
            ? j
              ? gold
              : white
            : ink;
    if (['sound', 'title', 'shout'].includes(k)) {
      c.lineWidth = k === 'shout' ? 6 : 15;
      c.strokeText(line, 0, dy + 3, max);
    }
    c.fillText(line, 0, dy, max);
  });
  c.restore();
  if (editing && comic) {
    c.save();
    c.fillStyle = '#bff15d';
    c.strokeStyle = ink;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(tx, ty, 17, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.restore();
  }
  return { cx, cy, w, h, b, comic };
}
export function paint(canvas, scenes, line, time, images, selected) {
  const c = canvas.getContext('2d'),
    i = line.at(time),
    s = scenes[i],
    d = time - line.starts[i],
    hits = [];
  c.save();
  c.scale(canvas.width / 1600, canvas.height / 900);
  const layer = (s, t, current) => {
    c.fillStyle = ink;
    c.fillRect(0, 0, 1600, 900);
    const image = images.get(s.image),
      p = ease(clamp(t / s.duration, 0, 1));
    if (image?.naturalWidth) {
      const scale =
        (Math.max(1600 / image.naturalWidth, 900 / image.naturalHeight) *
          (s.z1 + (s.z2 - s.z1) * p)) /
        100;
      const w = image.naturalWidth * scale,
        h = image.naturalHeight * scale;
      c.drawImage(
        image,
        ((1600 - w) * s.fx) / 100,
        ((900 - h) * s.fy) / 100,
        w,
        h,
      );
    }
    if (s.bubbles.some((b) => b.kind === 'title' && t <= b.off)) {
      const g = c.createLinearGradient(0, 0, 1050, 0);
      g.addColorStop(0, '#081424e5');
      g.addColorStop(1, '#08142400');
      c.fillStyle = g;
      c.fillRect(0, 0, 1600, 900);
    }
    for (const b of s.bubbles)
      if (t + 0.00001 >= b.on && (t < b.off || b.off === s.duration)) {
        const hit = lettering(c, b, t, current && selected === b);
        if (current) hits.push(hit);
      }
  };
  if (!s) {
    c.fillStyle = ink;
    c.fillRect(0, 0, 1600, 900);
    c.font = 'bold 45px system-ui';
    c.textAlign = 'center';
    c.fillStyle = white;
    c.fillText('Dépose tes illustrations ici', 800, 450);
  } else if (i && d < s.effect && s.transition !== 'cut') {
    const q = ease(clamp(d / s.effect, 0, 1)),
      prev = scenes[i - 1];
    layer(prev, prev.duration, false);
    if (s.transition === 'fade') c.globalAlpha = q;
    if (s.transition === 'black') {
      if (q >= 0.5) layer(s, d, true);
      c.fillStyle = 'rgba(0,0,0,' + (1 - Math.abs(2 * q - 1)) + ')';
      c.fillRect(0, 0, 1600, 900);
    } else if (s.transition === 'wipe') {
      const x = 1810 * q;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(x, 0);
      c.lineTo(x - 210, 900);
      c.lineTo(0, 900);
      c.closePath();
      c.clip();
      layer(s, d, true);
      c.strokeStyle = white;
      c.lineWidth = 14;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x - 210, 900);
      c.stroke();
    } else {
      if (s.transition === 'slide') c.translate(1600 * (1 - q), 0);
      layer(s, d, true);
    }
  } else layer(s, d, true);
  c.restore();
  return hits;
}
