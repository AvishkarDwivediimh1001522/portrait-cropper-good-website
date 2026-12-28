"use client";

import { useId, useState, type ReactNode } from "react";

export default function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b border-line">
      <h2>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg">
          {title}
          <span aria-hidden className={`text-2xl font-light text-gold transition-transform duration-300 ${open ? "rotate-45" : ""}`}>+</span>
        </button>
      </h2>
      <div id={id} className="collapse-y" data-open={open}>
        <div><p className="max-w-prose pb-5 text-muted">{children}</p></div>
      </div>
    </div>
  );
}
