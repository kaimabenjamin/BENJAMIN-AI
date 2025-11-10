import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message, Sender } from '../types';
import LoadingIndicator from './LoadingIndicator';

interface ChatMessageProps {
  message: Message;
  isReplying?: boolean;
  onEditInStudio?: (imageUrl: string) => void;
  onExtractText?: (imageUrl: string) => void;
}

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[var(--color-primary-400)]" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
);

const AiIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[var(--color-primary-400)]" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h.5a1.5 1.5 0 010 3H14a1 1 0 00-1 1v.5a1.5 1.5 0 01-3 0V9a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H9a1 1 0 001-1v-.5z" />
    <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM6 9a1 1 0 00-1 1v.5a1.5 1.5 0 01-3 0V10a1 1 0 00-1-1H.5a1.5 1.5 0 010-3H1a1 1 0 001-1v-.5a1.5 1.5 0 013 0V5a1 1 0 001 1h.5a1.5 1.5 0 010 3H6z" />
  </svg>
);


const ChatMessage: React.FC<ChatMessageProps> = ({ message, isReplying, onEditInStudio, onExtractText }) => {
  const isUser = message.sender === Sender.User;
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const containerClasses = isUser ? 'justify-end' : 'justify-start';
  const bubbleClasses = isUser
    ? 'bg-gray-700/80 rounded-br-none'
    : 'bg-[var(--color-primary-900)]/60 rounded-bl-none';

  return (
    <>
      <div className={`flex items-start gap-3 ${containerClasses}`}>
        {!isUser && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center border-2 border-[var(--color-primary-700)]">
            <AiIcon />
          </div>
        )}

        <div className={`max-w-xl p-4 rounded-xl shadow-md backdrop-blur-sm ${bubbleClasses}`}>
          {message.image && (
            <div className="mb-2">
              <img
                src={message.image}
                alt="User upload"
                className="rounded-lg max-w-xs max-h-64 object-contain cursor-pointer transition-transform hover:scale-105"
                onClick={() => setIsImageModalOpen(true)}
              />
              {!isUser && message.sender === Sender.AI && onEditInStudio && onExtractText && (
                <div className="flex gap-2 mt-2">
                  <button onClick={() => onEditInStudio(message.image!)} className="text-xs px-2 py-1 bg-gray-600/80 hover:bg-gray-500/80 rounded transition-colors">Edit in Studio</button>
                  <button onClick={() => onExtractText(message.image!)} className="text-xs px-2 py-1 bg-gray-600/80 hover:bg-gray-500/80 rounded transition-colors">Extract Text</button>
                </div>
              )}
            </div>
          )}
          
          {isReplying ? (
            <LoadingIndicator />
          ) : (
            <div className="prose prose-sm prose-invert prose-p:my-1 prose-headings:my-2 prose-ul:my-2 prose-ol:my-2 max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
            </div>
          )}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-3 border-t border-[rgba(var(--rgb-primary-500),0.2)] pt-2">
                <h4 className="text-xs font-bold text-gray-400 mb-1">Sources:</h4>
                <ul className="text-xs list-decimal list-inside space-y-1">
                    {message.sources.map((source, index) => (
                        <li key={index} className="truncate">
                            <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary-300)] hover:underline" title={source.title}>
                                {source.title || source.uri}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
          )}
        </div>

        {isUser && (
           <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center border-2 border-[var(--color-primary-700)]">
            <UserIcon />
          </div>
        )}
      </div>

      {isImageModalOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center cursor-pointer"
          onClick={() => setIsImageModalOpen(false)}
        >
          <img 
            src={message.image} 
            alt="User upload enlarged" 
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg shadow-2xl"
          />
        </div>
      )}
    </>
  );
};

export default ChatMessage;
