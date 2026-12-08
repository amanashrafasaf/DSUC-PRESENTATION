import QRCode from 'qrcode';
import { rm, writeFile } from 'node:fs/promises';
import { publicWebsite, qrPath } from '../app/public-links.ts';

const file = `public${qrPath}`;
const url = publicWebsite();
if (!url) await rm(file, { force: true });
else await writeFile(file, await QRCode.toString(url, {
  type: 'svg', errorCorrectionLevel: 'M', margin: 4,
  color: { dark: '#1e1b27', light: '#ffffff' },
}));
