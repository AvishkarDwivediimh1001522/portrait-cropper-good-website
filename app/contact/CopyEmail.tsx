"use client";

import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy email");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
    } catch {
      setLabel("Select the address to copy");
    }
    setTimeout(() => setLabel("Copy email"), 2000);
  }
  return <button type="button" onClick={copy} className="btn btn-solid min-w-40" aria-live="polite">{label}</button>;
}
