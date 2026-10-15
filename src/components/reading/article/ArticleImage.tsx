'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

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


  // Start timer on mount (key change will remount this component)
  useEffect(() => {
    const timer = setTimeout(() => setImageReady(true), loadDelay);
    return () => clearTimeout(timer);
  }, [loadDelay]);

  if (imageError && !fallbackImageUrl) {
    return null;
  }
  
  // Historic auto-generated image URLs must not invoke an unselected image model.
  const src=imageUrl.includes('pollinations')?'/brand/news-placeholder.svg':imageError&&fallbackImageUrl?fallbackImageUrl:imageUrl;

  return (
    <div className="w-full h-64 md:h-80 bg-panel relative group">
      {!imageReady ? (
        <div className="w-full h-full flex flex-col items-center justify-center text-muted gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
          <span className="text-sm">Đang tải ảnh…</span>
        </div>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 

            src={src}
            referrerPolicy="no-referrer"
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
          />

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
