import {
  clamp,
  bubble,
  scene,
  sample,
  track,
  paint,
  source,
} from './render.js';
import { exportFilm, cue, soundtrack } from './export.js';
const $ = (id) => document.getElementById(id),
  canvas = $('film'),
  images = new Map();
let film,
  id,
  rev,
  line,
  time = 0,
  index = 0,
  selected,
  hits = [],
  playing = false,
  epoch = 0,
  dirty = false,
  saving,
  delay,
  alertTimer,
  token = 0;
const current = () => film.scenes[index],
  uid = () => crypto.randomUUID();
const clock = (t) => {
  const n = Math.round(t * 10);
  return (
    Math.floor(n / 600) + ':' + ((n % 600) / 10).toFixed(1).padStart(4, '0')
  );
};
function notify(text) {
  $('alert').textContent = text;
  $('alert').hidden = false;
  clearTimeout(alertTimer);
  alertTimer = setTimeout(() => ($('alert').hidden = true), 6000);
}
function status(text, bad = false) {
  $('status').textContent = text;
  $('status').classList.toggle('bad', bad);
}
async function request(path, options) {
  const r = await fetch('/api/studio/bd' + path, {
    cache: 'no-store',
    ...options,
    headers: { 'X-Tatwin': '1', ...options?.headers },
  });
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => ({}))).error || 'Connexion impossible.',
    );
  return r;
}
function changed() {
  epoch++;
  dirty = true;
  status('Enregistrement…');
  clearTimeout(delay);
  delay = setTimeout(save, 480);
}
async function save() {
  if (saving) return saving;
  if (!dirty) return true;
  const snapshot = epoch;
  saving = (async () => {
    try {
      const r = await request('/films/' + id, {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          ...(rev ? { 'If-Match': rev } : {}),
        },
        body: JSON.stringify(film),
      });
      rev = (await r.json()).rev;
      dirty = snapshot !== epoch;
      localStorage.setItem('bd-film', id);
      history.replaceState(null, '', '?film=' + id);
      if (!dirty) {
        status('Enregistré');
        const opt = Array.from($('films').options).find((o) => o.value === id);
        if (opt) opt.textContent = film.name || 'Sans titre';
        else list().catch(() => {});
      } else delay = setTimeout(save, 50);
      return true;
    } catch (e) {
      status('Non enregistré', true);
      notify(e.message);
      return false;
    } finally {
      saving = null;
    }
  })();
  return saving;
}
window.onbeforeunload = (e) => {
  if (dirty || job) {
    e.preventDefault();
    e.returnValue = true;
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause();
    if (dirty) save();
  }
});
let catalog,
  refreshing = false,
  opening = false;
async function list() {
  const films = await (await request('')).json();
  const summary = JSON.stringify(films);
  if (summary === catalog || $('films') === document.activeElement)
    return films;
  catalog = summary;
  $('films').replaceChildren(new Option('Mes films · ' + films.length, ''));
  for (const item of films)
    $('films').add(new Option(item.name || 'Sans titre', item.id));
  return films;
}
async function open(next, copy = false) {
  opening = true;
  pause();
  $('desk').inert = true;
  document.querySelector('header').inert = true;
  try {
    clearTimeout(delay);
    if (saving) await saving;
    if (dirty && !copy && !(await save())) return;
    if (typeof next === 'string') {
      const r = await request('/films/' + next);
      const saved = await r.json();
      film = saved;
      id = next;
      rev = r.headers.get('etag');
      localStorage.setItem('bd-film', id);
      status('Enregistré');
    } else {
      film = next;
      id = uid();
      rev = null;
      dirty = false;
      status('Brouillon · modifie pour enregistrer');
      if (copy) changed();
    }
    history.replaceState(null, '', rev ? '?film=' + id : location.pathname);
    $('title').value = film.name;
    $('sound').checked = film.sound;
    rebuild(0);
    seek(0);
    if (copy) await save();
    await list();
  } catch (e) {
    notify(e.message);
    if (!film) {
      film = sample();
      id = uid();
      $('title').value = film.name;
      $('sound').checked = true;
      rebuild(0);
      status('Non synchronisé', true);
    }
  } finally {
    opening = false;
    $('desk').inert = false;
    document.querySelector('header').inert = false;
    $('films').value = '';
  }
}

$('films').onchange = (e) => {
  if (e.target.value) open(e.target.value);
};
$('new').onclick = () =>
  open({ name: 'Nouvelle BD', scenes: [], sound: false });
$('sample').onclick = () => open(sample());
$('copy').onclick = () =>
  open(
    { ...structuredClone(film), name: film.name.slice(0, 80) + ' · Copie' },
    true,
  );
$('title').oninput = () => {
  film.name = $('title').value;
  changed();
};
$('sound').onchange = () => {
  pause();
  film.sound = $('sound').checked;
  changed();
};
function load(key) {
  if (!images.has(key)) {
    const im = new Image();
    images.set(key, im);
    im.onload = () => draw();
    im.onerror = () =>
      notify(
        'Illustration indisponible. Colle son image ou utilise « Remplacer l’image ».',
      );
    im.src = source(key);
  }
  return images.get(key);
}
function draw() {
  for (let j = index - 1; j <= index + 1; j++)
    if (film.scenes[j]) load(film.scenes[j].image);
  if (images.size > 8)
    for (const key of images.keys())
      if (
        !film.scenes
          .slice(Math.max(0, index - 1), index + 2)
          .some((s) => s.image === key)
      )
        images.delete(key);
  hits = paint(
    canvas,
    film.scenes,
    line,
    time,
    images,
    playing ? null : selected,
  );
  $('clock').value = clock(time) + ' / ' + clock(line.total);
  $('time').value = time;
}
let audioCtx,
  buffer,
  voice,
  voiceIndex = -1,
  started;
function silence() {
  voice?.stop();
  voice = null;
  voiceIndex = -1;
}
function pause() {
  token++;
  playing = false;
  silence();
  $('play').textContent = '▶';
  $('play').setAttribute('aria-label', 'Lecture');
}
function playCue() {
  if (!film.sound || !buffer || voiceIndex === index) return;
  silence();
  voiceIndex = index;
  const part = cue(current()),
    dt = Math.max(0, time - line.starts[index]);
  if (part && dt < part.length) {
    voice = audioCtx.createBufferSource();
    voice.buffer = buffer;
    voice.connect(audioCtx.destination);
    voice.start(0, part.start + dt + 0.021, part.length - dt);
  }
}
async function play() {
  if (playing) {
    pause();
    draw();
    return;
  }
  if (!line.total) return;
  if (time >= line.total) seek(0);
  const turn = ++token;
  playing = true;
  $('play').textContent = 'Ⅱ';
  $('play').setAttribute('aria-label', 'Pause');
  try {
    if (film.sound && film.scenes.some(cue)) {
      audioCtx ??= new AudioContext();
      await audioCtx.resume();
      if (!buffer) buffer = await audioCtx.decodeAudioData(await soundtrack());
    }
  } catch {
    notify('Lecture sans ambiance audio sur ce navigateur.');
  }
  if (turn !== token) return;
  started = performance.now() - 1000 * time;
  function frame(now) {
    if (turn !== token) return;
    seek(Math.min(line.total, (now - started) / 1000));
    playCue();
    if (time < line.total) requestAnimationFrame(frame);
    else pause();
  }
  frame(performance.now());
}
$('play').onclick = play;
$('full').onclick = () => $('viewer').requestFullscreen();
$('start').onclick = () => {
  pause();
  seek(0);
};
$('time').oninput = (e) => {
  pause();
  seek(+e.target.value);
};
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.target === document.body && !$('output').open) {
    e.preventDefault();
    play();
  }
});
function seek(t) {
  time = clamp(t, 0, line.total);
  const next = line.at(time);
  if (index !== next) {
    index = next;
    inspect();
  }
  draw();
}
const props = ['duration', 'z1', 'z2', 'fx', 'fy', 'transition', 'effect'];
function scrollRail(btn) {
  const rail = $('rail'),
    r = rail.getBoundingClientRect(),
    b = btn.getBoundingClientRect();
  if (b.left < r.left) rail.scrollLeft += b.left - r.left - 14;
  if (b.right > r.right) rail.scrollLeft += b.right - r.right + 14;
}
function inspect() {
  const s = current();
  $('settings').inert = !s;
  $('index').textContent = s ? index + 1 + ' / ' + film.scenes.length : '';
  $('sceneTitle').textContent = s ? 'Illustration ' + (index + 1) : 'Film vide';
  for (const key of [
    'left',
    'right',
    'dup',
    'remove',
    'replace',
    'play',
    'start',
    'export',
    'time',
  ])
    $(key).disabled = !s;
  $('left').disabled = !index;
  $('right').disabled = index >= film.scenes.length - 1;
  $('rail').querySelector('.active')?.classList.remove('active');
  const btn = $('rail').children[index];
  if (btn) {
    btn.classList.add('active');
    scrollRail(btn);
  }
  if (s) {
    for (const key of props) $(key).value = s[key];
    $('effect').max = s.duration;
    $('speedRow').hidden = s.transition === 'cut' || index === 0;
    $('transition').disabled = index === 0;
  }
  select(
    s?.bubbles.find(
      (b) =>
        b.on <= time - line.starts[index] && b.off > time - line.starts[index],
    ) || s?.bubbles[0],
    false,
  );
}
function focusBubble() {
  if (selected)
    time =
      line.starts[index] +
      Math.min(
        selected.off - 0.01,
        Math.max(
          selected.on + 0.25,
          index && current().transition !== 'cut' ? current().effect : 0,
        ),
      );
  draw();
}
function select(b, focus = true) {
  selected = b;
  $('speech').hidden = !b;
  $('labels').replaceChildren();
  for (const [j, item] of (current()?.bubbles || []).entries()) {
    const button = document.createElement('button');
    button.textContent = j + 1 + ' · ' + (item.text || 'Texte');
    button.classList.toggle('active', item === b);
    button.onclick = () => {
      pause();
      select(item);
    };
    $('labels').append(button);
  }
  if (!b) return;
  for (const key of ['kind', 'size', 'on', 'off']) $(key).value = b[key];
  $('words').value = b.text;
  $('off').max = current().duration;
  $('on').max = (current().duration - 0.1).toFixed(1);
  if (focus) focusBubble();
}
function rebuild(i, mark = false) {
  pause();
  line = track(film.scenes);
  index = clamp(i, 0, Math.max(0, film.scenes.length - 1));
  time =
    (line.starts[index] || 0) +
    (current() ? Math.min(current().duration * 0.5, 1.3) : 0);
  $('time').max = line.total;
  $('count').textContent =
    film.scenes.length +
    (film.scenes.length === 1 ? ' illustration · ' : ' illustrations · ') +
    clock(line.total);
  $('rail').replaceChildren(
    ...film.scenes.map((s, j) => {
      const button = document.createElement('button'),
        img = new Image(),
        label = document.createElement('span');
      img.src = source(s.image);
      img.loading = 'lazy';
      img.draggable = false;
      img.alt = '';
      label.textContent = j + 1 + ' · ' + s.duration + ' s';
      button.append(img, label);
      button.draggable = true;
      button.onclick = () => {
        pause();
        index = j;
        time = line.starts[j] + Math.min(s.duration * 0.5, 1.3);
        inspect();
        draw();
      };
      button.ondragstart = (e) =>
        e.dataTransfer.setData('application/x-bd', String(j));
      button.ondragover = (e) => e.preventDefault();
      button.ondrop = (e) => {
        const v = e.dataTransfer.getData('application/x-bd');
        if (v !== '') {
          e.preventDefault();
          e.stopPropagation();
          move(+v, j);
        }
      };
      return button;
    }),
  );
  inspect();
  draw();
  if (mark) changed();
}
function move(a, b) {
  const list = film.scenes;
  list.splice(b, 0, ...list.splice(a, 1));
  rebuild(b, true);
}
$('left').onclick = () => move(index, index - 1);
$('right').onclick = () => move(index, index + 1);
$('dup').onclick = () => {
  film.scenes.splice(index + 1, 0, structuredClone(current()));
  rebuild(index + 1, true);
};
$('remove').onclick = () => {
  if (confirm('Retirer cette illustration et ses bulles du montage ?')) {
    film.scenes.splice(index, 1);
    rebuild(index, true);
  }
};
$('plus').onclick = () => {
  pause();
  const b = bubble(
    'Mon dialogue',
    'talk',
    750,
    310,
    50,
    0,
    current().duration,
    860,
    510,
  );
  current().bubbles.push(b);
  select(b);
  changed();
  $('words').select();
};
$('del').onclick = () => {
  pause();
  const s = current();
  s.bubbles = s.bubbles.filter((b) => b !== selected);
  select(s.bubbles[0]);
  draw();
  changed();
};
$('words').oninput = (e) => {
  pause();
  selected.text = e.target.value;
  $('labels').querySelector('.active').textContent =
    current().bubbles.indexOf(selected) + 1 + ' · ' + selected.text;
  focusBubble();
  changed();
};
for (const key of [...props, 'kind', 'on', 'off', 'size']) {
  const el = $(key);
  el[el.type === 'range' ? 'oninput' : 'onchange'] = () => {
    pause();
    const s = current(),
      isScene = props.includes(key),
      obj = isScene ? s : selected;
    const prev = obj[key];
    if (el.tagName === 'SELECT') obj[key] = el.value;
    else obj[key] = Math.round(clamp(+el.value, +el.min, +el.max) * 10) / 10;
    if (key === 'duration') {
      for (const b of s.bubbles) {
        b.on = Math.min(b.on, +(s.duration - 0.1).toFixed(1));
        b.off = b.off === prev ? s.duration : Math.min(b.off, s.duration);
      }
      s.effect = Math.min(s.effect, s.duration);
      rebuild(index, true);
      return;
    }
    if (key === 'on') obj.on = Math.min(obj.on, +(obj.off - 0.1).toFixed(1));
    if (key === 'off') obj.off = Math.max(obj.off, +(obj.on + 0.1).toFixed(1));
    el.value = obj[key];
    changed();
    if (!isScene) focusBubble();
    else if (['effect', 'transition'].includes(key)) {
      $('speedRow').hidden = s.transition === 'cut' || !index;
      time = line.starts[index];
      play();
    } else {
      if (key === 'z2') time = line.starts[index] + s.duration - 0.01;
      if (key === 'z1')
        time =
          line.starts[index] +
          (index && s.transition !== 'cut'
            ? Math.min(s.effect, s.duration - 0.01)
            : 0);
      draw();
    }
  };
}
let drag;
function pos(e) {
  const r = canvas.getBoundingClientRect();
  return [
    ((e.clientX - r.left) * 1600) / r.width,
    ((e.clientY - r.top) * 900) / r.height,
  ];
}
canvas.onpointerdown = (e) => {
  pause();
  const [x, y] = pos(e);
  const tip = hits.find(
    (h) =>
      h.b === selected && h.comic && Math.hypot(h.b.tx - x, h.b.ty - y) < 38,
  );
  const h =
    tip ||
    hits
      .slice()
      .reverse()
      .find(
        (h) => Math.abs(h.cx - x) < h.w / 2 && Math.abs(h.cy - y) < h.h / 2,
      );
  if (!h) {
    selected = null;
    select(null, false);
    draw();
    return;
  }
  select(h.b, false);
  drag = { tip, x, y, h };
  canvas.setPointerCapture(e.pointerId);
  draw();
};
canvas.onpointermove = (e) => {
  if (!drag) return;
  const [x, y] = pos(e),
    { h, tip } = drag;
  if (tip) {
    h.b.tx = clamp(x, 0, 1600);
    h.b.ty = clamp(y, 0, 900);
  } else {
    h.b.x = clamp(h.cx + x - drag.x, h.w / 2, 1600 - h.w / 2);
    h.b.y = clamp(h.cy + y - drag.y, h.h / 2, 900 - h.h / 2);
  }
  changed();
  draw();
};
canvas.onlostpointercapture = () => (drag = null);
let replacing = false;
function picker(replace) {
  replacing = replace;
  $('files').multiple = !replace;
  $('files').click();
}
$('add').onclick = () => picker(false);
$('replace').onclick = () => picker(true);
$('files').onchange = (e) => {
  upload([...e.target.files], replacing);
  e.target.value = '';
};
$('desk').ondragover = (e) => e.preventDefault();
document.addEventListener('paste', async (e) => {
  if (
    opening ||
    job ||
    $('desk').inert ||
    document.querySelector('dialog[open]') ||
    e.target.closest('input,textarea,[contenteditable]')
  )
    return;
  const files = [...e.clipboardData.files].filter((f) =>
    f.type.startsWith('image/'),
  );
  if (!files.length) return;
  e.preventDefault();
  const key = current()?.image;
  const image = images.get(key);
  if (
    files.length !== 1 ||
    key?.length !== 36 ||
    !image?.complete ||
    image.naturalWidth
  ) {
    await upload(files, false);
    return;
  }
  // Repair a missing private asset without changing film IDs or overwriting any file.
  if (
    !confirm(
      'Rétablir l’illustration manquante avec cette image et conserver les réglages de la scène ?',
    )
  )
    return;
  try {
    const file = files[0];
    const decoded = await createImageBitmap(file);
    decoded.close();
    await request('/images/' + key, { method: 'PUT', body: file });
    images.delete(key);
    rebuild(index);
    notify('Illustration restaurée.');
  } catch {
    notify('Impossible de restaurer l’illustration.');
  }
});
$('desk').ondrop = (e) => {
  e.preventDefault();
  if (e.dataTransfer.files.length) upload([...e.dataTransfer.files], false);
};
async function upload(files, replace) {
  pause();
  const start = replace ? index : film.scenes.length;
  $('desk').inert = true;
  document.querySelector('header').inert = true;
  try {
    for (const [j, file] of files.entries()) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type))
        throw Error('Choisis des images PNG, JPEG ou WebP.');
      status('Importation ' + (j + 1) + ' / ' + files.length);
      const img = await createImageBitmap(file),
        c = document.createElement('canvas'),
        scale = Math.min(1, 3072 / Math.max(img.width, img.height));
      c.width = Math.max(1, img.width * scale);
      c.height = Math.max(1, img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      img.close();
      const body = await new Promise((resolve) =>
        c.toBlob(resolve, 'image/webp', 0.94),
      );
      if (!body || body.type !== 'image/webp')
        throw Error('Utilise Chrome pour importer ces images.');
      const key = uid();
      await request('/images/' + key, { method: 'PUT', body });
      if (replace) current().image = key;
      else film.scenes.push(scene(key));
      changed();
    }
  } catch (e) {
    notify(e.message);
  } finally {
    rebuild(start);
    $('desk').inert = false;
    document.querySelector('header').inert = false;
    if (dirty) save();
    else status('Importation terminée');
  }
}
let job;
$('export').onclick = () => {
  pause();
  $('info').textContent = $('count').textContent + ' · 25 images/s';
  $('destination').hidden = !window.showSaveFilePicker || line.total <= 120;
  $('notice').textContent = '';
  $('output').showModal();
};
$('cancel').onclick = () => (job ? job.abort() : $('output').close());
$('output').oncancel = (e) => {
  if (job) {
    e.preventDefault();
    job.abort();
  }
};
$('go').onclick = async () => {
  job = new AbortController();
  const bar = document.querySelector('progress');
  $('quality').hidden = $('go').hidden = true;
  bar.hidden = false;
  bar.value = 0;
  $('cancel').textContent = 'Annuler';
  $('notice').className = '';
  const direct = !$('destination').hidden && $('direct').checked;
  $('direct').disabled = true;
  $('notice').textContent = direct
    ? 'Choisis où enregistrer la vidéo…'
    : 'Préparation…';
  try {
    await exportFilm(
      structuredClone(film),
      +$('quality').value,
      job.signal,
      (f) => {
        bar.value = f;
        $('notice').textContent = 'Encodage · ' + Math.floor(100 * f) + ' %';
      },
      direct,
    );
    $('notice').textContent = 'MP4 prêt.';
  } catch (e) {
    $('notice').className = 'bad';
    $('notice').textContent =
      e.name === 'AbortError' ? 'Export annulé.' : e.message;
  } finally {
    job = null;
    $('direct').disabled = false;
    bar.hidden = true;
    $('quality').hidden = $('go').hidden = false;
    $('cancel').textContent = 'Fermer';
  }
};
setupChatGuide({
  comic: true,
  context: () => {
    pause();
    return {
      name: film.name || 'Sans titre',
      index,
      scene: current(),
      selected,
      filmId: rev && !dirty && !saving ? id : null,
    };
  },
});
// A remote edit never interrupts an export, playback, a drag or a local change.
function available() {
  return (
    !document.hidden &&
    !dirty &&
    !saving &&
    !opening &&
    !playing &&
    !drag &&
    !job &&
    !$('desk').inert &&
    !document.querySelector('dialog[open]') &&
    !document.activeElement?.matches('input,textarea,select')
  );
}
async function refreshBD() {
  if (refreshing || !available()) return;
  refreshing = true;
  const priorId = id,
    priorEpoch = epoch,
    previous = rev;
  const safe = () =>
    available() && id === priorId && epoch === priorEpoch && rev === previous;
  try {
    const known = new Set(Array.from($('films').options, (o) => o.value));
    const films = await list();
    if (!safe()) return;
    const added = films.find((f) => f.id !== id && !known.has(f.id));
    if (added) notify('Nouveau film dans « Mes films » · ' + added.name);
    const item = films.find((f) => f.id === id);
    if (!item || !rev) return;
    if (item.revision === rev) {
      status('Enregistré');
      return;
    }
    const r = await request('/films/' + id);
    const saved = await r.json(),
      nextRev = r.headers.get('etag');
    if (!safe() || nextRev === rev) return;
    const localTime = time - (line.starts[index] || 0);
    film = saved;
    rev = nextRev;
    $('title').value = film.name;
    $('sound').checked = film.sound;
    rebuild(index);
    if (current())
      seek(line.starts[index] + Math.min(localTime, current().duration - 0.01));
    status('Enregistré');
    notify('Le montage a été actualisé.');
  } catch {
    if (safe()) status('Synchronisation en attente', true);
  } finally {
    refreshing = false;
  }
}
let recent;
try {
  const all = await list();
  recent = all.find((o) => o.id === localStorage.getItem('bd-film')) || all[0];
} catch {}
const wanted = new URLSearchParams(location.search).get('film');
await open(/^[a-f0-9-]{36}$/.test(wanted) ? wanted : recent?.id || sample());
window.addEventListener('focus', refreshBD);
document.addEventListener('visibilitychange', refreshBD);
document.getElementById('chatGuide').addEventListener('close', refreshBD);
setInterval(refreshBD, 12000);
