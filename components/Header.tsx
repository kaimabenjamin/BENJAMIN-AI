
import React, { useState, useEffect } from 'react';
import EdgeRoller from './EdgeRoller';
import { User, Mode } from '../types';
import { speechService, VoiceOption, VoiceCategory } from '../services/speechService';


interface VoiceSelectorModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentVoiceURI?: string;
    onSelectVoice: (uri: string) => void;
}

const VoiceSelectorModal: React.FC<VoiceSelectorModalProps> = ({ isOpen, onClose, currentVoiceURI, onSelectVoice }) => {
    const [voices, setVoices] = useState<Record<VoiceCategory, VoiceOption[]>>({ female: [], male: [], child: [], other: []});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isOpen) {
            setIsLoading(true);
            // The voices might take a moment to load from the browser.
            setTimeout(() => {
                const availableVoices = speechService.getAvailableVoices();
                setVoices(availableVoices);
                setIsLoading(false);
            }, 100);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSelect = (uri: string) => {
        onSelectVoice(uri);
        onClose();
    };
    
    const categories: {id: VoiceCategory, label: string}[] = [
        {id: 'female', label: 'Female Voices'},
        {id: 'male', label: 'Male Voices'},
        {id: 'child', label: 'Child Voices'},
        {id: 'other', label: 'Other Voices'},
    ];

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="voice-selector-title">
            <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-md border border-[rgba(var(--rgb-primary-500),0.2)] p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 id="voice-selector-title" className="text-xl font-orbitron text-[var(--color-primary-400)]">Select a Voice</h2>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                {isLoading ? (
                    <div className="text-center p-8">Loading voices...</div>
                ) : (
                    <div className="max-h-[60vh] overflow-y-auto pr-2 voice-scroll">
                        {categories.map(category => (
                            voices[category.id].length > 0 && (
                                <div key={category.id} className="mb-4">
                                    <h3 className="font-semibold text-gray-300 border-b border-gray-600 pb-1 mb-2">{category.label}</h3>
                                    <div className="space-y-1">
                                        {voices[category.id].map(voice => (
                                            <button
                                                key={voice.uri}
                                                onClick={() => handleSelect(voice.uri)}
                                                className={`w-full text-left p-2 rounded-md transition-colors text-sm ${currentVoiceURI === voice.uri ? 'bg-[var(--color-primary-700)] text-white' : 'hover:bg-gray-700/80 text-gray-200'}`}
                                            >
                                                {voice.name} <span className="text-gray-400 text-xs">({voice.lang})</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )
                        ))}
                    </div>
                )}
            </div>
            <style>{`
              .voice-scroll::-webkit-scrollbar { width: 6px; }
              .voice-scroll::-webkit-scrollbar-track { background: #1f2937; }
              .voice-scroll::-webkit-scrollbar-thumb { background-color: var(--color-primary-600); border-radius: 20px; }
            `}</style>
        </div>
    );
};


interface HeaderProps {
    onMenuClick: () => void;
    mode: Mode;
    setMode: (mode: Mode) => void;
    currentUser: User | null;
    onLogout: () => void;
    onLoginClick: () => void;
    preferences: NonNullable<User['preferences']>;
    onUpdatePreferences: (prefs: Partial<User['preferences']>) => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, mode, setMode, currentUser, onLogout, onLoginClick, preferences, onUpdatePreferences }) => {
    const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

    const buttonBaseClasses = "px-4 py-2 rounded-md text-sm font-bold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]/80";
    const activeClasses = "bg-[var(--color-primary-500)] text-white shadow-lg shadow-[rgba(var(--rgb-primary-500),0.2)]";
    const inactiveClasses = "bg-gray-700/50 text-gray-300 hover:bg-gray-600/70";
    
    const authButtonClasses = "px-3 py-1.5 rounded-md text-sm font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900";


  return (
    <>
    <VoiceSelectorModal 
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        currentVoiceURI={preferences.voiceURI}
        onSelectVoice={(uri) => onUpdatePreferences({ voiceURI: uri })}
    />
    <header className="py-4 relative border-b-2 border-[rgba(var(--rgb-primary-500),0.3)] mb-4 flex justify-center">
        <div className="absolute top-1/2 -translate-y-1/2 left-0">
            <button
                onClick={onMenuClick}
                className="p-2 text-gray-400 hover:text-[var(--color-primary-400)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)] rounded-full"
                aria-label="Open menu"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>
        </div>

        <div className="flex flex-col items-center">
            <EdgeRoller position="top-left" />
            <EdgeRoller position="top-right" />
            <h1 className="text-4xl md:text-5xl font-orbitron font-bold text-[var(--color-primary-400)] animate-pulse">
                <span className="animate-flicker" style={{'--flicker-delay': '0.2s'} as React.CSSProperties}>B</span>
                <span className="animate-flicker" style={{'--flicker-delay': '0.5s'} as React.CSSProperties}>e</span>
                <span className="animate-flicker" style={{'--flicker-delay': '0.1s'} as React.CSSProperties}>n</span>
                <span className="animate-flicker" style={{'--flicker-delay': '0.7s'} as React.CSSProperties}>j</span>
                <span className="animate-flicker" style={{'--flicker-delay': '0.3s'} as React.CSSProperties}>a</span>
                <span className="animate-flicker" style={{'--flicker-delay': '0.6s'} as React.CSSProperties}>m</span>
                <span className="animate-flicker" style={{'--flicker-delay': '0.2s'} as React.CSSProperties}>i</span>
                <span className="animate-flicker" style={{'--flicker-delay': '0.4s'} as React.CSSProperties}>n</span>
                <span className="text-gray-400 mx-2">AI</span>
            </h1>
            <div className="mt-4 flex items-center gap-3">
                <button onClick={() => setMode('chat')} className={`${buttonBaseClasses} ${mode === 'chat' ? activeClasses : inactiveClasses}`}>Chat</button>
                <button onClick={() => setMode('image')} className={`${buttonBaseClasses} ${mode === 'image' ? activeClasses : inactiveClasses}`}>Image Studio</button>
            </div>
            <EdgeRoller position="bottom-left" />
            <EdgeRoller position="bottom-right" />
        </div>

        <div className="absolute top-1/2 -translate-y-1/2 right-0 flex items-center gap-2">
            <button
                onClick={() => onUpdatePreferences({ isTtsEnabled: !preferences.isTtsEnabled })}
                className={`p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                    preferences.isTtsEnabled
                        ? 'text-[var(--color-primary-300)] bg-[var(--color-primary-900)]/80 focus:ring-[var(--color-primary-500)]'
                        : 'text-gray-400 hover:bg-gray-700/60 focus:ring-gray-500'
                }`}
                aria-label={preferences.isTtsEnabled ? 'Disable text-to-speech' : 'Enable text-to-speech'}
                title={preferences.isTtsEnabled ? 'Disable Read Aloud' : 'Enable Read Aloud'}
            >
                {preferences.isTtsEnabled ? (
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                ) : (
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M5 7a1 1 0 00-2 0v6a1 1 0 102 0V7z" /><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.929 12.929a1 1 0 011.414 0L16 14.586l1.657-1.657a1 1 0 111.414 1.414L17.414 16l1.657 1.657a1 1 0 01-1.414 1.414L16 17.414l-1.657 1.657a1 1 0 01-1.414-1.414L14.586 16l-1.657-1.657a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                )}
            </button>
            {preferences.isTtsEnabled && (
                 <button
                    onClick={() => setIsVoiceModalOpen(true)}
                    className="p-2 rounded-full text-gray-400 hover:bg-gray-700/60 focus:ring-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900"
                    aria-label="Change voice"
                    title="Change Voice"
                 >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10 9a3 3 0 100-6 3 3 0 000 6z" />
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000-16zM4.686 14.686A8 8 0 0010 18a8 8 0 005.314-3.314A5.98 5.98 0 0110 15a5.98 5.98 0 01-5.314-.314z" clipRule="evenodd" />
                    </svg>
                 </button>
            )}
            {currentUser ? (
                <>
                    <button onClick={onLogout} className={`${authButtonClasses} bg-red-600/80 text-white hover:bg-red-700/80 focus:ring-red-500`}>Logout</button>
                </>
            ) : (
                <button onClick={onLoginClick} className={`${authButtonClasses} bg-[var(--color-primary-600)] text-white hover:bg-[var(--color-primary-700)] focus:ring-[var(--color-primary-500)]`}>Login / Sign Up</button>
            )}
        </div>

        <style>{`
            @keyframes pulse {
              50% {
                text-shadow: 0 0 5px var(--color-primary-400), 0 0 10px var(--color-primary-400), 0 0 15px var(--color-primary-700);
              }
            }
            .animate-pulse {
              animation: pulse 2s ease-in-out infinite;
            }
            @keyframes flicker {
              0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% {
                text-shadow: 0 0 5px var(--color-primary-400), 0 0 2px var(--color-primary-400), 0 0 20px var(--color-primary-700),
                  0 0 35px var(--color-primary-700);
                color: var(--color-primary-300);
              }
              20%, 24%, 55% {
                text-shadow: none;
                color: #222;
              }
            }
            .animate-flicker {
              animation: flicker 4s linear infinite alternate;
              animation-delay: var(--flicker-delay);
            }
      `}</style>
    </header>
    </>
  );
};

export default Header;
