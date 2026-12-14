const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_TEXT_CHARS = 12_000;

export interface ParsedDocumentResult {
  title: string;
  text: string;
  sourceType: 'txt' | 'md' | 'pdf' | 'docx';
  truncated: boolean;
}

export async function parseReadAloudFile(file: File): Promise<ParsedDocumentResult> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Tệp vượt quá giới hạn 5 MB. Hãy chọn tệp nhỏ hơn hoặc dán từng đoạn.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const baseTitle = file.name.replace(/\.[^.]+$/, '').trim() || 'Bài đọc mới';

  let rawText = '';
  let sourceType: ParsedDocumentResult['sourceType'] = 'txt';

  if (ext === 'txt' || ext === 'md') {
    sourceType = ext;
    rawText = await file.text();
  } else if (ext === 'docx') {
    sourceType = 'docx';
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer });
    rawText = res.value || '';
  } else if (ext === 'pdf') {
    sourceType = 'pdf';
    const pdfjs = await import('pdfjs-dist');
    if (typeof window !== 'undefined' && pdfjs.GlobalWorkerOptions) {
      pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    }
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    const pages: string[] = [];
    const maxPages = Math.min(pdf.numPages, 25);
    for (let i = 1; i <= maxPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;
      for (const item of content.items) {
        if (!('str' in item)) continue;
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + item.str;
        }
        if (y !== null) lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());
      if (lines.length) pages.push(lines.join('\n'));
    }
    rawText = pages.join('\n\n');
  } else {
    throw new Error('Định dạng chưa hỗ trợ. Chỉ nhận .txt, .md, .pdf hoặc .docx.');
  }

  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized || normalized.length < 10) {
    throw new Error('Không trích xuất được chữ tiếng Anh từ tệp này.');
  }

  const truncated = normalized.length > MAX_TEXT_CHARS;
  const text = truncated ? normalized.slice(0, MAX_TEXT_CHARS) : normalized;

  return {
    title: baseTitle.slice(0, 120),
    text,
    sourceType,
    truncated,
  };
}
