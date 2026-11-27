import { ImageResponse } from 'next/og';
import { RenuirAppIcon } from '@/lib/brand-mark';

export const size = { width: 512, height: 512 };
export const contentType = 'image/png';

// The real Renuir mark on the brand blue, matching the store app icon.
export default function Icon() {
  return new ImageResponse(<RenuirAppIcon size={512} radius={112} />, { ...size });
}
