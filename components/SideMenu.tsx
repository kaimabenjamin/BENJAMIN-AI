
import React from 'react';
import FeedbackForm from './FeedbackForm';
import AiToolkit from './AiToolkit';
import { Message } from '../types';

interface SideMenuProps {
  isOpen: boolean;
  onClose: () => void;
  messages: Message[];
}

const SideMenu: React.FC<SideMenuProps> = ({ isOpen, onClose, messages }) => {
  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      ></div>

      {/* Menu Panel */}
      <aside
        className={`fixed top-0 left-0 h-full w-80 md:w-96 bg-gray-900 border-r-2 border-green-500/30 shadow-2xl shadow-green-500/10 z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-title"
      >
        <div className="p-4 h-full flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 id="menu-title" className="text-2xl font-orbitron font-bold text-green-400">Menu</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-green-500"
              aria-label="Close menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-grow overflow-y-auto pr-2 menu-scroll space-y-6">
             <AiToolkit messages={messages} />
             <div className="border-t border-green-500/20"></div>
             <FeedbackForm />
          </div>
        </div>
        <style>{`
          .menu-scroll::-webkit-scrollbar {
            width: 6px;
          }
          .menu-scroll::-webkit-scrollbar-track {
            background: #1a202c; /* A bit darker than gray-800 */
          }
          .menu-scroll::-webkit-scrollbar-thumb {
            background-color: #10b981;
            border-radius: 20px;
          }
        `}</style>
      </aside>
    </>
  );
};

export default SideMenu;
