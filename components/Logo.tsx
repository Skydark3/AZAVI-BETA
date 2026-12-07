import type { SVGProps } from "react";
import { letrasLogo } from "./logoPaths";

/** Letras del logo AZAVI como trazos, para usar dentro de otro SVG. */
export function LetrasLogo(props: SVGProps<SVGGElement>) {
  return (
    <g {...props}>
      {letrasLogo.map((l, i) => (
        <path key={i} d={l.d} fillRule={l.evenOdd ? "evenodd" : undefined} />
      ))}
    </g>
  );
}

/** Logo AZAVI en un SVG propio. Sin `label` queda oculto para lectores de pantalla. */
export function Logo({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 912 240"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <LetrasLogo fill="currentColor" />
    </svg>
  );
}
