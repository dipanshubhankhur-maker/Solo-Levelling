// Enhanced Solo Leveling "System" Sound Effects & Female System Voice
const SystemAudio = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let voiceEnabled = true;
  let cachedFemaleVoice = null;

  function getContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0, endFreq = null) {
    if (!sfxEnabled) return;
    const audioCtx = getContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function pickFemaleVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const preferredNames = [
      'zira', 'jenny', 'aria', 'samantha', 'victoria', 'karen',
      'moira', 'tessa', 'fiona', 'google uk english female', 'female', 'hazel', 'susan'
    ];

    for (const kw of preferredNames) {
      const match = voices.find((v) => v.name.toLowerCase().includes(kw) && v.lang.startsWith('en'));
      if (match) return match;
    }
    return voices.find((v) => v.lang.startsWith('en')) || voices[0];
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      cachedFemaleVoice = pickFemaleVoice();
    };
  }

  function speak(text) {
    if (!voiceEnabled || !('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      if (!cachedFemaleVoice) cachedFemaleVoice = pickFemaleVoice();
      if (cachedFemaleVoice) utter.voice = cachedFemaleVoice;
      utter.pitch = 1.08;
      utter.rate = 1.04;
      utter.volume = 0.92;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors in restricted environments
    }
  }

  return {
    isEnabled: () => sfxEnabled,
    setEnabled: (val) => { sfxEnabled = Boolean(val); },
    isVoiceEnabled: () => voiceEnabled,
    setVoiceEnabled: (val) => {
      voiceEnabled = Boolean(val);
      if (!voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    },
    speak,
    chime() {
      // Crystalline System Notification Ping
      playTone(987.77, 0.16, 'sine', 0.08, 0);
      playTone(1479.98, 0.26, 'triangle', 0.07, 0.06);
      playTone(1975.53, 0.22, 'sine', 0.04, 0.12);
    },
    complete() {
      // Crisp Quest Complete Triad
      playTone(659.25, 0.14, 'triangle', 0.08, 0);
      playTone(987.77, 0.18, 'triangle', 0.08, 0.06);
      playTone(1318.51, 0.28, 'sine', 0.09, 0.12);
    },
    levelUp() {
      // Shadow Monarch Sub-Bass + Ascending Harmonic Fanfare
      playTone(110, 0.55, 'sawtooth', 0.06, 0, 55);
      playTone(523.25, 0.15, 'triangle', 0.09, 0.05);
      playTone(659.25, 0.15, 'triangle', 0.09, 0.14);
      playTone(783.99, 0.18, 'triangle', 0.09, 0.23);
      playTone(1046.5, 0.42, 'sine', 0.11, 0.32);
    },
    bossHit() {
      playTone(180, 0.18, 'sawtooth', 0.07, 0, 90);
      playTone(880, 0.14, 'triangle', 0.06, 0.04);
    },
    penalty() {
      // Crimson Warning Alarm
      playTone(240, 0.22, 'sawtooth', 0.09, 0, 170);
      playTone(240, 0.28, 'sawtooth', 0.09, 0.24, 140);
    },
    click() {
      playTone(1180, 0.045, 'sine', 0.04, 0);
    }
  };
})();
