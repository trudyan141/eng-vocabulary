import { NextResponse } from 'next/server';
import path from 'node:path';
import {
  isLoopbackHostname, isSafeInterviewMp3Filename, MAX_INTERVIEW_MP3_BYTES, saveInterviewMp3,
} from '@/lib/interview-mp3-download.server';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isLoopbackHostname(new URL(request.url).hostname)) {
    return NextResponse.json({ error: 'Lưu vào thư mục project chỉ dùng được khi chạy local.' }, { status: 403 });
  }

  const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'audio/mpeg') {
    return NextResponse.json({ error: 'File gửi lên không phải MP3.' }, { status: 415 });
  }

  const filename = request.headers.get('x-interview-mp3-filename') || '';
  if (!isSafeInterviewMp3Filename(filename)) {
    return NextResponse.json({ error: 'Tên file MP3 chưa hợp lệ.' }, { status: 400 });
  }

  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_INTERVIEW_MP3_BYTES) {
    return NextResponse.json({ error: 'File MP3 vượt quá dung lượng cho phép.' }, { status: 413 });
  }

  try {
    const reader = request.body?.getReader();
    if (!reader) return NextResponse.json({ error: 'File MP3 đang trống.' }, { status: 400 });
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_INTERVIEW_MP3_BYTES) {
        await reader.cancel();
        return NextResponse.json({ error: 'File MP3 vượt quá dung lượng cho phép.' }, { status: 413 });
      }
      chunks.push(value);
    }
    const audio = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) { audio.set(chunk, offset); offset += chunk.byteLength; }
    const savedFilename = await saveInterviewMp3(path.join(process.cwd(), 'local-mp3-downloads'), filename, audio);
    return NextResponse.json({ path: `local-mp3-downloads/${savedFilename}` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Chưa lưu được MP3 vào thư mục project.' }, { status: 500 });
  }
}
