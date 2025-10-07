import React from "react";
import { Button } from "@/components/ui/button";

interface PinPadProps {
  onNumberClick: (number: string) => void;
  onClear: () => void;
  onBiometricClick?: () => void;
  showBiometric?: boolean;
}

export function PinPad({ onNumberClick, onClear, onBiometricClick, showBiometric }: PinPadProps) {
  return (
    <div className="grid grid-cols-3 gap-4 place-items-center mx-auto max-w-[280px]">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
        <Button
          key={number}
          onClick={() => onNumberClick(number.toString())}
          variant="ghost"
          className="w-14 h-14 rounded-full text-2xl font-semibold text-white bg-white/10 hover:bg-white/20"
        >
          {number}
        </Button>
      ))}
      <Button
        onClick={onClear}
        variant="ghost"
        className="w-14 h-14 rounded-full text-lg font-semibold text-white bg-white/10 hover:bg-white/20"
      >
        Limpar
      </Button>
      <Button
        onClick={() => onNumberClick("0")}
        variant="ghost"
        className="w-14 h-14 rounded-full text-2xl font-semibold text-white bg-white/10 hover:bg-white/20"
      >
        0
      </Button>
      {showBiometric && onBiometricClick ? (
        <Button
          onClick={onBiometricClick}
          variant="ghost"
          className="w-14 h-14 rounded-full text-white bg-white/10 hover:bg-white/20 flex items-center justify-center"
        >
          <svg 
            viewBox="0 0 100 100" 
            fill="none" 
            stroke="currentColor" 
            className="w-7 h-7"
            strokeWidth="4"
            strokeLinecap="round"
          >
            <path d="M 20 50 Q 20 20, 50 20 Q 80 20, 80 50" />
            <path d="M 28 50 Q 28 28, 50 28 Q 72 28, 72 50" />
            <path d="M 36 50 Q 36 36, 50 36 Q 64 36, 64 50" />
            <path d="M 44 50 Q 44 44, 50 44 Q 56 44, 56 50" />
            <path d="M 50 52 Q 48 54, 46 56" />
            <circle cx="50" cy="50" r="2" fill="currentColor" />
            <path d="M 20 50 Q 20 65, 28 75" />
            <path d="M 28 50 Q 28 62, 34 70" />
            <path d="M 36 50 Q 36 58, 40 64" />
            <path d="M 80 50 Q 80 65, 72 75" />
            <path d="M 72 50 Q 72 62, 66 70" />
            <path d="M 64 50 Q 64 58, 60 64" />
          </svg>
        </Button>
      ) : (
        <div className="w-14 h-14" />
      )}
    </div>
  );
}