'use client';

import { useState, useEffect } from 'react';
import { Loader2, RotateCw } from 'lucide-react';

interface ArticleImageInnerProps {
  imageUrl: string;
  title: string;
  loadDelay: number;
  fallbackImageUrl?: string;
}

// Inner component that resets naturally when key changes
function ArticleImageInner({ 
  imageUrl, 
  title, 
  loadDelay,
  fallbackImageUrl
}: ArticleImageInnerProps) {
  const [imageError, setImageError] = useState(false);
  const [imageReady, setImageReady] = useState(loadDelay === 0);
  const [retryCount, setRetryCount] = useState(0);

  // Start timer on mount (key change will remount this component)
  useEffect(() => {
    const timer = setTimeout(() => setImageReady(true), loadDelay);
    return () => clearTimeout(timer);
  }, [loadDelay]);

  if (imageError && !fallbackImageUrl) {
    return null;
  }
  
  // Use fallback if main error, or main url
  const displayUrl = imageError && fallbackImageUrl ? fallbackImageUrl : imageUrl;
  
  // Don't append retry param to external images (only for our generation endpoint which typically has query params)
  const isGenerated = imageUrl.includes('pollinations');
  const src = isGenerated ? `${displayUrl}&retry=${retryCount}` : displayUrl;

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const img = e.currentTarget;
    const { naturalWidth, naturalHeight } = img;
    
    // Check if image is likely a placeholder (Pollinations placeholders are often square or small)
    // We requested 1280x720 (16:9 aspect ratio)
    const aspect = naturalWidth / naturalHeight;
    const isLikelyPlaceholder = naturalWidth < 1000 || aspect < 1.5; // Expecting ~1.77
    
    if (isLikelyPlaceholder && retryCount < 10) {
      // Auto-retry if it looks like a placeholder
      console.log('Detected placeholder image, retrying...', { width: naturalWidth, height: naturalHeight });
      const timer = setTimeout(() => {
        setRetryCount(prev => prev + 1);
      }, 1000); // Wait 1s before trying again to give backend time
      return () => clearTimeout(timer);
    }
  };

  return (
    <div className="w-full h-64 md:h-80 bg-gray-800 relative group">
      {!imageReady ? (
        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
          <span className="text-sm">Creating illustration...</span>
        </div>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 

            src={src}
            alt={title} 
            className="w-full h-full object-cover animate-in fade-in duration-700"
            onError={() => {
               if (!imageError && fallbackImageUrl) {
                 console.log('Main image failed, switching to fallback');
                 setImageError(true);
               } else {
                 console.log('Image failed to load');
                 setImageError(true);
               }
            }}
            onLoad={handleImageLoad}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              setRetryCount(prev => prev + 1);
            }}
            className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
            title="Reload image"
          >
            <RotateCw size={16} />
          </button>
        </>
      )}
    </div>
  );
}

interface ArticleImageProps {
  imageUrl: string;
  title: string;
  loadDelay?: number;
  fallbackImageUrl?: string;
}

// Wrapper that uses key to trigger remount on imageUrl change
export default function ArticleImage({ 
  imageUrl, 
  title, 
  loadDelay = 5000,
  fallbackImageUrl
}: ArticleImageProps) {
  // Using imageUrl as key ensures state reset when URL changes
  return (
    <ArticleImageInner 
      key={imageUrl}
      imageUrl={imageUrl} 
      title={title} 
      loadDelay={loadDelay}
      fallbackImageUrl={fallbackImageUrl}
    />
  );
}
