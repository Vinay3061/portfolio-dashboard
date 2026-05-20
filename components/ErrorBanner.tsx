'use client';

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="flex items-start gap-3 bg-amber-950/50 border border-amber-700/50 rounded-xl px-4 py-3 text-amber-300">
      <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-400" />
      <div className="flex-1 text-sm">
        <span className="font-semibold text-amber-400">Data Notice: </span>
        {message}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-amber-500 hover:text-amber-300 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
