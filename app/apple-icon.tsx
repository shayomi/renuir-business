import { ImageResponse } from 'next/og';
import { RenuirAppIcon } from '@/lib/brand-mark';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

// iOS rounds the corners itself, so the icon fills the square.
export default function AppleIcon() {
  return new ImageResponse(<RenuirAppIcon size={180} />, { ...size });
}
