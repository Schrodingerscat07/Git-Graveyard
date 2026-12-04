export function createMansionAudio() {
  const audio = new AudioContext();
  const bus = audio.createGain();
  bus.gain.value = 0;
  bus.connect(audio.destination);
  const noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const air = audio.createBufferSource();
  air.buffer = noise;
  air.loop = true;
  const low = audio.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 145;
  const wind = audio.createGain();
  wind.gain.value = .075;
  air.connect(low).connect(wind).connect(bus);
  air.start();

  // Slow minor intervals with a slight detune, underneath the wind and footsteps.
  for (const [frequency, level, rate] of [[55,.025,.063],[82.41,.014,.089],[130.81,.009,.115]]) {
    const voice = audio.createOscillator(), envelope = audio.createGain();
    const drift = audio.createOscillator(), modulation = audio.createGain();
    voice.type = 'triangle';
    voice.frequency.value = frequency;
    voice.detune.value = frequency > 100 ? -7 : 2;
    envelope.gain.value = level;
    modulation.gain.value = level * .65;
    drift.frequency.value = rate;
    drift.connect(modulation).connect(envelope.gain);
    voice.connect(envelope).connect(bus);
    voice.start();
    drift.start();
  }

  function sound(kind: 'step' | 'door' | 'scare' | 'grab' | 'repel' | 'zombie' | 'bats') {
    if (audio.state !== 'running') return;
    const start = audio.currentTime;
    if (kind === 'bats') {
      for (let i = 0; i < 13; i++) {
        const t = start + i * .061 + Math.random() * .025;
        const flap = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
        flap.buffer = noise;
        filter.type = 'bandpass';
        filter.frequency.value = 950 + Math.random() * 1700;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(.07 * (1-i/16), t+.014);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.09);
        flap.connect(filter).connect(gain).connect(bus);
        flap.start(t,Math.random(),.1);
      }
      return;
    }
    const scare = kind === 'scare' || kind === 'grab' || kind === 'zombie';
    const length = scare ? .78 : kind === 'door' || kind === 'repel' ? .55 : .14;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(scare ? .15 : .075, start + .035);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    gain.connect(bus);
    const tone = audio.createOscillator();
    tone.type = kind === 'zombie' ? 'sawtooth' : scare ? 'triangle' : 'sine';
    tone.frequency.setValueAtTime(kind === 'zombie' ? 89 : scare ? 165 : kind === 'repel' ? 298 : kind === 'door' ? 72 : 54, start);
    tone.frequency.exponentialRampToValueAtTime(scare ? 69 : kind === 'repel' ? 658 : 32, start + length);
    tone.connect(gain);
    tone.start();
    tone.stop(start + length);
    const rustle = audio.createBufferSource();
    rustle.buffer = noise;
    const band = audio.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = scare ? 1180 : kind === 'door' ? 290 : 150;
    rustle.connect(band).connect(gain);
    rustle.start(start, Math.random(), length);
  }
  return {
    resume: () => { void audio.resume().catch(() => {}); },
    mute: (muted: boolean) => bus.gain.setTargetAtTime(muted ? 0 : .68, audio.currentTime, .06),
    sound,
    dispose: () => { void audio.close().catch(() => {}); }
  };
}
