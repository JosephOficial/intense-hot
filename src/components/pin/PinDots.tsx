import React from "react";

interface PinDotsProps {
  pinLength: number;
  currentLength: number;
}

export function PinDots({ pinLength, currentLength }: PinDotsProps) {
  return (
    <div className="flex gap-2 mb-6">
      {Array(pinLength)
        .fill(0)
        .map((_, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-full ${
              currentLength > index ? "bg-primary" : "bg-gray-600"
            }`}
          />
        ))}
    </div>
  );
}