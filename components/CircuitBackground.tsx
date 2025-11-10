import React, { useRef, useEffect } from 'react';

const CircuitBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    // --- Config ---
    const GRID_SIZE = 40;
    const PULSE_SPEED = 1;
    const PULSE_COUNT = 75;
    const TRACE_COLOR = 'rgba(12, 74, 52, 0.4)'; // green-900 with opacity
    const NODE_COLOR = 'rgba(16, 185, 129, 0.3)'; // green-500 with opacity
    const PULSE_COLOR = '#6ee7b7'; // green-300

    // --- State ---
    let nodes: { x: number; y: number; connections: number[] }[] = [];
    let pulses: {
      fromNode: number;
      toNode: number;
      progress: number;
    }[] = [];

    // --- Initialization ---
    const initialize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      
      // Reset
      nodes = [];
      pulses = [];

      const cols = Math.ceil(canvas.width / GRID_SIZE);
      const rows = Math.ceil(canvas.height / GRID_SIZE);

      // Create nodes
      for (let j = 0; j <= rows; j++) {
        for (let i = 0; i <= cols; i++) {
          nodes.push({
            x: i * GRID_SIZE,
            y: j * GRID_SIZE,
            connections: [],
          });
        }
      }

      // Create connections
      for (let j = 0; j <= rows; j++) {
        for (let i = 0; i <= cols; i++) {
          const currentIndex = i + j * (cols + 1);
          // Connect to right neighbor?
          if (i < cols && Math.random() > 0.5) {
            const rightIndex = (i + 1) + j * (cols + 1);
            nodes[currentIndex].connections.push(rightIndex);
            nodes[rightIndex].connections.push(currentIndex);
          }
          // Connect to bottom neighbor?
          if (j < rows && Math.random() > 0.5) {
            const bottomIndex = i + (j + 1) * (cols + 1);
            nodes[currentIndex].connections.push(bottomIndex);
            nodes[bottomIndex].connections.push(currentIndex);
          }
        }
      }

      // Initialize pulses
      for (let i = 0; i < PULSE_COUNT; i++) {
        pulses.push(createNewPulse());
      }
    };

    const createNewPulse = () => {
      let fromNodeIndex = Math.floor(Math.random() * nodes.length);
      // Ensure the starting node has connections
      while (nodes[fromNodeIndex].connections.length === 0) {
        fromNodeIndex = (fromNodeIndex + 1) % nodes.length;
      }
      const fromNode = fromNodeIndex;
      const possibleConnections = nodes[fromNode].connections;
      const toNode = possibleConnections[Math.floor(Math.random() * possibleConnections.length)];
      return { fromNode, toNode, progress: 0 };
    };

    // --- Drawing ---
    const draw = () => {
      // Use a semi-transparent background to create the fading trail effect
      ctx.fillStyle = 'rgba(17, 24, 39, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw traces
      ctx.strokeStyle = TRACE_COLOR;
      ctx.lineWidth = 1.5;
      nodes.forEach((node, index) => {
        node.connections.forEach(connIndex => {
          // Only draw once per connection to avoid drawing over
          if (index < connIndex) {
            const connNode = nodes[connIndex];
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(connNode.x, connNode.y);
            ctx.stroke();
          }
        });
      });
      
      // Draw nodes
      ctx.fillStyle = NODE_COLOR;
      nodes.forEach(node => {
        if(node.connections.length > 0) {
            ctx.beginPath();
            ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
      });

      // Draw and update pulses
      ctx.fillStyle = PULSE_COLOR;
      ctx.shadowBlur = 10;
      ctx.shadowColor = PULSE_COLOR;
      pulses.forEach((pulse, index) => {
        const from = nodes[pulse.fromNode];
        const to = nodes[pulse.toNode];

        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        pulse.progress += PULSE_SPEED;
        const progressRatio = pulse.progress / dist;

        if (progressRatio >= 1) {
          // Reached destination, find new path
          const currentNode = nodes[pulse.toNode];
          const possibleNextNodes = currentNode.connections.filter(c => c !== pulse.fromNode);
          
          if (possibleNextNodes.length > 0) {
            pulse.fromNode = pulse.toNode;
            pulse.toNode = possibleNextNodes[Math.floor(Math.random() * possibleNextNodes.length)];
            pulse.progress = 0;
          } else {
            // Dead end, reset the pulse
            pulses[index] = createNewPulse();
          }
          return;
        }

        const currentX = from.x + dx * progressRatio;
        const currentY = from.y + dy * progressRatio;

        ctx.beginPath();
        ctx.arc(currentX, currentY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
    };

    // --- Animation Loop & Events ---
    let isActive = true;
    const animate = () => {
      if (!isActive) return;
      draw();
      animationFrameId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      initialize();
    };

    initialize();
    animate();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(canvas);
    
    return () => {
      isActive = false;
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 bg-gray-900"
      aria-hidden="true"
    />
  );
};

export default CircuitBackground;