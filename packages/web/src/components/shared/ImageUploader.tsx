import { useCallback, useState, useRef } from 'react';
import type { DragEvent, ChangeEvent } from 'react';

/** Max file size before compression (256 KB) */
const MAX_SIZE_BYTES = 256 * 1024;
const MAX_IMAGES = 5;

interface ImageUploaderProps {
  readonly onChange: (images: string[]) => void;
  readonly maxImages?: number;
  readonly label?: string;
}

/** Compress image to base64 at target quality */
async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');

      // Maintain aspect ratio, cap at 1024px
      const maxDim = 1024;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);

      // Try quality 0.85 first, then drop to 0.6 if still too large
      let dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      if (dataUrl.length * 0.75 > MAX_SIZE_BYTES) {
        dataUrl = canvas.toDataURL('image/jpeg', 0.6);
      }
      resolve(dataUrl);
    };
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = url;
  });
}

async function processFile(file: File): Promise<string> {
  if (file.size > MAX_SIZE_BYTES) {
    return compressImage(file);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function ImageUploader({ onChange, maxImages = MAX_IMAGES, label = 'Upload Images' }: ImageUploaderProps) {
  const [images, setImages] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).slice(0, maxImages - images.length);
    if (arr.length === 0) {
      setError(`Maximum ${maxImages} images allowed.`);
      return;
    }
    setError(null);
    const processed = await Promise.all(arr.map(processFile));
    const updated = [...images, ...processed].slice(0, maxImages);
    setImages(updated);
    onChange(updated);
  }, [images, maxImages, onChange]);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) void addFiles(e.target.files);
  };

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-300">{label}</p>

      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload images"
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 transition-colors ${
          isDragging ? 'border-brand-400 bg-brand-900/20' : 'border-[var(--color-border)] hover:border-brand-500/50'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      >
        <span className="text-2xl">📎</span>
        <p className="text-sm text-gray-400">
          Drop images here or <span className="text-brand-400">browse</span>
        </p>
        <p className="text-xs text-gray-600">Max {maxImages} images · Auto-compressed to 256KB</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
          aria-hidden="true"
        />
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {/* Preview thumbnails */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((src, i) => (
            <div key={i} className="group relative">
              <img
                src={src}
                alt={`Upload ${i + 1}`}
                className="h-16 w-16 rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100"
                aria-label={`Remove image ${i + 1}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
