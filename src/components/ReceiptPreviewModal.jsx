import { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export default function ReceiptPreviewModal({ receiptId, title = "Official subscription receipt", onClose, onDownload, loadPdf }) {
  const viewerRef = useRef(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      try {
        const bytes = await loadPdf(receiptId);
        const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise;
        if (cancelled || !viewerRef.current) return;
        viewerRef.current.innerHTML = "";
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          const page = await pdf.getPage(pageNumber); const base = page.getViewport({ scale: 1 });
          const scale = Math.min(2.4, Math.max(1, (viewerRef.current.clientWidth - 24) / base.width)); const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas"); canvas.className = "receipt-preview-page"; canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height); viewerRef.current.append(canvas);
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        }
      } catch (requestError) { if (!cancelled) setError(requestError.message || "The receipt could not be displayed."); }
    };
    render(); return () => { cancelled = true; };
  }, [loadPdf, receiptId]);
  return <div className="receipt-preview-overlay" role="dialog" aria-modal="true" aria-label={title}><section className="receipt-preview-modal"><header><div><span className="eyebrow">DOCUMENT PREVIEW</span><h2>{title}</h2></div><button className="icon-button icon-button--outlined" onClick={onClose} aria-label="Close receipt"><X size={18} /></button></header><div className="receipt-preview-viewer" ref={viewerRef}>{error ? <p className="notice notice--error">{error}</p> : <p>Loading receipt…</p>}</div><footer><button className="secondary-button" onClick={onClose}>Close</button><button className="primary-button" onClick={onDownload}><Download size={16} /> Download receipt</button></footer></section></div>;
}
