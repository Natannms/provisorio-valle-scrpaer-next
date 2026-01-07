"use client";

import { CircleNotch } from "@phosphor-icons/react";

interface LoadingOverlayProps {
  isOpen: boolean;
  message?: string;
}

export default function LoadingOverlay({ isOpen, message = "Processando tarefa..." }: LoadingOverlayProps) {
  console.log("LoadingOverlay render:", { isOpen, message });
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col items-center gap-4 min-w-[300px]">
        {/* Animação de loading */}
        <div className="relative">
          {/* Círculo externo girando */}
          <div className="absolute inset-0 animate-spin">
            <CircleNotch size={64} weight="bold" className="text-blue-600" />
          </div>
          
          {/* Círculo interno pulsando */}
          <div className="flex items-center justify-center w-16 h-16">
            <div className="w-8 h-8 bg-blue-600 rounded-full animate-pulse" />
          </div>
        </div>

        {/* Texto */}
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
            {message}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Aguarde enquanto processamos sua solicitação
          </p>
        </div>

        {/* Barra de progresso animada */}
        <div className="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-600 to-purple-600 animate-loading-bar" />
        </div>
      </div>
    </div>
  );
}

