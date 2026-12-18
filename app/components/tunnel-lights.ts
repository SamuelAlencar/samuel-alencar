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
    const scanY = 8 - 137 * smooth(materialization);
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
    p.rect(-80, scanY, 160, 150);
    p.clip();
  }
  p.fillStyle = "#10184049";
  p.beginPath(); p.ellipse(0, 0, 40, 7, 0, 0, 7); p.fill();
  function capsule(left: number, top: number, w: number, h: number, fill: string | CanvasGradient) {
    p.fillStyle = fill;
    p.beginPath(); p.roundRect(left, top, w, h, h / 2); p.fill();
  }
  for (const side of [-1, 1]) {
    const stride = side * Math.sin(phase);
    const lift = Math.max(0, stride) * 6;
    const hem = -6 - lift;
    p.save();
    p.scale(side, 1);
    p.translate(8, -43);
    p.rotate(.07 * stride);
    p.translate(-8, 43);
    capsule(4,-38,7,18,"#bb8975");
    p.translate(8,-24);
    p.rotate(-.18 * lift / 6);
    p.translate(-8,24);
    p.fillStyle = "#cd9d88";
    p.beginPath(); p.moveTo(4,-25); p.quadraticCurveTo(3,-19,6,hem-1);
    p.lineTo(10,hem+1); p.quadraticCurveTo(9,-13,11,-18);
    p.quadraticCurveTo(12,-22,11,-25); p.closePath(); p.fill();
    p.fillStyle = "#292c38";
    p.beginPath(); p.moveTo(5,hem-2); p.quadraticCurveTo(8,hem+1,10,hem);
    p.quadraticCurveTo(12,hem+3,16,hem+4); p.quadraticCurveTo(15,hem+6,10,hem+5);
    p.lineTo(6.5,hem+.5); p.lineTo(6,hem+5.5); p.lineTo(4.5,hem+5.5);
    p.closePath(); p.fill();
    p.restore();
    p.save();
    p.translate(side * 13, -65 - Math.abs(stride) * 2);
    // Open both arms, lifting the shoulder on the cursor's side farther.
    p.rotate(-side * reach * (1.35 + side * gazeX * .65 - gazeY * .4));
    const wave = side === 1 && visit ? visit.wave : 0;
    const knock = side === 1 && visit ? visit.knock : 0;
    p.rotate(-wave * .65 - side * (.16 + stride * .10));
    const sleeve = p.createLinearGradient(-4,0,4,0);
    sleeve.addColorStop(0,"#b1b4b8"); sleeve.addColorStop(.45,"#ece9e2"); sleeve.addColorStop(1,"#cdcac4");
    capsule(-3.8,-2,7.6,20,sleeve);
    p.translate(0,15);
    p.rotate(side * (.24 - reach * .65 + stride * .14) - wave * .55);
    const wrist = 15 - knock * 10;
    p.fillStyle = sleeve;
    p.beginPath(); p.moveTo(-3.4,-2); p.quadraticCurveTo(-4,4,-2.6,wrist);
    p.lineTo(2.6,wrist); p.quadraticCurveTo(4,5,3.4,-2); p.closePath(); p.fill();
    capsule(-2.7,wrist-1,5.4,6,"#d89f83");
    p.fillStyle = "#e8e5df"; p.fillRect(-2.9,wrist-3,5.8,3.4);
    p.restore();
  }
  p.save();
  p.translate(Math.sin(phase)*.8, -Math.abs(Math.sin(phase)) * 2);
  capsule(-5,-78,10,12,"#c68d73");
  const skirt = p.createLinearGradient(-15,-38,16,-37);
  skirt.addColorStop(0,"#29374d"); skirt.addColorStop(.4,"#50617b"); skirt.addColorStop(1,"#2e3c53");
  p.fillStyle = skirt;
  const sway = Math.sin(phase) * 1.2;
  p.beginPath(); p.moveTo(-9,-45);
  p.bezierCurveTo(-12,-42,-16,-38,-16,-33);
  p.lineTo(-15+sway,-21); p.quadraticCurveTo(sway,-19,15+sway,-21);
  p.lineTo(16,-33); p.bezierCurveTo(16,-38,12,-42,9,-45); p.closePath(); p.fill();

  const cotton = p.createLinearGradient(-16,-62,16,-55);
  cotton.addColorStop(0,"#bbbcc0"); cotton.addColorStop(.35,"#f4f1eb"); cotton.addColorStop(.73,"#e5e2dc"); cotton.addColorStop(1,"#b9b7b7");
  p.fillStyle = cotton;
  p.beginPath(); p.moveTo(-5,-70);
  p.quadraticCurveTo(-14,-68,-15,-64);
  p.bezierCurveTo(-14,-62,-17,-59,-15,-56);
  p.bezierCurveTo(-14,-53,-9,-51,-9,-45);
  p.quadraticCurveTo(0,-42,9,-45);
  p.bezierCurveTo(9,-51,14,-53,15,-56);
  p.bezierCurveTo(17,-59,14,-62,15,-64);
  p.quadraticCurveTo(14,-68,5,-70); p.closePath(); p.fill();
  p.save(); p.clip();
  for (const side of [-1, 1]) {
    const center = side * 8;
    const drape = p.createRadialGradient(center,-59,1,center,-59,8);
    drape.addColorStop(0,"rgba(255,253,247,.62)");
    drape.addColorStop(.7,"rgba(255,253,247,.16)");
    drape.addColorStop(1,"rgba(255,253,247,0)");
    p.fillStyle = drape; p.fillRect(center-8,-67,16,16);
  }
  p.restore();

  p.fillStyle = "#cd987d";
  p.beginPath(); p.moveTo(-5,-70); p.lineTo(5,-70); p.lineTo(.5,-63); p.closePath(); p.fill();
  p.strokeStyle = "#c4c2be"; p.lineWidth = .7;
  p.beginPath(); p.moveTo(.6,-63); p.quadraticCurveTo(1.1,-52,.4,-43); p.stroke();
  for (const side of [-1, 1]) {
    p.save(); p.scale(side,1);
    p.fillStyle = "#f6f3ec";
    p.beginPath(); p.moveTo(4,-71); p.lineTo(7,-68); p.lineTo(5,-61.8);
    p.lineTo(.5,-65); p.closePath(); p.fill(); p.stroke();
    p.beginPath(); p.moveTo(9,-52); p.quadraticCurveTo(7,-47,5,-45); p.stroke();
    p.restore();
  }
  p.fillStyle = "#aaa8a4";
  for (const buttonY of [-60,-54,-48]) {
    p.beginPath(); p.arc(.7,buttonY,.6,0,Math.PI*2); p.fill();
  }
  p.fillStyle = "#333b49";
  p.beginPath(); p.moveTo(-9,-46); p.quadraticCurveTo(0,-44,9,-46);
  p.lineTo(10,-42); p.quadraticCurveTo(0,-40,-10,-42); p.closePath(); p.fill();
  p.strokeStyle = "#bdb3a2"; p.lineWidth = .8; p.strokeRect(-1.7,-43.6,3.4,2.2);
  p.translate(0,-71);
  p.scale(.58,.67);
  p.translate(0,44);
  p.translate(0, -44);
  p.rotate(gazeX * .13);
  p.translate(0, 44 + gazeY * 2);
  // The ponytail pivots at the tie while the fringe follows the forehead.
  p.lineWidth = 1.6;
  p.strokeStyle = "#39212a";
  p.save();
  p.translate(17,-96);
  p.rotate(.10 * Math.sin(phase));
  p.fillStyle = "#8e4435";
  p.beginPath(); p.moveTo(-3,1);
  p.bezierCurveTo(4,-24,30,-25,34,-5);
  p.bezierCurveTo(38,10,26,25,38,36);
  p.bezierCurveTo(20,37,15,22,17,6);
  p.quadraticCurveTo(18,-9,4,5);
  p.closePath(); p.fill(); p.stroke();
  p.restore();
  capsule(12,-101,12,9,"#f5b640");
  p.fillStyle = "#78362c";
  p.beginPath(); p.moveTo(-30,-76);
  p.bezierCurveTo(-31,-104,22,-107,29,-84);
  p.quadraticCurveTo(33,-69,24,-62);
  p.quadraticCurveTo(0,-72,-24,-61);
  p.quadraticCurveTo(-30,-65,-30,-76); p.fill(); p.stroke();

  p.translate(gazeX * 2, 0);
  const complexion = p.createRadialGradient(-9,-73,2,1,-71,32);
  complexion.addColorStop(0,"#ffe0c4"); complexion.addColorStop(.65,"#ebba98"); complexion.addColorStop(1,"#bd816b");
  p.fillStyle = complexion;
  p.beginPath(); p.moveTo(-25,-78);
  p.bezierCurveTo(-24,-97,23,-95,26,-77);
  p.bezierCurveTo(25,-72,27,-68,24,-63);
  p.bezierCurveTo(21,-59,21,-54,16,-50);
  p.bezierCurveTo(12,-47,7,-41,3,-41);
  p.bezierCurveTo(-2,-40,-5,-44,-11,-48);
  p.bezierCurveTo(-17,-51,-19,-55,-20,-59);
  p.bezierCurveTo(-23,-64,-26,-67,-25,-72);
  p.closePath(); p.fill(); p.stroke();
  p.save();
  p.clip();
  for (const side of [-1, 1]) {
    const cheekX = side * 17;
    const cheek = p.createRadialGradient(cheekX,-62,0,cheekX,-62,9);
    cheek.addColorStop(0,"rgba(255,221,192,.68)");
    cheek.addColorStop(1,"rgba(255,221,192,0)");
    p.fillStyle = cheek;
    p.fillRect(cheekX-9,-71,18,18);
  }
  p.restore();
  const chestnut = p.createLinearGradient(-22,-99,20,-72);
  chestnut.addColorStop(0,"#542e28"); chestnut.addColorStop(.43,"#a76043"); chestnut.addColorStop(1,"#65392f");
  p.fillStyle = chestnut;
  p.beginPath(); p.moveTo(-29,-73);
  p.bezierCurveTo(-34,-99,0,-109,23,-94);
  p.quadraticCurveTo(33,-85,19,-80);
  p.quadraticCurveTo(22,-84,22,-87);
  p.quadraticCurveTo(14,-78,2,-80);
  p.quadraticCurveTo(6,-83,7,-87);
  p.quadraticCurveTo(-6,-77,-20,-78);
  p.quadraticCurveTo(-21,-67,-27,-62); p.closePath(); p.fill(); p.stroke();

  const openness = blink < .32 ? 1 - smooth(blink / .32) : smooth((blink - .43) / .57);
  p.lineCap = "round";
  p.strokeStyle = "#291f27"; p.lineWidth = 3.1;
  p.beginPath(); p.moveTo(-29,-74); p.lineTo(-24,-72);
  p.moveTo(-3,-72); p.quadraticCurveTo(0,-75,3,-72);
  p.moveTo(24,-72); p.lineTo(28,-75); p.stroke();
  for (const side of [-1, 1]) {
    const cx = side * 13;
    p.strokeStyle = "#342a2c"; p.lineWidth = 2.1;
    p.fillStyle = "rgba(182,219,229,.18)";
    p.beginPath(); p.roundRect(cx-10.4,-79,20.8,16,4.6); p.fill(); p.stroke();
    const eyeX = cx + gazeX * 3, eyeY = -70.6 + gazeY * 1.4;
    const wide = mood === "listening" || (mood === "confused" && side === 1);
    const lidHeight = .45 + (wide ? 4 : 3) * openness;
    p.fillStyle = "#f9eee3";
    p.beginPath(); p.ellipse(cx,-70.6,6.8,lidHeight,0,0,Math.PI*2); p.fill();
    p.save(); p.clip();
    p.fillStyle = "#695244";
    p.beginPath(); p.arc(eyeX,eyeY,3.2,0,Math.PI*2); p.fill();
    p.fillStyle = "#302628";
    p.beginPath(); p.arc(eyeX,eyeY,1.65,0,Math.PI*2); p.fill();
    if (openness > .55) {
      p.fillStyle = "#fff"; p.beginPath(); p.arc(eyeX+.65,eyeY-1.2,.85,0,Math.PI*2); p.fill();
    }
    p.restore();
    p.strokeStyle = "#483134"; p.lineWidth = 1;
    p.beginPath(); p.ellipse(cx,-70.6,6.8,lidHeight,0,Math.PI,2*Math.PI); p.stroke();
    // Anchor each tapered lash to the moving upper lid.
    p.fillStyle = "#38282c";
    for (const angle of [.22, .61, 1]) {
      const rootX = cx + side * 6.8 * Math.cos(angle);
      const rootY = -70.6 - lidHeight * Math.sin(angle);
      p.beginPath(); p.moveTo(rootX-side*.55,rootY);
      p.quadraticCurveTo(rootX+side,rootY-.6,rootX+side*(2.7-angle),rootY-2.5);
      p.quadraticCurveTo(rootX+side*1.5,rootY,rootX+side*.55,rootY+.3);
      p.fill();
    }
    p.lineWidth = 1.6; p.strokeStyle = "#694332";
    p.beginPath(); p.moveTo(cx-6,-75); p.quadraticCurveTo(cx,-78,cx+6,-75.5); p.stroke();
  }
  p.lineWidth = 1.4; p.strokeStyle = "#a86551";
  p.beginPath(); p.moveTo(1,-65); p.quadraticCurveTo(5,-60,1,-60); p.stroke();
  const cornerY = mood === "happy" ? -55.8 : -54.5;
  const lipGap = mood === "speaking" ? 2.8 : .25;
  const lipstick = p.createLinearGradient(0,-57,0,-49+lipGap);
  lipstick.addColorStop(0,"#a53b51");
  lipstick.addColorStop(.44,"#923447");
  lipstick.addColorStop(.72,"#d16b78");
  lipstick.addColorStop(1,"#a34959");
  p.fillStyle = lipstick;
  p.beginPath(); p.moveTo(-7,cornerY);
  p.bezierCurveTo(-4,-55,-2,-57.7,.6,-56);
  p.bezierCurveTo(3,-58,5,-55.6,8,cornerY-.3);
  p.bezierCurveTo(4,-50+lipGap,-2,-49.8+lipGap,-7,cornerY); p.fill();
  p.fillStyle = "#672938";
  p.beginPath(); p.moveTo(-7,cornerY);
  p.quadraticCurveTo(.5,-53,8,cornerY-.3);
  p.quadraticCurveTo(.5,-53+lipGap*2,-7,cornerY); p.fill();
  p.restore();
  if (visit && (visit.knock > 0 || visit.ripple !== null)) {
    // Foreshorten the arm and bring the knuckles in front of the body at contact.
    const handX = 14 + 4 * visit.knock;
    const handY = -35 - 18 * visit.knock;
    p.fillStyle = "#d89f83";
    p.globalAlpha = visit.knock;
    p.beginPath();
    p.arc(handX, handY, 3 + 3 * visit.knock, 0, Math.PI * 2);
    p.fill();
    if (visit.ripple !== null) {
      p.globalAlpha = .8 * (1 - visit.ripple);
      p.strokeStyle = "#b8faff";
      p.lineWidth = 1.5;
      p.beginPath();
      p.arc(18, -53, 8 + 16 * visit.ripple, 0, Math.PI * 2);
      p.stroke();
    }
  }
  p.restore();
}

export function drawSamAvatar(canvas: HTMLCanvasElement | null) {
  const p=canvas?.getContext("2d");
  if (!canvas || !p) return;
  p.clearRect(0,0,canvas.width,canvas.height);
  guide(p,49,122,102,0,{gazeX:0,gazeY:0,reach:0},1,1,null);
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
