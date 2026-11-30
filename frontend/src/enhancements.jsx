import {saveBlob} from "./exports";
import React, { useState, useRef, useEffect } from "react";
import QRCode from "qrcode";
import jsQR from "jsqr";
export function QRScanner({ onRead }) {
  const video = useRef(),
    stream = useRef(),
    [active, setActive] = useState(false),
    [error, setError] = useState("");
  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setActive(false);
  };
  useEffect(
    () => () => {
      stream.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(() => {
    if (!active) return;
    let cancelled = false,
      id;
    async function scan() {
      const v = video.current;
      if (v?.readyState >= 2) {
        const c = document.createElement("canvas");
        c.width = v.videoWidth;
        c.height = v.videoHeight;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(v, 0, 0);
        const image = ctx.getImageData(0, 0, c.width, c.height);
        const qr = jsQR(image.data, c.width, c.height);
        if (qr) {
          try {
            onRead(qr.data);
            stop();
            return;
          } catch (e) {
            setError(e.message);
          }
        }
      }
      if (!cancelled) id = setTimeout(scan, 250);
    }
    scan();
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [active]);
  return (
    <div className="full-field">
      <button
        type="button"
        className="secondary"
        onClick={async () => {
          setError("");
          try {
            const s = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: "environment" },
            });
            stream.current = s;
            setActive(true);
            setTimeout(() => {
              if (video.current) {
                video.current.srcObject = s;
                video.current.play();
              } else s.getTracks().forEach((t) => t.stop());
            }, 0);
          } catch {
            setError(
              "No se pudo abrir la cámara. Usá HTTPS o localhost y permití el acceso.",
            );
          }
        }}
        disabled={active}
      >
        Escanear QR del material
      </button>
      {active && (
        <>
          <video
            ref={video}
            playsInline
            muted
            style={{ width: "100%", maxHeight: 240 }}
          />
          <button type="button" className="secondary" onClick={stop}>
            Cerrar cámara
          </button>
        </>
      )}
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
export async function downloadQR(material, tenantId) {
  const url = await QRCode.toDataURL(
    JSON.stringify({ sistema: "SIGOCP", tenantId, materialId: material.id }),
    { width: 480, margin: 3 },
  );
  const bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
  saveBlob(new Blob([bytes],{type:'image/png'}),'material-'+material.id+'-QR.png');
}
export async function readInvoice(file, onProgress) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).href;
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  const pdf = await task.promise;
  let text = "";
  let worker;
  try {
    for (let n = 1; n <= Math.min(pdf.numPages, 3); n++) {
      onProgress(`Leyendo página ${n}…`);
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();
      let extracted = content.items
        .map((x) => x.str + (x.hasEOL ? "\n" : " "))
        .join("");
      if (extracted.trim().length < 40) {
        const { createWorker } = await import("tesseract.js");
        worker ??= await createWorker("spa");
        const viewport = page.getViewport({ scale: 1.5 }),
          canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext("2d"), viewport })
          .promise;
        extracted = (await worker.recognize(canvas)).data.text;
      }
      text += extracted + "\n";
    }
  } finally {
    await worker?.terminate();
    await task.destroy();
  }
  const total = [
    ...text.matchAll(
      /(?:importe\s+total|total\s+a\s+pagar|total)\s*[:$]?\s*(?:ARS\s*)?\$?\s*([\d.,]+)/gi,
    ),
  ].at(-1)?.[1];
  const monto = total
    ? total.includes(",")
      ? Number(total.replaceAll(".", "").replace(",", "."))
      : Number(total)
    : undefined;
  const proveedor = text
    .match(/(?:raz[oó]n social|proveedor)\s*:?\s*([^\n]{3,100})/i)?.[1]
    ?.trim();
  return { monto, proveedor, text };
}
