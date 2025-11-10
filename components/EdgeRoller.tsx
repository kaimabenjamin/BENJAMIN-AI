
import React from 'react';

interface EdgeRollerProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

const EdgeRoller: React.FC<EdgeRollerProps> = ({ position }) => {
  const positionClasses = {
    'top-left': 'top-0 left-0 animate-roll-tl',
    'top-right': 'top-0 right-0 animate-roll-tr',
    'bottom-left': 'bottom-0 left-0 animate-roll-bl',
    'bottom-right': 'bottom-0 right-0 animate-roll-br',
  };

  return (
    <>
      <div
        className={`absolute w-3 h-3 bg-[var(--color-primary-500)] rounded-full ${positionClasses[position]}`}
        style={{ filter: 'blur(2px)' }}
      ></div>
      <style>{`
        @keyframes roll-tl {
          0%, 100% { transform: translate(0, 0); }
          25% { transform: translate(100px, 0); }
          50% { transform: translate(100px, 20px); }
          75% { transform: translate(0, 20px); }
        }
        @keyframes roll-tr {
          0%, 100% { transform: translate(0, 0); }
          25% { transform: translate(-100px, 0); }
          50% { transform: translate(-100px, 20px); }
          75% { transform: translate(0, 20px); }
        }
        @keyframes roll-bl {
          0%, 100% { transform: translate(0, 0); }
          25% { transform: translate(100px, 0); }
          50% { transform: translate(100px, -20px); }
          75% { transform: translate(0, -20px); }
        }
        @keyframes roll-br {
          0%, 100% { transform: translate(0, 0); }
          25% { transform: translate(-100px, 0); }
          50% { transform: translate(-100px, -20px); }
          75% { transform: translate(0, -20px); }
        }
        .animate-roll-tl { animation: roll-tl 8s ease-in-out infinite; }
        .animate-roll-tr { animation: roll-tr 8s ease-in-out infinite; }
        .animate-roll-bl { animation: roll-bl 8s ease-in-out infinite; }
        .animate-roll-br { animation: roll-br 8s ease-in-out infinite; }
      `}</style>
    </>
  );
};

export default EdgeRoller;
