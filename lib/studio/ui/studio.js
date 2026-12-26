"use strict";
const projectId = new URLSearchParams(location.search).get('film') || 'main',
  projectUrl = '/api/studio/project?film=' + encodeURIComponent(projectId);
const $ = (id) => document.getElementById(id),
  W = 1280,
  H = 720,
  canvas = $('stage'),
  ctx = canvas.getContext('2d');
const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  esc = (s) => String(s ?? '').slice(0, 400);
const types = {
  walk: 'Marche de Malik',
  traffic: 'Circulation mixte',
  near: 'Presque-accident',
  driver: 'Dialogue conductrice',
  malik: 'Dialogue Malik',
  question: 'Question finale',
  still: 'Plan fixe',
  story: 'Plan illustré animé',
};
const storyLabels = [
  'Bureau · planning',
  'Bureau · échange',
  'Bureau · tension',
  'Entrepôt · préparation',
  'Entrepôt · remarque',
  'Entrepôt · témoin',
  'Pause · arrivée',
  'Pause · confidence',
  'Pause · échange',
];
const storyAssets = storyLabels.map((name, i) => ({
  key: 'hm' + String(i + 1).padStart(2, '0'),
  type: 'background',
  name,
  meta: 'Transport · scénario RPS',
  img: 'hm' + String(i + 1).padStart(2, '0') + '.webp',
}));
const bgKeys = ['warehouse', 'intersection', ...storyAssets.map((a) => a.key)];
const assets = [
  {
    key: 'warehouse',
    type: 'background',
    name: 'Entrepôt NOVATEK',
    meta: 'Décor fixe',
    img: 'warehouse.webp',
  },
  {
    key: 'intersection',
    type: 'background',
    name: 'Intersection',
    meta: 'Décor fixe',
    img: 'intersection.webp',
  },
  {
    key: 'walk',
    type: 'character',
    name: 'Malik · marche',
    meta: '8 poses · profil',
    img: 'frame00.webp',
    fit: true,
  },
  {
    key: 'rear',
    type: 'character',
    name: 'Malik · vue de dos',
    meta: '4 poses · approche',
    img: 'near-pose00.webp',
    fit: true,
  },
  {
    key: 'fork',
    type: 'character',
    name: 'Chariot & conductrice',
    meta: 'Sprite + roues animées',
    img: 'forklift.webp',
    fit: true,
  },
  {
    key: 'alert',
    type: 'character',
    name: 'Malik · surprise',
    meta: 'Réaction au danger',
    img: 'near-pose04.webp',
    fit: true,
  },
  {
    key: 'driver',
    type: 'dialogue',
    name: 'Conductrice · dialogue',
    meta: '3 positions de bouche',
    img: 'dialogue-pose1.webp',
  },
  {
    key: 'malik',
    type: 'dialogue',
    name: 'Malik · dialogue',
    meta: '3 positions de bouche',
    img: 'dialogue-pose4.webp',
  },
  ...storyAssets,
];
const defaults = {
  duration: 5,
  bg: 'warehouse',
  malik: true,
  fork: false,
  direction: 'right',
  scale: 1,
  text: '',
  textStyle: 'subtitle',
};
function make(type, over = {}) {
  const spec =
    {
      walk: { name: 'Découverte de l’entrepôt', duration: 6 },
      traffic: { name: 'Circulation', duration: 6.5, fork: true },
      near: {
        name: 'Le presque-accident',
        duration: 9.5,
        bg: 'intersection',
        fork: true,
        text: 'Malik — Ça s’est joué à peu !',
      },
      driver: {
        name: 'Dialogue conductrice',
        duration: 4,
        malik: false,
        fork: true,
        text: 'Je t’ai vu seulement au dernier moment.',
      },
      malik: {
        name: 'Dialogue Malik',
        duration: 4,
        text: 'Le poteau et les palettes nous cachent la vue.',
      },
      question: {
        name: 'À vous, élus du CSE',
        duration: 7,
        bg: 'intersection',
        fork: true,
        textStyle: 'center',
        text: 'Quels faits faut-il recueillir ?\nQuelles mesures de prévention examiner ?',
      },
      still: { name: 'Plan fixe', duration: 5 },
      story: {
        name: 'Plan illustré animé',
        duration: 9,
        bg: 'hm01',
        malik: false,
        fork: false,
      },
    }[type] || {};
  return { ...defaults, ...spec, type, id: uid(), ...over };
}
const sample = () => ({
  name: 'Le presque-accident',
  scenes: [
    make('walk'),
    make('traffic'),
    make('near'),
    make('driver'),
    make('malik'),
    make('driver', {
      name: 'Proposition',
      text: 'On devrait signaler ce presque-accident.',
    }),
    make('malik', {
      name: 'Conclusion',
      text: 'Oui, pour comprendre et éviter que ça se reproduise.',
    }),
    make('question'),
  ],
});
function validate(data) {
  if (
    !data ||
    !Array.isArray(data.scenes) ||
    !data.scenes.length ||
    data.scenes.length > 100
  )
    throw Error('Le projet doit contenir entre 1 et 100 scènes.');
  return {
    name: esc(data.name || 'Mon projet').slice(0, 100),
    scenes: data.scenes.map((s) => {
      if (!s || !types[s.type]) throw Error('Type de scène inconnu.');
      return make(s.type, {
        id: String(s.id || uid()).slice(0, 80),
        name: esc(s.name || types[s.type]).slice(0, 80),
        duration: clamp(Number(s.duration) || 5, 0.5, 120),
        bg: bgKeys.includes(s.bg) ? s.bg : 'warehouse',
        malik: s.malik !== false,
        fork: !!s.fork,
        direction: s.direction === 'left' ? 'left' : 'right',
        scale: clamp(Number(s.scale) || 1, 0.65, 1.45),
        text: esc(s.text),
        textStyle: ['subtitle', 'center', 'none'].includes(s.textStyle)
          ? s.textStyle
          : 'subtitle',
      });
    }),
  };
}
let project = sample();
try {
  const saved = sessionStorage.getItem('tatwin-studio-v1-' + projectId);
  if (saved) project = validate(JSON.parse(saved));
} catch {}
let cloudRevision = 0,
  cloudReady = false,
  dirty = false,
  saving = false,
  editEpoch = 0,
  conflict = false;
let selected = 0,
  time = 0,
  playing = false,
  loop = false,
  speed = 1,
  ready = false,
  last = 0,
  recording = false,
  recorder = null,
  chunks = [],
  cancelled = false,
  toastTimer,
  saveTimer,
  assetTab = 'all';
const imgs = {};
const needed = [
  'warehouse.webp',
  'intersection.webp',
  'forklift.webp',
  'wheel-front.webp',
  'wheel-rear.webp',
  ...Array.from({ length: 8 }, (_, i) => 'frame0' + i + '.webp'),
  ...Array.from({ length: 6 }, (_, i) => 'near-pose0' + i + '.webp'),
  ...Array.from({ length: 6 }, (_, i) => 'dialogue-pose' + i + '.webp'),
  ...storyAssets.map((a) => a.img),
];
const loadImage = (key) =>
  new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => {
      imgs[key] = im;
      resolve();
    };
    im.onerror = () => reject(Error('Image indisponible : ' + key));
    im.src = 'assets/' + key;
  });
const total = () => project.scenes.reduce((a, s) => a + s.duration, 0),
  startAt = (i) =>
    project.scenes.slice(0, i).reduce((a, s) => a + s.duration, 0);
function at(t) {
  let sum = 0;
  for (let i = 0; i < project.scenes.length; i++) {
    let s = project.scenes[i];
    if (t < sum + s.duration || i === project.scenes.length - 1)
      return { i, s, u: clamp(t - sum, 0, s.duration) };
    sum += s.duration;
  }
}
function fmt(v) {
  let m = Math.floor(v / 60),
    s = Math.floor(v % 60),
    d = Math.floor((v % 1) * 10 + 0.0001);
  return (
    String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '.' + d
  );
}
function toast(s) {
  $('toast').textContent = s;
  $('toast').style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').style.display = 'none'), 3500);
}
function localCopy() {
  try {
    sessionStorage.setItem(
      'tatwin-studio-v1-' + projectId,
      JSON.stringify(project),
    );
  } catch {}
}
function backup() {
  try {
    sessionStorage.setItem(
      'tatwin-studio-local-backup-' + projectId,
      JSON.stringify(project),
    );
    $('restoreLocal').hidden = false;
  } catch {}
}
function applyRemote(data, notify = false) {
  if (recording) return;
  pause();
  project = validate(data.project);
  cloudRevision = data.revision;
  dirty = false;
  conflict = false;
  localCopy();
  $('projectName').value = project.name;
  selected = Math.min(selected, project.scenes.length - 1);
  time = startAt(selected);
  refreshInspector();
  refreshTimeline();
  render();
  updateTransport();
  $('saveStatus').textContent = 'Synchronisé · version ' + cloudRevision;
  if (notify) toast('Montage mis à jour par l’assistant');
}
async function save() {
  localCopy();
  if (!cloudReady || saving || conflict) return;
  const epoch = editEpoch;
  const snapshot = structuredClone(project);
  saving = true;
  try {
    const r = await fetch(projectUrl, {
      method: 'PUT',
      headers: { 'X-Tatwin': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        project: snapshot,
        expected_revision: cloudRevision,
      }),
    });
    const data = await r.json();
    if (r.status === 409) {
      backup();
      conflict = true;
      dirty = false;
      $('saveStatus').textContent = 'Conflit · brouillon conservé';
      toast(
        'Le projet distant a changé. Ton brouillon est sauvegardé. Le montage distant sera chargé.',
      );
      const latest = await fetch(projectUrl, { cache: 'no-store' }).then((r) =>
        r.json(),
      );
      applyRemote(latest, false);
      return;
    }
    if (!r.ok) throw Error(data.error || 'Synchronisation indisponible');
    cloudRevision = data.revision;
    if (epoch === editEpoch) {
      dirty = false;
      $('saveStatus').textContent = 'Synchronisé · version ' + cloudRevision;
    } else {
      $('saveStatus').textContent = 'Modification…';
      setTimeout(save, 50);
    }
  } catch {
    $('saveStatus').textContent = 'Hors ligne · copie locale conservée';
    dirty = true;
  } finally {
    saving = false;
  }
}
function changed() {
  dirty = true;
  editEpoch++;
  clearTimeout(saveTimer);
  $('saveStatus').textContent = 'Modification…';
  localCopy();
  saveTimer = setTimeout(save, 250);
  refreshTimeline();
  render();
  updateTransport();
}
async function connectCloud() {
  try {
    const r = await fetch(projectUrl, { cache: 'no-store' });
    if (!r.ok) throw Error('API indisponible');
    const data = await r.json();
    cloudReady = true;
    cloudRevision = data.revision;
    if (data.exists) {
      if (
        sessionStorage.getItem('tatwin-studio-v1-' + projectId) &&
        JSON.stringify(project) !== JSON.stringify(data.project)
      ) {
        backup();
      }
      applyRemote(data);
    } else {
      dirty = true;
      await save();
    }
    $('statusText').textContent = 'Projet enregistré';
    $('connectionState').textContent = '● Studio';
    $('connectionState').classList.add('connected');
  } catch {
    $('saveStatus').textContent = 'Mode local · connexion indisponible';
    $('connectionState').textContent = '○ Mode local';
  }
}
async function pollCloud() {
  if (recording || saving || !cloudReady) return;
  if (dirty) {
    await save();
    return;
  }
  try {
    const data = await fetch(projectUrl, { cache: 'no-store' }).then((r) =>
      r.json(),
    );
    if (data.exists && data.revision !== cloudRevision) applyRemote(data, true);
  } catch {}
}
$('restoreLocal').onclick = () => {
  if (recording) return;
  try {
    const p = sessionStorage.getItem('tatwin-studio-local-backup-' + projectId);
    if (!p) return;
    if (
      !confirm(
        'Restaurer le brouillon local et remplacer le montage partagé actuel ?',
      )
    )
      return;
    project = validate(JSON.parse(p));
    $('projectName').value = project.name;
    choose(0);
    changed();
    toast('Brouillon restauré');
  } catch {
    toast('Brouillon indisponible');
  }
};
try {
  $('restoreLocal').hidden = !sessionStorage.getItem(
    'tatwin-studio-local-backup-' + projectId,
  );
} catch {}

function active() {
  return project.scenes[selected];
}
function drawImg(key, x, y, w, h, flip = false) {
  let im = imgs[key];
  if (!im) return;
  ctx.save();
  if (flip) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(im, 0, 0, w, h);
  } else ctx.drawImage(im, x, y, w, h);
  ctx.restore();
}
function shadow(x, y, w, h) {
  let g = ctx.createRadialGradient(x, y, 0, x, y, w / 2);
  g.addColorStop(0, 'rgba(15,20,25,.26)');
  g.addColorStop(1, 'rgba(15,20,25,0)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, h / w);
  ctx.fillStyle = g; // use a separate gradient in transformed coordinates
  ctx.fillStyle = 'rgba(20,25,30,.13)';
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, w / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function forklift(x, y, w, angle) {
  let h = (w * 2) / 3;
  drawImg('forklift.webp', x, y, w, h);
  for (const [key, px, py, size] of [
    ['wheel-front.webp', 614, 871, 208],
    ['wheel-rear.webp', 1286, 874, 196],
  ]) {
    const d = (size * w) / 1536;
    ctx.save();
    ctx.translate(x + (px * w) / 1536, y + (py * h) / 1024);
    ctx.rotate(angle);
    let im = imgs[key];
    if (im) ctx.drawImage(im, -d / 2, -d / 2, d, d);
    ctx.restore();
  }
}
function wrapText(text, maxWidth) {
  let lines = [];
  for (const p of text.split('\n')) {
    let line = '';
    for (const word of p.split(' ')) {
      const c = line ? line + ' ' + word : word;
      if (ctx.measureText(c).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = c;
    }
    lines.push(line);
  }
  return lines;
}
function drawText(s, local) {
  if (!s.text || s.textStyle === 'none') return;
  if (
    s.type === 'near' &&
    local / s.duration < 0.55 &&
    s.textStyle === 'subtitle'
  )
    return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (s.textStyle === 'center' || s.type === 'question') {
    ctx.fillStyle = 'rgba(13,25,37,.85)';
    ctx.fillRect(0, 0, W, H);
    ctx.font = '700 36px system-ui';
    ctx.fillStyle = '#bff15d';
    ctx.fillText('À VOUS, ÉLUS DU CSE', W / 2, 220);
    ctx.font = '500 36px system-ui';
    ctx.fillStyle = '#fff';
    const lines = wrapText(s.text, 1060);
    lines.slice(0, 6).forEach((l, i) => ctx.fillText(l, W / 2, 310 + i * 53));
  } else {
    ctx.font = '500 29px system-ui';
    const lines = wrapText(s.text, 1110).slice(0, 3),
      hh = lines.length * 37 + 20,
      yy = H - hh - 25;
    ctx.fillStyle = 'rgba(7,12,17,.82)';
    const width = Math.min(
      1170,
      Math.max(...lines.map((l) => ctx.measureText(l).width)) + 36,
    );
    ctx.fillRect((W - width) / 2, yy, width, hh);
    ctx.fillStyle = '#fff';
    lines.forEach((l, i) => ctx.fillText(l, W / 2, yy + 20 + i * 37));
  }
  ctx.restore();
}
function drawScene(s, u) {
  const p = clamp(u / s.duration, 0, 1),
    f = s.direction === 'left';
  ctx.clearRect(0, 0, W, H);
  drawImg(s.bg + '.webp', 0, 0, W, H);
  let type = s.type;
  if (s.bg.startsWith('hm')) {
    const im = imgs[s.bg + '.webp'];
    if (im) {
      const z = type === 'question' ? 1 : 1.025 + 0.075 * p;
      const dw = W * z,
        dh = H * z;
      ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    if (type === 'story') {
      ctx.save();
      ctx.font = '600 24px system-ui';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(13,25,37,.84)';
      let tw = ctx.measureText(s.name).width;
      ctx.fillRect(24, 24, Math.min(W - 48, tw + 32), 45);
      ctx.fillStyle = '#fff';
      ctx.fillText(s.name, 40, 46);
      ctx.restore();
    }
    drawText(s, u);
    return;
  }
  if (type === 'driver' || type === 'malik') {
    let base = type === 'driver' ? 0 : 3;
    let pattern = [0, 1, 2, 1, 0, 1, 2, 0, 1, 0, 2, 1];
    const frame = pattern[Math.floor(u * 6) % pattern.length];
    drawImg('dialogue-pose' + (base + frame) + '.webp', 0, 0, W, H);
  } else if (type === 'near' || type === 'question') {
    const q = type === 'question' ? 1 : p,
      k = clamp(q / 0.4, 0, 1),
      progress =
        k < 0.83
          ? k
          : 0.83 + 0.17 * (1 - (1 - clamp((k - 0.83) / 0.17, 0, 1)) ** 2);
    let tx = 1300 - 580 * progress;
    if (s.fork) {
      shadow(tx + 240, 508, 410, 23);
      forklift(tx, 196, 480, -13 * progress);
    }
    const isWalk = q < 0.34;
    if (s.malik) {
      let scale = s.scale,
        h = (isWalk ? 382 - 72 * clamp(q / 0.34, 0, 1) : 312) * scale;
      let ft = isWalk ? 720 - 173 * clamp(q / 0.34, 0, 1) : 560;
      shadow(628, ft - 7, 125, 17);
      let key = isWalk
        ? 'near-pose0' + (Math.floor(u * 6) % 4) + '.webp'
        : q < 0.51
          ? 'near-pose04.webp'
          : 'near-pose05.webp';
      drawImg(key, 640 - h / 2 - (!isWalk ? 12 : 0), ft - h + 10, h, h, f);
    }
  } else {
    if (s.fork) {
      let tx = type === 'still' ? 760 : 1280 - p * 1800;
      shadow(tx + 240, 510, 410, 24);
      forklift(tx, 196, 480, -u * 7);
    }
    if (s.malik) {
      let width = 264 * s.scale,
        h = 352 * s.scale,
        x = type === 'still' ? 420 : -width + p * (W + width);
      if (f) x = W - x - width;
      let y = 612 - h + 20;
      shadow(x + width / 2, 609, 200 * s.scale, 20);
      drawImg(
        'frame0' + (type === 'still' ? 2 : Math.floor(u * 8) % 8) + '.webp',
        x,
        y,
        width,
        h,
        f,
      );
    }
  }
  drawText(s, u);
}
function render() {
  if (!ready) return;
  let { i, s, u } = at(time);
  drawScene(s, u);
  $('previewScene').textContent = 'Scène ' + (i + 1) + ' · ' + s.name;
  $('previewTitle').textContent = project.name;
}
function updateTransport() {
  const t = total();
  $('currentTime').textContent = fmt(time);
  $('totalTime').textContent = fmt(t);
  $('scrub').max = t;
  $('scrub').value = time;
  $('playBtn').textContent = playing ? 'Ⅱ' : '▶';
  $('playBtn').setAttribute('aria-label', playing ? 'Pause' : 'Lecture');
  const area = $('timelineArea'),
    content = area.clientWidth - 96;
  $('playhead').style.left =
    84 + (Math.max(0, content) * time) / Math.max(0.01, t) + 'px';
  if (recording)
    $('recordLabel').textContent =
      'Export : ' + Math.min(100, Math.floor((time / t) * 100)) + ' %';
}
function pause() {
  playing = false;
  last = 0;
  updateTransport();
}
function seek(t) {
  time = clamp(t, 0, total());
  let { i } = at(time);
  if (i !== selected) {
    selected = i;
    refreshInspector();
    refreshTimeline();
  }
  render();
  updateTransport();
}
function tick(now) {
  if (playing && ready) {
    if (last) {
      const dt = Math.min((now - last) / 1000, 0.15) * (recording ? 1 : speed);
      time += dt;
      if (time >= total()) {
        time = total();
        render();
        updateTransport();
        if (recording) {
          if (recorder?.state === 'recording') recorder.stop();
          pause();
        } else if (loop) {
          time = 0;
        } else pause();
      }
      let { i } = at(time);
      if (i !== selected) {
        selected = i;
        refreshInspector();
        refreshTimeline();
      }
      render();
      updateTransport();
    }
    last = now;
  } else last = 0;
  requestAnimationFrame(tick);
}
function choose(i) {
  if (recording) return;
  pause();
  selected = clamp(i, 0, project.scenes.length - 1);
  time = startAt(selected);
  refreshInspector();
  refreshTimeline();
  render();
  updateTransport();
}
function refreshInspector() {
  let s = active();
  $('inspectorIndex').textContent =
    'SCÈNE ' + String(selected + 1).padStart(2, '0');
  $('sceneName').value = s.name;
  $('sceneDuration').value = s.duration;
  $('sceneType').value = s.type;
  $('sceneBg').value = s.bg;
  $('showMalik').checked = s.malik;
  $('showFork').checked = s.fork;
  $('direction').value = s.direction;
  $('actorScale').value = s.scale;
  $('scaleDisplay').textContent = Math.round(s.scale * 100) + '%';
  $('sceneText').value = s.text;
  $('textStyle').value = s.textStyle;
  for (const id of ['showMalik', 'showFork', 'direction', 'actorScale'])
    $(id).disabled = s.bg.startsWith('hm') || recording;
  $('deleteBtn').disabled = project.scenes.length <= 1 || recording;
  $('moveLeft').disabled = selected === 0 || recording;
  $('moveRight').disabled = selected === project.scenes.length - 1 || recording;
}
function refreshTimeline() {
  let t = total();
  $('sceneCount').textContent = project.scenes.length + ' scènes';
  const ruler = $('ruler');
  ruler.replaceChildren();
  let gap = t < 30 ? 5 : t < 90 ? 10 : t < 300 ? 30 : 60;
  for (let i = 0; i <= t; i += gap) {
    let tick = document.createElement('span');
    tick.className = 'tick';
    tick.style.left = (i / t) * 100 + '%';
    tick.textContent = i + ' s';
    ruler.appendChild(tick);
  }
  const target = [
    ['sceneTrack', (s) => s.name],
    [
      'decorTrack',
      (s) =>
        storyAssets.find((a) => a.key === s.bg)?.name ||
        (s.bg === 'warehouse' ? 'Entrepôt' : 'Croisement'),
    ],
    ['animationTrack', (s) => types[s.type]],
    ['textTrack', (s) => s.text || '—'],
  ];
  for (const [id, label] of target) {
    let host = $(id);
    host.replaceChildren();
    project.scenes.forEach((s, i) => {
      let b = document.createElement('button');
      b.className =
        'clip' +
        (i === selected ? ' active' : '') +
        (id === 'textTrack' && !s.text ? ' empty' : '');
      b.style.flex = s.duration + ' 1 0';
      b.title = label(s) + ' · ' + s.duration + ' s';
      b.setAttribute('aria-label', label(s));
      if (id === 'sceneTrack') {
        let title = document.createElement('b');
        title.textContent = s.name;
        let small = document.createElement('small');
        small.textContent = s.duration + ' s';
        b.append(title, small);
      } else b.textContent = label(s);
      b.onclick = () => choose(i);
      host.appendChild(b);
    });
  }
  updateTransport();
}
function add(type) {
  if (recording) return;
  let s = make(type);
  project.scenes.splice(selected + 1, 0, s);
  choose(selected + 1);
  changed();
  $('templateDialog').close();
  toast('Scène ajoutée');
}
function applyAsset(a) {
  if (recording) return;
  let s = active();
  if (a.type === 'background') {
    s.bg = a.key;
    if (a.key.startsWith('hm')) {
      s.type = 'story';
      s.malik = false;
      s.fork = false;
    }
  } else if (a.key === 'fork') s.fork = true;
  else if (a.key === 'walk') {
    s.type = 'walk';
    s.malik = true;
  } else if (a.key === 'rear' || a.key === 'alert') {
    s.type = 'near';
    s.bg = 'intersection';
    s.malik = true;
  } else if (a.type === 'dialogue') {
    s.type = a.key;
    s.textStyle = 'subtitle';
  }
  refreshInspector();
  changed();
  toast(a.name + ' appliqué');
}
function assetRender() {
  const list = assets.filter((a) => assetTab === 'all' || a.type === assetTab);
  $('assetCount').textContent = list.length + ' actifs';
  $('assets').replaceChildren();
  for (const a of list) {
    let b = document.createElement('button');
    b.className = 'asset';
    let im = document.createElement('img');
    im.src = 'assets/' + a.img;
    im.alt = '';
    if (a.fit) im.className = 'fit';
    let span = document.createElement('div');
    span.className = 'asset-text';
    let txt = document.createElement('div'),
      name = document.createElement('b'),
      meta = document.createElement('small'),
      plus = document.createElement('span');
    name.textContent = a.name;
    meta.textContent = a.meta;
    plus.className = 'plus';
    plus.textContent = '+';
    txt.append(name, meta);
    span.append(txt, plus);
    b.append(im, span);
    b.onclick = () => applyAsset(a);
    $('assets').appendChild(b);
  }
}
const bind = (id, key, parse = (v) => v, event = 'input') =>
  $(id).addEventListener(event, (e) => {
    if (recording) return;
    active()[key] = parse(
      e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    );
    if (key === 'duration') {
      if (!Number.isFinite(active().duration)) return;
      time = clamp(time, 0, total());
    }
    if (key === 'scale')
      $('scaleDisplay').textContent = Math.round(active().scale * 100) + '%';
    changed();
  });
bind('sceneName', 'name', (v) => esc(v).slice(0, 80));
bind(
  'sceneDuration',
  'duration',
  (v) => clamp(Number(v) || 0.5, 0.5, 120),
  'change',
);
bind('sceneBg', 'bg', (v) => v, 'change');
bind('showMalik', 'malik', (v) => v, 'change');
bind('showFork', 'fork', (v) => v, 'change');
bind('direction', 'direction', (v) => v, 'change');
bind('actorScale', 'scale', Number);
bind('sceneText', 'text', esc);
bind('textStyle', 'textStyle', (v) => v, 'change');
$('sceneType').onchange = (e) => {
  if (recording) return;
  let s = active(),
    fresh = make(e.target.value);
  Object.assign(s, {
    type: fresh.type,
    malik: fresh.malik,
    fork: fresh.fork,
    bg: fresh.bg,
    textStyle: fresh.textStyle,
  });
  refreshInspector();
  changed();
};
$('projectName').oninput = (e) => {
  if (recording) return;
  project.name = esc(e.target.value).slice(0, 100);
  changed();
};
$('assetTabs').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-tab]');
  if (!b) return;
  assetTab = b.dataset.tab;
  document
    .querySelectorAll('#assetTabs button')
    .forEach((x) => x.classList.toggle('selected', x === b));
  assetRender();
});
$('playBtn').onclick = () => {
  if (recording) return;
  if (playing) pause();
  else {
    if (time >= total()) seek(0);
    playing = true;
    last = 0;
    updateTransport();
  }
};
$('toStart').onclick = () => {
  if (!recording) {
    pause();
    seek(0);
  }
};
$('toEnd').onclick = () => {
  if (!recording) {
    pause();
    seek(total());
  }
};
$('scrub').oninput = (e) => {
  if (!recording) {
    pause();
    seek(Number(e.target.value));
  }
};
$('loopBtn').onclick = () => {
  loop = !loop;
  $('loopBtn').setAttribute('aria-pressed', String(loop));
  $('loopBtn').style.color = loop ? 'var(--accent)' : '';
};
$('speed').onchange = (e) => (speed = Number(e.target.value));
$('fullscreen').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else
    $('stageWrap')
      .requestFullscreen?.()
      .catch(() => toast('Plein écran indisponible'));
};
$('addScene').onclick = () => {
  if (!recording) $('templateDialog').showModal();
};
$('closeDialog').onclick = () => $('templateDialog').close();
const templateImgs = {
  walk: 'frame00.webp',
  traffic: 'forklift.webp',
  near: 'near-pose04.webp',
  driver: 'dialogue-pose1.webp',
  malik: 'dialogue-pose4.webp',
  question: 'intersection.webp',
  still: 'warehouse.webp',
  story: 'hm01.webp',
};
for (const type of Object.keys(types)) {
  let b = document.createElement('button'),
    im = document.createElement('img'),
    t = document.createElement('b');
  im.src = 'assets/' + templateImgs[type];
  im.alt = '';
  t.textContent = types[type];
  b.append(im, t);
  b.onclick = () => add(type);
  $('templates').appendChild(b);
}
$('duplicateBtn').onclick = () => {
  if (recording) return;
  project.scenes.splice(selected + 1, 0, {
    ...active(),
    name: active().name + ' (copie)',
    id: uid(),
  });
  choose(selected + 1);
  changed();
  toast('Scène dupliquée');
};
$('deleteBtn').onclick = () => {
  if (recording || project.scenes.length <= 1) return;
  project.scenes.splice(selected, 1);
  choose(Math.min(selected, project.scenes.length - 1));
  changed();
  toast('Scène supprimée');
};
function move(d) {
  if (recording) return;
  let j = selected + d;
  if (j < 0 || j >= project.scenes.length) return;
  [project.scenes[selected], project.scenes[j]] = [
    project.scenes[j],
    project.scenes[selected],
  ];
  choose(j);
  changed();
}
$('moveLeft').onclick = () => move(-1);
$('moveRight').onclick = () => move(1);
$('resetScene').onclick = () => {
  if (recording) return;
  const s = active(),
    fresh = make(s.type);
  Object.assign(s, {
    bg: fresh.bg,
    malik: fresh.malik,
    fork: fresh.fork,
    scale: 1,
    direction: 'right',
    textStyle: fresh.textStyle,
  });
  refreshInspector();
  changed();
  toast('Animation réinitialisée');
};
$('newProject').onclick = () => {
  if (!recording) location.assign('/studio?nouveau=classic');
};
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 5000);
}
function cleanName() {
  return (
    project.name
      .trim()
      .replace(/[^\p{L}\p{N}-]+/gu, '_')
      .slice(0, 80) || 'TATWIN'
  );
}
$('jsonBtn').onclick = () => {
  download(
    new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }),
    cleanName() + '.json',
  );
  toast('Projet JSON exporté');
};
$('importBtn').onclick = () => {
  if (!recording) $('importFile').click();
};
$('importFile').onchange = async (e) => {
  try {
    const file = e.target.files[0];
    if (!file) return;
    project = validate(JSON.parse(await file.text()));
    $('projectName').value = project.name;
    choose(0);
    changed();
    toast('Projet importé');
  } catch (err) {
    toast('Import impossible : ' + err.message);
  } finally {
    e.target.value = '';
  }
};
function setLocked(lock) {
  for (const el of document.querySelectorAll('input,select,textarea,button')) {
    if (el.id === 'cancelRecord' || el.id === 'fullscreen') continue;
    el.disabled = lock;
  }
  if (!lock) refreshInspector();
}
$('exportBtn').onclick = () => {
  if (!ready || recording) return;
  if (!canvas.captureStream || typeof MediaRecorder === 'undefined') {
    toast(
      'Export vidéo non pris en charge par ce navigateur. Exportez le projet JSON.',
    );
    return;
  }
  try {
    const stream = canvas.captureStream(24);
    let mime = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ].find((m) => MediaRecorder.isTypeSupported(m));
    if (!mime) {
      stream.getTracks().forEach((t) => t.stop());
      toast('WebM non pris en charge. Essayez Chrome.');
      return;
    }
    recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: 2500000,
    });
    chunks = [];
    cancelled = false;
    pause();
    seek(0);
    recording = true;
    setLocked(true);
    $('recordNotice').hidden = false;
    $('statusText').textContent = 'Export vidéo en cours';
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      recording = false;
      pause();
      setLocked(false);
      $('recordNotice').hidden = true;
      $('statusText').textContent = 'Prêt';
      if (!cancelled && chunks.length) {
        download(
          new Blob(chunks, { type: 'video/webm' }),
          cleanName() + '.webm',
        );
        toast('Vidéo WebM exportée · sans audio');
      } else toast('Export annulé');
    };
    recorder.onerror = () => {
      cancelled = true;
      if (recorder.state !== 'inactive') recorder.stop();
      toast('Erreur durant l’export');
    };
    recorder.start(250);
    playing = true;
    last = 0;
    toast('Export en temps réel : gardez cet onglet visible.');
    updateTransport();
  } catch (e) {
    recording = false;
    setLocked(false);
    $('recordNotice').hidden = true;
    toast('Export impossible : ' + e.message);
  }
};
$('cancelRecord').onclick = () => {
  cancelled = true;
  pause();
  if (recorder?.state === 'recording') recorder.stop();
};
window.addEventListener('resize', updateTransport);
window.addEventListener('keydown', (e) => {
  if (
    e.code === 'Space' &&
    !['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(
      document.activeElement?.tagName,
    ) &&
    !document.querySelector('dialog[open]') &&
    !recording
  ) {
    e.preventDefault();
    $('playBtn').click();
  }
});
$('projectName').value = project.name;
assetRender();
refreshInspector();
refreshTimeline();
Promise.all(needed.map(loadImage))
  .then(() => {
    ready = true;
    $('loading').style.display = 'none';
    render();
    updateTransport();
  })
  .catch((e) => {
    $('loading').textContent = e.message;
    toast(e.message);
  });
requestAnimationFrame(tick);

connectCloud();
setInterval(() => {
  if (cloudReady) pollCloud();
  else connectCloud();
}, 3000);

setupChatGuide({
  comic: false,
  context: () => {
    pause();
    return {
      name: project.name,
      index: selected,
      scene: project.scenes[selected],
    };
  },
});

window.addEventListener('beforeunload', (e) => {
  if (dirty || saving || recording) {
    e.preventDefault();
    e.returnValue = true;
  }
});
