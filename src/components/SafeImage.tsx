import { useState } from 'react';
import { Globe } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0E162B] via-[#131C3A] to-[#0A0F20] text-slate-300 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Globe className="w-8 h-8 text-blue-400/80 mb-2" strokeWidth={1.5} />
        <span className="text-sm font-medium text-slate-200 line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
