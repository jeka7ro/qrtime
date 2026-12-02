import * as pdfjsLib from 'pdfjs-dist';
import Tesseract from 'tesseract.js';

// Setup worker for PDF.js properly
if (pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
}

/**
 * Extract text from an image or PDF file using client-side OCR
 * @param {File} file - The file to extract text from
 * @param {Function} onProgress - Callback for OCR progress
 */
const OCR_MESSAGES = {
    fr: {
        init: 'Initialisation…',
        config: 'Configuration OCR…',
        scanningImg: 'Analyse de l’image…',
        done: 'Analyse terminée !',
        loadingPdf: 'Chargement du PDF…',
        pdfReady: 'PDF chargé. Préparation OCR…',
        scanPage: (p, t) => `Analyse de la page ${p}/${t}…`,
        unsupported: 'Format de fichier non pris en charge. Image ou PDF requis.'
    },
    nl: {
        init: 'Initialiseren…',
        config: 'OCR configureren…',
        scanningImg: 'Afbeelding scannen…',
        done: 'Scan voltooid!',
        loadingPdf: 'PDF laden…',
        pdfReady: 'PDF gescand. OCR voorbereiden…',
        scanPage: (p, t) => `Pagina ${p}/${t} scannen…`,
        unsupported: 'Niet-ondersteund bestandsformaat. Afbeelding of PDF vereist.'
    },
    en: {
        init: 'Initializing…',
        config: 'Configuring OCR…',
        scanningImg: 'Scanning image…',
        done: 'Scan complete!',
        loadingPdf: 'Loading PDF…',
        pdfReady: 'PDF scanned. Preparing OCR…',
        scanPage: (p, t) => `Scanning page ${p}/${t}…`,
        unsupported: 'Unsupported file format. Must be an image or PDF.'
    }
};

export async function extractTextFromImageOrPdf(file, onProgress) {
    const notify = (stage, pct) => onProgress && onProgress(stage, pct)
    const lang = (typeof document !== 'undefined' && document.documentElement?.lang) || 'fr';
    const M = OCR_MESSAGES[lang] || OCR_MESSAGES.fr;

    try {
        notify(M.init, 5)

        // If it's an image, directly use Tesseract
        if (file.type.startsWith('image/')) {
            notify(M.config, 15)
            const worker = await Tesseract.createWorker('fra+nld+eng')
            notify(M.scanningImg, 30)
            const result = await worker.recognize(file)
            await worker.terminate()
            notify(M.done, 100)
            return { text: result.data.text, imageBlob: file }
        }

        // If it's a PDF
        if (file.type === 'application/pdf') {
            notify(M.loadingPdf, 10)
            
            // Convert File to ArrayBuffer
            const arrayBuffer = await file.arrayBuffer()
            const bytes = new Uint8Array(arrayBuffer)
            
            let pdf
            try {
                pdf = await pdfjsLib.getDocument({ data: bytes }).promise
            } catch (pdfErr) {
                console.error("PDF load error", pdfErr);
                // Fallback: try without worker if CDN fails
                if (pdfjsLib.GlobalWorkerOptions) {
                    pdfjsLib.GlobalWorkerOptions.workerSrc = ''
                }
                pdf = await pdfjsLib.getDocument({ data: bytes }).promise
            }
            
            // Limit to max 2 pages so we don't freeze the browser
            const totalPages = Math.min(pdf.numPages, 2)
            
            notify(M.pdfReady, 15)
            const worker = await Tesseract.createWorker('fra+nld+eng')
            
            let ocrText = ''
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')
            let firstPageBlob = null;

            for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
                notify(M.scanPage(pageNum, totalPages), 15 + ((pageNum - 1) / totalPages) * 75)
                const page = await pdf.getPage(pageNum)
                
                // High res (scale 2.0) is essential for accurate OCR
                const viewport = page.getViewport({ scale: 2.0 })
                canvas.width = viewport.width
                canvas.height = viewport.height

                await page.render({ canvasContext: ctx, viewport }).promise
                const imageData = canvas.toDataURL('image/png')
                
                if (pageNum === 1) {
                    firstPageBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.92))
                }
                
                const result = await worker.recognize(imageData)
                ocrText += result.data.text + '\n'
            }

            await worker.terminate()
            notify(M.done, 100)
            return { text: ocrText, imageBlob: firstPageBlob }
        }

        throw new Error(M.unsupported)
    } catch (err) {
        console.error('[Client OCR] Error:', err)
        throw err
    }
}

/**
 * Crop the face/photo area from a Romanian ID card image (client-side).
 * Romanian ID cards have the photo on the left side (~2% to ~35% width, ~15% to ~85% height).
 * @param {Blob|File} imageBlob - The ID card image
 * @returns {Promise<Blob>} - Cropped face image as JPEG blob
 */
export async function cropFaceFromIdCard(imageBlob) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => {
            try {
                const w = img.naturalWidth
                const h = img.naturalHeight

                // Detect portrait (Adeverință de domiciliu A4 / RO CEI Reader) vs landscape (C.I. Card)
                let x1, y1, x2, y2;
                if (w < h) {
                    // Document portret (ex: Adeverință de domiciliu PDF/Scanare)
                    // Poza se află la mijloc-stânga sub secțiunea 'Document foto'
                    x1 = Math.round(w * 0.06);
                    y1 = Math.round(h * 0.40);
                    x2 = Math.round(w * 0.42);
                    y2 = Math.round(h * 0.74);
                } else {
                    // Document peisaj (Buletin Clasic sau Buletin Nou CEI)
                    // Poza se află în cadranul stâng
                    x1 = Math.round(w * 0.03);
                    y1 = Math.round(h * 0.12);
                    x2 = Math.round(w * 0.34);
                    y2 = Math.round(h * 0.78);
                }

                const cropW = x2 - x1;
                const cropH = y2 - y1;

                const canvas = document.createElement('canvas');
                canvas.width = cropW;
                canvas.height = cropH;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, x1, y1, cropW, cropH, 0, 0, cropW, cropH);

                canvas.toBlob(blob => {
                    if (blob) {
                        console.log('[cropFace] Cropped face:', cropW, 'x', cropH)
                        resolve(blob)
                    } else {
                        reject(new Error('Canvas toBlob failed'))
                    }
                }, 'image/jpeg', 0.92)
            } catch (e) {
                reject(e)
            }
        }
        img.onerror = () => reject(new Error('Failed to load image for face crop'))
        img.src = URL.createObjectURL(imageBlob)
    })
}
