import React, { useState, useEffect } from 'react';
import { generateImage, enhancePrompt } from '../services/geminiService';

interface ImageStudioProps {
  initialPrompt?: string;
  statusText?: string;
}

type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

const PROMPT_HISTORY_KEY = 'benjamin_ai_image_prompt_history';
const MAX_HISTORY_LENGTH = 10;

const ImageStudio: React.FC<ImageStudioProps> = ({ initialPrompt = '', statusText = '' }) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promptHistory, setPromptHistory] = useState<string[]>([]);
  
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(PROMPT_HISTORY_KEY);
      if (storedHistory) {
        setPromptHistory(JSON.parse(storedHistory));
      }
    } catch (err) {
      console.error("Failed to load prompt history:", err);
      localStorage.removeItem(PROMPT_HISTORY_KEY);
    }
  }, []);

  useEffect(() => {
    setPrompt(initialPrompt);
    if(initialPrompt) {
        setGeneratedImage(null); // Clear old image when new prompt is passed
    }
  }, [initialPrompt]);

  const updatePromptHistory = (newPrompt: string) => {
    const trimmedPrompt = newPrompt.trim();
    if (!trimmedPrompt) return;

    setPromptHistory(prevHistory => {
      const filteredHistory = prevHistory.filter(p => p !== trimmedPrompt);
      const updatedHistory = [trimmedPrompt, ...filteredHistory].slice(0, MAX_HISTORY_LENGTH);
      
      try {
        localStorage.setItem(PROMPT_HISTORY_KEY, JSON.stringify(updatedHistory));
      } catch (err) {
        console.error("Failed to save prompt history:", err);
      }
      
      return updatedHistory;
    });
  };

  const clearPromptHistory = () => {
    setPromptHistory([]);
    localStorage.removeItem(PROMPT_HISTORY_KEY);
  };

  const handleGenerate = async (p: string) => {
    const trimmedPrompt = p.trim();
    if (!trimmedPrompt) {
      setError('Please enter a prompt.');
      return;
    }
    
    updatePromptHistory(trimmedPrompt);
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const imageUrl = await generateImage(trimmedPrompt, aspectRatio);
      setGeneratedImage(imageUrl);
    } catch (e) {
      console.error(e);
      if (e instanceof Error) {
        if (e.message.includes('safety policies')) {
            setError('Your prompt was blocked for safety reasons. Please try rephrasing it to be less specific or avoid potentially sensitive topics.');
        } else {
            setError(e.message);
        }
      } else {
        setError('Failed to generate image. An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `${prompt.substring(0, 30).replace(/\s/g, '_')}.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleRemoveBg = () => {
    const bgPrompt = `${prompt}, simple, plain white background`;
    handleGenerate(bgPrompt);
  };

  const handleEnhancePrompt = async () => {
      if (!prompt.trim() || isEnhancing || isLoading) return;
      setIsEnhancing(true);
      setError(null);
      try {
          const enhanced = await enhancePrompt(prompt);
          setPrompt(enhanced);
      } catch (e) {
          console.error("Failed to enhance prompt:", e);
          setError("Sorry, I couldn't enhance the prompt right now.");
      } finally {
          setIsEnhancing(false);
      }
  };

  const isReadyForGeneration = !initialPrompt && !statusText;

  return (
    <div className="flex-grow flex flex-col gap-4 text-gray-200 p-4 bg-gray-800/50 rounded-lg">
      <h2 className="text-2xl font-orbitron font-bold text-green-400 text-center">Image Generation Studio</h2>
      
      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-grow flex flex-col gap-2">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A futuristic robot skateboarding on Mars, cinematic lighting"
            className="flex-grow bg-gray-900/70 rounded-md border border-gray-600 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition h-24"
            disabled={isLoading || !isReadyForGeneration || isEnhancing}
          />
          <button
            onClick={handleEnhancePrompt}
            disabled={isEnhancing || isLoading || !prompt.trim() || !isReadyForGeneration}
            className="w-full md:w-auto self-start px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
          >
            {isEnhancing ? (
                <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Enhancing...</span>
                </>
            ) : (
                "✨ Enhance Prompt"
            )}
          </button>
        </div>
        <div className="flex flex-col gap-4">
          <select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
            className="bg-gray-900/70 rounded-md border border-gray-600 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition h-11"
            disabled={isLoading || !isReadyForGeneration || isEnhancing}
          >
            <option value="1:1">Square (1:1)</option>
            <option value="16:9">Widescreen (16:9)</option>
            <option value="9:16">Portrait (9:16)</option>
            <option value="4:3">Landscape (4:3)</option>
            <option value="3:4">Tall (3:4)</option>
          </select>
          <button
            onClick={() => handleGenerate(prompt)}
            disabled={isLoading || !prompt.trim() || !isReadyForGeneration || isEnhancing}
            className="w-full h-11 p-2 rounded-md bg-green-600 text-white font-bold hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-75"
          >
            {isLoading ? 'Generating...' : 'Generate'}
          </button>
        </div>
      </div>
      
      {/* Prompt History */}
      {promptHistory.length > 0 && isReadyForGeneration && (
          <div className="animate-fade-in-fast">
              <div className="flex justify-between items-center mb-2">
                  <h3 className="text-sm font-semibold text-gray-400">Recent Prompts</h3>
                  <button onClick={clearPromptHistory} className="text-xs text-gray-500 hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-red-900/30">Clear</button>
              </div>
              <div className="flex flex-wrap gap-2">
                  {promptHistory.map((histPrompt, index) => (
                      <button
                          key={index}
                          onClick={() => setPrompt(histPrompt)}
                          className="px-2 py-1 bg-gray-700/80 hover:bg-gray-600/80 text-gray-300 text-xs rounded-md transition-colors focus:outline-none focus:ring-1 focus:ring-green-500"
                          title={histPrompt}
                      >
                          {histPrompt.substring(0, 40)}{histPrompt.length > 40 ? '...' : ''}
                      </button>
                  ))}
              </div>
          </div>
      )}

      {error && <p className="text-red-400 text-center mt-2">{error}</p>}
      
      {/* Display Area */}
      <div className="flex-grow bg-gray-900/50 rounded-lg border border-gray-700/50 flex items-center justify-center p-4 min-h-[300px] md:min-h-[400px]">
        {isLoading || statusText ? (
            <div className="flex flex-col items-center gap-4 text-center">
                <div className="w-12 h-12 border-4 border-green-400 border-t-transparent rounded-full animate-spin"></div>
                <p className="font-semibold text-green-300">{statusText || "Benjamin AI is creating your image..."}</p>
            </div>
        ) : generatedImage ? (
            <div className="flex flex-col items-center gap-4 animate-fade-in">
                <img src={generatedImage} alt={prompt} className="max-w-full max-h-[50vh] object-contain rounded-lg shadow-2xl shadow-black/50"/>
                <div className="flex gap-3 mt-2">
                    <button onClick={handleDownload} className="px-4 py-2 text-sm font-semibold rounded-md bg-blue-600 hover:bg-blue-700 transition-colors">Download</button>
                    <button onClick={handleRemoveBg} className="px-4 py-2 text-sm font-semibold rounded-md bg-gray-600 hover:bg-gray-500 transition-colors">Remove BG</button>
                </div>
            </div>
        ) : (
            <div className="text-center text-gray-500">
                <p className="font-orbitron text-lg">Your generated image will appear here.</p>
                <p>Describe what you want to create in the box above.</p>
            </div>
        )}
      </div>
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
        }
        @keyframes fade-in-fast {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in-fast {
            animation: fade-in-fast 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ImageStudio;