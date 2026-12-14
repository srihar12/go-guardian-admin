import React, { useRef, useState } from 'react';
import { ImagePlus, Link as LinkIcon, Sparkles } from 'lucide-react';
import { GENERATED_IMAGES } from '../../data/mockData';
import { SafeImage } from './SafeImage';

interface ImageUploaderProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  aspectClass?: string;
  allowPresets?: boolean;
}

const PRESET_GALLERY = [
  { label: 'Salon Lounge', url: GENERATED_IMAGES.hero },
  { label: 'Hair Ritual', url: GENERATED_IMAGES.hair },
  { label: 'Botanical Facial', url: GENERATED_IMAGES.skin },
  { label: 'Bridal Suite', url: GENERATED_IMAGES.bridal },
];

function compressImageFile(file: File, maxWidth = 1000, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Could not read file'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsDataURL(file);
  });
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  value,
  onChange,
  aspectClass = 'aspect-[16/9]',
  allowPresets = true,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlBox, setShowUrlBox] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const compressedDataUrl = await compressImageFile(file, 1000, 0.8);
      onChange(compressedDataUrl);
    } catch (err) {
      console.error('Image compression failed:', err);
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  const applyCustomUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onChange(trimmed);
    setUrlInput('');
    setShowUrlBox(false);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-[#5A473E]">{label}</label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#2B1D17] bg-[#FAF7F4] border border-[#DED3C8] rounded-md hover:bg-[#F3ECE4] transition-colors whitespace-nowrap disabled:opacity-60"
          >
            <ImagePlus className="w-3.5 h-3.5 text-[#9B6364]" />
            <span>{isProcessing ? 'Processing...' : 'Upload Photo'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowUrlBox((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#5A473E] bg-white border border-[#E5DCD2] rounded-md hover:bg-[#FAF7F4] transition-colors whitespace-nowrap"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>Image URL</span>
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {showUrlBox && (
        <div className="flex items-center gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/salon-photo.jpg"
            className="flex-1 px-3 py-1.5 text-xs bg-[#FAF7F4] border border-[#DED3C8] rounded-md focus:outline-none focus:border-[#9B6364]"
          />
          <button
            type="button"
            onClick={applyCustomUrl}
            className="px-3 py-1.5 text-xs font-medium text-white bg-[#3D2720] rounded-md hover:bg-[#2B1D17]"
          >
            Apply
          </button>
        </div>
      )}

      {/* Preview Box */}
      <div
        className={`relative w-full ${aspectClass} rounded-lg overflow-hidden border border-[#E5DCD2] bg-[#F4EFE9]`}
      >
        <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
      </div>

      {allowPresets && (
        <div className="space-y-1.5">
          <p className="text-[11px] text-[#78655B] flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#9B6364]" />
            <span>Or select a curated studio photograph:</span>
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PRESET_GALLERY.map((preset) => {
              const active = value === preset.url;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChange(preset.url)}
                  className={`group relative rounded-md overflow-hidden border text-left transition-all ${
                    active
                      ? 'border-[#3D2720] ring-2 ring-[#3D2720]/20'
                      : 'border-[#E5DCD2] opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="aspect-[4/3] w-full">
                    <SafeImage
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="block px-1.5 py-1 text-[10px] font-medium text-[#2B1D17] bg-white truncate">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};