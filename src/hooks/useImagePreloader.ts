import { useCallback, useEffect, useState } from 'react';

interface UseImagePreloaderProps {
  images: string[];
  priority?: boolean;
}

export function useImagePreloader({ images, priority = false }: UseImagePreloaderProps) {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  const preloadImage = useCallback((src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => {
        setLoadedImages(prev => new Set(prev).add(src));
        resolve();
      };
      
      img.onerror = () => {
        setFailedImages(prev => new Set(prev).add(src));
        reject(new Error(`Failed to load image: ${src}`));
      };
      
      img.src = src;
    });
  }, []);

  const preloadImages = useCallback(async () => {
    const promises = images.map(src => preloadImage(src).catch(() => {})); // Ignore individual failures
    
    if (priority) {
      // Load images sequentially for high priority
      for (const promise of promises) {
        await promise;
      }
    } else {
      // Load images in parallel for normal priority
      await Promise.allSettled(promises);
    }
  }, [images, preloadImage, priority]);

  useEffect(() => {
    if (images.length > 0) {
      preloadImages();
    }
  }, [preloadImages]);

  return {
    loadedImages,
    failedImages,
    isImageLoaded: useCallback((src: string) => loadedImages.has(src), [loadedImages]),
    isImageFailed: useCallback((src: string) => failedImages.has(src), [failedImages])
  };
}