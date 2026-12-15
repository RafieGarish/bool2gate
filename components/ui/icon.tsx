import type { SVGProps } from "react";

const paths = {
  brand: "M3 7h5m-5 10h5m0-13h4a8 8 0 0 1 0 16H8zM20 12h2M3 12h5",
  book: "M12 7v14m0-14C9.4 5.1 6.1 4 3 5v14c3.1-1 6.4.1 9 2 2.6-1.9 5.9-3 9-2V5c-3.1-1-6.4.1-9 2Z",
  globe: "M22 12H2m10 10a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0 0c2.2 0 4-4.5 4-10S14.2 2 12 2s-4 4.5-4 10 1.8 10 4 10Z",
  moon: "M21 13.6A9 9 0 0 1 10.4 3 9 9 0 1 0 21 13.6Z",
  sun: "M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
  share: "M12 16V3m-4 4 4-4 4 4M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8",
  link: "M10 13a4 4 0 0 0 6 .6l4-4a4 4 0 0 0-5.7-5.7L12 6m0 12-2.3 2.1a4 4 0 0 1-5.7-5.7l4-4a4 4 0 0 1 6 .6",
  chevron: "m6 9 6 6 6-6",
  terminal: "m5 6 5 6-5 6m8 0h6",
  code: "m8 6-6 6 6 6m8-12 6 6-6 6m-2-14-4 16",
  layers: "m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5M3 16l9 5 9-5",
  trash: "M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3",
  check: "m5 12 4 4 10-10",
  checkCircle: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-14 0 3 3 5-6",
  alert: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-5v6m0 4h.01",
  nodes: "M4 9h4v6H4zM16 3h4v6h-4zm0 12h4v6h-4zM8 12h4m4-6h-2a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2",
  sliders: "M5 4v5m0 4v7m7-16v9m0 4v3m7-16v2m0 4v10M2 9h6m1 8h6m1-11h6",
  minus: "M5 12h14",
  plus: "M12 5v14M5 12h14",
  fit: "M8 4H4v4m12-4h4v4m0 8v4h-4m-8 0H4v-4M9 9h6v6H9z",
  move: "M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3m-9-9-3 3 3 3m12-6 3 3-3 3",
  download: "M12 3v12m-4-4 4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3",
  image: "M3 4h18v16H3zM8 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM3 17l5-5 4 4 4-6 5 6",
  copy: "M8 8h12v12H8zM16 8V4H4v12h4",
  table: "M3 5h18v14H3zM3 10h18M9 10v9m6-9v9M3 14h18",
  steps: "M4 6h2m-2 6h2m-2 6h2m4-12h10m-10 6h10m-10 6h10",
  chip: "M6 6h12v12H6zM10 10h4v4h-4zM9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3",
  arrowLeft: "m12 5-7 7 7 7m-7-7h14",
  arrowRight: "m12 5 7 7-7 7m7-7H5",
  close: "m6 6 12 12M18 6 6 18",
  lock: "M6 10h12v10H6zM9 10V7a3 3 0 1 1 6 0v3m-3 4v2",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d={paths[name]} />
    </svg>
  );
}
