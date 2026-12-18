const idleDelay = 30_000;
const walkTime = 1_800;
const knockStart = walkTime + 180;
const knockPeriod = 480;
const knockEnd = knockStart + 3 * knockPeriod;
const waveStart = knockEnd + 250;
const waveTime = 1_450;
const returnStart = waveStart + waveTime + 200;
const visitEnd = returnStart + walkTime;

function ease(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

export type VisitPose = { approach: number; knock: number; ripple: number | null; wave: number };

function visitPose(time: number, weight: number): VisitPose {
  const approach = ease(time / walkTime) * (1 - ease((time - returnStart) / walkTime));
  let knock = 0, ripple = null;
  if (time >= knockStart && time < knockEnd) {
    const beat = ((time - knockStart) % knockPeriod) / knockPeriod;
    knock = beat < .35 ? ease(beat / .35) : 1 - ease((beat - .35) / .65);
    if (beat >= .35 && weight === 1) ripple = (beat - .35) / .65;
  }
  const waveBeat = (time - waveStart) / waveTime;
  const lift = ease(waveBeat * 5) * ease((1 - waveBeat) * 5);
  const wave = lift * (2.45 + .42 * Math.sin(waveBeat * Math.PI * 6));
  return { approach: approach * weight, knock: knock * weight, ripple, wave: wave * weight };
}

export function createIdleVisit(schedule: () => void, reduce: MediaQueryList) {
  let timer = 0;
  let deadline = 0;
  let started: number | null = null;
  let interrupted: number | null = null;

  function waitForInactivity() {
    deadline = performance.now() + idleDelay;
    if (!timer && !reduce.matches && !document.hidden) timer = window.setTimeout(check, idleDelay);
  }

  function check() {
    timer = 0;
    const remaining = deadline - performance.now();
    if (remaining > 0) {
      timer = window.setTimeout(check, remaining);
    } else if (document.querySelector("dialog[open], [role='dialog']:not([hidden])")) {
      waitForInactivity();
    } else {
      started = performance.now();
      schedule();
    }
  }

  function activity() {
    if (started === null) waitForInactivity();
    else interrupted ??= performance.now();
  }

  function reset() {
    window.clearTimeout(timer);
    timer = 0;
    started = interrupted = null;
    waitForInactivity();
    schedule();
  }

  const events = ["pointermove", "pointerdown", "pointerup", "keydown", "click", "wheel", "scroll"];
  for (const event of events) window.addEventListener(event, activity, { capture: true, passive: true });
  document.addEventListener("visibilitychange", reset);
  reduce.addEventListener("change", reset);
  waitForInactivity();

  return {
    sample(now: number) {
      if (started === null) return null;
      const elapsed = Math.max(0, (interrupted ?? now) - started);
      const weight = interrupted === null ? 1 : 1 - ease((now - interrupted) / 320);
      if (elapsed >= visitEnd || weight === 0) {
        started = interrupted = null;
        waitForInactivity();
        return null;
      }
      return visitPose(elapsed, weight);
    },
    dispose() {
      window.clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, activity, true);
      document.removeEventListener("visibilitychange", reset);
      reduce.removeEventListener("change", reset);
    },
  };
}
