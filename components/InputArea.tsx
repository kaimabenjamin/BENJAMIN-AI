
import React, { useRef, useState, useEffect } from 'react';

// --- Add SpeechRecognition types to fix TypeScript errors ---
// The Web Speech API is not yet part of the standard DOM typings.
// These interfaces are added to make TypeScript aware of the API.
interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
    readonly message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
}

declare global {
    interface Window {
        SpeechRecognition: new () => SpeechRecognition;
        webkitSpeechRecognition: new () => SpeechRecognition;
    }
}
// --- End of SpeechRecognition types ---

interface InputAreaProps {
  input: string;
  setInput: (value: string | ((prev: string) => string)) => void;
  handleSend: (textOverride?: string) => void;
  isLoading: boolean;
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
  useSearch: boolean;
  setUseSearch: (value: boolean) => void;
}

const InputArea: React.FC<InputAreaProps> = ({ input, setInput, handleSend, isLoading, imageFile, setImageFile, useSearch, setUseSearch }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [isListening, setIsListening] = useState(false);
  const isBrowserUnsupported = useRef(false);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      isBrowserUnsupported.current = true;
      console.warn("Speech Recognition API not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript); // Show user what was transcribed
      handleSend(transcript); // Immediately send for processing
    };

    recognition.onend = () => {
      setIsListening(false);
    };
    
    recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
    }

    recognitionRef.current = recognition;

    return () => {
        if (recognition) {
            recognition.stop();
        }
    };
  }, [setInput, handleSend]);

  const handleMicClick = () => {
    if (isBrowserUnsupported.current) {
        alert("Sorry, your browser does not support voice recognition.");
        return;
    }
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      try {
        recognition.start();
        setIsListening(true);
      } catch (e) {
        console.error("Could not start recognition", e);
        setIsListening(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setImageFile(file);
      } else {
        alert('Please select a valid image file.');
      }
    }
    e.target.value = '';
  };

  const handleRemoveImage = () => {
    setImageFile(null);
  };

  const isSearchDisabled = isLoading || !!imageFile;
  const isImageAttachDisabled = isLoading || useSearch;

  return (
    <div className="mt-4">
      {imageFile && (
        <div className="mb-2 p-2 bg-gray-700 rounded-lg flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-3">
            <img src={URL.createObjectURL(imageFile)} alt="Preview" className="h-14 w-14 object-cover rounded-md border-2 border-gray-600" />
            <div className="text-sm">
                <p className="text-gray-200 font-medium truncate max-w-xs">{imageFile.name}</p>
                <p className="text-gray-400">{`${(imageFile.size / 1024).toFixed(1)} KB`}</p>
            </div>
          </div>
          <button 
            onClick={handleRemoveImage}
            className="p-1.5 rounded-full text-gray-400 hover:bg-gray-600 hover:text-white transition-colors"
            aria-label="Remove image"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
               <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
             </svg>
          </button>
        </div>
      )}
      <div className="flex items-center p-2 bg-gray-800 rounded-lg border-2 border-[var(--color-primary-500)]/30 focus-within:border-[var(--color-primary-500)] transition-colors">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={isImageAttachDisabled}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isImageAttachDisabled}
          className="p-2 rounded-full text-gray-400 hover:text-[var(--color-primary-400)] disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
          aria-label="Attach image"
          title={useSearch ? "Image attachment disabled while web search is active" : "Attach image"}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </button>
        <button
            onClick={() => setUseSearch(!useSearch)}
            disabled={isSearchDisabled}
            className={`p-2 ml-1 rounded-full transition-colors disabled:text-gray-600 disabled:cursor-not-allowed ${useSearch ? 'text-blue-400 bg-blue-900/50' : 'text-gray-400 hover:text-blue-400'}`}
            aria-label="Toggle web search"
            title={imageFile ? "Web search disabled when an image is attached" : (useSearch ? "Web Search Enabled" : "Enable Web Search")}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={useSearch ? "Search the web..." : (imageFile ? "Add a caption..." : "Ask Benjamin AI anything...")}
          className="flex-grow bg-transparent text-gray-100 placeholder-gray-500 focus:outline-none px-2"
          disabled={isLoading}
        />
        <button
          onClick={handleMicClick}
          disabled={isLoading}
          className={`ml-2 p-2 rounded-full transition-colors disabled:text-gray-600 disabled:cursor-not-allowed ${
            isListening ? 'text-red-400 bg-red-900/50 animate-pulse' : 'text-gray-400 hover:text-[var(--color-primary-400)]'
          }`}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
          title={isListening ? 'Stop listening' : 'Use microphone'}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path><path d="M19 10v1a7 7 0 0 1-14 0v-1h2v1a5 5 0 0 0 10 0v-1z"></path></svg>
        </button>
        <button
          onClick={() => handleSend()}
          disabled={isLoading || (!input.trim() && !imageFile)}
          className="ml-2 p-2 rounded-full bg-[var(--color-primary-500)] text-white hover:bg-[var(--color-primary-600)] disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-400)] focus:ring-opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      </div>
      <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default InputArea;
