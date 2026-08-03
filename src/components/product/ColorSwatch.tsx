import type { CSSProperties } from "react";

interface ColorSwatchProps {
  value: string;
  hoverValue: string;
  label: string;
  className?: string;
}

type ColorSwatchStyle = CSSProperties & {
  "--product-swatch": string;
  "--product-swatch-hover": string;
};

/** Presentation-only swatch. All values must come from the shared resolver. */
export default function ColorSwatch({
  value,
  hoverValue,
  label,
  className = "",
}: ColorSwatchProps) {
  const style: ColorSwatchStyle = {
    "--product-swatch": value,
    "--product-swatch-hover": hoverValue,
  };

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      data-color-value={value}
      data-color-hover-value={hoverValue}
      className={`product-color-swatch inline-block rounded-full border border-black/10 ${className}`}
      style={style}
    />
  );
}
