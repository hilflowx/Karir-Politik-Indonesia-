let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextCtor) audioCtx = new AudioContextCtor();
  }
  return audioCtx;
}

function playNote(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'square',
  volume = 0.045,
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

function playSweep(
  ctx: AudioContext,
  startFreq: number,
  endFreq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'square',
  volume = 0.045,
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.015);
}

function playNoiseBurst(
  ctx: AudioContext,
  startOffset: number,
  duration: number,
  filterFreq = 1400,
  volume = 0.032,
) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const now = ctx.currentTime + startOffset;
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, now);
  filter.Q.setValueAtTime(1.1, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.04, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
  source.stop(now + duration + 0.02);
}

export type SoundKind =
  | 'click'
  | 'year'
  | 'good'
  | 'warn'
  | 'coin'
  | 'gavel'
  | 'levelup'
  | 'ott'
  | 'fanfare'
  | 'hit'
  | 'debate_rebuttal'
  | 'debate_clash_win'
  | 'debate_climax'
  | 'debate_rival_hit'
  | 'debate_tie'
  | 'debate_crowd_roar';

export function triggerHaptic(kind: SoundKind) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    switch (kind) {
      case 'click':
        navigator.vibrate(8);
        break;
      case 'coin':
      case 'good':
        navigator.vibrate([12, 24, 14]);
        break;
      case 'warn':
      case 'hit':
        navigator.vibrate([22, 28, 22]);
        break;
      case 'gavel':
      case 'year':
        navigator.vibrate(16);
        break;
      case 'levelup':
      case 'fanfare':
      case 'debate_climax':
      case 'debate_crowd_roar':
        navigator.vibrate([14, 24, 18, 28, 24]);
        break;
      case 'ott':
        navigator.vibrate([35, 35, 35, 35]);
        break;
      default:
        break;
    }
  } catch {
    // Ignore unsupported vibration APIs cleanly
  }
}

export function playTone(enabled: boolean, kind: SoundKind) {
  if (!enabled) return;
  triggerHaptic(kind);
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  switch (kind) {
    case 'click':
      playNote(ctx, 660, 0, 0.045, 'square', 0.03);
      playNote(ctx, 880, 0.025, 0.03, 'square', 0.02);
      break;
    case 'year':
      playNote(ctx, 392, 0, 0.07, 'triangle', 0.06);
      playNote(ctx, 523.25, 0.06, 0.09, 'square', 0.035);
      break;
    case 'good':
      playNote(ctx, 523.25, 0, 0.07, 'square', 0.035);
      playNote(ctx, 659.25, 0.06, 0.07, 'square', 0.035);
      playNote(ctx, 783.99, 0.12, 0.12, 'square', 0.04);
      break;
    case 'levelup':
      playNote(ctx, 523.25, 0, 0.08, 'square', 0.04);
      playNote(ctx, 659.25, 0.07, 0.08, 'square', 0.04);
      playNote(ctx, 783.99, 0.14, 0.08, 'square', 0.04);
      playNote(ctx, 1046.5, 0.21, 0.2, 'square', 0.045);
      break;
    case 'fanfare':
      playNote(ctx, 392, 0, 0.08, 'square', 0.04);
      playNote(ctx, 523.25, 0.09, 0.08, 'square', 0.04);
      playNote(ctx, 659.25, 0.18, 0.08, 'square', 0.04);
      playNote(ctx, 783.99, 0.27, 0.22, 'square', 0.05);
      playNote(ctx, 659.25, 0.36, 0.08, 'triangle', 0.05);
      playNote(ctx, 1046.5, 0.45, 0.28, 'square', 0.05);
      break;
    case 'coin':
      playNote(ctx, 987.77, 0, 0.06, 'square', 0.035);
      playNote(ctx, 1318.51, 0.055, 0.16, 'square', 0.04);
      break;
    case 'warn':
      playNote(ctx, 293.66, 0, 0.1, 'sawtooth', 0.03);
      playNote(ctx, 220, 0.09, 0.14, 'sawtooth', 0.03);
      break;
    case 'hit':
      playNote(ctx, 160, 0, 0.08, 'sawtooth', 0.045);
      playNote(ctx, 110, 0.04, 0.09, 'square', 0.04);
      break;
    case 'ott':
      playNote(ctx, 660, 0, 0.12, 'sawtooth', 0.04);
      playNote(ctx, 440, 0.12, 0.12, 'sawtooth', 0.04);
      playNote(ctx, 660, 0.24, 0.12, 'sawtooth', 0.04);
      playNote(ctx, 440, 0.36, 0.18, 'sawtooth', 0.04);
      break;
    case 'gavel':
      playNote(ctx, 180, 0, 0.08, 'square', 0.05);
      playNote(ctx, 90, 0.06, 0.1, 'triangle', 0.07);
      break;

    // ── Custom 8-bit / 16-bit Political Debate Chiptune FX ──
    case 'debate_rebuttal':
      // Crisp arcade "Objection!" whip sting + sharp chord stab
      playSweep(ctx, 280, 1180, 0, 0.085, 'square', 0.042);
      playNoiseBurst(ctx, 0.04, 0.06, 2200, 0.025);
      playNote(ctx, 587.33, 0.07, 0.08, 'square', 0.04);
      playNote(ctx, 880, 0.07, 0.09, 'triangle', 0.05);
      playNote(ctx, 1174.66, 0.11, 0.12, 'square', 0.036);
      break;

    case 'debate_clash_win':
      // Punchy impact + rising major arpeggio + brief crowd clap swell
      playSweep(ctx, 190, 72, 0, 0.09, 'triangle', 0.065);
      playNoiseBurst(ctx, 0.02, 0.07, 1800, 0.03);
      playNote(ctx, 523.25, 0.05, 0.07, 'square', 0.038);
      playNote(ctx, 659.25, 0.11, 0.07, 'square', 0.04);
      playNote(ctx, 783.99, 0.17, 0.09, 'square', 0.042);
      playNote(ctx, 1046.5, 0.24, 0.18, 'square', 0.045);
      playNoiseBurst(ctx, 0.18, 0.36, 1300, 0.022);
      break;

    case 'debate_climax':
      // Dramatic "TELAK!" power sting + rapid sparkling chiptune run + roaring crowd burst
      playSweep(ctx, 240, 58, 0, 0.13, 'sawtooth', 0.05);
      playNote(ctx, 130.81, 0, 0.14, 'triangle', 0.075);
      playNoiseBurst(ctx, 0.0, 0.09, 2500, 0.04);
      // Fast heroic arpeggio
      playNote(ctx, 523.25, 0.07, 0.055, 'square', 0.042);
      playNote(ctx, 659.25, 0.115, 0.055, 'square', 0.042);
      playNote(ctx, 783.99, 0.16, 0.055, 'square', 0.045);
      playNote(ctx, 987.77, 0.205, 0.055, 'square', 0.045);
      playNote(ctx, 1046.5, 0.25, 0.26, 'square', 0.05);
      playNote(ctx, 783.99, 0.25, 0.22, 'triangle', 0.055);
      playNote(ctx, 1318.51, 0.32, 0.28, 'square', 0.042);
      // Cheering applause shimmer
      playNoiseBurst(ctx, 0.18, 0.55, 1150, 0.03);
      playNoiseBurst(ctx, 0.26, 0.48, 2000, 0.018);
      break;

    case 'debate_rival_hit':
      // Sharp rival counter-stab descending sawtooth + low thud
      playSweep(ctx, 620, 185, 0, 0.14, 'sawtooth', 0.042);
      playNote(ctx, 233.08, 0.04, 0.1, 'square', 0.042);
      playNote(ctx, 174.61, 0.11, 0.14, 'square', 0.045);
      playSweep(ctx, 140, 62, 0.03, 0.13, 'triangle', 0.06);
      playNoiseBurst(ctx, 0.02, 0.12, 900, 0.026);
      break;

    case 'debate_tie':
      // Opposing spark collision chimes
      playNote(ctx, 493.88, 0, 0.08, 'square', 0.036);
      playNote(ctx, 523.25, 0.01, 0.08, 'square', 0.036);
      playNoiseBurst(ctx, 0.03, 0.09, 1900, 0.028);
      playNote(ctx, 659.25, 0.09, 0.12, 'triangle', 0.045);
      break;

    case 'debate_crowd_roar':
      // Triumphant final debate victory brass fanfare + audience roar
      playNote(ctx, 392.0, 0, 0.09, 'square', 0.042);
      playNote(ctx, 523.25, 0.08, 0.09, 'square', 0.042);
      playNote(ctx, 659.25, 0.16, 0.09, 'square', 0.044);
      playNote(ctx, 783.99, 0.24, 0.16, 'square', 0.048);
      playNote(ctx, 659.25, 0.34, 0.08, 'square', 0.042);
      playNote(ctx, 1046.5, 0.42, 0.38, 'square', 0.052);
      playNote(ctx, 523.25, 0.42, 0.36, 'triangle', 0.06);
      playNote(ctx, 783.99, 0.42, 0.34, 'triangle', 0.05);
      playNoiseBurst(ctx, 0.08, 0.72, 1250, 0.032);
      playNoiseBurst(ctx, 0.22, 0.62, 2200, 0.02);
      break;
  }
}
