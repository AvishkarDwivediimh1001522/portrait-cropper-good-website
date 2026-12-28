"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Crop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const link = (href: string, label: string, className: string) => (
    <Link
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      aria-current={path === href ? "page" : undefined}
      className={`${className} transition-colors hover:text-ink aria-[current=page]:text-ink ${path === href ? "" : "text-muted"}`}
    >
      {label}
    </Link>
  );

  const bar = "absolute left-3 h-px w-5 bg-ink transition-all duration-300 ease-out";

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 font-semibold">
          <span aria-hidden className="h-[18px] w-3 border-2 border-gold" />
          Portrait Cropper
        </Link>
        <nav aria-label="Main" className="hidden gap-8 sm:flex">
          {links.map((l) => link(l.href, l.label, "py-2"))}
        </nav>
        <button
          type="button"
          className="relative -mr-3 size-11 sm:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          <span className={`${bar} ${open ? "top-[22px] rotate-45" : "top-[18px]"}`} />
          <span className={`${bar} ${open ? "top-[22px] -rotate-45" : "top-[26px]"}`} />
        </button>
      </div>
      <div id="mobile-menu" className="collapse-y sm:hidden" data-open={open}>
        <div>
          <nav aria-label="Mobile" className="shell flex flex-col border-t border-line pb-2">
            {links.map((l) => link(l.href, l.label, "border-b border-line py-4 text-lg last:border-0"))}
          </nav>
        </div>
      </div>
    </header>
  );
}
