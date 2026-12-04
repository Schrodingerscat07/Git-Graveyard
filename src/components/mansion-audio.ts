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

  function sound(kind: 'step' | 'door' | 'scare' | 'grab' | 'repel') {
    if (audio.state !== 'running') return;
    const start = audio.currentTime;
    const scare = kind === 'scare' || kind === 'grab';
    const length = scare ? .78 : kind === 'door' || kind === 'repel' ? .55 : .14;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(scare ? .15 : .075, start + .035);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    gain.connect(bus);
    const tone = audio.createOscillator();
    tone.type = scare ? 'triangle' : 'sine';
    tone.frequency.setValueAtTime(scare ? 165 : kind === 'repel' ? 298 : kind === 'door' ? 72 : 54, start);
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
