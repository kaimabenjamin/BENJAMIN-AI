
export enum Sender {
  User = 'user',
  AI = 'ai',
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  image?: string;
  sources?: {
      uri: string;
      title:string;
  }[];
}

export type Mode = 'chat' | 'image';

export type Theme = 'green' | 'blue' | 'purple' | 'dark';
export type AIPersona = 'default' | 'creative' | 'sarcastic' | 'analytical';

export interface User {
  fullName: string;
  email: string;
  preferences?: {
    theme: Theme;
    aiPersona: AIPersona;
    isTtsEnabled?: boolean;
    voiceURI?: string;
  }
}
