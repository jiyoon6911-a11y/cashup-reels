export async function extractBrightThumbnail(videoFile: File): Promise<string | null> {
  const sourceUrl = URL.createObjectURL(videoFile);
  const video = document.createElement('video');
  video.src = sourceUrl;
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';

  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Failed to load video metadata'));
    });

    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 10;
    const width = video.videoWidth || 540;
    const height = video.videoHeight || 960;

    const scale = Math.min(1, 720 / Math.max(width, height));
    const outW = Math.max(2, Math.round(width * scale));
    const outH = Math.max(2, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const candidates = [0.8, 1.8, 3.2, 5.0, duration * 0.2, duration * 0.4, 0.1]
      .map((t) => Math.min(Math.max(0, t), Math.max(0, duration - 0.1)))
      .filter((t, idx, arr) => arr.indexOf(t) === idx);

    let bestDataUrl: string | null = null;
    let bestBrightness = -1;

    for (const time of candidates) {
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked, {once: true});
        video.currentTime = time;
      });

      ctx.drawImage(video, 0, 0, outW, outH);
      const sample = ctx.getImageData(0, 0, Math.min(64, outW), Math.min(64, outH)).data;
      let sum = 0;
      const pixelCount = sample.length / 4;
      for (let i = 0; i < sample.length; i += 4) {
        sum += (sample[i] + sample[i + 1] + sample[i + 2]) / 3;
      }
      const avgBrightness = pixelCount > 0 ? sum / pixelCount : 0;

      if (avgBrightness > bestBrightness) {
        bestBrightness = avgBrightness;
        bestDataUrl = canvas.toDataURL('image/jpeg', 0.86);
      }

      if (avgBrightness >= 26) {
        return bestDataUrl;
      }
    }

    return bestDataUrl;
  } catch {
    return null;
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(sourceUrl);
  }
}

export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('이미지를 읽을 수 없습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('이미지 변환 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });
}
