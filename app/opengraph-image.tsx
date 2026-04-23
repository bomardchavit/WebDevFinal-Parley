// TODO: M5 - polished OG image for social sharing
import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Parley — AI co-pilot for legal negotiations';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#0D1117',
          color: '#F4EFE6',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 128,
          fontFamily: 'serif',
        }}
      >
        Parley
      </div>
    ),
    { ...size }
  );
}
