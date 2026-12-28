export function formatBytes(bytes: number) {
  return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;
}

export function downloadName(name: string) {
  return `${name.replace(/\.[^.]+$/, "") || "photo"}-4x6.jpg`;
}
