import { Input } from "@/components/ui/input";
import { sanitizeText, sanitizeEmail } from "@/utils/inputSanitization";
import { useState, useEffect } from "react";

interface SecureInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  sanitationType?: 'text' | 'email' | 'none';
  onSecureChange?: (value: string) => void;
}

export function SecureInput({ 
  sanitationType = 'text', 
  onSecureChange,
  onChange,
  value,
  ...props 
}: SecureInputProps) {
  const [internalValue, setInternalValue] = useState(value || '');

  useEffect(() => {
    setInternalValue(value || '');
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let sanitizedValue = e.target.value;
    
    // Apply sanitization based on type
    switch (sanitationType) {
      case 'text':
        sanitizedValue = sanitizeText(e.target.value);
        break;
      case 'email':
        sanitizedValue = sanitizeEmail(e.target.value);
        break;
      case 'none':
      default:
        // No sanitization
        break;
    }
    
    setInternalValue(sanitizedValue);
    
    // Call the secure change handler if provided
    if (onSecureChange) {
      onSecureChange(sanitizedValue);
    }
    
    // Call the original onChange if provided
    if (onChange) {
      const syntheticEvent = {
        ...e,
        target: {
          ...e.target,
          value: sanitizedValue
        }
      };
      onChange(syntheticEvent as React.ChangeEvent<HTMLInputElement>);
    }
  };

  return (
    <Input
      {...props}
      value={internalValue}
      onChange={handleChange}
    />
  );
}