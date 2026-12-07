import React, { useState } from 'react';

interface DishImageProps {
  src?: string;
  alt: string;
  name: string;
  isVeg: boolean;
  className?: string;
}

export const DishImage: React.FC<DishImageProps> = ({ src, alt, name, isVeg, className = '' }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative shrink-0 rounded-lg overflow-hidden bg-surface-container ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-surface-container to-surface-container-high text-primary/70 p-1 text-center">
          <span className="material-symbols-outlined text-2xl">restaurant</span>
          <span className="font-display text-[9px] font-bold leading-tight line-clamp-1 mt-0.5">{name}</span>
        </div>
      )}
      <span
        className="absolute top-1 left-1 bg-surface-container-lowest/95 px-1 py-1 rounded border border-outline-variant flex items-center justify-center shadow-xs"
        title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      >
        <span className={`w-2 h-2 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-error'}`} />
      </span>
    </div>
  );
};
