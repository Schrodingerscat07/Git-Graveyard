'use client';

import { useEffect, useState } from 'react';

type Preferences = { reducedMotion: boolean; muted: boolean; noScares: boolean };
const defaults: Preferences = { reducedMotion: false, muted: false, noScares: false };
const key = 'gitgraveyard-preferences';

export function usePreferences() {
  const [preferences, setPreferences] = useState(defaults);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
      setPreferences({
        reducedMotion: saved.reducedMotion === true,
        muted: saved.muted === true,
        noScares: saved.noScares === true
      });
    } catch {
      // Session defaults are available when storage is disabled.
    }
  }, []);
  function update(name: keyof Preferences, value: boolean) {
    const next = { ...preferences, [name]: value };
    setPreferences(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  }
  return { preferences, update };
}

export function useGateAmbience(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof AudioContext === 'undefined') return;
    const audio = new AudioContext();
    const buffer = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++) {
      samples[index] = (Math.random() * 2 - 1) * Math.sin(Math.PI * index / samples.length) ** 2;
    }
    const wind = audio.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 370;
    const volume = audio.createGain();
    volume.gain.value = 0.10;
    wind.connect(filter).connect(volume).connect(audio.destination);
    wind.start();
    void audio.resume().catch(() => {});
    const resume = () => void audio.resume().catch(() => {});
    window.addEventListener('pointerdown', resume, { once: true });
    window.addEventListener('keydown', resume, { once: true });
    return () => {
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('keydown', resume);
      void audio.close().catch(() => {});
    };
  }, [enabled]);
}
