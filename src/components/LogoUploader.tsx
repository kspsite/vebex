import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { formatFileSize, validateLogoFile } from '../utils/formatters';

interface LogoUploaderProps {
  label: string;
  required?: boolean;
  fileName: string | null;
  fileSize: number | null;
  previewUrl: string | null;
  onFileSelected: (payload: { name: string; size: number; dataUrl: string }) => void;
  onClear: () => void;
  helperText?: string;
}

export function LogoUploader({
  label,
  required,
  fileName,
  fileSize,
  previewUrl,
  onFileSelected,
  onClear,
  helperText = 'Yalnız şəkil (PNG, JPG, WebP, SVG) · Maksimum 20 MB · Video əlavə etmək olmaz',
}: LogoUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateLogoFile(file);
    if (validationError) {
      setError(validationError);
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onFileSelected({
          name: file.name,
          size: file.size,
          dataUrl: reader.result,
        });
      }
    };
    reader.onerror = () => {
      setError('Faylı oxumaq mümkün olmadı. Başqa şəkil sınayın.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[#D6DCEB]">
        {label} {required && <span className="text-[#22D3EE]">*</span>}
      </label>

      {!previewUrl ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#343D54] bg-[#0E1016] px-5 py-7 text-center hover:border-[#22D3EE]/70 hover:bg-[#131722] transition-colors"
        >
          <UploadCloud className="mb-2.5 h-7 w-7 text-[#22D3EE]" />
          <span className="text-sm font-medium text-white">Şəkil seçmək üçün klikləyin</span>
          <span className="mt-1 text-xs text-[#8D97AF]">{helperText}</span>
        </button>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#2A3142] bg-[#0E1016] p-3.5">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={previewUrl}
              alt="Yüklənmiş loqo"
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-lg border border-white/10 bg-[#181D2A] object-contain p-1 shrink-0"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{fileName}</p>
              <p className="text-xs text-[#8D97AF] tabular-nums">
                {fileSize ? formatFileSize(fileSize) : 'Hazırdır'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#2E364A] bg-[#161A24] px-3 py-1.5 text-xs font-medium text-[#D6DCEB] hover:text-white transition-colors"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Dəyiş
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                if (inputRef.current) inputRef.current.value = '';
                onClear();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#2E364A] bg-[#161A24] px-3 py-1.5 text-xs font-medium text-rose-300 hover:border-rose-500/50 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Sil
            </button>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
        onChange={handleFileChange}
        className="sr-only"
      />

      {error && (
        <p className="mt-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {error}
        </p>
      )}
    </div>
  );
}
