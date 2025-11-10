import React, { useState } from 'react';

// --- Developer Info Modal Component ---
interface DeveloperInfoModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const DeveloperInfoModal: React.FC<DeveloperInfoModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-md border border-[rgba(var(--rgb-primary-500),0.2)] p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-orbitron text-[var(--color-primary-400)]">Developer Information</h2>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="space-y-3 text-gray-300">
                    <p><strong className="text-gray-100 font-semibold">Developer:</strong> kaima benjamin</p>
                    <p><strong className="text-gray-100 font-semibold">Organization:</strong> kai-webdevelopers</p>
                    <p><strong className="text-gray-100 font-semibold">Email:</strong> <a href="mailto:benjakaimax425@gmail.com" className="text-[var(--color-primary-300)] hover:underline">benjakaimax425@gmail.com</a></p>
                    <p><strong className="text-gray-100 font-semibold">Website:</strong> <a href="https://kaimaxpro.mystrikingly.com" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary-300)] hover:underline">kaimaxpro.mystrikingly.com</a></p>
                </div>
            </div>
        </div>
    );
};


const Footer: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <DeveloperInfoModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <footer className="relative w-full text-sm text-gray-400 py-4 border-t-2 border-[rgba(var(--rgb-primary-500),0.2)] mt-4 overflow-hidden">
        <div className="relative z-10 flex items-center justify-between flex-wrap gap-x-6 gap-y-2">
          <div>
            <span>&copy; {new Date().getFullYear()} </span>
            <span className="font-orbitron font-bold text-[var(--color-primary-400)]">Benjamin Labs</span>
            <span>. All Rights Reserved.</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-gray-500 text-xs text-right">
              <p>Benjamin AI is a creative partner. Please verify critical information.</p>
            </div>
            <button
                onClick={() => setIsModalOpen(true)}
                className="p-2 text-gray-500 hover:text-[var(--color-primary-400)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)] rounded-full"
                aria-label="Show developer information"
                title="Developer Info"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
            </button>
          </div>
        </div>
        
        {/* Scanning Line Animation */}
        <div className="scan-line"></div>

        <style>{`
          @keyframes scan {
            0% {
              transform: translateX(-100%);
            }
            100% {
              transform: translateX(100vw);
            }
          }
          .scan-line {
            position: absolute;
            top: 0;
            left: 0;
            height: 100%;
            width: 2px;
            background: var(--color-primary-400);
            box-shadow: 0 0 8px var(--color-primary-400), 0 0 15px var(--color-primary-400);
            animation: scan 5s linear infinite;
            opacity: 0.6;
            z-index: 0;
          }
        `}</style>
      </footer>
    </>
  );
};

export default Footer;