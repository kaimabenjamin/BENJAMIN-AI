
export interface VoiceOption {
    name: string;
    lang: string;
    uri: string;
    voice: SpeechSynthesisVoice;
}

export type VoiceCategory = 'female' | 'male' | 'child' | 'other';


class SpeechService {
  private synth: SpeechSynthesis;
  private isEnabled: boolean = true;
  private utteranceQueue: SpeechSynthesisUtterance[] = [];
  private isSpeaking: boolean = false;
  private voices: SpeechSynthesisVoice[] = [];
  private selectedVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    this.synth = window.speechSynthesis;
    this.loadVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = () => this.loadVoices();
    }
  }

  private loadVoices() {
      this.voices = this.synth.getVoices();
  }

  private categorizeVoice(voice: SpeechSynthesisVoice): VoiceCategory {
    const name = voice.name.toLowerCase();

    if (name.includes('child') || name.includes('kid')) return 'child';
    
    const femaleKeywords = ['female', 'woman', 'girl', 'zira', 'hazel', 'susan', 'joanna', 'karen', 'veena', 'fiona', 'tessa'];
    if (femaleKeywords.some(kw => name.includes(kw))) return 'female';
    
    const maleKeywords = ['male', 'man', 'boy', 'david', 'mark', 'tom', 'paul', 'rishi', 'aaron', 'daniel'];
    if (maleKeywords.some(kw => name.includes(kw))) return 'male';

    if (name.includes('google') && voice.lang.startsWith('en-')) return 'female';

    return 'other';
  }
  
  getAvailableVoices(): Record<VoiceCategory, VoiceOption[]> {
      if (this.voices.length === 0) {
          this.loadVoices();
      }
      const categorizedVoices: Record<VoiceCategory, VoiceOption[]> = {
          female: [],
          male: [],
          child: [],
          other: [],
      };

      this.voices
        .filter(v => v.lang.startsWith('en-')) // Only english voices
        .forEach(voice => {
            const category = this.categorizeVoice(voice);
            categorizedVoices[category].push({
                name: voice.name,
                lang: voice.lang,
                uri: voice.voiceURI,
                voice: voice,
            });
      });

      return categorizedVoices;
  }
  
  setVoiceByURI(uri: string): void {
      if (this.voices.length === 0) {
        // Voices might not be loaded yet, try again in a moment.
        setTimeout(() => this.setVoiceByURI(uri), 100);
        return;
      }
      this.selectedVoice = this.voices.find(v => v.voiceURI === uri) || null;
  }

  speak(text: string): void {
    if (!this.isEnabled || !text.trim()) {
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    
    if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
    } else {
        const voices = this.voices.length > 0 ? this.voices : this.synth.getVoices();
        const preferredVoice = voices.find(v => v.name.includes('Google') && v.lang === 'en-US') || voices.find(v => v.lang === 'en-US');
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
    }
    
    utterance.onend = () => {
      this.utteranceQueue.shift(); // Remove the finished utterance
      if (this.utteranceQueue.length > 0) {
        this.synth.speak(this.utteranceQueue[0]);
      } else {
        this.isSpeaking = false;
      }
    };
    
    this.utteranceQueue.push(utterance);
    
    if (!this.isSpeaking) {
      this.isSpeaking = true;
      this.synth.speak(this.utteranceQueue[0]);
    }
  }

  stop(): void {
    this.utteranceQueue = [];
    this.isSpeaking = false;
    this.synth.cancel();
  }

  toggle(enabled: boolean): void {
    this.isEnabled = enabled;
    if (!this.isEnabled) {
      this.stop();
    }
  }
}

export const speechService = new SpeechService();
