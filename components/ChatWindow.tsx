
import React, { useEffect, useRef } from 'react';
import { Message, Sender } from '../types';
import ChatMessage from './ChatMessage';
import CircuitBackground from './CircuitBackground';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onEditInStudio: (imageUrl: string) => void;
  onExtractText: (imageUrl: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, onEditInStudio, onExtractText }) => {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-grow mb-4 relative rounded-lg overflow-hidden bg-gray-900/70 border border-[rgba(var(--rgb-primary-500),0.1)] shadow-inner shadow-black/30">
      
      {/* The new animated background. It's absolute and lives in the background (z-0). */}
      <CircuitBackground />
      
      {/* Scrolling content area, sits on top of the background (z-10) */}
      <div className="h-full overflow-y-auto p-4 chat-window relative z-10">
        <style>{`
          .chat-window::-webkit-scrollbar {
            width: 8px;
          }
          .chat-window::-webkit-scrollbar-track {
            background: transparent; /* Track is transparent to see background */
          }
          .chat-window::-webkit-scrollbar-thumb {
            background-color: var(--color-primary-500);
            border-radius: 20px;
            border: 2px solid transparent;
            background-clip: content-box;
          }
          .chat-window::-webkit-scrollbar-thumb:hover {
            background-color: var(--color-primary-600);
          }
        `}</style>
        <div className="space-y-6">
          {messages.map((msg, index) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              isReplying={isLoading && msg.sender === Sender.AI && index === messages.length - 1}
              onEditInStudio={onEditInStudio}
              onExtractText={onExtractText}
            />
          ))}
          <div ref={chatEndRef} />
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
