"use client";

import { useEffect, useState } from "react";
import { downloadName, formatBytes } from "@/lib/format";
import { usePhotos, type Photo } from "@/lib/usePhotos";

const PAGE = 5;
const FILTERS = ["All", "HEIC", "JPEG", "PNG", "WebP"] as const;

function Thumb({ photo, className }: { photo: Photo; className: string }) {
  return (
    <div className={`aspect-[2/3] shrink-0 overflow-hidden rounded-sm bg-wash ${className}`}>
      {photo.url ? (
        <img src={photo.url} alt={`Cropped ${photo.name}`} width={photo.width} height={photo.height} loading="lazy" className="size-full object-cover" />
      ) : (
        <div className={`size-full ${photo.status === "working" ? "skeleton" : ""}`} />
      )}
    </div>
  );
}

function Latest({ photo }: { photo: Photo }) {
  const rows = [
    ["Size", `${formatBytes(photo.inputBytes)} to ${photo.bytes ? formatBytes(photo.bytes) : "…"}`],
    ["Pixels", photo.width ? `${photo.width} × ${photo.height}` : "…"],
    ["Source", photo.kind ?? "…"],
  ];
  return (
    <article key={photo.id} className="appear grid items-end gap-6 sm:grid-cols-[15rem_1fr] sm:gap-10">
      <Thumb photo={photo} className="mx-auto w-full max-w-60 border border-line" />
      <div className="min-w-0">
        <h2 className="truncate text-2xl font-medium tracking-tight">{photo.name}</h2>
        {photo.status === "error" ? (
          <p role="alert" className="mt-3 text-red-700">{photo.error}</p>
        ) : (
          <dl className="mt-5 border-t border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-6 min-h-11">
          {photo.url ? (
            <a href={photo.url} download={downloadName(photo.name)} className="btn btn-solid w-full sm:w-auto">Download JPEG</a>
          ) : photo.status === "working" ? (
            <p className="text-muted">Cropping your photo…</p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default function Results() {
  const { photos, removed, remove, undo } = usePhotos();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [typed, setTyped] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => { setQuery(typed.trim().toLowerCase()); setPage(0); }, 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const shown = photos.filter((p) => (filter === "All" || p.kind === filter) && p.name.toLowerCase().includes(query));
  const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  const current = Math.min(page, pages - 1);

  return (
    <>
      <p className="sr-only" role="status">
        {photos.filter((p) => p.status === "done").length} photos ready
      </p>

      {photos[0] && <section aria-label="Latest photo" className="mt-14"><Latest photo={photos[0]} /></section>}

      <section aria-label="This session" className="mt-16">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by source">
            {FILTERS.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => { setFilter(f); setPage(0); }}
                className="min-h-10 rounded-full px-3.5 text-sm text-muted transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-paper">
                {f}
              </button>
            ))}
          </div>
          {photos.length > PAGE && (
            <input type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search by name" aria-label="Search by name"
              className="h-10 w-full rounded border border-line px-3 text-base sm:w-56" />
          )}
        </div>

        {shown.length === 0 ? (
          <p className="py-10 text-muted">
            {photos.length ? "No photos match. Choose All or clear the search." : "Your cropped photos will be listed here. Choose a photo above to start."}
          </p>
        ) : (
          <ul>
            {shown.slice(current * PAGE, current * PAGE + PAGE).map((p) => (
              <li key={p.id} className="appear flex items-center gap-4 border-b border-line py-3">
                <Thumb photo={p} className="w-10" />
                <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[1fr_8rem_6rem] sm:gap-4">
                  <p className="truncate">{p.name}</p>
                  <p className={`text-sm sm:text-base ${p.status === "error" ? "text-red-700" : "text-muted"}`}>
                    {p.status === "done" ? `${p.width} × ${p.height}` : p.status === "error" ? "Failed" : "Working…"}
                  </p>
                  <p className="text-sm tabular-nums text-muted sm:text-base">{p.bytes ? formatBytes(p.bytes) : ""}</p>
                </div>
                <span className="w-11 shrink-0">
                  {p.url && (
                    <a href={p.url} download={downloadName(p.name)} aria-label={`Download ${p.name}`} className="grid min-h-11 place-items-center text-sm font-medium underline-offset-4 hover:underline">
                      Save
                    </a>
                  )}
                </span>
                <button type="button" onClick={() => remove(p.id)} aria-label={`Remove ${p.name}`} className="min-h-11 px-2 text-sm text-muted hover:text-ink">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        {pages > 1 && (
          <div className="mt-4 flex items-center justify-end gap-3 text-sm">
            <button type="button" className="btn disabled:opacity-30" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
            <span className="tabular-nums">{current + 1} of {pages}</span>
            <button type="button" className="btn disabled:opacity-30" disabled={current === pages - 1} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        )}
      </section>

      <div className={`fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-sm items-center justify-between gap-4 rounded-md bg-ink py-2 pl-4 pr-2 text-paper transition-all duration-300 ${removed ? "visible translate-y-0 opacity-100" : "invisible translate-y-4 opacity-0"}`}>
        <span className="truncate text-sm">Removed {removed?.name}</span>
        <button type="button" onClick={undo} className="min-h-10 px-3 font-medium text-gold">Undo</button>
      </div>
    </>
  );
}
