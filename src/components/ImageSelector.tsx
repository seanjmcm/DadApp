import React, { useState } from 'react';
import { Image as ImageIcon, Upload, X } from 'lucide-react';

interface ImageSelectorProps {
  onSelect: (base64: string) => void;
  label: string;
}

export default function ImageSelector({ onSelect, label }: ImageSelectorProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1.5 * 1024 * 1024) {
        alert('File too big! Keep it under 1.5MB for the cringe to fit.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
        onSelect(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const clear = () => {
    setPreview(null);
    onSelect('');
  };

  return (
    <div className="p-6 border-4 border-black bg-white rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <span className="font-black text-[10px] uppercase tracking-widest opacity-60">{label}</span>
        {preview && (
          <button onClick={clear} className="text-bento-red hover:scale-110 transition-transform">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="relative group">
        {!preview ? (
          <label className="flex flex-col items-center justify-center w-full h-40 border-4 border-dashed border-black bg-gray-50 rounded-2xl cursor-pointer hover:bg-zinc-100 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-10 h-10 mb-2 text-black opacity-40 shrink-0" />
              <p className="mb-1 text-sm text-black font-black uppercase tracking-tight">Upload Cringe Photo</p>
              <p className="text-[10px] text-black font-black uppercase opacity-40 tracking-widest">PNG, JPG (MAX 1.5MB)</p>
            </div>
            <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
          </label>
        ) : (
          <div className="relative w-full h-56 overflow-hidden border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <img src={preview} alt="Cringe preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <ImageIcon className="text-white" size={32} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
