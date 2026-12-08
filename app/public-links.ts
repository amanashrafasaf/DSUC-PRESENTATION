export const notesPath = '/notes/';
export const pdfPath = '/Sparse_Matrix_and_its_Representations_Using_Arrays.pdf';
export const qrPath = '/presentation-qr.svg';

export function publicWebsite(value = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dsuc-presentation.vercel.app/') {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || !url.hostname.includes('.') ||
        /^(localhost$|(?:\d+\.){3}\d+$|\[)/i.test(url.hostname) || /\.(local|test|invalid|localhost)$/i.test(url.hostname)) return null;
    return new URL('/', url).href;
  } catch {
    return null;
  }
}
