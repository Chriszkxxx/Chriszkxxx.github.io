// Canvas coordinates are in the approved character sheets' native units.
// The origin is the contact point on the ground. Limb rotations are rigid;
// wing membranes, the fishing tail and the water are drawn for every pose.
const { PI, sin, cos } = Math;
const cycle = PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = t => Math.max(0, Math.min(1, t));
const ease = t => clamp(t) ** 2 * (3 - 2 * clamp(t));

function turn(c, x, y, angle) {
  c.translate(x, y);
  c.rotate(angle);
  c.translate(-x, -y);
}

// Reuse the same texture and outline at each joint so faces, toes and the
// courier's bag stay on model at any display scale.
function joint(x, y, w, h, contour) {
  const shape = new Path2D(contour);
  return (c, image) => {
    c.save();
    c.clip(shape);
    c.drawImage(image, x, y, w, h, x, y, w, h);
    c.restore();
  };
}

function gradient(c, x1, y1, x2, y2, ...colors) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
  return g;
}

function stroke(c, path, color, thickness) {
  c.lineWidth = thickness;
  c.strokeStyle = color;
  c.stroke(path);
}

// Stance moves the paw backwards exactly as fast as the body advances.
// The return stroke clears the ground, then decelerates before contact.
function foot(c, image, part, phase, reach, rise, length, x, y, weight, drop) {
  const u = (phase + 1) % 1;
  const swing = u > .54;
  const t = swing ? (u - .54) / .46 : u / .54;
  const dx = (swing ? cos(PI * t) : 2 * t - 1) * reach * weight;
  const lift = swing ? sin(PI * t) ** 2 * rise * weight : 0;
  c.save();
  c.translate(dx, -lift + drop);
  turn(c, x, y, -Math.atan2(dx, length));
  part(c, image);
  c.restore();
}

const dTail = joint(207,541,98,127,
  'M215 586Q269 609 282 541H305V663H223Z');
const dBackLeg = joint(78,577,98,127,
  'M119 582Q123 628 163 652L164 703H78V637L98 588Z');
const dLeg = joint(187,598,72,112,
  'M198 627Q223 622 242 608Q254 623 250 640L247 665L259 684V710H190L194 669Q190 640 198 627Z');
const dArm = joint(55,490,95,97,
  'M56 544L107 533L132 508L138 509L113 565L111 581H55Z');
const dTorso = joint(102,453,151,218,
  'M140 481L187 457Q193 493 210 505Q249 537 238 581L247 610Q233 637 197 657Q187 670 157 661Q100 639 111 584L133 520Z');
const dHead = joint(96,360,150,133,
  'M111 361H245V418L193 429L190 470L168 484Q129 492 115 471L112 460L121 445Z');
const dNeck = joint(122,463,83,82,
  'M141 465L184 463L202 532L135 541L141 492Z');

// The elbow and the outer spar have different phase offsets. Shortening the
// projected span at the top and bottom of the beat gives a foreshortened wing.
function wing(c, far, phase, air, bank) {
  c.save();
  c.translate(far ? 140 : 196, 501);
  c.rotate(-bank * .78);
  if (far) c.scale(-mix(.56,.91,air), .94);
  const elbow = sin(phase);
  const tip = sin(phase - .56);
  const span = 1 - .32 * tip * tip;
  const u = mix(116, 199 * span, air);
  const v = mix(40, -5 - 114 * tip, air);
  const x = mix(28, u*.49, air);
  const y = mix(-59, v*.49 - 40 - 11*(elbow-tip), air);
  const k = mix(60, u*.58, air);
  const j = mix(37, v*.58 + 17, air);
  const edge = new Path2D();
  edge.moveTo(-8, 3);
  edge.quadraticCurveTo(x * .79, mix(-8,v*.31-6,air), x, y);
  edge.bezierCurveTo(x+(u-x)*.46, mix(y+4,v*.72-54,air), u-10, mix(v-41,v*.94-32,air), u, v);
  const sail = new Path2D(edge);
  sail.quadraticCurveTo((u+k)*.5, (j+v)*.5-mix(43,29,air), k, j);
  sail.quadraticCurveTo(k*.47, mix(j*.16+2,v*.29-9,air), -6, 30);
  sail.closePath();
  c.fillStyle = gradient(c,0,0,u,v, '#133f37','#186254','#269179','#4aa78e');
  c.fill(sail);
  stroke(c, sail, '#402e22', 2.4);
  const rib = new Path2D();
  rib.moveTo(x, y);
  rib.quadraticCurveTo(x+4, (j+y)/2, k, j);
  stroke(c, rib, '#17463794', 3);
  stroke(c, edge, '#744029', 9);
  stroke(c, edge, gradient(c, x, y, x, v + 14, '#ffd889', '#db8c36', '#a45b23'), 6.2);
  stroke(c, edge, '#ffecac80', 1.7);
  c.restore();
}

function dragon(c, image, pose) {
  const { phase, gait, air, beat, dip, time } = pose;
  const sway = sin(phase * cycle);
  const heave = cos(phase * 2 * cycle);
  const bank = -.56 * air + .026 * sway * gait - .075 * dip;
  const bounce = gait * (heave * 4 - 2) + 13 * dip - air * (11 + 4 * sin(beat - .8));
  c.save();
  c.translate(-175, -708 + bounce);
  turn(c, 174, 587, bank);
  c.save();
  turn(c, 227, 613, .064 * sin(time*2.1) + .09 * sway * gait + .24 * air);
  dTail(c, image);
  c.restore();
  wing(c, true, beat, air, bank);
  wing(c, false, beat, air, bank);
  const contact = -bounce * (1 - air);
  foot(c, image, dBackLeg, phase + .5, 34, 23, 93, 134, 695, gait, contact - air*7);
  c.save();
  turn(c, 133, 517, -.28 * gait * sway - .63 * air);
  dArm(c, image);
  c.restore();
  dNeck(c, image);
  dTorso(c, image);
  foot(c, image, dLeg, phase, 34, 24, 92, 223, 701, gait, contact);
  c.save();
  turn(c, 161, 473, -bank * .83 + .019 * sin(time*2.13) - .12 * dip);
  dHead(c, image);
  c.restore();
  c.restore();
}

const sTail = joint(151,356,207,195,
  'M151 362H355V539L322 548Q303 492 273 485L152 425Z');
const sBackPaw = joint(69,579,86,84,
  'M72 595L124 589L146 621L114 663H70Z');
const sHindPaw = joint(206,611,67,38,
  'M215 613L260 615V644H206Z');
const sForeleg = joint(160,555,79,118,
  'M173 579Q198 548 229 580Q235 622 210 659L185 669L165 663Q166 650 173 643Q163 611 173 579Z');
const sLeg = joint(257,527,86,135,
  'M274 584Q293 569 321 563L339 584V659H282L267 615Z');
const sBody = joint(22,458,320,186,
  'M24 461H204L272 468Q324 506 328 576L317 599L269 615Q191 647 116 611L26 603Z');
const sSitting = joint(432,375,246,289,
  'M433 377H588L608 400L621 493Q669 549 669 610L667 628L662 649L634 665H431Z');

function slowpoke(c, image, pose) {
  const { phase, gait, time, dip } = pose;
  const bob = (cos(phase*cycle*2)*3.2 - 2) * gait + dip * 16;
  c.save();
  c.translate(-182, -667);
  c.save();
  c.translate(0,bob);
  turn(c, 306, 523, .045*sin(time*1.8) + .105*gait*sin(phase*cycle-.8));
  sTail(c, image);
  c.restore();
  foot(c,image,sHindPaw, phase, 23,13,51,232,639,gait,0);
  foot(c,image,sBackPaw, phase+.5, 23,16,60,98,651,gait,0);
  c.save();
  c.translate(0,bob);
  turn(c, 185, 563, -.022*gait*sin(phase*cycle) + .072*dip);
  sBody(c,image);
  c.restore();
  foot(c,image,sLeg, phase+.5, 23,13,69,305,650,gait,0);
  foot(c,image,sForeleg, phase, 23,17,72,190,660,gait,0);
  c.restore();
}

// Model the tail as four links, from the rump to the pale lure. The base
// leads the cast, then the tip trails and finally dips through the surface.
function fishingTail(c, cast, t, twitch) {
  const spine = [[52,-57]];
  const rest = [-.73, -1.28, -2.06, -2.8];
  const down = [-.68, -.13, .56, 1.46];
  const lengths = [64,74,70,78];
  for (let i=0; i<4; i++) {
    const swing = ease((cast - .062*i) / .814);
    const angle = mix(rest[i], down[i], swing) + sin(t*2.2 - i*.55)*.031 - twitch*.068*i;
    const [x,y] = spine[i];
    spine.push([x + lengths[i]*cos(angle), y + lengths[i]*sin(angle)]);
  }
  const edge = sign => spine.map(([x,y],i) => {
    const a = spine[Math.max(0,i-1)], b = spine[Math.min(4,i+1)];
    const r = [32,30,24,17,4][i] * sign / Math.hypot(b[0]-a[0], b[1]-a[1]);
    return [x-(b[1]-a[1])*r, y+(b[0]-a[0])*r];
  });
  function curve(path, points) {
    path.lineTo(...points[0]);
    for (let i = 1; i < points.length; ++i) {
      const a=points[Math.max(i-2,0)], b=points[i-1], d=points[i], e=points[Math.min(points.length-1,i+1)];
      path.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,
        d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,...d);
    }
  }
  const [tx,ty] = spine[4];
  const skin = new Path2D();
  curve(skin, edge(1));
  skin.quadraticCurveTo(tx+3,ty+4,...edge(-1)[4]);
  curve(skin, edge(-1).reverse());
  skin.closePath();
  c.fillStyle = gradient(c,0,-247,0,-26,'#f5c1cb','#edafc0','#e49ab2','#a55d7e');
  c.fill(skin);
  c.save();
  c.clip(skin);
  const glint = new Path2D();
  curve(glint,edge(-.72));
  stroke(c,glint,'#ffe2e46b',6);
  const [ax,ay] = spine[3];
  c.fillStyle = gradient(c,ax,ay,tx,ty,'#f1b7bf','#fff0df','#f4dfd3');
  c.beginPath();
  c.arc(tx,ty,61,0,cycle);
  c.fill();
  c.restore();
  stroke(c,skin,'#744456',2.2);
  if (ty > 0) {
    c.save();
    c.clip(skin);
    c.fillStyle = '#76bebcc9';
    c.fillRect(tx-24,0,48,ty+6);
    c.restore();
  }
  return [tx,ty];
}

function oval(c, x, y, rx, ry, fill, line) {
  c.beginPath();
  c.ellipse(x,y,rx,ry,0,0,cycle);
  if (fill) { c.fillStyle=fill; c.fill(); }
  if (line) { c.strokeStyle=line; c.lineWidth=2; c.stroke(); }
}

function pond(c, t, bite) {
  oval(c,210,-20,118,21,gradient(c,0,-41,0,-2,'#95c9c1','#6db1af','#afdeda'),'#578f88');
  oval(c,191,-5,46,1.5,'#e4f4e9');
  oval(c,292,-31,11,4,'#82b885','#5a9979');
  oval(c,305,-26,7,3,'#94c489','#5a9979');
  c.save();
  c.translate(200 + 28*sin(t*1.45), -16 - 6*bite);
  if (cos(t*1.45)<0) c.scale(-1,1);
  c.rotate(-.25*bite);
  c.globalAlpha *= .58 + .4*bite;
  c.fillStyle = '#d3743d';
  c.fill(new Path2D('M-12 0L-27 -9Q-24 0 -27 9Z'));
  oval(c,0,0,18,7.7,'#faab58','#bb6a40');
  oval(c,7,-2,2.5,2.5,'#44302b');
  c.restore();
  const rock = new Path2D('M-128 -9Q-125 -26 -113 -28L68 -32Q95 -33 108 -14L99 -6Q42 2 -109 -4Z');
  c.fillStyle=gradient(c,0,-30,0,0,'#c8c6ac','#acaa91','#828774');
  c.fill(rock);
  stroke(c,rock,'#7c7d68',2);
  oval(c,-11,-25,108,11,'#d9d7be');
  oval(c,106,-9,19,7,'#9fa695','#737e69');
  oval(c,128,-7,9,4,'#c5c9ae','#818977');
}

function fish(c, image, pose) {
  const t = pose.fishing;
  const remaining = pose.remaining;
  const reveal = ease(t/.52)*ease(remaining/.52);
  const cast = clamp((t-.45)/1.35)*clamp((remaining-.36)/1.16);
  const bite = Math.max(0, 1 - Math.abs(t-5.1)*1.85);
  const kick = Math.max(0, 1 - Math.abs(t-5.54)*2.8);
  c.save();
  c.globalAlpha *= reveal;
  c.translate(0, 22*(1-reveal));
  pond(c,t,bite);
  c.restore();
  c.save();
  c.translate(0,-19*reveal);
  const [x,y] = fishingTail(c,cast,t,kick);
  c.save();
  turn(c,-8,-50,.049*kick-.012*sin(t*2));
  c.translate(-584,-664);
  sSitting(c,image);
  c.restore();
  c.restore();

  if (cast < .88) return;
  c.save();
  c.globalAlpha *= ease((cast-.88)/.12);
  const waterline = -19;
  if (y-19*reveal > waterline) {
    oval(c,x,waterline+1,13,4,'#73bcbcc9');
    oval(c,x,waterline,11,2.2,null,'#f1fffa');
  }
  for (let i=0;i<3;i++) {
    c.save();
    const u = (t*.72+i/3)%1;
    c.globalAlpha *= (1-u)*.95;
    oval(c,x,waterline,16+u*50,3+u*9,null,'#e9fffa');
    c.restore();
  }
  const splash = clamp((t-5.28)/.66);
  if (splash > 0 && splash < 1) {
    for (let i = -2; i <= 2; ++i) {
      const up = (1-4*(splash-.5)**2)*(40-9*Math.abs(i));
      oval(c,x+19*i*splash,waterline-up,3,5,'#96d6d6','#62a7b1');
    }
  }
  c.restore();
}

// The cursor is painted between the chest and the front paws. Its point
// stays in pointer coordinates as the body swings around the grip.
const pointer = new Path2D('M0 0L79 53L48 57L68 99L48 109L27 66L3 89Z');
function cursor(c, x, y, squeeze) {
  c.save();
  c.translate(x,y);
  const scale = .87 + .13 * squeeze;
  c.scale(scale,scale);
  stroke(c,pointer,'#ffffffab',10);
  c.fillStyle=gradient(c,12,20,62,106,'#fffef5','#f9fff9','#cbe5da');
  c.fill(pointer);
  stroke(c,pointer,'#29493e',5.7);
  c.restore();
}

// Front view of the mail carrier. Wing roots, face and curled paws are
// separate pieces of the sitting cel; the satchel stays on the torso.
const hugNearWing = joint(548,810,138,150,
  'M552 817H681V942L659 942L643 931L591 932L576 913L548 879Z');
const hugFarWing = joint(407,832,88,133,
  'M411 841H484L494 880L490 891L454 943L450 963H409Z');
const hugTail = joint(592,937,87,106,
  'M602 984L626 940H676V1038L598 1036Z');
const hugBody = joint(397,831,229,234,
  'M496 836H541L558 878Q579 896 587 920L600 939L619 939L614 967L622 984L619 1058H397V964H459Q454 929 486 894L495 879Z');
const hugHead = joint(459,722,139,154,
  'M461 723H597V820L546 813L543 838L510 861L469 855Z');
const leftClaws = joint(457,920,53,63,
  'M466 923L488 927Q504 948 503 971L494 971L496 979L488 978L488 981Q468 981 461 956Z');
const rightClaws = joint(521,910,62,77,
  'M552 915L577 916Q584 962 543 980L531 980L535 968L524 973Q526 952 551 931Z');

function happyEyes(c, amount) {
  if (!amount) return;
  c.save();
  c.globalAlpha *= amount;
  c.fillStyle=gradient(c,477,802,486,802,'#ba813a','#e6a748','#eeb053');
  c.fill(new Path2D('M477 812Q477 789 486 795L486 810Z'));
  c.fillStyle=gradient(c,509,797,527,814,'#e9a857','#d29344','#ae692c');
  c.fill(new Path2D('M505 816Q505 790 519 794Q530 795 526 819Q514 815 505 816'));
  c.fillStyle='#372017';
  c.fill(new Path2D('M477 808Q480 797 486 807Q481 803 477 808 M507 810Q517 794 526 812Q516 804 507 810'));
  c.restore();
}

function hugDragon(c,image,pose) {
  const { held:t, sway, tug }=pose;
  const clasp = ease(t/.21);
  const beat = sin(t*8.4)*(.04+.13*Math.abs(sway)+.13*(1-clasp));
  const tilt = sway+.035*sin(t*2.6);
  c.save();
  c.translate(-518,-1086);
  turn(c,514,958,tilt);
  c.save();
  turn(c,596,1000,.1*sin(t*3.4)+sway*.78);
  hugTail(c,image);
  c.restore();
  c.save();
  turn(c,489,884,beat+.043+.20*tug);
  hugFarWing(c,image);
  c.restore();
  c.save();
  turn(c,559,883,-beat-.043-.20*tug);
  hugNearWing(c,image);
  c.restore();
  hugBody(c,image);
  c.save();
  turn(c,516,850,-.13*clasp-.025*sin(t*2)-tilt*.35);
  hugHead(c,image);
  happyEyes(c,ease((t-.16)/.16)*(1-ease((Math.abs(sin(t*.9))-.94)/.06)));
  c.restore();
  c.save();
  turn(c,514,958,-tilt);
  if (!pose.released) cursor(c,484,899,clasp);
  c.restore();
  c.save();
  turn(c,471,941,-.08*clasp);
  leftClaws(c,image);
  c.restore();
  c.save();
  turn(c,574,929,.08*clasp);
  rightClaws(c,image);
  c.restore();
  c.restore();
}

const heldTail = joint(585,361,160,282,
  'M586 363H742V642H650L639 537L647 510L653 449L617 406L586 394Z');
const heldSlowHead = joint(433,366,226,206,
  'M435 367H591L617 414L594 480L582 512L558 528L481 542L439 524Z');
const rearPaw=joint(568,571,108,94,
  'M649 577Q584 560 580 638L568 660L666 661Q672 608 649 577Z');

function slowBlink(c, amount) {
  if (!amount) return;
  c.save();
  c.globalAlpha *= amount;
  c.fillStyle=gradient(c,519,426,513,468,'#ffeee1','#f9dfd6','#fff5ec');
  c.fill(new Path2D('M521 441Q528 416 550 431Q573 450 549 471L539 462Z M470 430Q487 403 492 432Z'));
  stroke(c,new Path2D('M521 441Q543 437 557 456M471 425Q477 419 489 425'),'#462637',2.8);
  c.restore();
}

// Rounded forelegs meet a fraction later than the rest of Slowpoke.
// Keeping the white nails above the arrow makes the grip legible at 60px.
function slowHug(c,image,pose) {
  const { held:t, sway, tug }=pose;
  const grip = ease((t-.11)/.32);
  const lag = .10*sin(t*2.3-.7) - sway*.56 + tug*.14;
  const tilt = sway*.87 + .035*sin(t*2.1);
  c.save();
  c.translate(-569,-702);
  turn(c,526,585,tilt);
  c.save();
  turn(c,643,580,lag);
  heldTail(c,image);
  c.restore();
  c.save();
  c.translate(-93,4+6*sin(t*3));
  turn(c,618,596,.14+.21*sin(t*3.5)-sway);
  rearPaw(c,image);
  c.restore();
  const belly=new Path2D('M474 513Q449 667 580 663Q683 663 667 580Q658 510 571 477Z');
  c.fillStyle=gradient(c,532,509,560,665,'#efacba','#f2a6b9','#df8ca3','#a85974');
  c.fill(belly);
  stroke(c,belly,'#774552',2.1);
  c.save();
  c.translate(0,11+3*sin(t*3+.9));
  turn(c,631,594,-.05-.09*sin(t*3.5)-.26*sway);
  rearPaw(c,image);
  c.restore();
  c.save();
  turn(c,537,506,-.09*grip-.04*sin(t*1.65)-tilt*.46);
  heldSlowHead(c,image);
  slowBlink(c,ease((sin(t*2.4-2)-.89)/.07));
  c.restore();
  c.save();
  turn(c,526,585,-tilt);
  if (!pose.released) cursor(c,493,527,grip);
  c.restore();
  c.save();
  turn(c,484,547,.59*(1-grip));
  const far=new Path2D('M486 528C458 531 445 589 483 604Q497 610 510 602Q513 582 494 575L503 553');
  c.fillStyle=gradient(c,459,548,497,601,'#ffc3d0','#f1a5b7','#d7829a','#ae617d');
  c.fill(far);
  stroke(c,far,'#744456',2.1);
  oval(c,505,594,9,11,gradient(c,498,587,505,605,'#fff','#b9b0bb'),'#735564');
  c.restore();
  c.save();
  turn(c,592,542,-.69*(1-grip));
  const near=new Path2D('M581 537Q577 560 547 577C527 588 530 611 550 614C611 619 634 558 607 539');
  c.fillStyle=gradient(c,569,552,589,610,'#ffc6d0','#f4b0bf','#ea9eb4','#bd6b87');
  c.fill(near);
  stroke(c,near,'#7c475a',2.3);
  oval(c,541,602,10,11,gradient(c,538,595,548,608,'#fff','#d2ccd3'),'#785163');
  c.restore();
  c.restore();
}

// Keep one ground anchor through turns, takeoff, and the descent into a
// seated pose. An interrupted action starts from the current joint angles.
export function render(c, art, pose) {
  const { bitmap, unit } = art;
  const { frame, time } = pose;
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.translate(0, -pose.lift * unit);
  if (pose.mode === 'stride') {
    if (art.courier) dragon(c, bitmap, pose);
    else slowpoke(c, bitmap, pose);
  } else if (pose.mode === 'carry') {
    if (art.courier) hugDragon(c,bitmap,pose);
    else slowHug(c,bitmap,pose);
  } else if (pose.mode === 'fishing') {
    fish(c, bitmap, pose);
  } else {
    const [x,y,w,h,pivot] = art.frames[frame];
    const breathe = sin(time * (art.courier ? 1.65 : 1.36));
    turn(c, 0, -21, .008 * breathe + pose.lean);
    c.drawImage(bitmap,x,y,w,h,x-pivot,-h-1.6*breathe,w,h);
  }
  c.restore();
}

// One canvas per animal. All gait and wing frames are evaluated at playback
// time. Only changes of drawing (e.g. opening the mouth) need a brief blend.
export function makePainter(canvas, art) {
  const c = canvas.getContext('2d');
  canvas.width = art.courier ? 536 : 784;
  canvas.height = art.courier ? 590 : 386;
  canvas.style.width = `calc(var(--pet) * ${canvas.width / art.unit})`;
  const bitmap = new Image();
  art.bitmap = bitmap;
  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;
  const composite = layer.getContext('2d');
  function drawLayer(pose, opacity, mirror) {
    composite.clearRect(0,0,layer.width,layer.height);
    composite.save();
    composite.translate(layer.width/2, layer.height);
    if (mirror) composite.scale(-1,1);
    render(composite,art,pose);
    composite.restore();
    c.globalAlpha = opacity;
    c.drawImage(layer,0,0);
  }
  let previous, current, changedAt = 0;
  function paint(pose, instant = false) {
    const now = pose.time;
    const changed = current && (current.mode !== pose.mode || current.right !== pose.right ||
        (pose.mode === 'still' && current.frame !== pose.frame));
    if (instant) previous = null;
    else if (changed) {
      previous = current;
      changedAt = now;
    } else if (!previous && current && pose.mode === 'still' && now > current.time &&
        now-current.time < .06 && Math.abs(current.lean-pose.lean) < .004) {
      // A resting pet doesn't need the other one's flight refresh rate.
      return false;
    }
    current = pose;
    if (!bitmap.naturalWidth) return false;
    const elapsed = now-changedAt;
    const span = pose.mode === 'carry' ? .072 : previous && previous.right !== pose.right ? .11 : .155;
    // A click can interrupt a flight. Retract the wings, settle on both feet,
    // and only then blend into the new ground pose.
    const descent = previous?.air > .05 && pose.mode === 'still' ? .31 : 0;
    const u = previous ? ease((elapsed-descent*.75)/span) : 1;
    c.clearRect(0,0,canvas.width,canvas.height);
    c.save();
    if (u < 1) {
      let from = previous.mode === 'carry' ? { ...previous, released:true } : previous;
      if (descent) {
        const settle = ease(elapsed/descent);
        from = { ...previous, time: now, air: previous.air*(1-settle),
          beat: previous.beat+elapsed*10.5, lift: previous.lift*(1-settle),
          gait: previous.gait*(1-settle), dip: .58*sin(PI*settle) };
      }
      drawLayer(from,1-u,from.right !== pose.right);
      if (u > 0) {
        c.globalCompositeOperation = 'lighter';
        drawLayer(pose,u,false);
      }
    } else {
      previous = null;
      c.translate(canvas.width/2, canvas.height);
      render(c,art,pose);
    }
    c.restore();
    return u < 1;
  }
  bitmap.onload = () => { if (current) paint(current); };
  bitmap.src = art.sheet;
  return paint;
}
