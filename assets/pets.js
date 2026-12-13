(() => {
  'use strict';
  const stage = document.getElementById('page-pets');
  const homes = document.getElementById('pet-homes');
  if (!stage || !homes) return;

  // Each cel records a rectangle in the original sheet plus the horizontal
  // anchor of its pelvis. Trimmed frames can then share one ground line.
  const dragonite = {
    sheet: 'assets/dragonite-poses.webp', width: 1448, height: 1086, unit: 270,
    portrait: '54 0 271 342',
    frames: [
      [54,0,271,342,179], [435,0,249,339,532], [781,0,266,340,891], [1162,0,245,343,1250],
      [57,361,262,349,175], [385,362,312,320,520], [698,396,375,272,873], [1113,385,316,283,1246],
      [32,718,296,351,175], [402,723,274,339,537], [765,726,270,336,896], [1097,825,325,230,1258]
    ]
  };
  const slowpoke = {
    sheet: 'assets/slowpoke-poses.webp', width: 1536, height: 1024, unit: 309,
    portrait: '13 811 358 188',
    frames: [
      [29,16,318,303,182], [412,21,325,296,565], [794,27,331,276,947], [1177,13,336,304,1330],
      [30,362,321,307,182], [437,368,302,298,584], [825,357,294,312,960], [1195,372,309,297,1341],
      [13,709,360,291,181], [397,749,360,251,565], [775,819,366,175,945], [1159,819,368,175,1329]
    ]
  };

  function sprite(art, crop) {
    return `<svg aria-hidden="true" viewBox="${crop}"><image href="${art.sheet}"
      width="${art.width}" height="${art.height}"/></svg>`;
  }

  function showFrame(p, index) {
    if (p.frame === index) return;
    p.frame = index;
    p.actor.dataset.frame = index;
    const [x, y, w, h, pivot] = p.art.frames[index];
    const offset = (pivot - x) / p.art.unit;
    p.sprite.setAttribute('viewBox', [x,y,w,h].join(' '));
    p.sprite.style.width = `calc(var(--pet) * ${w / p.art.unit})`;
    p.sprite.style.left = `calc(50% - var(--pet) * ${offset})`;
  }

  // Redraw only when the pose changes. Feet are phased by distance covered,
  // wings by time. At rest the pets linger in each pose for several seconds.
  function animatePose(p) {
    if (p.actor.hidden) return;
    const t = clock - p.since;
    const dragon = p === courier;
    if (p.state === 'peek' || p.state === 'found') {
      // The two reclining cels are aligned, including the nose and forepaws.
      const blink = !dragon && p.state === 'peek' && ((t > 1.6 && t < 2) || (t > 4.5 && t < 4.85));
      if (p.blink !== blink) {
        p.blink = blink;
        p.portrait.setAttribute('viewBox', blink ? '397 811 358 188' : p.art.portrait);
      }
      return;
    }
    let frame = 4;
    switch (p.state) {
      case 'walk':
        if (p.path.flight) frame = [5,6,7,6][Math.floor(t * 6.4) % 4];
        else {
          const stride = dragon ? .69 : .48;
          const steps = Math.hypot(p.x - p.path.x0, p.y - p.path.y0) / (size * stride);
          frame = Math.floor(Math.min(steps * 4, t * 9)) % 4;
        }
        break;
      case 'sit':
        frame = dragon ? (t < 2.8 ? 9 : 10) : (t < 1.6 ? 5 : t < 3.5 ? 8 : 9);
        break;
      case 'sleep':
        if (dragon) frame = t < .6 ? 9 : t < 1.75 ? 10 : 11;
        else frame = t < .4 ? 8 : t < 1.25 ? 9 : t % 5.6 > 4.8 ? 11 : 10;
        break;
      case 'wake':
        frame = dragon ? (t < .4 ? 10 : t < 1.3 ? 9 : 4) : (t < .7 ? 9 : t < 1.2 ? 8 : 5);
        break;
      case 'deliver':
        frame = t >= .35 && t < 1.2 ? 8 : 4;
        break;
      case 'receive':
        frame = t < .9 ? 8 : t < 2.25 ? 5 : t < 2.65 ? 7 : 5;
        break;
      case 'play':
        if (dragon) frame = t < .35 ? 4 : t < 1.52 ? 8 : 4;
        else frame = t < .5 ? 5 : t < 1.6 ? 6 : t < 2.3 ? 7 : 5;
        break;
      case 'idle':
        if (!dragon && p.loaf) frame = 8;
        break;
    }
    showFrame(p, frame);
  }

  const letter = `<svg viewBox="0 0 42 34" aria-hidden="true" stroke="#86533c" stroke-width="2.3" stroke-linejoin="round">
    <rect x="2" y="4" width="38" height="27" rx="3" fill="#fff6de"/>
    <path d="M3 6L21 20L39 6M3 30L16 17M39 30L26 17" fill="none" stroke="#be8659"/>
    <path d="M21 23C7 14 19 11 21 15C24 10 34 15 21 23" stroke="none" fill="#cf5853"/>
  </svg>`;

  // A tiny mailbox and a lily pool distinguish the two beds, even when empty.
  function bedArt(isMail) {
    const props = isMail ? `
      <path fill="#9d7754" d="M29 30H38V67H29Z"/>
      <path fill="#437c65" d="M6 39V20Q6 6 22 6H47Q58 6 58 20V39Z"/>
      <path fill="#76a28a" d="M35 39V20C35 2 58 2 58 20V39Z"/>
      <path d="M41 21H52" stroke-width="4"/>
      <path fill="#e98a62" d="M22 26V2H38V12H23V26Z"/>
      <circle cx="22" cy="25" r="3" fill="#ffe2a0"/>
      <path d="M20 54Q15 28 2 33Q0 49 20 54" fill="#8fb489"/>` : `
      <path d="M110 65Q151 50 181 63Q195 75 156 81H103" fill="#83b7a4"/>
      <path d="M145 58Q167 40 153 15M152 61Q168 56 177 28" stroke="#699571" stroke-width="3" fill="none"/>
      <path d="M151 10L155 24M178 24L175 35" stroke="#ac7352" stroke-width="8"/>
      <path fill="#7aa278" d="M141 58Q124 54 130 33Q145 35 141 58M156 60Q175 42 182 47Q183 64 156 60"/>`;
    return `<svg viewBox="0 0 186 90" aria-hidden="true" stroke="#635443" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="94" cy="79" rx="80" ry="9" fill="#486c4a" opacity=".14" stroke="none"/>
      ${props}
      <path d="M24 53C14 75 42 84 90 84C148 85 171 75 161 53Z" fill="${isMail ? '#c99a67' : '#71a898'}"/>
      <ellipse cx="93" cy="55" rx="70" ry="22" fill="${isMail ? '#eabc82' : '#b1d1ac'}"/>
      <ellipse cx="93" cy="54" rx="58" ry="15" fill="${isMail ? '#a97a53' : '#578e81'}"/>
      <path d="M41 59Q44 43 73 47Q117 37 143 56C143 70 66 74 41 59Z" stroke-width="1.7" fill="${isMail ? '#fde1ab' : '#f4c1bb'}"/>
      <path d="M52 75L59 81M73 77L80 83M97 77L104 83M121 75L129 80" stroke="#fff1ca" stroke-width="3" stroke-opacity=".68"/>
      <g transform="${isMail ? 'translate(143 66)' : 'translate(47 66) scale(-1 1)'}">
        <path d="M7 1Q10 -27 27 -27Q28 -11 7 1M10 2Q37 -12 39 -3Q37 10 10 2" fill="#77a471" stroke="#4b7050"/>
        <path fill="#fffbed" stroke="#ae895f" d="M-4 -6C-6 -17 7 -16 6 -7C15 -12 19 1 9 2C15 12 2 14 1 7C-5 15 -14 8 -9 2C-19 -3 -13 -12 -4 -6Z"/>
        <circle cx="0" cy="0" r="4" fill="#edaa42" stroke="none"/>
      </g>
    </svg>`;
  }

  // Clip the roaming layer to the viewport. The beds are ordinary document
  // elements below Education, independent of the pets' current position.
  const scene = document.createElement('div');
  scene.className = 'pet-scene';
  const makePet = (name, art, side) => {
    const bed = document.createElement('button');
    bed.type = 'button';
    bed.className = 'pet-bed ' + (side === 1 ? 'bed-left' : 'bed-right');
    bed.innerHTML = bedArt(side === 1);
    homes.append(bed);
    const actor = document.createElement('button');
    actor.type = 'button';
    actor.className = 'pet-runner ' + name.toLowerCase();
    actor.innerHTML = `
      <span class="pet-shadow"></span>
      <span class="pet-face">
        <span class="pet-lift">${sprite(art, art.frames[4].slice(0,4).join(" "))}</span>
        <span class="pet-look">${sprite(art, art.portrait)}</span>
      </span>
      <span class="pet-snore" aria-hidden="true"><i>z</i><i>z</i></span>
      <span class="pet-reaction" aria-hidden="true">
        <svg viewBox="0 0 32 30"><path fill="#db7771" stroke="#a7544c" stroke-width="1.5" d="M16 27C-13 10 9 -6 16 8C24 -6 45 10 16 27Z"/></svg>
      </span>
      <span class="pet-bubbles" aria-hidden="true"><i></i><i></i><i></i></span>`;
    scene.append(actor);
    return { name, art, bed, actor, side, origin: side, sprite: actor.querySelector('.pet-lift svg'),
      portrait: actor.querySelector('.pet-look svg'), blink: false,
      state: '', x: 0, y: 0, since: 0, until: 0, nextSit: 0,
      nextPlay: 0, nextNap: 0, nextPeek: 0, path: null, corner: null };
  };
  const courier = makePet('Dragonite', dragonite, 1);
  const friend = makePet('Slowpoke', slowpoke, -1);
  const pair = [courier, friend];
  const delivery = document.createElement('span');
  delivery.className = 'pet-transfer';
  delivery.innerHTML = `<span class="pet-letter">${letter}</span>`;
  scene.append(delivery);

  const controls = document.createElement('div');
  controls.className = 'pet-controls';
  controls.innerHTML = `
    <button type="button" class="pet-seek" aria-label="Play hide-and-seek" title="Play hide-and-seek">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <ellipse cx="4" cy="10" rx="2.1" ry="3" transform="rotate(-24 4 10)"/>
        <ellipse cx="20" cy="10" rx="2.1" ry="3" transform="rotate(24 20 10)"/>
        <ellipse cx="9" cy="5.5" rx="2.3" ry="3.3"/><ellipse cx="15" cy="5.5" rx="2.3" ry="3.3"/>
        <path d="M5 18C5 15 9 10 12 10S19 15 19 18C19 23 14 20 12 20S5 23 5 18"/>
      </svg>
    </button>
    <button type="button" class="pet-pause">
      <svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
        <path class="pause-bars" d="M5 4h3.5v12H5zm6.5 0H15v12h-3.5z"/>
        <path class="play-arrow" d="M5 3L16 10L5 17Z"/>
      </svg>
    </button>`;
  const seek = controls.querySelector('.pet-seek');
  const pause = controls.querySelector('.pet-pause');
  stage.append(controls, scene);
  stage.hidden = homes.hidden = false;

  const random = (min, max) => min + Math.random() * (max - min);
  const limit = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const remember = 'homepage-pets-paused';
  let paused = motion.matches;
  try { paused ||= localStorage.getItem(remember) === 'yes'; } catch {}
  let clock = 0, lastFrame = 0, frameId = 0, idleTimer = 0, layoutDirty = true;
  let width, height, size, gutter, floor = 0, zone, scrollTimer = 0;
  let meeting = '', nextVisit = 1.3, goodbye = 0;

  function label(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
  }

  function state(p, action, duration = 0) {
    p.path = null;
    p.since = clock;
    p.until = clock + duration;
    p.loaf = action === 'idle' && p === friend && (clock < 1 || Math.random() < .48);
    p.state = p.actor.dataset.state = action;
    p.actor.classList.remove('airborne');
    p.actor.hidden = action === 'away' || (action === 'sleep' && !p.home.visible);
    const verb = action === 'sleep' ? 'Wake ' : action === 'peek' ? 'Find ' : 'Play with ';
    label(p.actor, verb + p.name);
    label(p.bed, action === 'sleep' ? 'Wake ' + p.name + ' in its nest' : 'Call ' + p.name + ' home for a nap');
  }

  function face(p, right) {
    p.actor.classList.toggle('faces-right', right);
  }

  function place(p, x, y) {
    p.x = x;
    p.y = y;
    p.actor.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-100%)`;
  }

  function startDay(p) {
    p.nextSit = clock + random(11, 24);
    p.nextPlay = clock + random(16, 27);
    p.nextNap = clock + random(44, 68);
    p.nextPeek = clock + random(17, 30);
  }

  function rest(p) {
    face(p, p.origin === 1);
    state(p, 'sleep', random(13, 22));
    place(p, p.home.x, p.home.y);
  }

  function wake(p, tapped = false) {
    startDay(p);
    state(p, 'wake', 2);
    if (tapped) love(p);
  }

  function play(p, tapped = false) {
    p.nextPlay = clock + random(22, 40);
    state(p, 'play', p === courier ? 2.35 : 2.95);
    if (tapped) love(p);
  }

  function love(p) {
    const heart = p.actor.querySelector('.pet-reaction');
    heart.getAnimations().forEach(a => a.cancel());
    heart.animate([
      { opacity: 0, transform: 'translateY(4px) scale(.45)' },
      { opacity: 1, transform: 'translateY(-3px) scale(1)', offset: .28 },
      { opacity: 0, transform: 'translateY(-16px) scale(.82)' }
    ], { duration: 1450, easing: 'ease-out' });
  }

  // Fit a face into the first available gap near either corner. If both
  // corners are full of text, keep the whole button inside the page margin.
  function peekSpot(p) {
    const left = p.side === 1, top = p.corner === 'top';
    const full = Math.round(size * 1.09);
    let h = full, y = top ? 9 : height - 9 - h;
    if (gutter < full * .64) {
      const blocks = [];
      const content = 'a, p, h1, h2, h3, .section-note, .news-scroll, .pet-controls, .pet-bed, .institution-logo, .paper-meta';
      for (const el of document.querySelectorAll(content)) {
        const r = el.getBoundingClientRect();
        if (!r.height || r.bottom < 0 || r.top > height) continue;
        if ((left ? r.left : width - r.right) > full * .64) continue;
        blocks.push(r);
      }
      blocks.sort((a, b) => a.top - b.top);
      blocks.push({ top: height - 3, bottom: height });
      h = Math.min(full, Math.floor(gutter * 1.65));
      y = top ? 7 : height - 7 - h;
      let start = 7, best = Infinity;
      for (const r of blocks) {
        const end = Math.floor(r.top) - 4;
        const room = Math.min(full, end - start);
        const upper = start < height - end;
        const inset = upper ? start : height - end;
        const cost = inset + (full - room) * 1.8 + (top === upper ? 0 : 45);
        if (inset < height * .23 && room >= full * .62 && cost < best) {
          best = cost;
          h = room;
          y = upper ? start : end - h;
        }
        start = Math.max(start, Math.ceil(r.bottom) + 4);
      }
    }
    const w = Math.round(h * .54);
    p.actor.style.setProperty('--reveal', w + 'px');
    p.actor.style.setProperty('--look', h + 'px');
    p.actor.classList.toggle('low-corner', y > height/2);
    place(p, left ? w/2 : width - w/2, y + h);
  }

  function peek(p) {
    p.corner = Math.random() < .5 ? 'top' : 'bottom';
    p.nextPeek = clock + random(28, 52);
    const duration = random(5.6, 8.8);
    p.actor.style.setProperty('--peek-time', duration + 's');
    state(p, 'peek', duration);
    face(p, p.side === 1);
    peekSpot(p);
  }

  function found(p) {
    state(p, 'found', 1.4);
    love(p);
  }

  // Use time-based paths so position and foot speed don't depend on refresh rate.
  function travel(p, x, y, arrival = 'idle', maxSeconds = 8) {
    const distance = Math.hypot(x - p.x, y - p.y);
    const speed = (p === courier ? 62 : 40) * size/90;
    const seconds = limit(distance / (speed * random(.9, 1.12)), .45, maxSeconds);
    state(p, 'walk', seconds);
    const flight = p === courier && (distance > size * 2.6 || Math.abs(p.y-y) > 35);
    p.actor.classList.toggle('airborne', flight);
    if (Math.abs(x - p.x) > 4) face(p, x > p.x);
    p.path = { x0: p.x, y0: p.y, x, y, seconds, arrival, flight };
  }

  function offscreen(p, arrival = 'peek') {
    const x = p.side === 1 ? -size : width + size;
    travel(p, x, p.y, arrival, arrival === 'peek' ? 2.5 : 4.4);
  }

  function home(p) {
    if (zone === 'homes') {
      if (p.state === 'peek' || p.state === 'found') place(p, p.side === 1 ? -size : width + size, floor);
      travel(p, p.home.x, p.home.y, 'sleep', 4);
    } else if (zone === 'corners' || p.state === 'peek' || p.state === 'found') rest(p);
    else offscreen(p, 'sleep');
  }

  function choose(p, returning = false) {
    if (zone === 'corners') {
      state(p, 'away', random(6, 13));
      return;
    }
    const left = p.side === 1;
    if (zone === 'margins') {
      const x = random(size*.68, Math.max(size*.69, gutter-size*.78));
      const y = random(size*1.65, height-46);
      travel(p, left ? x : width-x, y, 'idle', 6.5);
      return;
    }
    const other = p === courier ? friend : courier;
    const closest = left ? Math.min : Math.max;
    const together = !['peek','found','away','sleep'].includes(other.state);
    const boundary = together ? closest(other.x, other.path?.x ?? other.x) : (left ? width : 0);
    const maxTravel = limit((left ? boundary : width-boundary) - size*1.2,
      size*.7, Math.min(width*.79, width-size*1.9));
    const far = returning || (left ? p.x : width - p.x) < width*.29;
    const distance = maxTravel * (far ? random(.74, 1) : random(.2,.54));
    const x = limit(distance, size*.7, width-size*.7);
    travel(p, left ? x : width-x, floor);
  }

  function emerge(p) {
    if (zone === 'corners') return state(p, 'away', random(7, 16));
    const y = zone === 'margins' ? random(height*.37,height*.86) : floor;
    place(p, p.side === 1 ? -size*.65 : width+size*.65, y);
    choose(p, true);
  }

  function advance(p) {
    if (p.path) {
      const path = p.path;
      const t = limit(1 - (p.until-clock)/path.seconds, 0, 1);
      const u = t - Math.sin(2 * Math.PI * t) * .045;
      const arc = path.flight ? Math.sin(Math.PI*t) * (zone === 'margins' ? size*.52 : size*.11) : 0;
      place(p, path.x0 + (path.x-path.x0)*u, path.y0 + (path.y-path.y0)*u - arc);
      if (t < 1) return;
      if (path.arrival === 'peek') return peek(p);
      if (path.arrival === 'sleep') return rest(p);
      if (path.arrival === 'wait') return state(p, 'wait');
      return state(p, 'idle', random(2.5,5.5));
    }
    if (meeting || clock < p.until) return;
    switch (p.state) {
      case 'peek': case 'found': return emerge(p);
      case 'away': return peek(p);
      case 'sleep':
        if (zone === 'homes') return wake(p);
        startDay(p);
        return emerge(p);
      case 'sit': case 'wake': case 'play': return state(p, 'idle', random(1,2));
    }
    if (clock >= p.nextNap && (zone === 'homes' ||
        pair.every(other => other.state !== 'sleep' && other.path?.arrival !== 'sleep'))) return home(p);
    if (clock >= p.nextPeek) return offscreen(p);
    if (clock >= p.nextPlay) return play(p);
    if (clock >= p.nextSit) {
      p.nextSit = clock + random(25,43);
      return state(p, 'sit', random(4.2,6.1));
    }
    choose(p);
  }

  function cancelVisit() {
    if (!meeting) return;
    meeting = '';
    stage.classList.remove('delivering');
    nextVisit = clock + random(49, 75);
    pair.forEach(p => state(p, 'idle', random(.6, 1.6)));
  }

  function visit() {
    if (!meeting && zone === 'intro' && clock >= nextVisit &&
        pair.every(p => p.state === 'idle' || p.path?.arrival === 'idle')) {
      meeting = 'approach';
      for (const p of pair) travel(p, width/2 - p.side*size*.64, floor, 'wait', 5);
    }
    if (meeting === 'approach' && pair.every(p => p.state === 'wait')) {
      meeting = 'handoff';
      pair.forEach(p => face(p, p.side === 1));
      state(courier, 'deliver');
      state(friend, 'receive');
      stage.classList.add('delivering');
      delivery.classList.toggle('reverse', courier.side < 0);
      goodbye = clock + 3.1;
    }
    if (meeting === 'handoff' && clock >= goodbye) {
      cancelVisit();
      pair.forEach(p => {
        if (p.nextPeek < clock + 4) offscreen(p);
        else choose(p);
      });
    }
  }

  function hideAndSeek() {
    cancelVisit();
    nextVisit = clock + 28;
    for (const p of pair) {
      if (p.state === 'sleep') startDay(p);
      if (zone === 'corners' || p.actor.hidden || p.state === 'peek' || p.state === 'found') {
        state(p, 'away', random(.55, 1.25));
      } else offscreen(p);
      // Run off one edge, then surprise the visitor from the opposite side.
      p.side *= -1;
    }
  }

  function measure() {
    layoutDirty = false;
    const track = stage.getBoundingClientRect(), garden = homes.getBoundingClientRect();
    const prevZone = zone, prevFloor = floor, oldWidth = width;
    width = document.documentElement.clientWidth;
    height = window.innerHeight;
    gutter = track.left;
    // The measuring element keeps CSS and motion in sync across breakpoints.
    size = ruler.offsetWidth;
    if (garden.top < height - size*.67 && garden.bottom > 0) {
      zone = 'homes';
      floor = garden.bottom - size*.12;
    } else if (track.bottom > size*.7 && track.bottom <= height + size*.24) {
      zone = 'intro';
      floor = track.bottom;
    } else if (gutter >= size*1.38 && height > size*3.4) {
      zone = 'margins';
    } else {
      zone = 'corners';
    }
    const changed = prevZone !== zone || oldWidth !== width;
    if (changed) cancelVisit();
    delivery.style.top = (floor - size * .82) + 'px';
    for (const p of pair) {
      if (zone === 'homes') p.side = p.origin;
      const bed = p.bed.getBoundingClientRect();
      p.home = { x: bed.left + bed.width/2, y: bed.bottom-bed.width*.115,
                 visible: bed.top < height + size && bed.bottom > 0 };
      if (changed && zone === 'intro' && p.state === 'sleep' && (paused || !p.home.visible)) {
        startDay(p);
        state(p, 'idle');
      }
      if (p.state === 'sleep') {
        place(p, p.home.x, p.home.y);
        p.actor.hidden = !p.home.visible;
      } else if (zone !== 'homes' && (p.state === 'peek' || p.state === 'found')) {
        if (!scrollTimer || changed) peekSpot(p);
      } else if (changed) {
        if (p.path?.arrival === 'sleep' && prevZone !== 'homes') { rest(p); continue; }
        if (zone !== 'homes' && p.path?.arrival === 'peek') { peek(p); continue; }
        const left = p.side === 1;
        if (zone === 'corners') {
          state(p, 'away', p === courier ? 1.6 : 5.8);
        } else {
          face(p, left);
          state(p, 'idle', random(1.7,3));
          if (zone === 'homes') {
            if (paused) rest(p);
            else {
              place(p, left ? width*.27 : width*.73, floor);
              home(p);
            }
          } else if (zone === 'intro') {
            const gap = Math.min(width*.2,size*2.42);
            place(p, width/2 - p.side*gap, floor);
          } else {
            place(p, left ? gutter/2 : width-gutter/2, height*(p === courier ? .44 : .71));
          }
        }
        if (prevZone && !paused && !p.actor.hidden) p.actor.animate([{opacity:0},{opacity:1}], {duration:330});
      } else if (zone === 'intro' || zone === 'homes') {
        const dy = floor - prevFloor;
        if (p.path) { p.path.y += dy; p.path.y0 += dy; }
        place(p, p.x, p.y + dy);
      }
      animatePose(p);
    }
  }

  function step(now) {
    frameId = 0;
    if (layoutDirty) measure();
    if (document.hidden || paused) {
      lastFrame = 0;
      return;
    }
    if (!lastFrame || now - lastFrame >= 30) {
      clock += lastFrame ? Math.min(.25, (now - lastFrame) / 1000) : 0;
      lastFrame = now;
      visit();
      for (const p of pair) {
        advance(p);
        animatePose(p);
      }
    }
    if (pair.some(p => p.path)) schedule();
    else idleTimer = setTimeout(schedule, meeting ? 75 : 135);
  }

  function schedule() {
    clearTimeout(idleTimer);
    if (!frameId) frameId = requestAnimationFrame(step);
  }

  function refresh() {
    layoutDirty = true;
    schedule();
  }

  function updateMotion() {
    lastFrame = 0;
    stage.classList.toggle('quiet', paused);
    label(pause, paused ? 'Resume pet animations' : 'Pause pet animations');
    seek.disabled = paused;
    for (const p of pair) {
      p.actor.disabled = p.bed.disabled = paused;
      p.actor.querySelector('.pet-reaction').getAnimations().forEach(a => paused ? a.pause() : a.play());
    }
    refresh();
  }

  pair.forEach(p => {
    p.actor.addEventListener('click', () => {
      if (p.state === 'peek' || p.state === 'found') return found(p);
      cancelVisit();
      if (p.state === 'sleep') wake(p, true);
      else play(p, true);
      schedule();
    });
    p.bed.addEventListener('click', () => {
      cancelVisit();
      if (p.state === 'sleep') wake(p, true);
      else home(p);
      schedule();
    });
  });
  seek.addEventListener('click', () => {
    hideAndSeek();
    schedule();
  });
  pause.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem(remember, paused ? 'yes' : 'no'); } catch {}
    updateMotion();
  });
  motion.addEventListener('change', e => {
    if (e.matches) { paused = true; updateMotion(); }
  });

  const ruler = document.createElement('span');
  ruler.className = 'pet-ruler';
  stage.append(ruler);
  pair.forEach(startDay);
  courier.nextPeek = 9;
  friend.nextPeek = 16;
  measure();
  updateMotion();
  window.addEventListener('resize', refresh, { passive: true });
  window.addEventListener('scroll', () => {
    if (gutter < size * .71) {
      scene.classList.add('scrolling');
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        scrollTimer = 0;
        scene.classList.remove('scrolling');
        refresh();
      }, 130);
    }
    refresh();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { lastFrame = 0; refresh(); });
  const observer = new ResizeObserver(refresh);
  observer.observe(stage);
  observer.observe(document.documentElement);
})();
