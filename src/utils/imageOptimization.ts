/**
 * Image optimization utilities for converting and serving optimized images
 */

export interface ImageOptimizationOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'avif' | 'jpeg' | 'png';
}

/**
 * Convert image URL to WebP format with optimization parameters
 */
export function optimizeImageUrl(
  src: string, 
  options: ImageOptimizationOptions = {}
): string {
  const { width, height, quality = 80, format = 'webp' } = options;
  
  // If already optimized, return as is
  if (src.includes('.webp') || src.includes('.avif')) {
    return src;
  }
  
  // For external URLs (unsplash, etc), add optimization parameters
  if (src.startsWith('http')) {
    try {
      const url = new URL(src);
      url.searchParams.set('fm', format);
      url.searchParams.set('q', quality.toString());
      if (width) url.searchParams.set('w', width.toString());
      if (height) url.searchParams.set('h', height.toString());
      url.searchParams.set('auto', 'format');
      return url.toString();
    } catch {
      return src; // Return original if URL parsing fails
    }
  }
  
  // For local files, convert extension to WebP
  return src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
}

/**
 * Generate responsive image srcset for different screen densities
 */
export function generateResponsiveSrcSet(
  src: string,
  baseWidth: number,
  options: ImageOptimizationOptions = {}
): string {
  const densities = [1, 1.5, 2, 3];
  
  return densities
    .map(density => {
      const width = Math.round(baseWidth * density);
      const optimizedSrc = optimizeImageUrl(src, { ...options, width });
      return `${optimizedSrc} ${density}x`;
    })
    .join(', ');
}

/**
 * Preload critical images
 */
export function preloadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Preload multiple images with priority
 */
export async function preloadImages(
  sources: string[],
  options: { priority?: boolean; maxConcurrent?: number } = {}
): Promise<void> {
  const { priority = false, maxConcurrent = 4 } = options;
  
  if (priority) {
    // Load sequentially for high priority
    for (const src of sources) {
      await preloadImage(src).catch(() => {}); // Ignore individual failures
    }
  } else {
    // Load in batches for normal priority
    const batches = [];
    for (let i = 0; i < sources.length; i += maxConcurrent) {
      batches.push(sources.slice(i, i + maxConcurrent));
    }
    
    for (const batch of batches) {
      await Promise.allSettled(batch.map(preloadImage));
    }
  }
}

/**
 * Get optimal image dimensions based on container and device pixel ratio
 */
export function getOptimalImageDimensions(
  containerWidth: number,
  containerHeight: number,
  devicePixelRatio = window.devicePixelRatio || 1
): { width: number; height: number } {
  return {
    width: Math.ceil(containerWidth * devicePixelRatio),
    height: Math.ceil(containerHeight * devicePixelRatio)
  };
}