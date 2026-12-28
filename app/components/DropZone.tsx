"use client";

import { useRef, useState } from "react";
import { usePhotos } from "@/lib/usePhotos";

export default function DropZone() {
  const { add } = usePhotos();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const corner = "absolute size-4 border-gold";

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
      onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
      className={`rounded-md border transition-colors duration-200 ${over ? "border-gold bg-gold/10" : "border-line bg-wash"}`}
    >
      <button type="button" onClick={() => input.current?.click()} className="group flex w-full flex-col items-center gap-6 px-6 py-12 text-center sm:py-16">
        <span aria-hidden className={`relative block h-36 w-24 bg-paper transition-transform duration-300 ${over ? "scale-110" : "group-hover:scale-105"}`}>
          <span className={`${corner} left-0 top-0 border-l-2 border-t-2`} />
          <span className={`${corner} right-0 top-0 border-r-2 border-t-2`} />
          <span className={`${corner} bottom-0 left-0 border-b-2 border-l-2`} />
          <span className={`${corner} bottom-0 right-0 border-b-2 border-r-2`} />
          <span className="absolute inset-0 grid place-items-center text-sm text-muted">4:6</span>
        </span>
        <span className="btn btn-solid">Choose photos</span>
        <span className="text-sm text-muted">or drop them here. HEIC, JPEG, PNG or WebP.</span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        className="sr-only"
        tabIndex={-1}
        aria-label="Photos to crop"
        onChange={(e) => { if (e.target.files) add(Array.from(e.target.files)); e.target.value = ""; }}
      />
    </div>
  );
}
