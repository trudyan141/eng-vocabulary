/* Original, dependency-free prototype cues. Never starts on page load. */
class ReviewAudio {
  constructor(onState = () => {}) {
    this.enabled = false;
    this.context = null;
    this.nodes = new Set();
    this.voice = null;
    this.generation = 0;
    this.onState = onState;
    this.lastCue = -Infinity;
  }
  stopCues() {
    for (const node of this.nodes) {
      try { node.oscillator.stop(); } catch { /* Already ended. */ }
      node.oscillator.disconnect();
      node.gain.disconnect();
    }
    this.nodes.clear();
  }
  stop() {
    this.generation++;
    this.stopCues();
    if (this.voice) {
      speechSynthesis.cancel();
      const voice = this.voice;
      this.voice = null;
      voice.finish();
    }
    this.onState('idle');
  }
  setEnabled(enabled) {
    this.stop();
    this.enabled = enabled;
  }
  async cue(kind) {
    if (!this.enabled || document.hidden || this.voice) return;
    const now = performance.now();
    if (now - this.lastCue < 140 && kind !== 'complete') return;
    this.lastCue = now;
    this.stopCues();
    const generation = ++this.generation;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { this.onState('unavailable'); return; }
    try {
      this.context ||= new Audio();
      if (this.context.state === 'suspended') await this.context.resume();
      if (generation !== this.generation || !this.enabled || document.hidden) return;
      const patterns = {
        correct: [[660, 0, .12], [880, .10, .13], [1100, .22, .18]],
        retry: [[392, 0, .14], [440, .13, .17]],
        complete: [[523, 0, .14], [659, .13, .14], [784, .26, .16], [1047, .42, .24]],
        save: [[740, 0, .10], [988, .09, .16]],
        hello: [[523, 0, .12], [784, .12, .15]],
        select: [[620, 0, .07]]
      };
      this.onState('cue:' + kind);
      for (const [frequency, offset, duration] of patterns[kind] || patterns.select) {
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        const start = this.context.currentTime + offset;
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(.055, start + .012);
        gain.gain.exponentialRampToValueAtTime(.001, start + duration);
        oscillator.connect(gain);
        gain.connect(this.context.destination);
        const node = { oscillator, gain };
        this.nodes.add(node);
        oscillator.onended = () => {
          oscillator.disconnect(); gain.disconnect(); this.nodes.delete(node);
          if (!this.nodes.size && generation === this.generation) this.onState('idle');
        };
        oscillator.start(start);
        oscillator.stop(start + duration + .02);
      }
    } catch { this.stopCues(); this.onState('unavailable'); }
  }
  speak(text, rate, finish) {
    this.stop();
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      this.onState('speech-unavailable'); finish('unavailable'); return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US'; utterance.rate = rate; utterance.volume = .8;
    const english = speechSynthesis.getVoices().find(v => v.lang.startsWith('en-'));
    if (english) utterance.voice = english;
    const voice = { finish: () => finish(), utterance };
    this.voice = voice;
    const end = error => {
      if (this.voice !== voice) return;
      this.voice = null; this.onState(error ? 'speech-unavailable' : 'idle'); finish(error);
    };
    utterance.onend = () => end();
    utterance.onerror = e => end(e.error);
    this.onState('speech');
    speechSynthesis.speak(utterance);
  }
}
