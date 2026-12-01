/**
 * Comprime y recorta en cliente una foto elegida desde el móvil/PC a WebP ligero (~40-80 KB)
 * para que funcione al instante en Vercel Serverless sin requerir buckets S3 externos.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 500,
  maxHeight = 620,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Formato de imagen no soportado."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Error al procesar el lienzo de imagen."));
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let webp = canvas.toDataURL("image/webp", quality);
        if (webp.length > 380_000) {
          webp = canvas.toDataURL("image/jpeg", 0.72);
        }
        resolve(webp);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
