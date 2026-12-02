import type { ReactNode } from "react";

/**
 * Piktogramy ve stylu orientačního značení: jednotná tloušťka tahu 2.25 na mřížce 24 px,
 * zakulacené konce. Barvu berou z textu (currentColor).
 */
function Svg({ children, className = "size-5" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

type P = { className?: string };

export const ArrowRight = (p: P) => (
  <Svg {...p}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </Svg>
);
export const ArrowLeft = (p: P) => (
  <Svg {...p}>
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </Svg>
);
export const Chevron = (p: P) => (
  <Svg {...p}>
    <path d="M9 5l7 7-7 7" />
  </Svg>
);
/** Krabice – balík k odeslání. */
export const Parcel = (p: P) => (
  <Svg {...p}>
    <path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z" />
    <path d="M3.5 7.5L12 12l8.5-4.5M12 12v9M7.8 5.2l8.4 4.6" />
  </Svg>
);
/** Regál – zásoby. */
export const Shelf = (p: P) => (
  <Svg {...p}>
    <path d="M4 3v18M20 3v18M4 9h16M4 15h16" />
    <path d="M7 6.5h4M13 12.5h4M7 18.5h3" />
  </Svg>
);
export const Alert = (p: P) => (
  <Svg {...p}>
    <path d="M12 3.5L21.5 20h-19z" />
    <path d="M12 10v4.5M12 17.5v.01" />
  </Svg>
);
export const Check = (p: P) => (
  <Svg {...p}>
    <path d="M4.5 12.5l5 5 10-11" />
  </Svg>
);
export const Chart = (p: P) => (
  <Svg {...p}>
    <path d="M4 20h16M7 16v-4M12 16V7M17 16v-7" />
  </Svg>
);
export const Truck = (p: P) => (
  <Svg {...p}>
    <path d="M2.5 6h11v10h-11zM13.5 9.5h4l3.5 3.5V16h-7.5" />
    <circle cx="6.5" cy="17.5" r="1.75" />
    <circle cx="17" cy="17.5" r="1.75" />
  </Svg>
);
export const Plus = (p: P) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);
export const Close = (p: P) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
export const Menu = (p: P) => (
  <Svg {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);

/** Plný trojúhelník trendu – směr nese tvar, ne jen barva. */
export function TrendMark({ up, className = "size-3" }: { up: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={className}>
      <path d={up ? "M6 1.5l5 8.5H1z" : "M6 10.5L1 2h10z"} fill="currentColor" />
    </svg>
  );
}

/** Piktogram v černém čtverci, jak ho nosí orientační cedule. */
export function Pictogram({ children, size = "md" }: { children: ReactNode; size?: "sm" | "md" | "lg" }) {
  const box = { sm: "size-8 [&_svg]:size-5", md: "size-11 [&_svg]:size-6", lg: "size-16 sm:size-20 [&_svg]:size-9 sm:[&_svg]:size-11" }[size];
  return <span className={`inline-grid shrink-0 place-items-center rounded-xs bg-ink text-white ${box}`}>{children}</span>;
}
