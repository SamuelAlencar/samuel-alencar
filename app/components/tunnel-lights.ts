import type { VisitPose } from "./guide-idle-visit";

type Pen = CanvasRenderingContext2D;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
function smooth(v: number) {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
}

function texture(width: number, height: number, paint: (pen: Pen) => void) {
  const sheet = document.createElement("canvas");
  sheet.width = width;
  sheet.height = height;
  paint(sheet.getContext("2d")!);
  return sheet;
}

// Build the cloud layers once. The camera only samples this texture during travel.
function sky(pen: Pen) {
  const { width, height } = pen.canvas;
  const pixels = pen.createImageData(width, height);
  let seed = 107;
  const noise = Float32Array.from({ length: 65536 }, () => {
    seed = Math.imul(1664525, seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  });
  function sample(x: number, y: number) {
    const i = Math.floor(x), j = Math.floor(y);
    const a = smooth(x - i), b = smooth(y - j);
    const k = (i + 256 * j) & 65535;
    return (1 - b) * ((1 - a) * noise[k] + a * noise[(k + 1) & 65535]) +
      b * ((1 - a) * noise[(k + 256) & 65535] + a * noise[(k + 257) & 65535]);
  }
  for (let y = 0; y < height; y++) {
    const t = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      let value = 0;
      for (let f = 1; f <= 32; f *= 2) {
        value += (sample((u * 5 + 4) * f, (2 + t * 2.6 / (1.3 - t)) * f) - .5) / f;
      }
      const cloud = smooth((value + .12) * 2.3) * (.2 + .8 * smooth((u - .28) * 3));
      const lum = 6 + 84 * t ** 3 + 47 * cloud * (1 - t * .72);
      const i = (x + y * width) * 4;
      pixels.data[i] = lum;
      pixels.data[i + 1] = lum + 9 + t * 10;
      pixels.data[i + 2] = lum + 24 + t * 18;
      pixels.data[i + 3] = 255;
    }
  }
  pen.putImageData(pixels, 0, 0);
}

// One side of a portal, including its brushed edge and recessed strip light.
function arch(night: boolean) {
  return texture(300, 1100, p => {
    const metal = p.createLinearGradient(0, 0, 150, 1000);
    metal.addColorStop(0, night ? "#202330" : "#344056");
    metal.addColorStop(.36, night ? "#0e101c" : "#1c2638");
    metal.addColorStop(1, night ? "#171826" : "#30354a");
    p.beginPath();
    p.moveTo(275, 90);
    p.arcTo(88, 90, 88, 550, 165);
    p.arcTo(88, 1010, 275, 1010, 165);
    p.lineTo(275, 1010);
    p.strokeStyle = night ? "#080b15" : "#131a29";
    p.lineWidth = 82;
    p.stroke();
    p.strokeStyle = metal;
    p.lineWidth = 75;
    p.stroke();
    p.shadowColor = "#ffac52";
    p.shadowBlur = night ? 40 : 32;
    p.strokeStyle = "#ffc27a";
    p.lineWidth = 12;
    p.stroke();
    p.shadowBlur = 12;
    p.lineWidth = 6;
    p.strokeStyle = "#fff5d6";
    p.stroke();
  });
}

type GuidePose = { gazeX: number; gazeY: number; reach: number };

function guide(p: Pen, x: number, y: number, size: number, phase: number, pose: GuidePose, blink: number, materialization: number, visit: VisitPose | null, mood="idle") {
  if (materialization === 0) return;
  const { gazeX, gazeY, reach } = pose;
  p.save();
  p.translate(x, y);
  p.scale(size / 100, size / 100);
  if (materialization < 1) {
    // The same scan removes the guide from head to toe and rebuilds it in reverse.
    const scanY = 8 - 116 * smooth(materialization);
    const glow = Math.sin(materialization * Math.PI);
    p.save();
    p.globalAlpha = glow;
    p.strokeStyle = "#a4ffff";
    p.shadowColor = "#547aff";
    p.shadowBlur = Math.min(size * .09, 12);
    p.lineWidth = 2.5;
    p.beginPath();
    p.ellipse(0, scanY, 48, 4, 0, 0, Math.PI * 2);
    p.stroke();
    p.fillStyle = "#b8faff";
    for (let i = 0; i < 12; i++) {
      const drift = (i * .618 + 1 - materialization) % 1;
      p.globalAlpha = glow * (1 - drift);
      p.fillRect(Math.sin(i * 2.4) * (30 + drift * 18), scanY - drift * 24, 2, 3);
    }
    p.restore();
    p.beginPath();
    p.rect(-80, scanY, 160, 120);
    p.clip();
  }
  p.fillStyle = "#10184049";
  p.beginPath(); p.ellipse(0, 0, 40, 7, 0, 0, 7); p.fill();
  function capsule(left: number, top: number, w: number, h: number, fill: string | CanvasGradient) {
    p.fillStyle = fill;
    p.beginPath(); p.roundRect(left, top, w, h, h / 2); p.fill();
  }
  for (const side of [-1, 1]) {
    capsule(side * 17 - 11, -17 - Math.max(0, side * Math.sin(phase)) * 10, 22, 16, "#243db8");
    p.save();
    p.translate(side * 27, -41 + side * Math.sin(phase) * 7);
    // Open both arms, lifting the shoulder on the cursor's side farther.
    p.rotate(-side * reach * (1.35 + side * gazeX * .65 - gazeY * .4));
    if (side === 1 && visit) p.rotate(-visit.wave);
    const shorten = side === 1 && visit ? visit.knock * 18 : 0;
    capsule(-8, -6, 16, 28 + reach * 4 - shorten, "#4266fd");
    p.restore();
  }
  p.save();
  p.translate(0, -Math.abs(Math.sin(phase)) * 4);
  capsule(-22, -52, 44, 37, "#e5f2ff");
  // Pivot at the neck, then shift the visor and eyes within the shell.
  p.translate(0, -44);
  p.rotate(gazeX * .13);
  p.translate(0, 44 + gazeY * 3);
  const shell = p.createRadialGradient(-16, -82, 2, 0, -66, 48);
  shell.addColorStop(0, "#9de4ff");
  shell.addColorStop(.5, "#4668ff");
  shell.addColorStop(1, "#132681");
  capsule(-37, -95, 74, 54, shell);
  p.translate(gazeX * 5, gazeY * 4);
  capsule(-30, -83, 60, 34, "#101939");
  p.translate(gazeX * 6, gazeY * 4);
  // Close quickly, hold a thin line, then ease back to the full eye height.
  const openness = blink < .32 ? 1 - smooth(blink / .32) : smooth((blink - .43) / .57);
  const eyeColor = mood==="error" || mood==="confused" ? "#ffd09c" : mood==="thinking" ? "#b6b9ff" : "#a4ffff";
  for (const side of [-1, 1]) {
    const height = mood==="happy" ? 8 : mood==="thinking" ? 10 : mood==="confused" && side===1 ? 7 : mood==="hover" || mood==="listening" ? 18 : 16;
    const eyeHeight = 1.5 + (height-1.5)*openness;
    capsule(side * 13 - 4, -75 + (16 - eyeHeight) * .65, 8, eyeHeight, eyeColor);
  }
  p.restore();
  if (visit && (visit.knock > 0 || visit.ripple !== null)) {
    // Foreshorten the arm and bring the knuckles in front of the body at contact.
    const handX = 27 + 4 * visit.knock;
    const handY = -27 - 15 * visit.knock;
    p.fillStyle = "#6586ff";
    p.globalAlpha = visit.knock;
    p.beginPath();
    p.arc(handX, handY, 6 + 5 * visit.knock, 0, Math.PI * 2);
    p.fill();
    if (visit.ripple !== null) {
      p.globalAlpha = .8 * (1 - visit.ripple);
      p.strokeStyle = "#b8faff";
      p.lineWidth = 1.5;
      p.beginPath();
      p.arc(31, -42, 11 + 16 * visit.ripple, 0, Math.PI * 2);
      p.stroke();
    }
  }
  p.restore();
}

export function createTunnelLights(canvas: HTMLCanvasElement, foreground: HTMLCanvasElement, anchor?: HTMLDivElement | null) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const p = context;
  const front = foreground.getContext("2d");
  const clouds = texture(896, 320, sky);
  const gates = [arch(false), arch(true)];
  const pose: GuidePose = { gazeX: 0, gazeY: 0, reach: 0 };
  let width = 0, height = 0;
  let backdrop: { position: number; sway: number; look: number; night: number; guide: ReturnType<typeof drawCorridor> } | null = null;
  function resize(w: number, h: number) {
    width = w; height = h;
    const ratio = Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(2600000 / (w * h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    p.setTransform(ratio, 0, 0, ratio, 0, 0);
    foreground.width = canvas.width;
    foreground.height = canvas.height;
    front?.setTransform(ratio, 0, 0, ratio, 0, 0);
    backdrop = null;
  }

  function drawCorridor(position: number, sway: number, look: number, night: number) {
    const w = width, h = height;
    const unit = Math.min(h, w * .94);
    const entrySize = Math.min(h * .24, w * .117);
    const start = unit / entrySize;
    const z = position < 1 ? start - position * (start + 1.05) : -1.05 - (position - 1) * 1.45;
    const inside = smooth((position - .47) / .4);
    const axis = h * (.73 - inside * .23) - entrySize * .31 * (1 - inside);
    const vanishing = w * (.5 + inside * sway * .112) - look * 6;
    const offset = (sway * .115 - look * .021) * inside;
    const floor = axis + .31 * unit / Math.max(.06, z);
    const gate = gates[night > .5 ? 1 : 0];

    p.globalAlpha = 1;
    p.fillStyle = "#030610";
    p.fillRect(0, 0, w, h);
    p.globalAlpha = 1 - night * .82;
    p.drawImage(clouds, -w * .06 - look * 12, 0, w * 1.12, axis + 2);
    if (inside < 1) {
      for (let i = 0; i < 21; i++) {
        p.fillStyle = i % 2 ? "#4c5e764d" : "#8192aa60";
        const bh = (1 + Math.sin(i * 3.94)) * .047 * h + h * .024;
        p.fillRect(i * w / 20 - w * .04, axis - bh, w * .08, bh + 1);
      }
    }
    const ground = p.createLinearGradient(0, axis, 0, h);
    ground.addColorStop(0, `rgb(${98 - inside * 40} ${115 - inside * 44} ${137 - inside * 45})`);
    ground.addColorStop(1, "#0d1524");
    p.fillStyle = ground;
    p.fillRect(0, axis, w, h - axis);
    p.globalAlpha = 1;
    const road = unit * 1.08;

    // Pinhole projection. The first gate is fixed in the plaza, subsequent
    // gates wrap behind the camera with identical spacing in world space.
    const spacing = .34;
    const near = Math.max(0, Math.floor((.24 - z) / spacing));
    for (let i = near + 32; i >= near; i--) {
      const depth = z + i * spacing;
      if (depth < .24) continue;
      const size = unit / depth;
      const cx = vanishing + size * offset;
      const bottom = axis + size * .31;
      const opacity = clamp((near + 32 - i) / 14);
      const outer = size * .51;
      if (cx - outer > w || cx + outer < 0) continue;
      for (const side of [-1, 1]) {
        p.save();
        p.translate(cx, bottom);
        p.scale(side, 1);
        p.globalAlpha = opacity;
        const wall = size * .5;
        const next = unit / (depth + spacing);
        const fin = i === 0 ? 0 : Math.max(2, (size - next) * .18);
        p.fillStyle = night > .5 ? "#050921" : "#101d34";
        p.fillRect(wall - fin, -size, fin, size);
        p.fillStyle = night > .5 ? "#151b38" : "#29394c";
        p.fillRect(wall - fin * .32, -size, fin * .32, size);
        p.fillStyle = night > .5 ? "#111526" : "#303b4e";
        if (i > 0) p.fillRect(size * .285, -size, size * .22, (size - next) * .72);
        p.translate(wall + size * .04, 0);
        p.scale(-1, 1);
        p.drawImage(gate, 0, -1.05 * size, .30 * size, 1.10 * size);
        p.scale(1, -1);
        p.globalAlpha = opacity * .29;
        p.drawImage(gate, 0, -1.05 * size, .30 * size, 1.10 * size);
        p.restore();
      }
      if (i === 0 && position < .72) {
        const open = smooth((position - .22) / .48);
        const wide = size * .418 * (1 - open);
        for (const side of [-1, 1]) {
          p.save();
          p.translate(cx, bottom); p.scale(side, 1);
          p.beginPath();
          p.roundRect(-size * .418, -size * .913, size * .836, size * .83, size * .125);
          p.clip();
          p.fillStyle = "#0a1d31";
          p.fillRect(size * .418 - wide, -size * .913, wide, size * .83);
          p.fillStyle = "#24354a";
          for (let j = 0; j < 17; j++) {
            p.fillRect(size * .418 - wide + wide * j / 17, -size * .913, wide / 42, size * .83);
          }
          p.restore();
          p.save();
          p.translate(cx, bottom); p.scale(side, 1);
          p.fillStyle = "#0815276e";
          p.fillRect(size * .418 - wide, size * .085, wide, size * .83);
          p.restore();
        }
      }
    }

    // Keep the floor grid below the portal during the approach.
    p.save();
    p.beginPath();
    p.rect(0, axis + (floor - axis) * (1 - inside), w, h);
    p.clip();
    p.strokeStyle = night > .5 ? "#fff4d914" : "#b7cce815";
    p.lineWidth = 1;
    p.beginPath();
    for (let i = -7; i <= 7; i++) {
      p.moveTo(vanishing, axis);
      p.lineTo(vanishing + i * road * .38 + offset * h, h);
    }
    for (let i = 1; i <= 15; i++) {
      const line = axis + unit * .31 / ((i - ((position * 6) % 1)) * .55);
      p.moveTo(0, line); p.lineTo(w, line);
    }
    p.stroke();
    p.restore();
    if (position < .76) {
      for (let i = 1; i <= 10; i++) {
        const d = z - start * i / 12;
        if (d <= .1) continue;
        const size = unit / d;
        for (const side of [-1, 1]) {
          const x = vanishing + size * (side * .3 + offset);
          const y = axis + size * .31;
          p.fillStyle = "#485060";
          p.fillRect(x, y - size * .064, size * .01, size * .064);
          p.fillStyle = "#ffe1a4";
          p.fillRect(x, y - size * .074, size * .01, size * .012);
        }
      }
    }
    const mist = p.createRadialGradient(vanishing, axis, 0, vanishing, axis, w * .28);
    mist.addColorStop(0, night > .5 ? "#212b4780" : "#445575ab");
    mist.addColorStop(1, "#36476900");
    p.globalAlpha = inside;
    p.fillStyle = mist;
    p.fillRect(0, 0, w, h);
    p.globalAlpha = 1;
    const step = (.5 - .5 * Math.cos(position * Math.PI * 2)) ** 2;
    const size = unit * (.16 + .16 * step);
    const feet = Math.min(h * .94, floor + .025 * h) * (1 - inside) + (axis + unit * (.17 + .33 * step)) * inside;
    const scale = Math.min(h * .15, unit / Math.max(1, z) * .145) * (1 - inside) + size * inside;
    const x = vanishing + unit * (.04 + Math.sin(position * Math.PI) * .12);
    const phase = position * 57;
    return { x, feet, scale, phase };
  }

  function draw(position: number, sway: number, look: number, night: number,
    pointer: { x: number; y: number } | null, reach: number, blend: number, blink: number, materialization: number, visit: VisitPose | null) {
    if (!width || !height) return;
    // During a visit only the foreground needs repainting while the camera is still.
    const cached = visit && backdrop && backdrop.position === position && backdrop.sway === sway &&
      backdrop.look === look && backdrop.night === night ? backdrop.guide : null;
    const home = cached ?? drawCorridor(position, sway, look, night);
    if (backdrop) front?.clearRect(0, 0, width, height);
    backdrop = visit && front ? { position, sway, look, night, guide: home } : null;
    const approach = visit?.approach ?? 0;
    const x = home.x + (width * .5 - home.x) * approach;
    const feet = home.feet + (height * .91 - home.feet) * approach;
    const scale = home.scale + (Math.min(height * .63, width * .80) - home.scale) * approach;
    if(anchor){
      anchor.style.setProperty("--robot-x",x+"px");
      anchor.style.setProperty("--robot-y",(feet-scale*.5)+"px");
      anchor.style.setProperty("--robot-height",scale+"px");
      anchor.dataset.visible=String(materialization>.8);
    }
    // Finish the last step with both feet on the ground before raising a hand.
    const homeStep = home.phase % (Math.PI * 2);
    const phase = homeStep * (1 - approach) + Math.PI * 8 * approach;
    const eyeLine = feet - scale * (.67 + Math.abs(Math.sin(phase)) * .04);
    const dx = pointer ? pointer.x - x : 0;
    const dy = pointer ? pointer.y - eyeLine : 0;
    const distance = Math.hypot(dx, dy, scale);
    function ease(value: number, target: number) {
      return Math.abs(target - value) < .003 ? target : value + (target - value) * blend;
    }
    const gazeX = dx / distance * (1 - approach), gazeY = dy / distance * (1 - approach);
    pose.gazeX = ease(pose.gazeX, gazeX);
    pose.gazeY = ease(pose.gazeY, gazeY);
    const targetReach = reach * (1 - approach);
    pose.reach = ease(pose.reach, targetReach);
    guide(visit && front ? front : p, x, feet, scale, phase, pose, blink, materialization, visit,anchor?.dataset.mood);
    return pose.gazeX !== gazeX || pose.gazeY !== gazeY || pose.reach !== targetReach;
  }
  return { resize, draw };
}
