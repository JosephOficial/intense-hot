import React from "react";
import { Button } from "@/components/ui/button";

interface PinPadProps {
  onNumberClick: (number: string) => void;
  onClear: () => void;
}

export function PinPad({ onNumberClick, onClear }: PinPadProps) {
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
    </div>
  );
}