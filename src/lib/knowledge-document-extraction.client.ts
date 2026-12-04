// Client-only document text extraction; the originals remain in private storage.

// Extract plain TXT text without loading a parser library.
export async function extractKnowledgeDocumentText(
  file: File,
  onProgress: (progress: number) => void = () => {},
): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (extension === "txt") {
    onProgress(30);
    const text = await file.text();
    onProgress(100);
    return text;
  }

  // Load Mammoth only after an administrator selects a DOCX file in the browser.
  if (extension === "docx") {
    onProgress(20);
    const mammothModule = await import("mammoth/mammoth.browser.js");
    const result = await mammothModule.default.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    onProgress(100);
    return result.value;
  }

  // Load PDF.js and its worker on demand so the main app and server bundles stay browser-safe.
  if (extension === "pdf") {
    const [pdfjs, workerAsset] = await Promise.all([
      import("pdfjs-dist"),
      import("pdfjs-dist/build/pdf.worker.mjs?url"),
    ]);
    pdfjs.GlobalWorkerOptions.workerSrc = workerAsset.default;
    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pageTexts: string[] = [];

    try {
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item) => ("str" in item && typeof item.str === "string" ? item.str : ""))
          .filter(Boolean)
          .join(" ");
        if (pageText) pageTexts.push(pageText);
        onProgress(Math.round((pageNumber / pdf.numPages) * 100));
      }
    } finally {
      await pdf.destroy();
    }

    return pageTexts.join("\n");
  }

  throw new Error("Choose a PDF, DOCX, or TXT file.");
}