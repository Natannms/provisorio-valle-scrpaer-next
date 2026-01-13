"use client";

import React, { useState, useEffect } from "react";

interface LoadingOverlayProps {
  isOpen: boolean;
  message?: string;
}

const LOADING_MESSAGES = [
  "Realizando busca...",
  "Isso pode demorar alguns minutos...",
  "Busca com alto volume, aguarde..."
];

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isOpen,
  message = "Criando sua tarefa...",
}) => {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    
    // Reset to first message when opened
    setCurrentMessageIndex(0);

    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 3000); // Rotate every 3 seconds

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md transition-all animate-in fade-in duration-300">
      <div className="flex flex-col items-center gap-6 p-8">
        <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden shadow-[0_0_30px_rgba(59,130,246,0.3)] border-2 border-white/20 aspect-square">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          >
            <source
              src="https://cdn.dribbble.com/userupload/34599893/file/large-440500522b6d950c7f606cc0ea2341c6.mp4"
              type="video/mp4"
            />
            Seu navegador não suporta vídeos.
          </video>
        </div>
        
        {/* Rotating Message */}
        <div className="flex flex-col items-center gap-2">
          <p className="text-lg md:text-xl font-medium text-white/90 text-center animate-pulse">
            {LOADING_MESSAGES[currentMessageIndex]}
          </p>
          {message && message !== "Criando sua tarefa..." && (
             <p className="text-sm text-white/60 text-center">{message}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
