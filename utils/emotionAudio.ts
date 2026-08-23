/**
 * Emotion Audio Synthesizer
 * Realistic procedural human crying, sniffling, sobbing, relief sighs, and emotional audio cues
 * Uses Web Audio API (Zero external asset dependencies, zero network latency)
 */

let activeCryingAudioCtx: AudioContext | null = null;
let isCryingPlaying = false;

/**
 * Procedurally synthesize realistic normal human crying sounds
 * (sobbing gasps, vocal tremor, pitch drops, and sniffles)
 */
export function playHumanCryingSound(loopCount = 3): { stop: () => void } {
  try {
    stopHumanCryingSound();

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return { stop: () => {} };

    const ctx = new AudioCtx();
    activeCryingAudioCtx = ctx;
    isCryingPlaying = true;

    const startTime = ctx.currentTime + 0.05;
    let cycleTime = startTime;

    // A realistic human cry cycle consists of:
    // 1. Inward sharp sobbing gasp (sniffle/breath intake)
    // 2. High trembling whimper (450Hz - 620Hz)
    // 3. Descending broken sobbing tone with tremolo (600Hz down to 320Hz)
    // 4. Soft quivering fade out
    for (let c = 0; c < loopCount; c++) {
      const baseDelay = c * 1.8;

      // Part A: Inward sniffle / sharp breath intake (Noise burst with bandpass)
      const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBuffer.length; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.1));
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(1400, cycleTime + baseDelay);
      noiseFilter.Q.setValueAtTime(3.5, cycleTime + baseDelay);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.01, cycleTime + baseDelay);
      noiseGain.gain.linearRampToValueAtTime(0.18, cycleTime + baseDelay + 0.08);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, cycleTime + baseDelay + 0.25);

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      noiseSource.start(cycleTime + baseDelay);
      noiseSource.stop(cycleTime + baseDelay + 0.28);

      // Part B: Human Vocal Tract Sobbing Voice (Dual Sawtooth/Sine with Formant & LFO Tremor)
      const vocalTime = cycleTime + baseDelay + 0.18;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const lfo = ctx.createOscillator(); // 5.5Hz Sobbing Tremor
      const lfoGain = ctx.createGain();
      const vocalFilter = ctx.createBiquadFilter();
      const vocalGain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sine';

      // Female human crying pitch range: ~520Hz dipping to ~340Hz with sobbing break
      const startPitch = 530 + (c % 2 === 0 ? 30 : -20);
      const endPitch = 330;

      osc1.frequency.setValueAtTime(startPitch, vocalTime);
      osc1.frequency.exponentialRampToValueAtTime(startPitch * 1.15, vocalTime + 0.15); // small rise
      osc1.frequency.exponentialRampToValueAtTime(endPitch, vocalTime + 1.2); // weeping fall

      osc2.frequency.setValueAtTime(startPitch * 1.01, vocalTime);
      osc2.frequency.exponentialRampToValueAtTime(startPitch * 1.16, vocalTime + 0.15);
      osc2.frequency.exponentialRampToValueAtTime(endPitch * 1.01, vocalTime + 1.2);

      // LFO for sobbing vibrato / tremor
      lfo.frequency.setValueAtTime(5.8, vocalTime);
      lfoGain.gain.setValueAtTime(14, vocalTime);
      lfo.connect(osc1.frequency);
      lfo.connect(osc2.frequency);

      // Formant filtering for human "uh / oh" vowel timbre
      vocalFilter.type = 'bandpass';
      vocalFilter.frequency.setValueAtTime(800, vocalTime);
      vocalFilter.frequency.exponentialRampToValueAtTime(500, vocalTime + 1.2);
      vocalFilter.Q.setValueAtTime(4.0, vocalTime);

      // Vocal Amplitude Envelope: sharp attack -> trembling sustain -> weeping fade
      vocalGain.gain.setValueAtTime(0.001, vocalTime);
      vocalGain.gain.linearRampToValueAtTime(0.26, vocalTime + 0.12);
      vocalGain.gain.setValueAtTime(0.24, vocalTime + 0.4);
      vocalGain.gain.exponentialRampToValueAtTime(0.001, vocalTime + 1.25);

      osc1.connect(vocalFilter);
      osc2.connect(vocalFilter);
      vocalFilter.connect(vocalGain);
      vocalGain.connect(ctx.destination);

      lfo.start(vocalTime);
      osc1.start(vocalTime);
      osc2.start(vocalTime);

      lfo.stop(vocalTime + 1.3);
      osc1.stop(vocalTime + 1.3);
      osc2.stop(vocalTime + 1.3);
    }

    return {
      stop: stopHumanCryingSound
    };
  } catch (e) {
    console.warn("Could not play human crying sound effect:", e);
    return { stop: () => {} };
  }
}

/**
 * Immediately stop active crying sound
 */
export function stopHumanCryingSound() {
  if (activeCryingAudioCtx) {
    try {
      activeCryingAudioCtx.close();
    } catch (e) {
      // ignore
    }
    activeCryingAudioCtx = null;
    isCryingPlaying = false;
  }
}

/**
 * Play a soothing, relieved chime & sigh when user says "Sorry" to calm down
 */
export function playComfortedSound() {
  try {
    stopHumanCryingSound();

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime + 0.05;

    // Sweet sparkling harmony (E5, G#5, B5, E6)
    [659.25, 830.61, 987.77, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);

      gain.gain.setValueAtTime(0.22, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.65);
    });

    // Soft relieved sigh / breath
    const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.4), ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.sin((i / noiseBuffer.length) * Math.PI);
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now + 0.3);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.08, now + 0.3);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    noiseSource.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);

    noiseSource.start(now + 0.3);
    noiseSource.stop(now + 0.75);
  } catch (e) {
    console.warn("Could not play comforted sound:", e);
  }
}
