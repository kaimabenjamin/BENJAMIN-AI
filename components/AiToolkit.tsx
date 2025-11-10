
import React, { useState } from 'react';
import { Message, Sender } from '../types';
import { runTextTool, analyzeData, analyzeImage } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface AiToolkitProps {
  messages: Message[];
}

const AiToolkit: React.FC<AiToolkitProps> = ({ messages }) => {
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  const [textToolInput, setTextToolInput] = useState('');
  const [runningTool, setRunningTool] = useState<string | null>(null);
  const [toolError, setToolError] = useState('');

  const [dataInput, setDataInput] = useState('');
  const [queryInput, setQueryInput] = useState('');
  const [analysisResult, setAnalysisResult] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  const [visionFile, setVisionFile] = useState<File | null>(null);
  const [visionPreviewUrl, setVisionPreviewUrl] = useState<string | null>(null);
  const [visionQuery, setVisionQuery] = useState('');
  const [visionResult, setVisionResult] = useState('');
  const [isAnalyzingVision, setIsAnalyzingVision] = useState(false);
  const [visionError, setVisionError] = useState('');
  const visionFileInputRef = React.useRef<HTMLInputElement>(null);

  const buttonClasses = "w-full p-2 rounded-md font-semibold text-white disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2";
  const textAreaClasses = "w-full bg-gray-800 rounded-md border border-gray-600 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition";

  const handleSummarize = async () => {
    if (isSummarizing) return;
    setIsSummarizing(true);
    setSummaryError('');
    setSummary('');

    try {
      const conversation = messages
        .filter(msg => msg.text && msg.text.trim() !== '')
        .map(msg => `${msg.sender === Sender.User ? 'User' : 'AI'}: ${msg.text}`)
        .join('\n');
      
      if (!conversation) {
        setSummaryError("Not enough conversation to summarize.");
        return;
      }

      const systemInstruction = "You are a summarization expert. Read the following conversation and provide a concise, bulleted summary of the key points. Output only the summary using markdown.";
      const result = await runTextTool(systemInstruction, conversation);
      setSummary(result);
    } catch (error) {
      console.error("Summarization failed:", error);
      setSummaryError("Could not generate summary.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleTextTool = async (mode: 'fix' | 'casual' | 'professional' | 'shorter') => {
    if (runningTool || !textToolInput.trim()) return;
    setRunningTool(mode);
    setToolError('');

    let systemInstruction = '';
    switch (mode) {
      case 'fix':
        systemInstruction = "You are a grammar and spelling correction tool. Correct the following text for any errors. Output only the corrected text, without any commentary.";
        break;
      case 'casual':
        systemInstruction = "You are a text rephrasing tool. Rewrite the following text to sound more casual, friendly, and natural. Use simpler language and contractions where appropriate. Output only the rewritten text.";
        break;
      case 'professional':
        systemInstruction = "You are a text rephrasing tool. Rewrite the following text to sound more professional, formal, and articulate. Ensure the tone is appropriate for a business or academic setting. Output only the rewritten text.";
        break;
      case 'shorter':
        systemInstruction = "You are a text rephrasing tool. Rewrite the following text to be more concise and to the point. Remove any redundant words or phrases. Output only the summarized, shorter text.";
        break;
    }

    try {
        const result = await runTextTool(systemInstruction, textToolInput);
        setTextToolInput(result);
    } catch (error) {
        console.error(`${mode} tool failed:`, error);
        setToolError(`Could not perform action: ${mode}.`);
    } finally {
        setRunningTool(null);
    }
  };
  
  const handleAnalyzeData = async () => {
    if (isAnalyzing || !dataInput.trim() || !queryInput.trim()) return;
    setIsAnalyzing(true);
    setAnalysisError('');
    setAnalysisResult('');

    try {
      const result = await analyzeData(dataInput, queryInput);
      setAnalysisResult(result);
    } catch (error) {
      console.error("Data analysis failed:", error);
      setAnalysisError("Could not perform analysis. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleVisionFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setVisionFile(file);
      const previewUrl = URL.createObjectURL(file);
      setVisionPreviewUrl(previewUrl);
      setVisionResult('');
      setVisionError('');
    } else {
      setVisionFile(null);
      setVisionPreviewUrl(null);
      if (file) {
        setVisionError('Please select a valid image file.');
      }
    }
     if (e.target) {
        e.target.value = '';
    }
  };

  const removeVisionFile = () => {
    setVisionFile(null);
    if (visionPreviewUrl) {
      URL.revokeObjectURL(visionPreviewUrl);
    }
    setVisionPreviewUrl(null);
  };

  const handleAnalyzeImage = async () => {
    if (isAnalyzingVision || !visionFile || !visionQuery.trim()) return;
    setIsAnalyzingVision(true);
    setVisionError('');
    setVisionResult('');

    try {
      const result = await analyzeImage(visionFile, visionQuery);
      setVisionResult(result);
    } catch (error) {
      console.error("Image analysis failed:", error);
      setVisionError("Could not perform image analysis. Please try again.");
    } finally {
      setIsAnalyzingVision(false);
    }
  };


  const ToolButton: React.FC<{
    mode: 'fix' | 'casual' | 'professional' | 'shorter';
    label: string;
    loadingLabel: string;
    bgColor: string;
  }> = ({ mode, label, loadingLabel, bgColor }) => {
    const isLoading = runningTool === mode;
    return (
      <button 
          onClick={() => handleTextTool(mode)} 
          disabled={!!runningTool || !textToolInput.trim()}
          className={`${buttonClasses} ${!isLoading ? bgColor : ''}`}
      >
           {isLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
           {isLoading ? loadingLabel : label}
      </button>
    );
  };

  return (
    <div className="space-y-6 p-1">
        <h3 className="text-xl font-bold font-orbitron text-green-400 border-b border-green-500/30 pb-2">
            AI Toolkit
        </h3>

        {/* Summarizer */}
        <div className="space-y-3">
            <h4 className="text-lg font-semibold text-gray-200">Conversation Summary</h4>
            <button 
                onClick={handleSummarize} 
                disabled={isSummarizing || messages.length < 2}
                className={`${buttonClasses} bg-green-700 hover:bg-green-600`}
            >
                {isSummarizing && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                {isSummarizing ? 'Summarizing...' : 'Summarize Current Chat'}
            </button>
            {summaryError && <p className="text-red-400 text-sm text-center">{summaryError}</p>}
            {summary && (
                <div className="p-3 bg-gray-800/70 rounded-md prose prose-sm prose-invert prose-p:my-1 prose-ul:my-1 prose-li:my-0.5 max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary}</ReactMarkdown>
                </div>
            )}
        </div>

        {/* Text Tool */}
        <div className="space-y-3">
            <h4 className="text-lg font-semibold text-gray-200">Text Tools</h4>
            <textarea
                value={textToolInput}
                onChange={(e) => setTextToolInput(e.target.value)}
                placeholder="Paste text here to fix or rephrase..."
                rows={6}
                className={textAreaClasses}
                disabled={!!runningTool}
            />
            <div className="grid grid-cols-2 gap-2">
                <ToolButton mode="fix" label="Fix Grammar" loadingLabel="Fixing..." bgColor="bg-green-700 hover:bg-green-600" />
                <ToolButton mode="casual" label="Make it Casual" loadingLabel="Rephrasing..." bgColor="bg-blue-600 hover:bg-blue-500" />
                <ToolButton mode="professional" label="Make it Professional" loadingLabel="Rephrasing..." bgColor="bg-gray-500 hover:bg-gray-400" />
                <ToolButton mode="shorter" label="Make it Shorter" loadingLabel="Condensing..." bgColor="bg-purple-600 hover:bg-purple-500" />
            </div>
            {toolError && <p className="text-red-400 text-sm text-center">{toolError}</p>}
        </div>
        
        {/* Data & Analytics Studio */}
        <div className="border-t border-green-500/20 pt-6">
            <div className="space-y-3">
                <h4 className="text-lg font-semibold text-gray-200">Data & Analytics Studio</h4>
                <textarea
                    value={dataInput}
                    onChange={(e) => setDataInput(e.target.value)}
                    placeholder="Paste your data here (e.g., CSV, JSON, or lists)..."
                    rows={8}
                    className={textAreaClasses}
                    disabled={isAnalyzing}
                />
                <textarea
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    placeholder="Ask a question about your data... (e.g., 'Project sales for next quarter' or 'What are the key trends?')"
                    rows={3}
                    className={textAreaClasses}
                    disabled={isAnalyzing}
                />
                <button
                    onClick={handleAnalyzeData}
                    disabled={isAnalyzing || !dataInput.trim() || !queryInput.trim()}
                    className={`${buttonClasses} bg-teal-700 hover:bg-teal-600`}
                >
                    {isAnalyzing && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                    {isAnalyzing ? 'Analyzing...' : 'Analyze Data & Predict'}
                </button>
                {analysisError && <p className="text-red-400 text-sm text-center">{analysisError}</p>}
                {analysisResult && (
                    <div className="p-3 bg-gray-800/70 rounded-md prose prose-sm prose-invert max-w-none">
                       <ReactMarkdown remarkPlugins={[remarkGfm]}>{analysisResult}</ReactMarkdown>
                    </div>
                )}
            </div>
        </div>

        {/* Computer Vision Studio */}
        <div className="border-t border-green-500/20 pt-6">
          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-gray-200">Computer Vision Studio</h4>
            
            <input
              type="file"
              ref={visionFileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleVisionFileChange}
              disabled={isAnalyzingVision}
            />
            
            {!visionPreviewUrl ? (
              <button
                onClick={() => visionFileInputRef.current?.click()}
                disabled={isAnalyzingVision}
                className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-600 rounded-lg hover:bg-gray-800/50 transition-colors disabled:cursor-not-allowed text-gray-400"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="font-semibold">Click to upload an image</span>
              </button>
            ) : (
              <div className="relative group">
                <img src={visionPreviewUrl} alt="Vision preview" className="w-full rounded-lg object-contain max-h-48" />
                <button
                  onClick={removeVisionFile}
                  disabled={isAnalyzingVision}
                  className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                  aria-label="Remove image"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
              </div>
            )}

            <textarea
              value={visionQuery}
              onChange={(e) => setVisionQuery(e.target.value)}
              placeholder="Ask a question about the image..."
              rows={3}
              className={textAreaClasses}
              disabled={isAnalyzingVision || !visionFile}
            />
            <button
              onClick={handleAnalyzeImage}
              disabled={isAnalyzingVision || !visionFile || !visionQuery.trim()}
              className={`${buttonClasses} bg-indigo-700 hover:bg-indigo-600`}
            >
              {isAnalyzingVision && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
              {isAnalyzingVision ? 'Analyzing...' : 'Analyze Image'}
            </button>
            {visionError && <p className="text-red-400 text-sm text-center">{visionError}</p>}
            {visionResult && (
              <div className="p-3 bg-gray-800/70 rounded-md prose prose-sm prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{visionResult}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
    </div>
  );
};

export default AiToolkit;
