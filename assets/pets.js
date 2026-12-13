import { makePainter } from './pet-motion.js?v=4';

(() => {
  'use strict';
  const stage = document.getElementById('page-pets');
  const homes = document.getElementById('pet-homes');
  if (!stage || !homes) return;

  // Each cel records a rectangle in the original sheet plus the horizontal
  // anchor of its pelvis. Trimmed frames can then share one ground line.
  const dragonite = {
    courier: true, sheet: 'assets/dragonite-poses.webp', width: 1448, height: 1086, unit: 270,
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

  function smooth(t) {
    t = limit(t, 0, 1);
    return t * t * (3 - 2*t);
  }

  function animatePose(p) {
    p.blending = false;
    if (p.actor.hidden) return;
    const t = clock - p.since;
    const left = p.until - clock;
    const dragon = p === courier;
    if (p.state === 'peek' || p.state === 'found') {
      const blink = !dragon && p.state === 'peek' && ((t > 1.6 && t < 2) || (t > 4.5 && t < 4.85));
      if (p.blink !== blink) {
        p.blink = blink;
        p.portrait.setAttribute('viewBox', blink ? '397 811 358 188' : p.art.portrait);
      }
      return;
    }
    const pose = { mode: 'still', time: clock, right: p.right, frame: 4, lean: 0,
      dip: 0, lift: 0, phase: p.phase, beat: 0, gait: 0, air: 0 };
    switch (p.state) {
      case 'carry':
        pose.mode = 'carry';
        pose.held = t;
        pose.sway = hold.swing;
        pose.tug = hold.tug;
        pose.frame = dragon ? 9 : 5;
        break;
      case 'placed':
        pose.frame = dragon ? 9 : 5;
        pose.lean = p.drop.tilt*(1-smooth(t/.32)) + .012*Math.sin(1.7*t);
        break;
      case 'walk': {
        const path = p.path;
        const moving = smooth(t/.21) * smooth(left/.24);
        pose.mode = 'stride';
        if (path.flight) {
          const takeoff = smooth((t-.15)/.4);
          const landing = smooth((left-.12)/.45);
          pose.air = takeoff * landing;
          pose.beat = (t-.15)*10.5 + .6;
          pose.dip = smooth(t/.16)*(1-takeoff) + smooth(left/.14)*(1-landing);
          pose.lift = pose.air * ((zone === 'margins' ? .32 : .095) +
            .034*Math.sin(pose.beat-1.9) + .05*Math.sin(Math.PI*path.u));
        }
        pose.gait = moving * (1-pose.air);
        break;
      }
      case 'fish':
        pose.mode = 'fishing';
        pose.fishing = t;
        pose.remaining = left;
        pose.frame = 5;
        break;
      case 'sit':
        if (t < .24 || left < .22) {
          pose.mode = 'stride';
          pose.dip = smooth(t/.24)*smooth(left/.22);
        } else {
          pose.frame = dragon ? (t < 2.8 || left < .7 ? 9 : 10) :
            (t < 1.6 || left < .58 ? 5 : t < 3.4 || left < 1 ? 8 : 9);
          pose.lean = -.04*Math.sin(t*2.1);
        }
        break;
      case 'sleep':
        if (paused) pose.frame = dragon ? 11 : 10;
        else if (t < .24) {
          pose.mode = 'stride';
          pose.dip = smooth(t/.24);
        } else if (dragon) {
          pose.frame = t < .84 ? 9 : t < 1.97 ? 10 : 11;
          if (pose.frame === 10) pose.lean = -.17*smooth((t-1.6)/.41);
        } else {
          pose.frame = t < .72 ? 8 : t < 1.55 ? 9 : t % 5.6 > 4.8 ? 11 : 10;
        }
        break;
      case 'wake':
        pose.frame = dragon ? (t < .45 ? 10 : t < 1.3 ? 9 : 4) :
          (t < .55 ? 9 : t < 1 ? 8 : t < 1.64 ? 5 : 4);
        pose.lean = .043*Math.sin(t*Math.PI);
        break;
      case 'deliver':
        pose.frame = t >= .32 && t < 1.15 ? 8 : 4;
        pose.lean = -.04*Math.sin(Math.PI*limit((t-.18)/1.25,0,1));
        break;
      case 'receive':
        pose.frame = t < .9 ? 8 : t < 2.25 ? 5 : t < 2.65 ? 7 : 5;
        break;
      case 'play':
        if (dragon) {
          pose.frame = t < .35 ? 4 : t < 1.52 ? 8 : 4;
          pose.lean = -.05*Math.sin(t*2.7);
        } else {
          pose.frame = t < .5 ? 5 : t < 1.6 ? 6 : t < 2.3 ? 7 : 5;
          pose.lean = .055*Math.sin(t*2.1);
        }
        break;
      case 'idle':
        if (!dragon && p.loaf) pose.frame = 8;
        break;
    }
    if (p.frame !== pose.frame) {
      p.frame = pose.frame;
      p.actor.dataset.frame = pose.frame;
    }
    p.blending = p.paint(pose, paused);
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
    actor.setAttribute('aria-description', 'Drag to move. Drop on its own bed for a nap.');
    actor.className = 'pet-runner ' + name.toLowerCase();
    actor.innerHTML = `
      <span class="pet-shadow"></span>
      <span class="pet-face">
        <span class="pet-lift"><canvas aria-hidden="true"></canvas></span>
        <span class="pet-look">${sprite(art, art.portrait)}</span>
      </span>
      <span class="pet-snore" aria-hidden="true"><i>z</i><i>z</i></span>
      <span class="pet-reaction" aria-hidden="true">
        <svg viewBox="0 0 32 30"><path fill="#db7771" stroke="#a7544c" stroke-width="1.5" d="M16 27C-13 10 9 -6 16 8C24 -6 45 10 16 27Z"/></svg>
      </span>
      <span class="pet-bubbles" aria-hidden="true"><i></i><i></i><i></i></span>`;
    scene.append(actor);
    return { name, art, bed, actor, side, origin: side, paint: makePainter(actor.querySelector('canvas'), art),
      phase: .23, right: false, blending: false,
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

  stage.append(scene);
  stage.hidden = homes.hidden = false;

  const random = (min, max) => min + Math.random() * (max - min);
  const limit = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let nextFish = 10;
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
    if (action === 'carry') label(p.actor,'Holding ' + p.name);
    else if (action === 'fish') label(p.actor, 'Slowpoke is fishing with its tail');
    else if (p === friend && !['sleep','peek','found'].includes(action) && (zone === 'intro' || zone === 'homes' || p.drop)) {
      label(p.actor, 'Go fishing with Slowpoke');
    } else label(p.actor, verb + p.name);
    label(p.bed, action === 'sleep' ? 'Wake ' + p.name + ' in its nest' : 'Call ' + p.name + ' home for a nap');
  }

  function face(p, right) {
    p.right = right;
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
    const alreadySitting = p.state === 'carry' || p.state === 'placed';
    state(p, 'sleep', random(13, 22));
    if (alreadySitting) p.since -= .25;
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

  // Keep the feet planted. The pond appears behind the seated animal.
  function goFishing() {
    if (zone !== 'intro' && zone !== 'homes' && !friend.drop) return false;
    const room = size * 1.17;
    const tailLeft = friend.x > width-room || (friend.side === 1 && friend.x >= room);
    face(friend, tailLeft);
    nextFish = clock + random(42, 65);
    friend.nextPeek = Math.max(friend.nextPeek, clock + 10);
    friend.nextSit = Math.max(friend.nextSit, clock + 16);
    state(friend, 'fish', random(8.4,10));
    return true;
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
      const content = 'a, p, h1, h2, h3, .section-note, .news-scroll, .pet-bed, .institution-logo, .paper-meta';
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
    const flight = p === courier && (distance > size * 2.6 || Math.abs(p.y-y) > 35);
    const speed = (flight ? 126 : p === courier ? 62 : 40) * size/90;
    const seconds = limit(distance / (speed * random(.94, 1.07)), flight ? 1.35 : .55, maxSeconds);
    state(p, 'walk', seconds);
    p.actor.classList.toggle('airborne', flight);
    if (Math.abs(x - p.x) > 4) face(p, x > p.x);
    const stride = p === courier ? .47 : .275;
    const cycles = Math.min(distance / (size * stride), seconds * 2.25);
    p.path = { x0: p.x, y0: p.y, x, y, seconds, arrival, flight, cycles, u: 0, phase: p.phase };
  }

  function offscreen(p, arrival = 'peek', exitSide = p.side) {
    const x = exitSide === 1 ? -size : width + size;
    travel(p, x, p.y, arrival, p === courier ? 2.9 : 4.9);
  }

  function home(p) {
    p.drop = null;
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
      const x = random(size*.68, Math.max(size*.69, gutter-size*.86));
      const y = random(size*1.65, height-46);
      travel(p, left ? x : width-x, y, 'idle', 6.5);
      return;
    }
    const other = p === courier ? friend : courier;
    const closest = left ? Math.min : Math.max;
    const together = !['peek','found','away','sleep'].includes(other.state);
    const boundary = together ? closest(other.x, other.path?.x ?? other.x) : (left ? width : 0);
    const clearance = other.state === 'fish' && other.right === left ? 1.8 : 1.2;
    const maxTravel = limit((left ? boundary : width-boundary) - size*clearance,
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
    if (hold?.p === p) {
      if (p.didDrag) follow(hold);
      return;
    }
    if (p.drop) {
      if (clock >= p.until) return leaveSpot(p);
      if (clock-p.since < .5) positionDrop(p);
      return;
    }
    if (p.path) {
      const path = p.path;
      const t = limit(1 - (p.until-clock)/path.seconds, 0, 1);
      // Constant-speed travel between short acceleration and braking ramps.
      const ramp = Math.min(.29, (path.flight ? .51 : .27) / path.seconds);
      const distance = t < ramp ? t*t/(2*ramp) :
        t > 1-ramp ? 1-ramp-(1-t)**2/(2*ramp) : t-ramp/2;
      const u = path.u = distance/(1-ramp);
      p.phase = (path.phase + u*path.cycles) % 1;
      place(p, path.x0 + (path.x-path.x0)*u, path.y0 + (path.y-path.y0)*u);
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
      case 'fish': case 'sit': case 'wake': case 'play': return state(p, 'idle', random(1,2));
    }
    if (clock >= p.nextNap && (zone === 'homes' ||
        pair.every(other => other.state !== 'sleep' && other.path?.arrival !== 'sleep'))) return home(p);
    if (p === friend && clock >= nextFish && goFishing()) return;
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
    if (hold) return;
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
        if (p === friend && clock + 6 >= nextFish && goFishing()) return;
        if (p.nextPeek < clock + 4) offscreen(p);
        else choose(p);
      });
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
    } else if (gutter >= size*1.53 && height > size*3.4) {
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
      if (hold?.p === p && p.didDrag) continue;
      const wasPlaced = !!p.drop;
      if (p.drop) {
        const anchor = p.drop.pageY - scrollY();
        if (anchor > 0 && anchor < height + size*1.35) {
          positionDrop(p);
          animatePose(p);
          continue;
        }
        p.drop = null;
        startDay(p);
      }
      if (changed && zone === 'intro' && p.state === 'sleep' && (paused || !p.home.visible)) {
        startDay(p);
        state(p, 'idle');
      }
      if (p.state === 'sleep') {
        place(p, p.home.x, p.home.y);
        p.actor.hidden = !p.home.visible;
      } else if (zone !== 'homes' && (p.state === 'peek' || p.state === 'found')) {
        if (!scrollTimer || changed) peekSpot(p);
      } else if (changed || wasPlaced) {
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
    clock += lastFrame ? Math.min(.18, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    visit();
    for (const p of pair) {
      advance(p);
      animatePose(p);
    }
    // Give changing poses a frame on each display refresh. Let the timer
    // sleep between breaths on stationary poses and when both pets are away.
    if (pair.some(p => !p.actor.hidden && (p.path || p.blending || p.state === 'fish' || p.state === 'carry' ||
        clock-p.since < .55 || p.state === 'play' || p.state === 'wake' ||
        (p.state === 'sleep' && clock-p.since < 2.3) ||
        (p.state === 'sit' && p.until-clock < .65)))) schedule();
    else idleTimer = setTimeout(schedule, meeting ? 38 : 95);
  }

  function schedule() {
    clearTimeout(idleTimer);
    if (!frameId) frameId = requestAnimationFrame(step);
  }

  function refresh() {
    layoutDirty = true;
    schedule();
  }

  // Pointer capture keeps the grip even when a fast swipe leaves the button.
  // The press remains a normal click until it crosses the movement threshold.
  let hold = null;
  const scrollY = () => window.scrollY || 0;
  function press(p, event) {
    if (paused || hold || event.button !== 0 || !event.isPrimary) return;
    p.didDrag = false;
    const { pointerId:id, clientX:x, clientY:y } = event;
    p.actor.setPointerCapture(id);
    hold = { p, id, x, y, x0:x, y0:y, fromX:p.x, fromY:p.y, downY:scrollY(),
      lastX:x, lastY:y, lastTime:clock, swing:0, velocity:0, tug:0, edge:0 };
  }

  function movePointer(event) {
    if (!hold || event.pointerId !== hold.id) return;
    if (event.type === 'pointermove' && event.pointerType === 'mouse' && !(event.buttons & 1)) {
      return release(event,true);
    }
    const g = hold, p = g.p;
    g.x = event.clientX;
    g.y = event.clientY;
    if (!p.didDrag) {
      const slop = event.pointerType === 'touch' ? 8 : 5;
      if (Math.hypot(g.x-g.x0,g.y-g.y0) < slop) return;
      cancelVisit();
      p.didDrag = true;
      p.drop = null;
      face(p,false);
      state(p,'carry');
      p.actor.title = '';
      document.documentElement.classList.add('pet-in-hand');
      p.actor.getAnimations().forEach(a => a.cancel());
    }
    schedule();
  }

  function nearBed(p,x,y) {
    return zone === 'homes' && Math.abs(x-p.home.x) < size*.78 && Math.abs(y-p.home.y) < size*.56;
  }

  function follow(g) {
    const p = g.p;
    const dt = limit(clock-g.lastTime,0,.04);
    if (dt > 0) {
      // A damped pendulum follows the hand. The paws stay on the cursor
      // while wings, belly and tail react to changes in direction.
      const speed = limit((g.x-g.lastX)/(dt*size),-14,14);
      const vertical = limit((g.y-g.lastY)/(dt*size),-12,12);
      g.velocity += (155*(speed*.024-g.swing) - 17*g.velocity)*dt;
      g.swing = limit(g.swing+g.velocity*dt,-.34,.34);
      g.tug += (vertical*.03-g.tug)*(1-Math.exp(-13*dt));
      g.lastTime=clock;
      g.lastX=g.x;
      g.lastY=g.y;
    }
    // Offset from the tip of the drawn cursor to the ground anchor.
    const unit = size / p.art.unit;
    place(p, g.x + (p === courier ? 34 : 76)*unit, g.y + (p === courier ? 187 : 175)*unit);
    p.bed.classList.toggle('ready',nearBed(p,g.x,g.y));
    // Holding at the upper/lower edge also reaches sections off screen.
    const edge = g.y < 23 ? -1 : g.y > height-23 ? 1 : 0;
    if (edge !== g.edge) { g.edge=edge; g.entered=clock; }
    if (edge && clock-g.entered > .42 && dt) {
      const speed=620*smooth((clock-g.entered-.42)/.55);
      window.scrollBy({ top:edge*speed*dt, behavior:'instant' });
    }
  }

  function release(event, cancel = false) {
    if (!hold || (event && hold.id !== event.pointerId)) return;
    if (!cancel && event) movePointer(event);
    const g=hold, p=g.p;
    if (p.didDrag && layoutDirty) measure();
    if (p.didDrag && !cancel) follow(g);
    hold=null;
    if (p.actor.hasPointerCapture(g.id)) p.actor.releasePointerCapture(g.id);
    if (!p.didDrag) return;
    document.documentElement.classList.remove('pet-in-hand');
    p.bed.classList.remove('ready');
    startDay(p);
    if (!cancel && nearBed(p,g.x,g.y)) {
      rest(p);
    } else {
      const x = cancel ? g.fromX : g.x;
      const y = cancel ? g.fromY + g.downY - scrollY() : g.y + size*(p === courier ? .70 : .55);
      const half = size*.61;
      const targetX = limit(x,half,width-half);
      const targetY = limit(y,size*(p === courier ? 1.32 : 1.04),height-3);
      p.drop = { x:targetX, pageY:targetY+scrollY(), dx:p.x-targetX, dy:p.y-targetY, tilt:g.swing };
      state(p,'placed',12);
      positionDrop(p);
    }
    schedule();
  }

  function positionDrop(p) {
    const d=p.drop;
    const u=paused || p.state !== 'placed' ? 1 : smooth((clock-p.since)/.24);
    const x=limit(d.x,size*.61,width-size*.61);
    const bounce=u===1 ? 0 : .07*size*Math.sin(Math.PI*u);
    place(p,x+d.dx*(1-u),d.pageY-scrollY()+d.dy*(1-u)-bounce);
  }

  function leaveSpot(p) {
    p.drop=null;
    if ((zone==='intro'||zone==='homes') && Math.abs(p.y-floor)<size*.85) return choose(p);
    // Take the shorter exit without swapping the two delivery positions.
    offscreen(p, 'peek', p.x < width/2 ? 1 : -1);
  }

  function updateMotion() {
    if (paused && hold) release(null,true);
    lastFrame = 0;
    stage.classList.toggle('quiet', paused);
    for (const p of pair) {
      p.actor.disabled = p.bed.disabled = paused;
      p.actor.querySelector('.pet-reaction').getAnimations().forEach(a => paused ? a.pause() : a.play());
    }
    refresh();
  }

  window.addEventListener('pointermove', movePointer);
  window.addEventListener('pointerup', e => release(e));
  window.addEventListener('pointercancel', e => release(e,true));
  window.addEventListener('blur', () => release(null,true));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') release(null,true); });
  pair.forEach(p => {
    p.actor.addEventListener('pointerdown', e => press(p,e));
    p.actor.addEventListener('lostpointercapture', e => release(e,true));
    p.actor.addEventListener('click', e => {
      if (hold || (p.didDrag && e?.detail !== 0)) return;
      if (p.state === 'peek' || p.state === 'found') return found(p);
      cancelVisit();
      if (p.state === 'sleep') wake(p, true);
      else if (p.state === 'fish') love(p);
      else if (p === friend && goFishing()) love(p);
      else play(p, true);
      schedule();
    });
    p.bed.addEventListener('click', () => {
      if (hold) return;
      cancelVisit();
      if (p.state === 'sleep') wake(p, true);
      else home(p);
      schedule();
    });
  });
  motion.addEventListener('change', e => {
    paused = e.matches;
    updateMotion();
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
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) release(null,true);
    lastFrame = 0;
    refresh();
  });
  const observer = new ResizeObserver(refresh);
  observer.observe(stage);
  observer.observe(document.documentElement);
})();
