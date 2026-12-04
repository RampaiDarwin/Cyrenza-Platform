'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

export default function CitedPdfPage({ bytes, page }: { bytes: Uint8Array; page?: number }) {
  const file = useMemo(() => ({ data: bytes.slice() }), [bytes]);
  const [count, setCount] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [currentPage, setCurrentPage] = useState(page || 1);
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(400);
  useEffect(() => {
    setCurrentPage(page || 1);
    setCount(null);
    setFailed(false);
  }, [page, bytes]);
  useEffect(() => {
    if (!host.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(180, Math.floor(entry.contentRect.width))));
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return <div className="min-w-0 overflow-auto" ref={host}>
    <Document file={file} onLoadSuccess={({ numPages }) => setCount(numPages)}
      onLoadError={() => setFailed(true)} loading={<p role="status">Opening cited page…</p>}
      error={<p role="alert">The PDF could not be displayed. Download the file to inspect the cited page.</p>}>
      {count !== null && currentPage <= count
        ? <><div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>Page {currentPage} of {count}</p>
            {count > 1 && <div className="flex gap-3">
              <button type="button" disabled={currentPage <= 1} onClick={() => setCurrentPage(value => value - 1)}>Previous page</button>
              <button type="button" disabled={currentPage >= count} onClick={() => setCurrentPage(value => value + 1)}>Next page</button>
            </div>}
          </div><Page pageNumber={currentPage} width={width} renderAnnotationLayer renderTextLayer /></>
        : count !== null && <p role="status">The cited page {currentPage} is not in this file ({count} pages). Download the file to inspect it; the cited location could not be verified.</p>}
    </Document>
    {failed && <p className="mt-2 text-xs text-muted-foreground">No exact location was opened.</p>}
  </div>;
}
