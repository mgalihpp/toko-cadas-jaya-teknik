"use client";

import { useEffect, useState } from "react";

const hasFiles = (event: { dataTransfer: DataTransfer | null }) =>
  Boolean(event.dataTransfer?.types.includes("Files"));

/** Tarik-lepas berkas ke satu elemen. */
export function usePaymentFileDrop(onFile: (file: File | undefined) => void, enabled: boolean) {
  const [dragging, setDragging] = useState(false);

  // Berkas yang meleset dari area unggah tidak boleh membuat browser pindah dari halaman ini.
  useEffect(() => {
    const block = (event: DragEvent) => {
      if (hasFiles(event)) event.preventDefault();
    };
    window.addEventListener("dragover", block);
    window.addEventListener("drop", block);
    return () => {
      window.removeEventListener("dragover", block);
      window.removeEventListener("drop", block);
    };
  }, []);

  return {
    dragging,
    dropProps: {
      onDragOver: (event: React.DragEvent) => {
        if (!enabled || !hasFiles(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        setDragging(true);
      },
      onDragLeave: (event: React.DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      },
      onDrop: (event: React.DragEvent) => {
        event.preventDefault();
        setDragging(false);
        if (enabled) onFile(event.dataTransfer.files[0]);
      },
    },
  };
}
