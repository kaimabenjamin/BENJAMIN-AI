
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Message, Sender, Mode, User, Theme, AIPersona } from './types';
import { sendMessageStream, generateImageDescription, extractTextFromImage } from './services/geminiService';
import { speechService } from './services/speechService';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import InputArea from './components/InputArea';
import SideMenu from './components/SideMenu';
import ImageStudio from './components/ImageStudio';
import { Chat } from '@google/genai';
import Footer from './components/Footer';
import SparklingTitle from './components/SparklingTitle';

// --- Auth & Guest Logic ---
const USER_KEY = 'benjamin_ai_user';
const GUEST_PREFS_KEY = 'benjamin_ai_guest_prefs';
const DEFAULT_PREFS = { aiPersona: 'default' as AIPersona, theme: 'green' as Theme, isTtsEnabled: false, voiceURI: undefined };

const authService = {
  signUp: (fullName: string, email: string, password: string): User | null => {
    const userWithPass = { fullName, email, password, preferences: DEFAULT_PREFS };
    localStorage.setItem(USER_KEY, JSON.stringify(userWithPass));
    return { fullName, email, preferences: DEFAULT_PREFS };
  },
  login: (email: string, password: string): User | null => {
    const storedUserJSON = localStorage.getItem(USER_KEY);
    if (!storedUserJSON) return null;
    const storedUser = JSON.parse(storedUserJSON);
    if (storedUser.email === email && storedUser.password === password) {
      storedUser.preferences = { ...DEFAULT_PREFS, ...storedUser.preferences };
      localStorage.setItem(USER_KEY, JSON.stringify(storedUser));
      return { fullName: storedUser.fullName, email: storedUser.email, preferences: storedUser.preferences };
    }
    return null;
  },
  logout: (): void => {
    localStorage.removeItem(USER_KEY);
  },
  getCurrentUser: (): User | null => {
    const storedUserJSON = localStorage.getItem(USER_KEY);
    if (!storedUserJSON) return null;
    const { fullName, email, preferences } = JSON.parse(storedUserJSON);
    return { fullName, email, preferences: { ...DEFAULT_PREFS, ...preferences } };
  },
  updatePreferences: (preferences: User['preferences']): void => {
    const storedUserJSON = localStorage.getItem(USER_KEY);
    if (!storedUserJSON) return;
    const storedUser = JSON.parse(storedUserJSON);
    storedUser.preferences = preferences;
    localStorage.setItem(USER_KEY, JSON.stringify(storedUser));
  }
};

// --- Auth Modal Component ---
interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLoginSuccess: (user: User) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setError('');
            setPassword('');
            setFullName('');
            setEmail('');
        }
    }, [isOpen, isLoginView]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            if (isLoginView) {
                const user = authService.login(email, password);
                if (user) {
                    onLoginSuccess(user);
                } else {
                    setError('Invalid email or password.');
                }
            } else {
                if (!fullName.trim()) {
                    setError('Full Name is required.');
                    return;
                }
                const user = authService.signUp(fullName, email, password);
                if (user) {
                    onLoginSuccess(user);
                } else {
                    setError('Could not sign up.');
                }
            }
        } catch (err) {
            setError('An unexpected error occurred.');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center animate-fade-in-fast" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-2xl shadow-[rgba(var(--rgb-primary-500),0.2)] w-full max-w-md border border-[rgba(var(--rgb-primary-500),0.2)] p-8" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-orbitron text-[var(--color-primary-400)]">{isLoginView ? 'Login' : 'Sign Up'}</h2>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="flex border-b border-gray-600 mb-6">
                    <button onClick={() => setIsLoginView(true)} className={`flex-1 py-2 text-center font-semibold ${isLoginView ? 'text-[var(--color-primary-400)] border-b-2 border-[var(--color-primary-400)]' : 'text-gray-400'}`}>Login</button>
                    <button onClick={() => setIsLoginView(false)} className={`flex-1 py-2 text-center font-semibold ${!isLoginView ? 'text-[var(--color-primary-400)] border-b-2 border-[var(--color-primary-400)]' : 'text-gray-400'}`}>Sign Up</button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <p className="text-red-400 text-sm text-center bg-red-900/30 p-2 rounded-md">{error}</p>}
                    {!isLoginView && (
                        <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" required className="w-full bg-gray-900 rounded-md border border-gray-600 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]"/>
                    )}
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className="w-full bg-gray-900 rounded-md border border-gray-600 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]"/>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required className="w-full bg-gray-900 rounded-md border border-gray-600 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]"/>
                    <button type="submit" className="w-full p-3 rounded-md bg-[var(--color-primary-600)] text-white font-bold hover:bg-[var(--color-primary-700)] transition-all transform hover:scale-105">{isLoginView ? 'Login' : 'Create Account'}</button>
                </form>
            </div>
            <style>{`
                @keyframes fade-in-fast {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in-fast { animation: fade-in-fast 0.2s ease-out; }
            `}</style>
        </div>
    );
};

// --- Main App Component ---
const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [mode, setMode] = useState<Mode>('chat');
  const [imageStudioPrompt, setImageStudioPrompt] = useState<string>('');
  const [statusText, setStatusText] = useState('');
  const [useSearch, setUseSearch] = useState(false);
  
  const [preferences, setPreferences] = useState<NonNullable<User['preferences']>>(DEFAULT_PREFS);

  const chatRef = useRef<Chat | null>(null);
  const lastSpokenIndexRef = useRef(0);
  const inputRef = useRef(input);
  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  // Initial load: check for logged-in user or load guest preferences
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      if (user.preferences) {
        setPreferences(user.preferences);
      }
    } else {
      const guestPrefsJSON = localStorage.getItem(GUEST_PREFS_KEY);
      if (guestPrefsJSON) {
        setPreferences(JSON.parse(guestPrefsJSON));
      }
    }
  }, []);

  // Update theme when preferences change
  useEffect(() => {
    document.documentElement.className = `theme-${preferences.theme}`;
  }, [preferences.theme]);

  // Handle welcome message and state reset on login/logout
  useEffect(() => {
    const welcomeText = currentUser
      ? `Hello ${currentUser.fullName}! I am Benjamin AI. How can I help you today? You can send me an image to ask questions about it, extract text, or use the search toggle for current events! 🔍`
      : `Hello! I am Benjamin AI. How can I help you today? You can sign up to save your preferences across devices.`;

    setMessages([{ id: '1', text: welcomeText, sender: Sender.AI }]);
    chatRef.current = null; // Reset chat history for new session

    // On logout, ensure we load guest prefs, or reset to default
    if (!currentUser) {
      const guestPrefsJSON = localStorage.getItem(GUEST_PREFS_KEY);
      if (guestPrefsJSON) {
        setPreferences(JSON.parse(guestPrefsJSON));
      } else {
        setPreferences(DEFAULT_PREFS);
      }
    }
  }, [currentUser]);
  
  const handleUpdatePreferences = useCallback((newPrefs: Partial<User['preferences']>) => {
    const updatedPreferences = { ...preferences, ...newPrefs };
    setPreferences(updatedPreferences);
    
    if (currentUser) {
      authService.updatePreferences(updatedPreferences);
    } else {
      localStorage.setItem(GUEST_PREFS_KEY, JSON.stringify(updatedPreferences));
    }
    
    if (newPrefs.isTtsEnabled !== undefined) {
      speechService.toggle(newPrefs.isTtsEnabled);
    }

    if (newPrefs.voiceURI !== undefined) {
        speechService.setVoiceByURI(newPrefs.voiceURI);
    }
  }, [currentUser, preferences]);
  
  useEffect(() => {
    speechService.toggle(preferences.isTtsEnabled ?? false);
    if (preferences.voiceURI) {
        speechService.setVoiceByURI(preferences.voiceURI);
    }
  }, [preferences.isTtsEnabled, preferences.voiceURI]);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    if(user.preferences) {
      setPreferences(user.preferences);
    }
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
  };

  const handleSend = useCallback(async (textOverride?: string) => {
    const currentInput = textOverride ?? inputRef.current;
    if ((!currentInput.trim() && !imageFile) || isLoading) return;

    speechService.stop();
    lastSpokenIndexRef.current = 0;

    const imageUrl = imageFile ? URL.createObjectURL(imageFile) : undefined;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: currentInput,
      sender: Sender.User,
      image: imageUrl,
    };

    setMessages((prev) => [...prev, userMessage]);
    
    const currentImageFile = imageFile;
    const currentUseSearch = useSearch;
    const currentAIPersona = preferences.aiPersona;

    if (!textOverride) {
        setInput('');
    }
    setImageFile(null);
    setIsLoading(true);
    setUseSearch(false); // Reset toggle for next message

    try {
      const stream = await sendMessageStream(chatRef, currentInput, currentImageFile, currentUseSearch, currentAIPersona);
      
      let aiResponse = '';
      let collectedSources: { uri: string; title: string }[] = [];
      const sourceUris = new Set<string>();

      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-ai`, text: '', sender: Sender.AI, sources: [] },
      ]);

      for await (const chunk of stream) {
        aiResponse += chunk.text;

        const newSources = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (newSources) {
            newSources.forEach((source: any) => {
                if (source.web && source.web.uri && !sourceUris.has(source.web.uri)) {
                    collectedSources.push({ uri: source.web.uri, title: source.web.title || source.web.uri });
                    sourceUris.add(source.web.uri);
                }
            });
        }
        
        setMessages((prev) => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage && lastMessage.sender === Sender.AI) {
            lastMessage.text = aiResponse;
            lastMessage.sources = collectedSources;
          }
          return newMessages;
        });
        
        if (preferences.isTtsEnabled) {
            const textToProcess = aiResponse.substring(lastSpokenIndexRef.current);
            const sentences = textToProcess.split(/(?<=[.!?\n])\s*/);
            const completeSentences = sentences.slice(0, -1);
            
            if (completeSentences.length > 0) {
              const textToSpeak = completeSentences.join(' ');
              speechService.speak(textToSpeak);
              lastSpokenIndexRef.current += textToSpeak.length + (textToProcess.length - textToSpeak.length - sentences.slice(-1)[0].length);
            }
        }
      }

      if (preferences.isTtsEnabled) {
          const remainingText = aiResponse.substring(lastSpokenIndexRef.current);
          if (remainingText.trim()) {
              speechService.speak(remainingText);
          }
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: `${Date.now()}-error`,
        text: 'Sorry, I encountered an error. Please try again.',
        sender: Sender.AI,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      // If it was a voice command, the input was set but not cleared yet
      if (textOverride) {
          setInput('');
      }
    }
  }, [isLoading, imageFile, useSearch, preferences]);

  const handleEditInStudio = useCallback(async (imageUrl: string) => {
    setStatusText('Analyzing image for editing...');
    setMode('image'); // Switch mode immediately
    setImageStudioPrompt(''); // Clear previous prompt
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const file = new File([blob], "image_to_edit.jpg", { type: blob.type });

      const description = await generateImageDescription(file);
      setImageStudioPrompt(description);
      setStatusText('');
    } catch (error) {
      console.error("Error preparing image for studio:", error);
      setImageStudioPrompt("Sorry, I couldn't analyze that image. Please try writing a prompt manually.");
      setStatusText('Error analyzing image.');
    }
  }, []);

  const handleExtractText = useCallback(async (imageUrl: string) => {
    setIsLoading(true);
    const userMessage: Message = {
        id: Date.now().toString(),
        text: '[Extracting text from image...]',
        sender: Sender.User,
    };
    setMessages((prev) => [...prev, userMessage]);

    // Add the AI thinking bubble immediately
    setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-ai`, text: '', sender: Sender.AI },
    ]);

    try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const file = new File([blob], "image_to_extract.jpg", { type: blob.type });

        const extractedText = await extractTextFromImage(file);
        
        const aiMessage: Message = {
            id: `${Date.now()}-ocr`,
            text: `Here is the text I found in the image:\n\n---\n\n${extractedText}`,
            sender: Sender.AI,
        };

        // Replace the thinking bubble with the final message
        setMessages((prev) => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = aiMessage;
            return newMessages;
        });

    } catch (error) {
        console.error("Error extracting text:", error);
        const errorMessage: Message = {
            id: `${Date.now()}-error`,
            text: 'Sorry, I had trouble extracting text from that image.',
            sender: Sender.AI,
        };
        // Replace the thinking bubble with the error message
        setMessages((prev) => {
             const newMessages = [...prev];
            newMessages[newMessages.length - 1] = errorMessage;
            return newMessages;
        });
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isMenuOpen) setIsMenuOpen(false);
        if (isAuthModalOpen) setIsAuthModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen, isAuthModalOpen]);

  return (
    <div className="bg-gray-900 text-gray-100 min-h-screen">
      <style>{`
        :root, html.theme-green {
            --color-primary-100: #d1fae5; --color-primary-200: #a7f3d0; --color-primary-300: #6ee7b7; --color-primary-400: #34d399; --color-primary-500: #10b981; --color-primary-600: #059669; --color-primary-700: #047857; --color-primary-900: #064e3b;
            --rgb-primary-500: 16, 185, 129;
        }
        html.theme-blue {
            --color-primary-100: #dbeafe; --color-primary-200: #bfdbfe; --color-primary-300: #93c5fd; --color-primary-400: #60a5fa; --color-primary-500: #3b82f6; --color-primary-600: #2563eb; --color-primary-700: #1d4ed8; --color-primary-900: #1e3a8a;
            --rgb-primary-500: 59, 130, 246;
        }
        html.theme-purple {
            --color-primary-100: #e9d5ff; --color-primary-200: #d8b4fe; --color-primary-300: #c084fc; --color-primary-400: #a855f7; --color-primary-500: #9333ea; --color-primary-600: #7e22ce; --color-primary-700: #6b21a8; --color-primary-900: #4c1d95;
            --rgb-primary-500: 147, 51, 234;
        }
        html.theme-dark {
            --color-primary-100: #f3f4f6; --color-primary-200: #e5e7eb; --color-primary-300: #d1d5db; --color-primary-400: #9ca3af; --color-primary-500: #6b7280; --color-primary-600: #4b5563; --color-primary-700: #374151; --color-primary-900: #111827;
            --rgb-primary-500: 107, 114, 128;
        }
      `}</style>
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onLoginSuccess={handleLoginSuccess} />
      <SideMenu 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        messages={messages}
      />
      <div className="flex flex-col h-screen p-4 max-w-4xl mx-auto">
        <Header 
          onMenuClick={() => setIsMenuOpen(true)} 
          mode={mode} 
          setMode={setMode} 
          currentUser={currentUser}
          onLogout={handleLogout}
          onLoginClick={() => setIsAuthModalOpen(true)}
          preferences={preferences}
          onUpdatePreferences={handleUpdatePreferences}
        />
        {mode === 'chat' ? (
          <>
            <ChatWindow messages={messages} isLoading={isLoading} onEditInStudio={handleEditInStudio} onExtractText={handleExtractText} />
            <InputArea
              input={input}
              setInput={setInput}
              handleSend={handleSend}
              isLoading={isLoading}
              imageFile={imageFile}
              setImageFile={setImageFile}
              useSearch={useSearch}
              setUseSearch={setUseSearch}
            />
          </>
        ) : (
          <ImageStudio initialPrompt={imageStudioPrompt} statusText={statusText} />
        )}
        <Footer />
      </div>
    </div>
  );
};

export default App;
