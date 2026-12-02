import { Car } from 'lucide-react';
import { useState } from 'react';

interface FacilityImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function FacilityImage({ src, alt, title, className = '' }: FacilityImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`bg-slate-200 flex flex-col items-center justify-center gap-2 text-slate-600 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Car className="w-8 h-8 text-slate-500" />
        <span className="text-xs font-medium text-center">{title}</span>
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
