"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Kind } from "./detect";
import { processPhoto } from "./process";

export interface Photo {
  id: string;
  name: string;
  inputBytes: number;
  status: "working" | "done" | "error";
  kind?: Kind;
  url?: string;
  bytes?: number;
  width?: number;
  height?: number;
  error?: string;
}

interface Store {
  photos: Photo[];
  removed: Photo | null;
  add: (files: Iterable<File>) => void;
  remove: (id: string) => void;
  undo: () => void;
}

const Context = createContext<Store | null>(null);

/** Lives in the root layout, so results survive moving between pages. Nothing is persisted. */
export function PhotosProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [removed, setRemoved] = useState<Photo | null>(null);
  // One photo at a time keeps memory low on phones.
  const queue = useRef<Promise<void>>(Promise.resolve());
  const bin = useRef<{ photo: Photo; index: number; timer: number } | null>(null);
  const gone = useRef(new Set<string>());

  const update = useCallback((id: string, patch: Partial<Photo>) => {
    setPhotos((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    if (bin.current?.photo.id === id) Object.assign(bin.current.photo, patch);
  }, []);

  const add = useCallback(
    (files: Iterable<File>) => {
      const entries = Array.from(files, (file) => ({
        file,
        photo: {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          inputBytes: file.size,
          status: "working",
        } as Photo,
      }));
      if (!entries.length) return;
      setPhotos((list) => [...entries.map((e) => e.photo).reverse(), ...list]);
      for (const { file, photo } of entries) {
        queue.current = queue.current.then(async () => {
          if (gone.current.has(photo.id)) return;
          try {
            const out = await processPhoto(file);
            if (gone.current.has(photo.id)) return;
            update(photo.id, {
              status: "done",
              kind: out.kind,
              url: URL.createObjectURL(out.blob),
              bytes: out.blob.size,
              width: out.width,
              height: out.height,
            });
          } catch (error) {
            update(photo.id, { status: "error", error: (error as Error).message });
          }
        });
      }
    },
    [update],
  );

  const purge = useCallback(() => {
    const item = bin.current;
    if (!item) return;
    window.clearTimeout(item.timer);
    gone.current.add(item.photo.id);
    if (item.photo.url) URL.revokeObjectURL(item.photo.url);
    bin.current = null;
    setRemoved(null);
  }, []);

  const remove = useCallback(
    (id: string) => {
      const index = photos.findIndex((p) => p.id === id);
      if (index < 0) return;
      purge();
      const photo = { ...photos[index] };
      bin.current = { photo, index, timer: window.setTimeout(purge, 6000) };
      setRemoved(photo);
      setPhotos((list) => list.filter((p) => p.id !== id));
    },
    [photos, purge],
  );

  const undo = useCallback(() => {
    const item = bin.current;
    if (!item) return;
    window.clearTimeout(item.timer);
    bin.current = null;
    setRemoved(null);
    setPhotos((list) => [...list.slice(0, item.index), item.photo, ...list.slice(item.index)]);
  }, []);

  useEffect(() => {
    // A photo dropped beside the drop area must not replace the page.
    const stop = (e: DragEvent) => e.preventDefault();
    window.addEventListener("dragover", stop);
    window.addEventListener("drop", stop);
    return () => {
      window.removeEventListener("dragover", stop);
      window.removeEventListener("drop", stop);
    };
  }, []);

  return <Context.Provider value={{ photos, removed, add, remove, undo }}>{children}</Context.Provider>;
}

export function usePhotos() {
  const store = useContext(Context);
  if (!store) throw new Error("usePhotos must be used inside PhotosProvider");
  return store;
}
