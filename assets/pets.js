(() => {
  'use strict';
  const stage = document.getElementById('page-pets');
  if (!stage) return;

  // Separate joints keep the antennae, bag, feet and wings moving independently.
  const dragonite = `
    <svg viewBox="0 0 180 174" class="pet-art" aria-hidden="true" fill="none" stroke="#66422c" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="courier-gold" x2=".34" y2="1">
          <stop stop-color="#ffda81"/><stop offset=".56" stop-color="#f7af52"/><stop offset="1" stop-color="#d97c38"/>
        </linearGradient>
        <radialGradient id="courier-light" cx=".66" cy=".24" r=".82">
          <stop stop-color="#ffe19a"/><stop offset=".53" stop-color="#ffc364"/><stop offset="1" stop-color="#e98b3f"/>
        </radialGradient>
        <linearGradient id="courier-wing" x2=".5" y2=".86">
          <stop stop-color="#1d726d"/><stop offset="1" stop-color="#54beb0"/>
        </linearGradient>
        <linearGradient id="courier-cream" x2=".18" y2="1">
          <stop stop-color="#fff3ce"/><stop offset="1" stop-color="#f0cd8d"/>
        </linearGradient>
      </defs>
      <g class="d-tail">
        <path fill="url(#courier-gold)" d="M93 122C68 145 26 138 11 104Q5 98 7 110C10 143 42 164 85 149Z"/>
        <path fill="#ffe5aa" stroke="none" d="M10 113Q28 155 80 139L79 149Q23 160 10 113Z"/>
      </g>
      <g class="d-wing-far">
        <path fill="url(#courier-wing)" d="M111 80L135 49Q160 56 173 102Q151 83 140 98Q132 87 117 96Z"/>
        <path stroke="#216d64" stroke-width="2" d="M136 53L140 96"/>
        <path fill="#ffbb5f" d="M112 84Q128 41 139 47Q163 58 173 102Q148 53 137 55L121 88Z"/>
      </g>
      <g class="d-wing-near">
        <path fill="url(#courier-wing)" d="M77 81Q54 47 46 52Q19 62 9 103Q25 89 38 99Q46 86 68 101Z"/>
        <path stroke="#216d64" stroke-width="2" d="M46 57Q35 79 38 97"/>
        <path fill="#ffbb5f" d="M77 82Q58 44 45 49Q18 62 9 103Q27 67 46 57Q53 56 69 88Z"/>
      </g>
      <g class="step-b d-foot">
        <path fill="url(#courier-gold)" d="M96 125Q130 113 126 148C131 149 146 151 143 159Q134 166 110 164Q98 161 96 125Z"/>
        <path fill="ivory" d="M135 157Q142 151 146 160L138 162M126 164Q130 152 136 162Z" stroke-width="1.85"/>
      </g>
      <g class="step-a d-foot">
        <path fill="url(#courier-gold)" d="M58 124Q47 142 57 159Q65 167 89 163Q99 159 87 151L85 131Z"/>
        <path fill="ivory" stroke-width="1.85" d="M85 160Q88 152 96 161L89 163M72 164Q77 151 86 164Z"/>
      </g>
      <g class="pet-torso">
        <g class="d-arm-far">
          <path d="M113 80Q135 74 138 97Q156 99 149 111Q142 127 119 114" fill="url(#courier-gold)"/>
          <path d="M141 103L148 96L148 104M146 107L154 103L150 112" fill="ivory" stroke-width="1.7"/>
        </g>
        <path fill="url(#courier-light)" d="M78 53C78 78 59 86 56 113C51 145 75 154 103 151C137 149 139 112 123 89L113 61Z"/>
        <path fill="url(#courier-cream)" stroke="#aa682e" stroke-width="2" d="M92 68Q96 82 85 107C71 140 91 153 112 148Q138 142 128 106Q124 93 113 80L112 68Z"/>
        <path stroke="#d6a767" stroke-width="2.4" d="M94 88Q105 92 118 90M90 101Q109 108 125 103M84 117Q106 125 130 118M85 134Q103 141 126 134"/>
        <path d="M119 82Q102 111 66 124" stroke="#533321" stroke-width="7"/>
        <path d="M118 81Q99 112 65 121" stroke="#a2643e" stroke-width="2"/>
        <g class="d-bag" transform-origin="77 113">
          <g transform="rotate(-10 74 126)">
            <rect x="52" y="111" width="45" height="31" rx="6" fill="#593a30" stroke="#422b24"/>
            <path fill="#fff6d8" stroke-width="2" d="M60 114V100H92V117Z"/>
            <path stroke="#b96b4e" stroke-width="2" d="M61 102L76 111L91 102"/>
            <path fill="#8c5441" stroke="#492f27" d="M52 114Q52 111 57 111H94L97 115V126Q81 133 52 125Z"/>
            <rect x="71" y="124" width="9" height="9" rx="2" fill="#ffd87d" stroke-width="2"/>
          </g>
        </g>
        <g class="d-arm-near">
          <path fill="url(#courier-light)" d="M78 85Q66 74 53 94Q41 116 60 120Q70 121 75 99"/>
          <path fill="ivory" stroke-width="1.7" d="M56 115L58 124L63 117M65 115L67 122L71 114"/>
        </g>
        <g class="pet-head">
          <path d="M95 31Q99 18 108 12Q107 23 110 28" fill="#ffe7ab"/>
          <path fill="url(#courier-light)" d="M77 72Q58 60 68 38C76 19 116 17 126 41Q128 46 128 52Q153 58 140 75Q132 86 110 85Q90 85 77 72Z"/>
          <g class="d-whisker-a"><path d="M87 32C84 5 45 23 39 5" stroke-width="7"/><path d="M87 32C84 5 45 23 39 5" stroke="#ffe6a6" stroke-width="3.7"/></g>
          <g class="d-whisker-b"><path d="M114 30C120 11 138 22 144 6" stroke-width="6.4"/><path d="M114 30C120 11 138 22 144 6" stroke="#ffe6a6" stroke-width="3.3"/></g>
          <path d="M107 58Q130 44 141 61C153 76 126 88 104 81Q87 78 94 67Z" fill="#ffda91" stroke="none"/>
          <g class="open-eyes">
            <ellipse cx="92" cy="51" rx="7.6" ry="11.9" fill="#382e29" stroke="#4c3020" stroke-width="1.6"/>
            <ellipse cx="121.5" cy="48.5" rx="5.2" ry="9.1" fill="#392f2a" stroke-width="1.3"/>
            <path d="M88 57Q92 63 96 56M119 53Q122 56 124 52" stroke="#489d8b" stroke-width="3"/>
            <g fill="#fffef8" stroke="none"><circle cx="94" cy="46" r="3.4"/><circle cx="122.5" cy="45.5" r="2.35"/></g>
          </g>
          <path class="closed-eyes" d="M84 52Q92 60 99 52M117 50Q121 55 126 49" stroke-width="3.7"/>
          <path d="M117 60L119 61M134 59L133 60" stroke-width="2.2"/>
          <path d="M100 69Q115 78 131 69" stroke-width="2.4"/>
          <ellipse cx="81" cy="65" rx="7" ry="3" fill="#f08f68" stroke="none"/>
        </g>
      </g>
    </svg>`;
  // A lower center of gravity gives Slowpoke its shuffling gait.
  const slowpoke = `
    <svg viewBox="0 0 192 150" class="pet-art" aria-hidden="true" fill="none" stroke="#71464a" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="poke-rose" x2=".28" y2="1">
          <stop stop-color="#ffced6"/><stop offset=".55" stop-color="#f5a4b4"/><stop offset="1" stop-color="#d87e95"/>
        </linearGradient>
        <radialGradient id="poke-light" cx=".34" cy=".12" r=".92">
          <stop stop-color="#ffd3d4"/><stop offset=".7" stop-color="#ffb3bf"/><stop offset="1" stop-color="#ee96a7"/>
        </radialGradient>
        <linearGradient id="poke-snout" x2="0" y2="1">
          <stop stop-color="#fff1d5"/><stop offset="1" stop-color="#e4c4a9"/>
        </linearGradient>
      </defs>
      <g class="s-tail">
        <path d="M138 98C171 46 116 10 71 25Q65 26 68 21C91 -6 187 4 182 81Q181 106 158 119Z" fill="url(#poke-rose)"/>
        <path d="M68 21Q86 3 116 10Q108 13 109 20Q99 15 96 22Q79 20 71 25Q65 26 68 21Z" stroke="none" fill="#fff1db"/>
        <path d="M115 9Q85 3 68 21Q65 26 71 25Q85 20 98 22"/>
        <path d="M121 14Q157 21 168 43" stroke="#ffd4da" stroke-width="3.6"/>
      </g>
      <g class="step-b">
        <path fill="url(#poke-rose)" d="M139 104Q163 101 171 116Q189 122 182 132Q171 142 144 135L132 117Z"/>
        <path fill="ivory" stroke-width="2" d="M179 131Q188 128 185 136L175 136Z"/>
        <path fill="url(#poke-rose)" d="M39 103Q2 111 9 131Q12 138 38 135L53 119Z"/>
        <path fill="ivory" stroke-width="2" d="M17 131Q17 139 6 136Q7 131 17 131Z"/>
      </g>
      <g class="pet-torso">
        <path fill="url(#poke-rose)" d="M61 83C84 51 138 53 160 81Q177 102 166 127Q161 141 120 137L69 136Z"/>
        <path d="M94 66Q119 59 139 72" stroke="#ffd2d6" stroke-width="4"/>
        <g class="step-a">
          <path fill="url(#poke-rose)" d="M152 113Q157 119 159 129Q161 143 133 140H117Q109 134 124 128"/>
          <path fill="#fffbf2" stroke-width="2" d="M121 135Q124 142 111 140Q109 135 121 135Z"/>
        </g>
        <g class="pet-head">
          <path d="M23 78C2 66 24 46 38 62" fill="url(#poke-rose)"/>
          <path fill="url(#poke-light)" d="M15 100Q11 64 44 57Q85 48 98 84Q108 112 87 126Q55 144 24 118Z"/>
          <g class="s-ear">
            <path d="M70 67C69 47 98 44 99 64C100 81 71 81 81 65Q85 60 90 65" fill="url(#poke-light)"/>
          </g>
          <path d="M31 61Q40 56 52 58" stroke="#ffe4e3" stroke-width="3"/>
          <g class="open-eyes" fill="#fffdf7" stroke-width="2.2">
            <ellipse cx="23" cy="84" rx="8" ry="12" transform="rotate(15 23 84)"/>
            <ellipse cx="62" cy="85" rx="12.8" ry="13.6"/>
            <g fill="#38282c" stroke="none"><circle cx="20" cy="81" r="2.1"/><circle cx="58" cy="83" r="2.15"/></g>
          </g>
          <path class="closed-eyes" stroke-width="3.7" d="M16 84Q21 89 28 84M52 85Q61 91 71 84"/>
          <ellipse cx="82" cy="98" rx="7.5" ry="3.4" fill="#fa8d98" stroke="none"/>
          <g class="s-jaw">
            <path fill="url(#poke-snout)" d="M17 102Q22 131 51 132Q83 132 78 103Z"/>
            <path fill="#774859" d="M22 101Q23 124 50 126Q69 127 74 107Z"/>
            <path fill="#ef93a2" stroke-width="1.8" d="M30 119Q47 109 65 120Q53 133 30 119Z"/>
            <path fill="ivory" stroke-width="1.7" d="M30 105Q34 118 38 106M60 109Q63 120 69 108"/>
          </g>
          <path fill="url(#poke-snout)" d="M8 98C10 85 31 83 52 90Q77 96 80 106Q66 115 41 109Q28 106 15 108Q6 108 8 98Z"/>
          <path d="M21 100L22 102M33 100L32 102" stroke-width="2"/>
        </g>
        <g class="step-a">
          <path d="M103 110Q87 104 68 127Q61 138 50 136Q44 145 76 142Q100 140 112 126" fill="url(#poke-light)"/>
          <path d="M67 135Q68 143 52 142Q52 136 67 135Z" fill="ivory" stroke-width="1.9"/>
        </g>
      </g>
    </svg>`;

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
  // The trail is the open strip immediately above the news panel.
  const makePet = (name, art, side) => {
    const bed = document.createElement('button');
    bed.type = 'button';
    bed.className = 'pet-bed bed-' + side;
    bed.innerHTML = bedArt(side === 'left');
    const actor = document.createElement('button');
    actor.type = 'button';
    actor.className = 'pet-runner ' + name.toLowerCase();
    actor.innerHTML = `
      <span class="pet-shadow"></span>
      <span class="pet-face"><span class="pet-lift">${art}</span></span>
      <span class="pet-snore" aria-hidden="true"><i>z</i><i>z</i></span>
      <span class="pet-reaction" aria-hidden="true">
        <svg viewBox="0 0 32 30"><path fill="#db7771" stroke="#a7544c" stroke-width="1.5" d="M16 27C-13 10 9 -6 16 8C24 -6 45 10 16 27Z"/></svg>
      </span>
      <span class="pet-toy" aria-hidden="true">${side === 'left' ? letter : '<i></i><i></i><i></i>'}</span>`;
    stage.append(bed, actor);
    return {
      name, bed, actor, sign: side === 'left' ? 1 : -1,
      at: 0, target: 0, until: 0, nextNap: 0, nextPlay: 0, state: '', route: [], speed: 0
    };
  };

  const courier = makePet('Dragonite', dragonite, 'left');
  const friend = makePet('Slowpoke', slowpoke, 'right');
  const pair = [courier, friend];
  const delivery = document.createElement('span');
  delivery.className = 'pet-letter';
  delivery.innerHTML = letter;
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'pet-pause';
  pause.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
    <path class="pause-bars" d="M5 4h3.5v12H5zm6.5 0H15v12h-3.5z"/>
    <path class="play-arrow" d="M5 3L16 10L5 17Z"/>
  </svg>`;
  stage.append(delivery, pause);
  stage.hidden = false;

  const random = (min, max) => min + Math.random() * (max - min);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const remember = 'homepage-pets-paused';
  let paused = motion.matches;
  try { paused ||= localStorage.getItem(remember) === 'yes'; } catch {}
  let clock = 0, lastFrame = 0, frameId = 0, idleTimer = 0;
  let layoutDirty = true, visible = true, mode, group = '', nextVisit = 0, goodbye = 0;
  let size, center;

  function label(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
  }

  function setState(pet, state, duration = 0) {
    pet.state = state;
    pet.until = clock + duration;
    pet.actor.dataset.state = state;
    const sleep = state === 'sleep';
    label(pet.actor, (sleep ? 'Wake ' : 'Play with ') + pet.name);
    label(pet.bed, sleep ? 'Wake ' + pet.name + ' in its nest' : 'Call ' + pet.name + ' home for a nap');
    if (sleep) pet.actor.classList.remove('outbound');
  }

  function position(pet) {
    const { route, at, actor } = pet;
    const distance = at * pet.length;
    let i = 1;
    while (i < route.length - 1 && distance > route[i].d) i++;
    const start = route[i - 1], end = route[i];
    const u = (distance - start.d) / (end.d - start.d || 1);
    const x = start.x + (end.x - start.x) * u;
    const y = start.y + (end.y - start.y) * u;
    actor.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-100%)`;
    const flying = pet === courier && Math.abs(start.y - end.y) > 50 && pet.state === 'walk';
    actor.classList.toggle('airborne', flying);
  }

  function measure() {
    layoutDirty = false;
    const box = stage.getBoundingClientRect();
    const gutter = getComputedStyle(courier.bed).position === 'fixed';
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const inView = box.top >= -5 && box.bottom <= height - 2;
    const previous = mode;
    mode = !gutter ? 'inline' : inView ? 'crossing' : 'margins';
    visible = gutter || (box.bottom > -10 && box.top < height + 10);
    size = courier.actor.offsetWidth;
    const railY = gutter ? box.bottom + 1 : box.height + 1;
    center = (gutter ? width : box.width) / 2;
    const span = Math.max(0, (width - box.width) / 2 - size - 9);
    for (const pet of pair) {
      const bed = pet.bed.getBoundingClientRect();
      const x = bed.left + bed.width / 2 - (gutter ? 0 : box.left);
      const y = bed.bottom - bed.width * .1 - (gutter ? 0 : box.top);
      const side = pet.sign;
      const points = [[x, y]];
      if (mode === 'margins') {
        // Stay in the unoccupied margin while reading a paper or the CV.
        const reach = Math.min(span * .42, 105);
        const top = Math.max(118, height * .35);
        points.push([x + side * reach, y * .72 + top * .28],
                    [x - side * reach, y * .36 + top * .64],
                    [x + side * reach * .65, top]);
      } else {
        if (gutter && y > railY + 20) points.push([x, railY]);
        points.push([center - side * size * .59, railY]);
      }
      let len = 0;
      pet.route = points.map(([x, y], i) => {
        if (i) len += Math.hypot(x - points[i-1][0], y - points[i-1][1]);
        return { x, y, d: len };
      });
      pet.length = len;
      position(pet);
    }
    if (previous && previous !== mode) {
      if (group) cancelVisit();
      stage.animate([{ opacity: .18 }, { opacity: 1 }], {duration: paused ? 0 : 300});
    }
  }

  function walk(pet, target) {
    pet.target = target;
    pet.speed = random(.91, 1.08) * (pet === courier ? 51 : 34) * size / 90;
    pet.actor.classList.toggle('outbound', target < pet.at);
    setState(pet, 'walk');
  }

  function wake(pet) {
    pet.nextPlay = clock + random(12, 25);
    pet.nextNap = clock + random(32, 58);
    setState(pet, 'idle', random(1, 2.3));
    pet.actor.classList.remove('outbound');
  }

  function play(pet, tapped = false) {
    pet.nextPlay = clock + random(21, 43);
    setState(pet, 'play', pet === courier ? 2.35 : 2.95);
    if (tapped) {
      const heart = pet.actor.querySelector('.pet-reaction');
      heart.getAnimations().forEach(a => a.cancel());
      heart.animate([
        { opacity: 0, transform: 'translateY(5px) scale(.45)' },
        { opacity: 1, transform: 'translateY(-3px) scale(1)', offset: .28 },
        { opacity: 0, transform: 'translateY(-18px) scale(.82)' }
      ], { duration: 1350, easing: 'ease-out' });
    }
  }

  function advance(pet, dt) {
    if (pet.state === 'walk') {
      const remaining = pet.target - pet.at;
      const step = dt * pet.speed / Math.max(1, pet.length);
      if (Math.abs(remaining) > step) {
        pet.at += Math.sign(remaining) * step;
      } else {
        pet.at = pet.target;
        if (pet.target === 0) setState(pet, 'sleep', random(15, 29));
        else setState(pet, 'idle', random(3.5, 8.2));
      }
      position(pet);
    }
    if (group || pet.state === 'walk' || clock < pet.until) return;
    if (pet.state === 'sleep') return wake(pet);
    if (pet.at && clock >= pet.nextPlay) return play(pet);
    if (clock >= pet.nextNap) return walk(pet, 0);
    if (pet.state === 'play') return setState(pet, 'idle', random(2, 5));
    const target = pet.at < .53 ? random(.61, .99) : random(.06, .42);
    walk(pet, target);
  }

  function cancelVisit() {
    group = '';
    nextVisit = clock + random(54, 87);
    stage.classList.remove('delivering');
    pair.forEach(pet => {
      if (pet.state !== 'sleep') setState(pet, 'idle', random(.7, 2.6));
    });
  }

  function visit() {
    if (!group && mode !== 'margins' && clock >= nextVisit &&
        pair.every(p => p.state !== 'sleep' && p.state !== 'play' &&
                        !(p.state === 'walk' && p.target === 0))) {
      group = 'approach';
      pair.forEach(p => walk(p, 1));
    }
    if (group === 'approach' && pair.every(p => p.at === 1)) {
      group = 'handoff';
      courier.actor.classList.remove('outbound');
      friend.actor.classList.remove('outbound');
      setState(courier, 'deliver');
      setState(friend, 'receive');
      stage.classList.add('delivering');
      goodbye = clock + 3.3;
    }
    if (group === 'handoff' && clock >= goodbye) {
      cancelVisit();
      walk(courier, random(.2, .52));
      walk(friend, random(.35, .65));
    }
  }

  function step(now) {
    frameId = 0;
    if (layoutDirty) measure();
    if (document.hidden || !visible || paused) {
      lastFrame = 0;
      return;
    }
    if (!lastFrame || now - lastFrame >= 30) {
      const dt = lastFrame ? Math.min(.24, (now - lastFrame) / 1000) : 0;
      lastFrame = now;
      clock += dt;
      visit();
      for (const pet of pair) advance(pet, dt);
    }
    // The SVG handles breathing and blinking. Only walk at animation speed.
    if (pair.some(pet => pet.state === 'walk')) schedule();
    else idleTimer = setTimeout(schedule, 180);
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
    for (const pet of pair) {
      pet.actor.disabled = pet.bed.disabled = paused;
      if (paused) pet.actor.querySelector('.pet-reaction').getAnimations().forEach(a => a.pause());
      else pet.actor.querySelector('.pet-reaction').getAnimations().forEach(a => a.play());
    }
    refresh();
  }

  pair.forEach(pet => {
    pet.actor.addEventListener('click', () => {
      if (group) cancelVisit();
      if (pet.state === 'sleep') wake(pet);
      play(pet, true);
      position(pet);
    });
    pet.bed.addEventListener('click', () => {
      schedule();
      if (group) cancelVisit();
      if (pet.state === 'sleep') return wake(pet);
      if (!pet.at) return setState(pet, 'sleep', random(16, 26));
      walk(pet, 0);
      pet.speed = Math.max(pet.speed, pet.at * pet.length / 5);
    });
  });
  pause.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem(remember, paused ? 'yes' : 'no'); } catch {}
    updateMotion();
  });
  motion.addEventListener('change', event => {
    if (event.matches) { paused = true; updateMotion(); }
  });

  measure();
  pair.forEach(pet => {
    wake(pet);
    const offset = pet === courier ? .28 : .21;
    pet.at = mode === 'margins' ? offset :
      Math.max(.16, 1 - Math.min(center * offset, size * 2.1) / pet.length);
    position(pet);
  });
  nextVisit = 1.6;
  updateMotion();
  window.addEventListener('resize', refresh, { passive: true });
  window.addEventListener('scroll', refresh, { passive: true });
  document.addEventListener('visibilitychange', () => { lastFrame = 0; refresh(); });
  new ResizeObserver(refresh).observe(stage);
})();
