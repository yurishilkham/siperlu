"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist";

type PdfPreviewProps = {
  url: string;
  title: string;
};

type PageSize = {
  width: number;
  height: number;
};

function PdfPage({
  doc,
  pageNumber,
  title,
}: {
  doc: PDFDocumentProxy;
  pageNumber: number;
  title: string;
}) {
  const holderRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderedRef = useRef(false);
  const [size, setSize] = useState<PageSize | null>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    doc
      .getPage(pageNumber)
      .then((page) => {
        if (cancelled) return;
        const viewport = page.getViewport({ scale: 1 });
        setSize({ width: viewport.width, height: viewport.height });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [doc, pageNumber]);

  useEffect(() => {
    const holder = holderRef.current;
    if (!holder) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "500px 0px" },
    );
    observer.observe(holder);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !size || renderedRef.current) return;
    let cancelled = false;

    (async () => {
      const page = await doc.getPage(pageNumber);
      if (cancelled) return;
      const holder = holderRef.current;
      const canvas = canvasRef.current;
      if (!holder || !canvas) return;

      const cssWidth = Math.min(holder.clientWidth || 820, 900);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({
        scale: (cssWidth / size.width) * dpr,
      });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) return;
      await page.render({ canvasContext: context, viewport }).promise;
      if (cancelled) return;
      renderedRef.current = true;
      setReady(true);
    })().catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [visible, size, doc, pageNumber]);

  return (
    <div
      ref={holderRef}
      className={`pdf-page${ready ? " is-ready" : ""}`}
      style={
        size ? { aspectRatio: `${size.width} / ${size.height}` } : undefined
      }
    >
      <canvas ref={canvasRef} aria-label={`${title} halaman ${pageNumber}`} />
    </div>
  );
}

export default function PdfPreview({ url, title }: PdfPreviewProps) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let task: PDFDocumentLoadingTask | null = null;

    setDoc(null);
    setError(false);

    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        task = pdfjs.getDocument({
          url,
          standardFontDataUrl: "/pdfjs/standard_fonts/",
        });
        const loaded = await task.promise;
        if (cancelled) {
          await task.destroy();
          return;
        }
        setDoc(loaded);
      } catch {
        if (!cancelled) setError(true);
      }
    })();

    return () => {
      cancelled = true;
      task?.destroy().catch(() => {});
    };
  }, [url]);

  if (error) {
    return <p className="pdf-state">Gagal memuat pratinjau berkas.</p>;
  }

  if (!doc) {
    return <p className="pdf-state">Memuat pratinjau…</p>;
  }

  return (
    <div className="pdf-pages">
      {Array.from({ length: doc.numPages }, (_, index) => (
        <PdfPage
          key={index + 1}
          doc={doc}
          pageNumber={index + 1}
          title={title}
        />
      ))}
    </div>
  );
}
