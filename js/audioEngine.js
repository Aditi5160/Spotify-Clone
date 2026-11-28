const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11, 12],
  minor: [0, 2, 3, 5, 7, 8, 10, 12],
  dorian: [0, 2, 3, 5, 7, 9, 10, 12],
  phrygian: [0, 1, 3, 5, 7, 8, 10, 12],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11, 12]
};

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.noiseBuffer = null;

    this.audioEl = new Audio();
    this.audioEl.preload = 'auto';
    this.mediaSourceConnected = false;
    this.mode = 'file'; // 'file' | 'synth'

    this.currentTrack = null;
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 30;
    this.volume = 0.75;
    this.muted = false;

    this._stepIndex = 0;
    this._schedulerTimer = null;
    this._progressRaf = null;
    this._lastTick = 0;
    this._loadToken = 0;

    this.onTimeUpdate = null;
    this.onEnded = null;
    this.onStateChange = null;

    this._bindAudioElement();
  }

  _bindAudioElement() {
    this.audioEl.addEventListener('loadedmetadata', () => {
      if (this.mode === 'file' && Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0) {
        this.duration = this.audioEl.duration;
        this.onTimeUpdate?.(this.audioEl.currentTime, this.duration);
      }
    });

    this.audioEl.addEventListener('ended', () => {
      if (this.mode !== 'file') return;
      this.isPlaying = false;
      this._stopProgressLoop();
      this.onStateChange?.(false);
      this.onEnded?.();
    });

    this.audioEl.addEventListener('error', () => {
      if (this.mode === 'file' && this.currentTrack) {
        // Graceful fallback to synth if an audio file fails to load
        this.mode = 'synth';
        this.duration = this.currentTrack.duration || 180;
        if (this.isPlaying) {
          this._startSequencer();
          this._startProgressLoop();
        }
      }
    });
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.ratio.value = 4;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.45;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.82;

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.outputNode = compressor;
      this.noiseBuffer = this._createNoiseBuffer();
    }

    if (!this.mediaSourceConnected && this.ctx && this.analyser) {
      try {
        const src = this.ctx.createMediaElementSource(this.audioEl);
        src.connect(this.analyser);
        this.mediaSourceConnected = true;
      } catch {
        // Ignore if already connected or unsupported
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _createNoiseBuffer() {
    const length = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  loadTrack(track, autoPlay = true) {
    this._loadToken++;
    this._stopSynth();
    this.audioEl.pause();

    this.currentTrack = track;
    this.currentTime = 0;
    this._stepIndex = 0;

    if (track.audioUrl) {
      this.mode = 'file';
      this.duration = 30;
      this.audioEl.src = track.audioUrl;
      this.audioEl.currentTime = 0;
      this.audioEl.volume = this.muted ? 0 : this.volume;
      this.audioEl.muted = this.muted;
      this.onTimeUpdate?.(0, this.duration);
    } else {
      this.mode = 'synth';
      this.duration = track.duration || 210;
      this.onTimeUpdate?.(0, this.duration);
    }

    if (autoPlay) {
      this.play();
    } else {
      this.isPlaying = false;
      this.onStateChange?.(false);
    }
  }

  play() {
    if (!this.currentTrack) return;
    this._ensureContext();

    if (this.mode === 'file') {
      const token = this._loadToken;
      this.audioEl.volume = this.muted ? 0 : this.volume;
      this.audioEl.muted = this.muted;
      this.isPlaying = true;
      this.onStateChange?.(true);
      this._startProgressLoop();

      const playPromise = this.audioEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (token !== this._loadToken) return;
          this.isPlaying = false;
          this._stopProgressLoop();
          this.onStateChange?.(false);
        });
      }
      return;
    }

    if (this.isPlaying) return;
    this.isPlaying = true;
    this._lastTick = performance.now();
    this._startSequencer();
    this._startProgressLoop();
    this.onStateChange?.(true);
  }

  pause() {
    this.isPlaying = false;
    if (this.mode === 'file') {
      this.audioEl.pause();
    }
    this._stopSynth();
    this._stopProgressLoop();
    this.onStateChange?.(false);
  }

  togglePlay() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  seek(seconds) {
    if (!this.currentTrack) return;
    const clamped = Math.max(0, Math.min(this.duration, seconds));
    this.currentTime = clamped;

    if (this.mode === 'file') {
      if (Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0) {
        this.audioEl.currentTime = Math.min(this.audioEl.duration, clamped);
      }
      this.onTimeUpdate?.(this.currentTime, this.duration);
      return;
    }

    this._stepIndex = Math.floor(this.currentTime * 4);
    this._lastTick = performance.now();
    this.onTimeUpdate?.(this.currentTime, this.duration);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    this.audioEl.volume = this.muted ? 0 : this.volume;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume * 0.45,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  setMuted(muted) {
    this.muted = muted;
    this.audioEl.muted = muted;
    this.setVolume(this.volume);
  }

  getFrequencyData(targetArray) {
    if (!this.analyser || !this.isPlaying) {
      targetArray.fill(0);
      return targetArray;
    }
    this.analyser.getByteFrequencyData(targetArray);
    return targetArray;
  }

  _stopSynth() {
    if (this._schedulerTimer) {
      clearInterval(this._schedulerTimer);
      this._schedulerTimer = null;
    }
  }

  _stopProgressLoop() {
    if (this._progressRaf) {
      cancelAnimationFrame(this._progressRaf);
      this._progressRaf = null;
    }
  }

  _startProgressLoop() {
    this._stopProgressLoop();
    const tick = (now) => {
      if (!this.isPlaying) return;

      if (this.mode === 'file') {
        if (Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0) {
          this.duration = this.audioEl.duration;
        }
        this.currentTime = this.audioEl.currentTime || 0;
        this.onTimeUpdate?.(this.currentTime, this.duration);
        this._progressRaf = requestAnimationFrame(tick);
        return;
      }

      const dt = (now - this._lastTick) / 1000;
      this._lastTick = now;
      this.currentTime += dt;

      if (this.currentTime >= this.duration) {
        this.currentTime = this.duration;
        this.onTimeUpdate?.(this.currentTime, this.duration);
        this.pause();
        this.onEnded?.();
        return;
      }

      this.onTimeUpdate?.(this.currentTime, this.duration);
      this._progressRaf = requestAnimationFrame(tick);
    };
    this._progressRaf = requestAnimationFrame(tick);
  }

  _startSequencer() {
    this._stopSynth();
    const synth = this.currentTrack?.synth || {
      bpm: 108,
      root: 52,
      scale: 'minor',
      style: 'pad',
      groove: 'pulse'
    };
    const stepMs = (60 / synth.bpm / 2) * 1000;
    this._triggerStep(synth);
    this._schedulerTimer = setInterval(() => {
      if (!this.isPlaying || this.mode !== 'synth') return;
      this._triggerStep(synth);
    }, stepMs);
  }

  _triggerStep(synth) {
    if (!this.ctx || !this.outputNode) return;
    const now = this.ctx.currentTime;
    const step = this._stepIndex++;
    const scale = SCALES[synth.scale] || SCALES.minor;
    const bar = Math.floor(step / 8) % 4;
    const stepInBar = step % 8;

    const prog = [0, 5, 2, 6];
    const chordRootIdx = prog[bar];
    const rootMidi = synth.root + scale[chordRootIdx % scale.length];

    if (stepInBar === 0) {
      [0, 2, 4].forEach((deg) => {
        const note = synth.root + scale[(chordRootIdx + deg) % scale.length] + (deg >= 4 ? 12 : 0);
        this._playPad(midiToFreq(note), now, (60 / synth.bpm) * 3.8, synth.style);
      });
    }

    if (
      stepInBar === 0 ||
      (synth.groove === 'pulse' && stepInBar % 2 === 0) ||
      (synth.groove === 'disco' && (stepInBar === 3 || stepInBar === 6)) ||
      (synth.groove === 'bounce' && (stepInBar === 2 || stepInBar === 5)) ||
      (synth.groove === 'chill' && stepInBar === 4)
    ) {
      const octaveShift = stepInBar === 6 ? 0 : -12;
      this._playBass(midiToFreq(rootMidi + octaveShift), now, 0.24);
    }

    const melodyPattern = [0, 2, 4, 5, 4, 2, 7, 4];
    if (stepInBar % 2 === 0 || synth.style === 'electro' || synth.style === 'retro') {
      const deg = melodyPattern[(step + bar * 2) % melodyPattern.length];
      const leadMidi = synth.root + 12 + scale[deg % scale.length];
      this._playLead(midiToFreq(leadMidi), now, 0.22, synth.style);
    }

    if (stepInBar === 0 || stepInBar === 4) this._playKick(now);
    if (stepInBar === 2 || stepInBar === 6) {
      if (synth.groove !== 'chill' || stepInBar === 4) {
        this._playSnare(now, synth.groove === 'chill' ? 0.06 : 0.11);
      }
    }
    if (synth.groove !== 'chill' || stepInBar % 2 === 1) {
      this._playHat(now, stepInBar % 2 === 1 ? 0.05 : 0.025);
    }
  }

  _playPad(freq, start, dur, style) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = style === 'retro' || style === 'electro' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(style === 'acoustic' ? 950 : 1200, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.08, start + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.outputNode);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  _playBass(freq, start, dur) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, start);
    filter.frequency.exponentialRampToValueAtTime(110, start + dur);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.2, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.outputNode);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  _playLead(freq, start, dur, style) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = style === 'electro' ? 'square' : style === 'acoustic' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.085, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.outputNode);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  _playKick(start) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, start);
    osc.frequency.exponentialRampToValueAtTime(42, start + 0.14);
    gain.gain.setValueAtTime(0.32, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
    osc.connect(gain);
    gain.connect(this.outputNode);
    osc.start(start);
    osc.stop(start + 0.22);
  }

  _playSnare(start, level = 0.1) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, start);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.outputNode);
    src.start(start);
    src.stop(start + 0.13);
  }

  _playHat(start, level = 0.04) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, start);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.045);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.outputNode);
    src.start(start);
    src.stop(start + 0.05);
  }
}
