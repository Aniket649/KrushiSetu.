import React, { useState, useEffect } from 'react';
import { getCropFallbackImage } from '../utils/cropImageUtils';
import { Sprout } from 'lucide-react';

/**
 * Reusable image component for agricultural produce.
 * Automatically handles broken links, fallbacks by crop name/category,
 * and maintains consistent aspect ratios.
 */
const AgriCropImage = ({
  src,
  alt = 'Agricultural produce',
  title = '',
  category = '',
  className = 'w-full h-full object-cover',
  aspectRatio = '', // e.g. 'aspect-[4/3]'
  sizes,
  loading = 'lazy',
}) => {
  const [currentSrc, setCurrentSrc] = useState(src || getCropFallbackImage(title, category));
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // When incoming src or title changes, reset
    const initial = src || getCropFallbackImage(title, category);
    setCurrentSrc(initial);
    setHasError(false);
    setIsLoaded(false);
  }, [src, title, category]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      const fallback = getCropFallbackImage(title, category);
      setCurrentSrc(fallback);
    }
  };

  return (
    <div className={`relative overflow-hidden bg-stone-100 ${aspectRatio}`}>
      {/* Subtle loader shimmer before image arrives */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-stone-200/70 animate-pulse flex items-center justify-center">
          <Sprout className="w-6 h-6 text-emerald-600/40 animate-bounce" />
        </div>
      )}

      <img
        src={currentSrc}
        alt={alt || `${title || 'Fresh agricultural produce'} - KrushiSetu Marketplace`}
        onError={handleError}
        onLoad={() => setIsLoaded(true)}
        loading={loading}
        sizes={sizes}
        className={`${className} ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } transition-opacity duration-300`}
      />
    </div>
  );
};

export default AgriCropImage;
