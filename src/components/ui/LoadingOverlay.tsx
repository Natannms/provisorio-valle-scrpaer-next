"use client";

import React from "react";

interface LoadingOverlayProps {
  isOpen: boolean;
  message?: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isOpen,
  message = "Criando sua tarefa...",
}) => {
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
      </div>
    </div>
  );
};

export default LoadingOverlay;
