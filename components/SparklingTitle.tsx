
import React from 'react';

const SparklingTitle: React.FC = () => {
  return (
    <>
      <div className="text-center font-orbitron">
        <h1 className="text-6xl md:text-8xl font-bold sparkling-text">
          BENJAMIN
          <span className="ai-text"> AI</span>
        </h1>
      </div>
      <style>{`
        @keyframes sparkle-text-anim {
          0% {
            background-position: 0% 50%;
          }
          100% {
            background-position: 200% 50%;
          }
        }
        
        .sparkling-text {
          background: linear-gradient(
            90deg,
            #a7f3d0, /* emerald-200 */
            #ffffff,
            #6ee7b7, /* emerald-300 */
            #ffffff,
            #a7f3d0
          );
          background-size: 200% auto;
          color: #fff;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: sparkle-text-anim 5s linear infinite;
        }

        @keyframes ai-glow {
            0%, 100% {
                text-shadow: 0 0 10px #34d399, 0 0 20px #34d399, 0 0 30px #10b981;
            }
            50% {
                text-shadow: 0 0 15px #6ee7b7, 0 0 30px #34d399, 0 0 45px #10b981;
            }
        }

        .ai-text {
            color: #d1fae5; /* emerald-100 */
            animation: ai-glow 3s ease-in-out infinite;
        }
      `}</style>
    </>
  );
};

export default SparklingTitle;
