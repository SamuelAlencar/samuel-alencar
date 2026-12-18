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

type GuidePose = { gazeX: number; gazeY: number; reach: number };

function guide(p: Pen, x: number, y: number, size: number, phase: number, pose: GuidePose, blink: number, materialization: number, visit: VisitPose | null, mood="idle", seated=0) {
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
  if(seated>0) {
    p.save(); p.globalAlpha *= seated;
    capsule(-20,-60,10,40,"#344758");
    capsule(-20,-25,44,7,"#526979");
    capsule(-4,-21,5,18,"#35454e");
    capsule(-20,-5,38,4,"#35454e");
    p.restore();
    p.translate(0,8*seated);
  }
  for (const side of [-1, 1]) {
    const stride = side * Math.sin(phase);
    const lift = Math.max(0, stride) * 6;
    const hem = -6 - lift - 8*seated;
    p.save();
    // Keep the knees under the hem and both heels on the floor as the hips lower.
    p.translate(3*seated,0);
    p.scale(side, 1);
    p.translate(8, -43);
    p.rotate(.07 * stride);
    p.translate(-8, 43);
    capsule(4,-38,7,18,"#bb8975");
    p.translate(8,-24);
    p.rotate(-.18 * lift / 6);
    p.translate(-8,24);
    p.fillStyle = "#cd9d88";
    const knee = -25 - 6*seated;
    p.beginPath(); p.moveTo(4,knee); p.quadraticCurveTo(3,knee+6,6,hem-1);
    p.lineTo(10,hem+1); p.quadraticCurveTo(9,hem-7,11,knee+7);
    p.quadraticCurveTo(12,knee+3,11,knee); p.closePath(); p.fill();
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
  const hemY = -21 - seated*6;
  p.lineTo(-15+sway+3*seated,hemY); p.quadraticCurveTo(sway+3*seated,hemY+2,15+sway+3*seated,hemY);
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
  const lipGap = mood === "speaking" ? 1.55+1.25*Math.sin(performance.now()*.023) : .25;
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

export function drawSamAvatar(canvas: HTMLCanvasElement | null, mood="idle", gazeX=0) {
  const p=canvas?.getContext("2d");
  if (!canvas || !p) return;
  p.clearRect(0,0,canvas.width,canvas.height);
  guide(p,49,122,102,0,{gazeX,gazeY:0,reach:0},1,1,null,mood);
}

export function createTunnelLights(canvas: HTMLCanvasElement, foreground: HTMLCanvasElement, anchor?: HTMLDivElement | null) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const p = context;
  const front = foreground.getContext("2d");
  const clouds = texture(896, 320, sky);
  const stone = texture(192, 192, pen => {
    let seed=1847;
    for(let i=0;i<3100;i++) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      pen.fillStyle=i%3?"#fff9ef16":"#262b321c";
      pen.fillRect(seed%192,(seed>>>10)%192,1+(seed>>>24)%3,1);
    }
  });
  const mineralTexture=p.createPattern(stone,"repeat");
  const pose: GuidePose = { gazeX: 0, gazeY: 0, reach: 0 };
  let width = 0, height = 0;
  let presenterX: number | null = null;
  let backdrop: { position: number; sway: number; look: number; section: string; guide: ReturnType<typeof drawCorridor> } | null = null;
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

  function drawCorridor(position: number, sway: number, look: number, section: string, day: number) {
    const w = width, h = height;
    const unit = Math.min(h, w * .94);
    const entrySize = Math.min(h * .24, w * .117);
    const start = unit / entrySize;
    const z = position < 1 ? start - position * (start + 1.05) : -1.05 - (position - 1) * 1.45;
    const inside = smooth((position - .47) / .4);
    const axis = h * (.73 - inside * .23) - entrySize * .31 * (1 - inside);
    const vanishing = w * (.5 + inside * sway * .112) - look * 6;
    const floor = axis + .31 * unit / Math.max(.06, z);
    const entry = section === "apresentacao";
    const projection = section === "projetos";
    let screenBottom = 0;
    const presenting = projection || section === "experiencias" || section === "formacao";
    p.save();
    p.scale(w/1000,h/640);
    const zoom = 1.04 + .12*Math.sin(position*Math.PI)**2;
    p.translate(500+look*8+sway*6,320); p.scale(zoom,zoom); p.translate(-500,-320);
    function rect(x:number,y:number,w:number,h:number,color:string) {
      p.fillStyle=color; p.fillRect(x,y,w,h);
    }
    function panel(points:number[][],color:string | CanvasGradient) {
      p.fillStyle=color; p.beginPath();
      points.forEach(([x,y],i)=>i ? p.lineTo(x,y) : p.moveTo(x,y)); p.closePath(); p.fill();
    }
    function chair(x:number,y:number) {
      rect(x-16,y-30,32,28,"#273541"); rect(x-18,y,36,6,"#536271");
      rect(x-12,y+5,3,22,"#26303a"); rect(x+11,y+5,3,22,"#26303a");
    }
    function oval(x:number,y:number,rx:number,ry:number,color:string) {
      p.beginPath(); p.ellipse(x,y,rx,ry,0,0,2*Math.PI); p.fillStyle=color; p.fill();
    }
    function pool(x:number,y:number,rx:number,ry:number,center:string) {
      p.save(); p.translate(x,y); p.scale(rx,ry);
      const light=p.createRadialGradient(0,0,0,0,0,1);
      light.addColorStop(0,center); light.addColorStop(1,"transparent");
      p.fillStyle=light; p.fillRect(-1,-1,2,2); p.restore();
    }
    const horizon=entry?450:355;
    const skyStops = [
      [0, [90,103,148], [255,181,121]],
      [.25, [82,151,201], [210,229,233]],
      [.5, [43,128,189], [185,220,236]],
      [.74, [97,141,179], [245,203,153]],
      [.84, [100,92,145], [246,146,97]],
      [.92, [40,49,90], [161,108,135]],
      [1, [9,18,42], [34,53,82]],
    ] as const;
    const upper = skyStops.findIndex(stop => stop[0] >= day && stop[0] > 0);
    const end = skyStops[upper < 0 ? skyStops.length-1 : upper];
    const startSky = skyStops[Math.max(0,(upper < 0 ? skyStops.length-1 : upper)-1)];
    const mix = smooth((day-startSky[0])/(end[0]-startSky[0]));
    const skyColor = (band:1|2) => "rgb("+startSky[band].map((v,i)=>Math.round(v+(end[band][i]-v)*mix)).join(",")+")";
    const atmosphere = p.createLinearGradient(0,50,0,horizon-30);
    atmosphere.addColorStop(0,skyColor(1)); atmosphere.addColorStop(1,skyColor(2));
    p.fillStyle=atmosphere; p.fillRect(0,0,1000,640);
    const night = smooth((day-.84)/.16);
    p.globalAlpha=.19*(1-night); p.drawImage(clouds,-day*50,0,1050,horizon); p.globalAlpha=1;
    const sunX=205+630*day;
    const sunY=entry?262-125*Math.sin(day*Math.PI):243-139*Math.sin(day*Math.PI/.84)+Math.max(0,day-.84)*520;
    p.globalAlpha=1-night;
    const glow=p.createRadialGradient(sunX,sunY,8,sunX,sunY,72);
    glow.addColorStop(0,"#fff1c8ce"); glow.addColorStop(1,"#ffe5b000");
    p.fillStyle=glow; p.fillRect(sunX-72,sunY-72,144,144);
    p.fillStyle="#fff1ce"; p.beginPath(); p.arc(sunX,sunY,12,0,Math.PI*2); p.fill();
    p.globalAlpha=night;
    for(let i=0;i<96;i++) rect((i*379)%997,70+(i*113)%160,1.3,1.3,"#e2e7ee");
    p.beginPath(); p.arc(690,138,9,0,Math.PI*2); p.fillStyle="#e3e8ec"; p.fill();
    p.globalAlpha=1;
    for(let i=0;i<19;i++) {
      const x=i*59-30, bh=55+Math.abs(Math.sin(i*2.4))*145;
      rect(x,horizon-bh,54,bh,"#364859");
      rect(x+41,horizon-bh,13,bh,"#2d4050");
      rect(x+8,horizon-bh-5,18,5,"#435361");
      if(i%4===0) rect(x+17,horizon-bh-18,1,14,"#465765");
      p.fillStyle="rgba(7,16,31,"+night*.7+")"; p.fillRect(x,horizon-bh,54,bh);
      for(let row=horizon-bh+10;row<horizon-5;row+=17)
        for(let col=x+5;col<x+50;col+=12) rect(col,row,6,8,(col+row)%5<2?
          `rgb(${134+Math.round(night*116)},${151+Math.round(night*56)},${160-Math.round(night*27)})`:
          `rgba(139,166,184,${.62-night*.48})`);
    }
    if(entry) {
      rect(330,45,340,410,"#2f404b"); rect(343,50,314,390,"#79909d");
      for(let i=0;i<6;i++) rect(348+i*59,50,5,380,"#384e60");
      for(let i=0;i<8;i++) rect(342,64+i*44,316,5,"#344652");
      for(let i=0;i<5;i++) panel([[347+i*59,70],[365+i*59,70],[351+i*59,288],[346+i*59,288]],"#d9eff323");
      rect(0,450,1000,190,"#687682");
      panel([[320,640],[460,450],[540,450],[680,640]],"#8e9698");
      for(const y of [459,479,512,568,632]) rect(0,y,1000,1,"#536574");
      for(const x of [286,718]) {
        rect(x,345,3,109,"#354451"); rect(x-5,341,15,5,"#e7d4b0");
      }
      rect(430,303,140,150,"#223544"); rect(435,310,130,8,"#d4b78f");
      const doorWidth=60*(1-smooth(position*2));
      rect(438,322,doorWidth,126,"#62818d"); rect(562-doorWidth,322,doorWidth,126,"#62818d");
      // Glass entrance canopy, stainless brackets and a recessed entrance mat.
      panel([[414,303],[585,303],[605,313],[395,313]],"#bbd8d9bc");
      rect(395,313,210,3,"#475c66");
      for(const x of [427,568]) panel([[x,286],[x+2,286],[x+8,313],[x+6,313]],"#697a83");
      panel([[443,453],[557,453],[568,463],[432,463]],"#424c51");
      for(let i=0;i<4;i++) rect(444,454+i*2,112,1,"#8a929177");
      for(const x of [310,690]) {
        pool(x+9,456,34,6,"#1a263784"); rect(x-15,423,30,30,"#8d8981");
        rect(x+9,423,6,30,"#686b67"); rect(x-2,398,4,26,"#605447");
        for(let i=0;i<18;i++) oval(x+Math.sin(i*2.2)*13,399-Math.cos(i*1.8)*12,9,8,i%3?"#566c58":"#73836a");
      }
    } else {
      rect(0,0,1000,95,projection?"#c6c6bd":"#e7e6de");
      rect(0,349,1000,291,projection?"#24323e":"#636365");
      if(mineralTexture){p.fillStyle=mineralTexture;p.fillRect(0,349,1000,291);}
      for(let bay=0;bay<5;bay++) {
        const x=163+bay*136;
        panel([[x,350],[x+113,350],[x+87-day*160,485],[x-54-day*160,485]],
          `rgba(244,227,192,${.12*(1-night)})`);
      }
      for(let x=-900;x<=1800;x+=180) panel([[500,308],[x,640],[x+2,640]],"#424b534f");
      for(const y of [370,397,444,520,628]) rect(0,y,1000,1,"#46525b88");
      for(let i=0;i<8;i++) rect(i*145,92,7,257,"#344551");
      rect(0,250,1000,5,"#40535e");
      const leftWall = p.createLinearGradient(0,260,165,210);
      leftWall.addColorStop(0,projection?"#b5b4ac":"#d2cec4");
      leftWall.addColorStop(1,projection?"#dbd8cb":"#f3eee1");
      const rightWall = p.createLinearGradient(837,210,1000,260);
      rightWall.addColorStop(0,projection?"#cbc9bf":"#e9e6dc");
      rightWall.addColorStop(1,projection?"#a9aaa4":"#c3c4bd");
      panel([[0,0],[165,95],[165,350],[0,505]],leftWall);
      panel([[1000,0],[837,95],[837,350],[1000,505]],rightWall);
      panel([[0,496],[165,346],[165,350],[0,505]],"#a9a69c");
      panel([[837,346],[1000,496],[1000,505],[837,350]],"#969890");
      for(const x of [220,510,710]) {
        pool(x+41,65,78,17,projection?"#ffe9bf46":"#fff1d8a0");
        panel([[x,63],[x+82,63],[x+86,67],[x-2,67]],"#717777");
        rect(x,64,84,2,"#fffae9");
      }
      for(const x of [102,898]) {
        pool(x,198,47,85,"#ffe7b5a8"); rect(x-6,186,12,17,"#787977");
        rect(x-7,184,14,3,"#fff2ce"); rect(x-6,201,12,2,"#fae6be");
      }
      if(section==="sobre" || section==="contato") {
        rect(224,141,290,211,"#c7ac8b");
        for(let x=228;x<514;x+=9) rect(x,141,2,211,"#96816b");
        rect(327,267,8,46,"#26323a"); rect(293,224,76,46,"#283742");
        panel([[198,313],[588,313],[621,331],[219,331]],"#e6dcca");
        rect(219,331,402,70,"#797368"); rect(222,336,397,3,"#e2bd88");
        pool(420,403,215,12,"#1820276e");
        oval(462,206,20,20,"#60594f"); oval(462,205,17,17,"#eee9dd");
        for(let i=0;i<12;i++) oval(462+14*Math.sin(i*Math.PI/6),205+14*Math.cos(i*Math.PI/6),.85,.85,"#525453");
        panel([[462,205],[454,199],[454,197],[463,204]],"#383d40");
        panel([[462,206],[470,195],[471,195],[463,207]],"#383d40");
        panel([[467,314],[503,314],[509,320],[465,320]],"#364650");
        panel([[473,299],[501,299],[503,315],[470,315]],"#c0b6a4");
        rect(477,304,18,1,"#685f53"); rect(477,307,13,1,"#80776b");
      } else if(section==="habilidades") {
        for(const x of [210,555]) {
          rect(x,320,238,10,"#ac9073"); rect(x+10,330,7,65,"#34414a"); rect(x+222,330,7,65,"#34414a");
          for(const offset of [22,125]) {
            rect(x+offset,235,91,66,"#182734"); rect(x+offset+42,301,6,19,"#303e4a");
            for(let j=0;j<6;j++) rect(x+offset+9,247+j*7,22+(j*17)%48,2,j%2?"#96b3c3":"#c69e74");
          }
          chair(x+110,360);
          pool(x+116,384,38,6,"#17212760");
          panel([[x+39,313],[x+97,313],[x+103,319],[x+34,319]],"#43515a");
          for(let k=0;k<10;k++) rect(x+40+k*5,315,3,1.5,"#89949a");
          oval(x+117,316,5,2.5,"#293741");
          oval(x+201,318,9,2,"#332d254f"); oval(x+207,309,4,4,"#dedbd2");
          rect(x+194,303,11,13,"#d1cec3"); oval(x+199.5,303,5.5,2,"#f1e9da");
          oval(x+199.5,303,4,1.3,"#64503c");
        }
      } else {
        if (presenting) {
          const narrow = w <= 760 || h >= w;
          const left = narrow ? 125 : 252;
          const top = 96;
          const screenWidth = 1000 - 2 * left;
          const screenHeight = 312;
          rect(left-4,top-5,screenWidth+8,screenHeight+10,"#202c37");
          rect(left,top,screenWidth,screenHeight,"#eaece4");
          const screen = canvas.parentElement?.style;
          screen?.setProperty("--slide-left",(500+look*8+sway*6+(left-500)*zoom)/10+"%");
          screen?.setProperty("--slide-top",(320+(top-320)*zoom)/6.4+"%");
          screen?.setProperty("--slide-width",screenWidth*zoom/10+"%");
          screen?.setProperty("--slide-height",screenHeight*zoom/6.4+"%");
          screenBottom = (320+(top+screenHeight+5-320)*zoom)*h/640;
        } else rect(310,152,380,152,"#66747d");
        // Furniture shares a ground plane and the floor grid's vanishing point.
        function project(x:number,y:number,z:number) {
          return [500+x/z,308+(365-y)/z];
        }
        function solid(x:number,y:number,z:number,dx:number,dy:number,dz:number,
          front:string,side:string,top:string | CanvasGradient) {
          const right=x+dx, high=y+dy, back=z+dz;
          const edge=x+dx/2<0 ? right : x;
          panel([project(edge,y,z),project(edge,y,back),project(edge,high,back),project(edge,high,z)],side);
          panel([project(x,y,z),project(right,y,z),project(right,high,z),project(x,high,z)],front);
          panel([project(x,high,z),project(right,high,z),project(right,high,back),project(x,high,back)],top);
        }
        for(const x of [-840,630]) {
          solid(x,0,2.1,210,157,.32,"#756351","#4b4138","#ae9980");
          solid(x-4,157,2.08,218,6,.36,"#93806b","#605346","#c5b49e");
          for(const shelf of [12,84]) {
            solid(x+10,shelf,2.09,190,60,.01,"#423a32","#53483c","#605143");
            for(let i=0;i<8;i++) solid(x+18+i*17,shelf,2.08,14,44+(i%3)*4,.02,
              i%3?"#78858b":"#a39580","#565c60","#a5aba8");
          }
        }
        function meetingChair(x:number,z:number) {
          solid(x-4,6,z+.06,8,61,.05,"#53606a","#35414a","#849199");
          solid(x-35,3,z,70,5,.15,"#39444e","#252f39","#74818a");
          solid(x-38,65,z,76,12,.21,"#354652","#263540","#687a85");
          solid(x-35,77,z+.17,70,63,.045,"#435766","#30414e","#728590");
        }
        for(const side of [-1,1]) {
          // Each frame and its print lie on the same receding wall plane.
          const picture=(depth:number,elevation:number)=>project(side*800,elevation,depth);
          panel([picture(1.78,590),picture(2.13,590),picture(2.13,776),picture(1.78,776)],"#302c2a");
          panel([picture(1.80,598),picture(2.11,598),picture(2.11,768),picture(1.80,768)],"#e4d7c2");
          panel([picture(1.83,616),picture(2.08,616),picture(2.08,748),picture(1.83,748)],side<0?"#91a8b0":"#c09379");
          panel([picture(1.83,616),picture(1.83,661),picture(1.92,702),picture(2.01,656),picture(2.08,680),picture(2.08,616)],side<0?"#546e6b":"#795953");
          const x=side<0?-715:565;
          for(const z of [1.64,1.94]) for(const leg of [x+8,x+133])
            solid(leg,0,z,9,100,.04,"#384047","#242c32","#677179");
          solid(x,100,1.62,150,8,.40,"#786451","#665344","#b49a80");
          solid(x+14,108,1.69,49,4,.15,"#334a5b","#223440","#52697b");
          solid(x+18,112,1.70,43,2,.13,"#c9c2b3","#adac9e","#e9e3d4");
          solid(x+95,108,1.73,17,27,.05,"#c2d5d677","#b2d3db99","#ecf2ee");
          meetingChair(side*490,1.65);
        }
        if(projection) {
          rect(499,57,4,32,"#afb7be"); rect(478,89,46,13,"#bac1c5");
          panel([[499,102],[375,121],[625,121]],"rgba(196,222,247,.16)");
        }
      }
    }
    if(!entry) {
      const planterX = section==="sobre"?545:795;
      for(let i=-3;i<=3;i++) {
        p.fillStyle=i%2?"#49665a":"#637c69";
        p.beginPath(); p.moveTo(planterX,349);
        p.quadraticCurveTo(planterX+i*12,325,planterX+i*9,299+Math.abs(i)*8);
        p.quadraticCurveTo(planterX+i*3,311,planterX,349); p.fill();
      }
      panel([[planterX-14,344],[planterX+14,344],[planterX+10,373],[planterX-10,373]],"#ada79a");
    }
    const lighting=p.createLinearGradient(0,0,890,640);
    lighting.addColorStop(0,"rgba(252,221,177,.14)");
    lighting.addColorStop(.55,"rgba(43,61,76,0)");
    lighting.addColorStop(1,"rgba(10,21,37,.42)");
    p.fillStyle=lighting; p.fillRect(-40,-25,1080,690);
    p.restore();
    const step = (.5 - .5 * Math.cos(position * Math.PI * 2)) ** 2;
    const size = unit * (.16 + .16 * step);
    const feet = Math.min(h * .94, floor + .025 * h) * (1 - inside) + (axis + unit * (.17 + .33 * step)) * inside;
    const scale = Math.min(h * .15, unit * .15) * (1 - inside) + size * inside;
    const x = section === "contato" ? w*.26 : vanishing + unit * (.04 + Math.sin(position * Math.PI) * .12);
    const phase = position * 57;
    return { x, feet, scale, phase, screenBottom, zoom };
  }

  function draw(position: number, sway: number, look: number, section: string, day: number,
    pointer: { x: number; y: number } | null, reach: number, blend: number, blink: number, materialization: number, visit: VisitPose | null,
    presentation: number, exhibitOnRight: boolean) {
    if (!width || !height) return;
    // During a visit only the foreground needs repainting while the camera is still.
    const cached = visit && backdrop && backdrop.position === position && backdrop.sway === sway &&
      backdrop.look === look && backdrop.section === section ? backdrop.guide : null;
    const home = cached ?? drawCorridor(position, sway, look, section, day);
    front?.clearRect(0, 0, width, height);
    backdrop = visit && front ? { position, sway, look, section, guide: home } : null;
    const approach = visit?.approach ?? 0;
    const compact = width <= 760 || height >= width;
    const walk = smooth(presentation / .52);
    const direction = exhibitOnRight ? 1 : -1;
    const restingX = section === "contato" ? .26 : .5 - direction * .034;
    const presenting = section === "experiencias" || section === "projetos" || section === "formacao";
    const seat = section === "experiencias" ? .23 : section === "projetos" ? .76 : .48;
    const destination = width * seat;
    if (presenting) {
      if (presenterX === null || materialization === 0 || blend === 1) presenterX = destination;
      else presenterX += (destination-presenterX)*blend*.22;
      if (Math.abs(presenterX-destination)<.5) presenterX=destination;
    } else presenterX=null;
    const moving = presenterX !== null && presenterX !== destination;
    const stageX = presenterX ?? width*(restingX-direction*.085*(1-walk));
    const seatDepth = section === "formacao" ? 1.29 : 1.38;
    // Project the seat and the guide from the same floor plane as the room furniture.
    const seatFloor = 320 + (308 + 365/seatDepth - 320)*home.zoom;
    const stageFeet = presenting ? Math.min(height*.96,height*seatFloor/640) : compact && section !== "apresentacao" ? height*.41 : home.feet;
    const x = stageX + (width * .5 - stageX) * approach;
    // The drawn chair seat is 25 units above the floor at guide scale 100.
    const chairScale = (65/seatDepth)*home.zoom*(height/640)*100/25;
    const seatedScale = Math.min(chairScale,width*.42,(stageFeet-home.screenBottom-6)/1.2);
    const standingScale = presenting ? seatedScale * 1.30 : home.scale;
    const seatFeet = presenting ? Math.min(height*.975,stageFeet+(standingScale-seatedScale)) : stageFeet;
    const feet = seatFeet + (height * .91 - seatFeet) * approach;
    const scale = standingScale + (Math.min(height * .63, width * .80) - standingScale) * approach;
    if(anchor){
      const headTop = feet - scale * 1.22;
      const headBottom = feet - scale * .62;
      const below = headTop < Math.min(250, height * .42) && height-headBottom > headTop;
      anchor.dataset.inviteBelow = String(below);
      anchor.style.setProperty("--invite-edge", (below ? headBottom+10 : height-headTop+10)+"px");
      anchor.style.setProperty("--robot-x",x+"px");
      anchor.style.setProperty("--robot-y",(feet-scale*.5)+"px");
      anchor.style.setProperty("--robot-height",scale+"px");
      anchor.dataset.visible=String(materialization>.8);
    }
    // Finish the last step with both feet on the ground before raising a hand.
    const homeStep = presenting ? (moving ? stageX/standingScale*18 : 0) : home.phase % (Math.PI * 2) + walk * Math.PI * 4;
    const phase = homeStep * (1 - approach) + Math.PI * 8 * approach;
    const eyeLine = feet - scale * (.67 + Math.abs(Math.sin(phase)) * .04);
    const gesture = presenting ? smooth(presentation/.14)*(1-smooth((presentation-.87)/.13))*
      (.7+.45*Math.sin(presentation*Math.PI*2)**2) : smooth((presentation-.32)/.2) * (1-smooth((presentation-.8)/.2));
    const focus = pointer && (!gesture || reach) ? pointer : {
      x: width*(presenting ? .52 : exhibitOnRight ? .73 : .27), y:height*(presenting ? .32 : compact ? .55 : .40)
    };
    const dx = focus.x - x;
    const dy = focus.y - eyeLine;
    const distance = Math.hypot(dx, dy, scale);
    function ease(value: number, target: number) {
      return Math.abs(target - value) < .003 ? target : value + (target - value) * blend;
    }
    const gazeX = dx / distance * (1 - approach), gazeY = dy / distance * (1 - approach);
    pose.gazeX = ease(pose.gazeX, gazeX);
    pose.gazeY = ease(pose.gazeY, gazeY);
    const targetReach = Math.max(reach, gesture, section === "contato" ? .95 : 0) * (1 - approach);
    pose.reach = ease(pose.reach, targetReach);
    guide((visit || presenting) && front ? front : p, x, feet, scale, phase, pose, blink, materialization, visit,anchor?.dataset.mood,presenting && !moving ? 1-approach : 0);
    return moving || pose.gazeX !== gazeX || pose.gazeY !== gazeY || pose.reach !== targetReach;
  }
  return { resize, draw };
}
