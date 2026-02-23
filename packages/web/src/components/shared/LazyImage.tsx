import { useState, useCallback } from 'react';

/** 默认占位 SVG（灰色矩形） */
const DEFAULT_PLACEHOLDER =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzJhMmEyYSIvPjwvc3ZnPg==';

interface LazyImageProps {
  /** 图片地址 */
  readonly src: string;
  /** 替代文本 */
  readonly alt: string;
  /** 自定义样式类 */
  readonly className?: string;
  /** 加载失败时的回退图片地址 */
  readonly fallbackSrc?: string;
}

/**
 * 懒加载图片组件
 * - 使用浏览器原生 loading="lazy" 实现延迟加载
 * - 加载中显示骨架屏动画占位
 * - 加载失败自动切换到 fallbackSrc
 */
export function LazyImage({
  src,
  alt,
  className = '',
  fallbackSrc = DEFAULT_PLACEHOLDER,
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleLoad = useCallback(() => {
    setIsLoaded(true);
  }, []);

  const handleError = useCallback(() => {
    // 仅在主图片加载失败时切换回退，避免无限循环
    if (!hasError) {
      setHasError(true);
      setIsLoaded(true);
    }
  }, [hasError]);

  const displaySrc = hasError ? fallbackSrc : src;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* 骨架屏占位 - 加载完成后隐藏 */}
      {!isLoaded && (
        <div
          className="absolute inset-0 animate-pulse rounded bg-gray-700/50"
          aria-hidden="true"
        />
      )}

      <img
        src={displaySrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
