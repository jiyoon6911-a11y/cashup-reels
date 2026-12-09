import {CAMPAIGN_META} from '../data/campaignData';

export interface ExportResult {
  blobUrl: string;
  fileName: string;
  sizeMb: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('파일 데이터를 읽을 수 없습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('파일 변환 중 오류가 발생했습니다.'));
    reader.readAsDataURL(blob);
  });
}

async function resolvePosterDataUrl(thumbnailUrl?: string | null): Promise<string> {
  const target = thumbnailUrl || CAMPAIGN_META.referenceImage;
  if (!target) return '';
  if (target.startsWith('data:')) return target;
  try {
    const res = await fetch(target);
    if (!res.ok) return '';
    const blob = await res.blob();
    return await readBlobAsDataUrl(blob);
  } catch {
    return '';
  }
}

export async function exportSingleHtml(
  videoFile: File | null,
  thumbnailUrl?: string | null,
): Promise<ExportResult> {
  const dataUrl = videoFile ? await readBlobAsDataUrl(videoFile) : '';
  const commaIdx = dataUrl.indexOf(',');
  const videoBase64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
  const mime =
    videoFile?.type && videoFile.type.startsWith('video/')
      ? videoFile.type
      : 'video/mp4';
  const posterDataUrl = await resolvePosterDataUrl(thumbnailUrl);
  const posterAttr = posterDataUrl ? ` poster="${escapeHtml(posterDataUrl)}"` : '';

  const htmlBeforeVideo = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(CAMPAIGN_META.productName)}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background-color: #06080F;
      background-image:
        linear-gradient(to right, rgba(56, 189, 248, 0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(56, 189, 248, 0.04) 1px, transparent 1px);
      background-size: 48px 48px;
      color: #E6ECF8;
      font-family: -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    main {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 36px 24px;
    }
    .video-col { width: 100%; max-width: 390px; }
    .system-window {
      position: relative;
      padding: 10px;
      background: linear-gradient(180deg, rgba(12, 19, 38, 0.92) 0%, rgba(7, 11, 22, 0.96) 100%);
      border: 1px solid rgba(56, 189, 248, 0.22);
      box-shadow: 0 0 0 1px rgba(14, 165, 233, 0.06) inset, 0 24px 60px -15px rgba(2, 6, 23, 0.85);
      border-radius: 16px;
    }
    .corner { position: absolute; width: 16px; height: 16px; pointer-events: none; }
    .corner-tl { top: -1px; left: -1px; border-top: 2px solid #38BDF8; border-left: 2px solid #38BDF8; border-top-left-radius: 16px; }
    .corner-tr { top: -1px; right: -1px; border-top: 2px solid #38BDF8; border-right: 2px solid #38BDF8; border-top-right-radius: 16px; }
    .corner-bl { bottom: -1px; left: -1px; border-bottom: 2px solid #38BDF8; border-left: 2px solid #38BDF8; border-bottom-left-radius: 16px; }
    .corner-br { bottom: -1px; right: -1px; border-bottom: 2px solid #38BDF8; border-right: 2px solid #38BDF8; border-bottom-right-radius: 16px; }
    .video-box {
      position: relative;
      width: 100%;
      aspect-ratio: 9 / 16;
      background: #04060D;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid rgba(30, 41, 59, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .video-box video { width: 100%; height: 100%; object-fit: contain; background: #000; display: block; }
    .video-empty { padding: 24px; text-align: center; color: #94A3B8; font-size: 14px; }
    footer { border-top: 1px solid rgba(30, 41, 59, 0.8); background-color: #05070D; }
    .footer-inner {
      max-width: 960px;
      margin: 0 auto;
      padding: 28px 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      font-size: 12px;
      color: #94A3B8;
    }
    @media (min-width: 640px) {
      .footer-inner { flex-direction: row; align-items: flex-end; justify-content: space-between; }
    }
    .footer-meta { display: flex; flex-direction: column; gap: 6px; line-height: 1.5; }
    .footer-meta p:first-child { color: #CBD5E1; }
    .student { color: #CBD5E1; font-variant-numeric: tabular-nums; }
  </style>
</head>
<body>
  <main>
    <div class="video-col">
      <div class="system-window">
        <span class="corner corner-tl"></span>
        <span class="corner corner-tr"></span>
        <span class="corner corner-bl"></span>
        <span class="corner corner-br"></span>
        <div class="video-box">
          ${
            videoBase64
              ? `<video id="cashup-video" controls playsinline loop preload="auto"${posterAttr}></video>`
              : '<p class="video-empty">영상이 포함되지 않았습니다.</p>'
          }
        </div>
      </div>
    </div>
  </main>

  <footer>
    <div class="footer-inner">
      <div class="footer-meta">
        <p>26-2 게임과 스포테인먼트 콘텐츠</p>
        <p>팀 이벤트 홍보영상 제작</p>
        <p>${escapeHtml(CAMPAIGN_META.collaboration)} · ${escapeHtml(CAMPAIGN_META.productName)}</p>
      </div>
      <p class="student">디지털인문예술전공 20236645 홍지윤</p>
    </div>
  </footer>
  ${
    videoBase64
      ? `<script>(function(){var b="`
      : ''
  }`;

  const htmlScriptTail = videoBase64
    ? `";var s=atob(b),n=s.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=s.charCodeAt(i);var v=document.getElementById("cashup-video");v.src=URL.createObjectURL(new Blob([u],{type:${JSON.stringify(mime)}}));})();</script></body></html>`
    : `</body></html>`;

  const blob = new Blob(
    videoBase64
      ? [htmlBeforeVideo, videoBase64, htmlScriptTail]
      : [htmlBeforeVideo, htmlScriptTail],
    {type: 'text/html;charset=utf-8'},
  );
  const blobUrl = URL.createObjectURL(blob);
  const fileName = 'cashup-reels.html';
  const sizeMb = (blob.size / (1024 * 1024)).toFixed(1);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return {blobUrl, fileName, sizeMb};
}
