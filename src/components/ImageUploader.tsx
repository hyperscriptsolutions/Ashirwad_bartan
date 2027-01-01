'use client';
import React, { useRef, useState } from 'react';
import { ImagePlus, Link2, Star, Trash2, Upload } from 'lucide-react';
import { compressImageFile } from '../utils/imageUpload';
import { OptimizedPicture } from './OptimizedPicture';
import { useStore } from '../context/StoreContext';
import { api, getAdminToken } from '../lib/api';

export const STUDIO_IMAGE_CHOICES = [
  { label: 'Steel Cookware', value: 'cat-stainless-steel' },
  { label: 'Pressure Cooker', value: 'cat-pressure-cooker' },
  { label: 'Non-Stick Pan', value: 'cat-nonstick' },
  { label: 'Copper & Brass', value: 'cat-copper-brass' },
  { label: 'Copper Bottles', value: 'prod-copper-bottles' },
  { label: 'Dinner Set / Thali', value: 'cat-dining-sets' },
  { label: 'Glassware', value: 'cat-glassware' },
  { label: 'Crockery', value: 'cat-crockery' },
  { label: 'Kitchen Tools', value: 'cat-kitchen-tools' },
  { label: 'Plastic Storage', value: 'cat-plastic-storage' },
  { label: 'Casserole & Flask', value: 'prod-casserole-flask' },
  { label: 'Appliances', value: 'cat-appliances' },
  { label: 'AGARO Kettle', value: 'prod-agaro-kettle-1' },
  { label: 'Kettle Open View', value: 'prod-agaro-kettle-2' },
  { label: 'Portable Blender', value: 'prod-agaro-galaxy-1' },
  { label: 'Blender Blades', value: 'prod-agaro-galaxy-2' },
  { label: 'Electric Chopper', value: 'prod-agaro-delite-1' },
  { label: 'Smart Steam Iron', value: 'prod-havells-athena-1' },
  { label: 'Bento Tiffin', value: 'prod-vaya-tydbyt-1' },
  { label: 'Kids Tiffin', value: 'prod-vaya-tyffyn-kids-1' },
  { label: 'Cast Iron Tawa', value: 'prod-cast-iron-tawa' },
  { label: 'Gift Box', value: 'cat-gift-box' },
];

interface ImageUploaderProps {
  images: string[];
  onChange: (nextImages: string[]) => void;
  multiple?: boolean;
  label?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onChange,
  multiple = true,
  label = 'Product Photos',
}) => {
  const { apiConnected } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState('');
  const [showLibrary, setShowLibrary] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErr(null);
    setBusy(true);
    try {
      const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (imageFiles.length === 0) {
        setErr('Please choose valid image files (JPG, PNG, or WebP).');
        return;
      }
      if (apiConnected && getAdminToken()) {
        try {
          const uploadedUrls = await api.uploadImages(imageFiles);
          if (uploadedUrls.length > 0) {
            onChange(multiple ? [...images, ...uploadedUrls] : [uploadedUrls[0]]);
            return;
          }
        } catch {
          // Fall back gracefully to client-side compressed data URL
        }
      }
      const processed: string[] = [];
      for (const file of imageFiles) {
        const dataUrl = await compressImageFile(file);
        processed.push(dataUrl);
      }
      onChange(multiple ? [...images, ...processed] : [processed[0]]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to process image.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/') && !trimmed.startsWith('data:')) {
      setErr('Enter a valid https:// image URL.');
      return;
    }
    setErr(null);
    onChange(multiple ? [...images, trimmed] : [trimmed]);
    setUrlInput('');
  };

  const handlePickLibrary = (val: string) => {
    if (!multiple) {
      onChange([val]);
      setShowLibrary(false);
      return;
    }
    if (!images.includes(val)) onChange([...images, val]);
  };

  const setAsPrimary = (idx: number) => {
    if (idx === 0) return;
    const picked = images[idx];
    const rest = images.filter((_, i) => i !== idx);
    onChange([picked, ...rest]);
  };

  const removeAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#333333]">
          <ImagePlus className="h-4 w-4 text-[#8B1E2D]" aria-hidden="true" />
          {label} {multiple && <span className="font-normal text-[#78716A]">({images.length} added)</span>}
        </span>
        <button
          type="button"
          onClick={() => setShowLibrary((s) => !s)}
          className="cursor-pointer text-[11px] font-semibold text-[#8B1E2D] underline"
        >
          {showLibrary ? 'Hide Studio Library' : 'Pick from Studio Library'}
        </button>
      </div>

      {/* Upload Dropzone + URL Input */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[auto_1fr]">
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#8B1E2D] bg-white px-4 text-xs font-semibold text-[#8B1E2D] transition-colors hover:bg-[#F6EAEC] disabled:opacity-60"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          {busy ? 'Compressing...' : multiple ? 'Upload Photos from Device' : 'Upload Photo'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        <div className="flex gap-1.5">
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#78716A]" aria-hidden="true" />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
              placeholder="Or paste https:// image URL..."
              className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-white pr-3 pl-8 text-xs focus:border-[#8B1E2D] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleAddUrl}
            className="h-10 cursor-pointer rounded-xl bg-[#333333] px-3.5 text-xs font-semibold text-white hover:bg-[#8B1E2D]"
          >
            Add URL
          </button>
        </div>
      </div>

      {err && <p className="text-xs text-[#b42318]">{err}</p>}

      {/* Built-in Studio Library Picker */}
      {showLibrary && (
        <div className="grid grid-cols-4 gap-2 rounded-xl border border-[#E5DED4] bg-white p-2.5 sm:grid-cols-6 md:grid-cols-8">
          {STUDIO_IMAGE_CHOICES.map((choice) => {
            const active = images.includes(choice.value);
            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => handlePickLibrary(choice.value)}
                title={choice.label}
                className={`group relative cursor-pointer overflow-hidden rounded-lg border-2 p-0.5 transition-all ${
                  active ? 'border-[#8B1E2D] bg-[#F6EAEC]' : 'border-transparent hover:border-[#C89B4B]'
                }`}
              >
                <div className="aspect-square overflow-hidden rounded-md bg-[#F8F5F0]">
                  <OptimizedPicture
                    base={choice.value}
                    alt={choice.label}
                    widths={[400]}
                    sizes="64px"
                    width={64}
                    height={64}
                  />
                </div>
                <span className="mt-0.5 block truncate text-[9px] font-medium text-[#5F5A54]">
                  {choice.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Photo Thumbnails */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2.5 pt-1">
          {images.map((src, idx) => (
            <div
              key={`${src.slice(0, 32)}-${idx}`}
              className="group relative h-20 w-20 overflow-hidden rounded-xl border border-[#E5DED4] bg-white shadow-xs"
            >
              <OptimizedPicture
                base={src}
                alt={`Preview ${idx + 1}`}
                widths={[400]}
                sizes="80px"
                width={80}
                height={80}
              />
              {idx === 0 && multiple && (
                <span className="absolute bottom-1 left-1 rounded bg-[#8B1E2D] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                  Cover
                </span>
              )}
              <div className="absolute top-1 right-1 flex gap-1">
                {idx > 0 && multiple && (
                  <button
                    type="button"
                    onClick={() => setAsPrimary(idx)}
                    title="Set as cover photo"
                    aria-label="Set as cover photo"
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#C89B4B] shadow-xs hover:bg-[#8B1E2D] hover:text-white"
                  >
                    <Star className="h-3 w-3 fill-current" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  title="Remove photo"
                  aria-label="Remove photo"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#b42318] shadow-xs hover:bg-[#b42318] hover:text-white"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
