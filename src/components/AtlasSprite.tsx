import type { CSSProperties } from 'react';

interface AtlasSpriteProps {
  url: string;
  col: number;
  row: number;
  cols: number;
  rows: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Renders one atlas cell scaled to fill the parent (pixel-locked overlays).
 * Uses %-based background-size/position so it tracks the fighter stage size.
 */
export function AtlasSprite({
  url,
  col,
  row,
  cols,
  rows,
  className,
  style,
}: AtlasSpriteProps) {
  const x = cols <= 1 ? 0 : (col / (cols - 1)) * 100;
  const y = rows <= 1 ? 0 : (row / (rows - 1)) * 100;
  return (
    <div
      className={className}
      style={{
        backgroundImage: `url(${url})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${cols * 100}% ${rows * 100}%`,
        backgroundPosition: `${x}% ${y}%`,
        ...style,
      }}
      aria-hidden
    />
  );
}
