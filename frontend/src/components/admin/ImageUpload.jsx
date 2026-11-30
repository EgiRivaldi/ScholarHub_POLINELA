import { useState, useRef, useEffect } from 'react';
import { Upload, X, Image as ImageIcon, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ImageUpload({ value, onChange, className }) {
  const [preview, setPreview] = useState(typeof value === 'string' ? value : null);
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!value) {
      setPreview(null);
      setFileName('');
    } else if (typeof value === 'string') {
      setPreview(value);
      setFileName('Foto beasiswa tersimpan');
    } else if (value instanceof File) {
      setFileName(value.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(value);
    }
  }, [value]);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Silakan pilih file gambar (JPG, PNG, atau WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran file harus kurang dari 5MB.');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      onChange?.(file);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleChange = (e) => {
    const file = e.target.files[0];
    handleFile(file);
  };

  const handleRemove = () => {
    setPreview(null);
    setFileName('');
    onChange?.(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
        id="image-upload-input"
      />

      {preview ? (
        <div className="rounded-2xl overflow-hidden border-2 border-[#00478f]/30 bg-slate-50 shadow-xs">
          <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
            <img
              src={preview}
              alt="Pratinjau Foto Beasiswa"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2.5 left-2.5 bg-[#002b5c]/90 backdrop-blur-xs text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md">
              Pratinjau Banner Kartu (Opsi B)
            </div>
          </div>
          <div className="p-3 bg-white flex items-center justify-between gap-2 border-t border-slate-200">
            <div className="flex items-center gap-2 min-w-0">
              <ImageIcon className="h-4 w-4 text-[#00478f] shrink-0" />
              <span className="text-xs font-bold text-slate-700 truncate">
                {fileName || 'Foto terpilih'}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#00478f] hover:bg-[#002b5c] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Ganti Foto</span>
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                aria-label="Hapus gambar"
              >
                <X className="h-3.5 w-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex flex-col items-center justify-center h-40 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 p-4',
            isDragging
              ? 'border-[#00478f] bg-blue-50/70'
              : 'border-blue-300/80 bg-blue-50/30 hover:border-[#00478f] hover:bg-blue-50/60'
          )}
        >
          <div className="flex flex-col items-center gap-2.5 text-slate-500">
            <div className="p-2.5 rounded-xl bg-white border border-blue-200 text-[#00478f] shadow-2xs">
              <Upload className="h-5 w-5" />
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-slate-700">
                <span className="text-[#00478f] underline">Klik untuk pilih foto/poster</span> atau tarik gambar ke sini
              </p>
              <p className="text-[11px] font-medium text-slate-400 mt-0.5">
                Tampil sebagai Banner Atas Kartu Beasiswa • PNG, JPG, WEBP (Maks. 5MB)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
