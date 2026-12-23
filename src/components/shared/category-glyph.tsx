import type { ReactNode } from "react";
import type { CategoryIconKey } from "@/lib/category-icon-keys";

export type CategoryGlyphName = CategoryIconKey | "all" | "more";

/** Bagian logam: warna badan yang dipudarkan. */
function Metal({ children }: { children: ReactNode }) {
  return <g opacity={0.45}>{children}</g>;
}

/** Bagian yang bekerja. Satu-satunya tempat warna kuning boleh dipakai. */
function Work({ children }: { children: ReactNode }) {
  return <g className="fill-star">{children}</g>;
}

const GLYPHS: Record<CategoryGlyphName, ReactNode> = {
  drill: (
    <>
      <path
        fillRule="evenodd"
        d="M4 5H17.5A1.5 1.5 0 0 1 19 6.5V14A1.5 1.5 0 0 1 17.5 15.5H13.6L12.2 23H5.6L7 15.5H4A2 2 0 0 1 2 13.5V7A2 2 0 0 1 4 5ZM5.5 8V12.5H7.2V8ZM8.9 8V12.5H10.6V8Z"
      />
      <path d="M4.5 24.2H13.5A1.5 1.5 0 0 1 15 25.7V28.5H3V25.7A1.5 1.5 0 0 1 4.5 24.2Z" />
      <Metal>
        <path d="M20.2 6.2L24 7.8V12.7L20.2 14.3Z" />
        <path d="M14.8 16.7H17.2L16.4 20.5H14.1Z" />
      </Metal>
      <Work>
        <path d="M25.2 8.8H28.8L31.5 10.25L28.8 11.7H25.2Z" />
      </Work>
    </>
  ),
  "rotary-hammer": (
    <>
      <path
        fillRule="evenodd"
        d="M4.5 5H18.5A1.5 1.5 0 0 1 20 6.5V13A1.5 1.5 0 0 1 18.5 14.5H16.5L13.5 20V22A2 2 0 0 1 11.5 24H4.5A2.5 2.5 0 0 1 2 21.5V7.5A2.5 2.5 0 0 1 4.5 5ZM5.3 9.5V20.7H9.5V9.5Z"
      />
      <Metal>
        <path d="M17.8 15.7H21V25A1.6 1.6 0 0 1 17.8 25Z" />
        <path d="M21.2 7H24V12.5H21.2Z" />
        <path d="M24 8.6H27.5V10.9H24Z" />
      </Metal>
      <Work>
        <path d="M28.6 8.3H31.5V11.2H28.6Z" />
        <path d="M27.3 6.7L29.3 2.7L31.3 3.7L29.3 7.2Z" />
        <path d="M27.3 12.8L29.3 16.8L31.3 15.8L29.3 12.3Z" />
      </Work>
    </>
  ),
  disc: (
    <>
      <g transform="rotate(-45 11.5 18.5)">
        <path
          fillRule="evenodd"
          d="M11.5 8.5A10 10 0 0 1 21 15.2H31.5A2 2 0 0 1 33.5 17.2V19.8A2 2 0 0 1 31.5 21.8H21A10 10 0 0 1 11.5 28.5V22A3.5 3.5 0 0 0 11.5 15ZM25 17V20H26.6V17ZM28.2 17V20H29.8V17Z"
        />
        <Metal>
          <path d="M10.5 10A8.6 8.6 0 0 0 10.5 27V22A3.5 3.5 0 0 1 10.5 15Z" />
        </Metal>
      </g>
      <Work>
        <path d="M19.5 27.6L30.5 29.3L30.3 31L19.3 30Z" />
        <path d="M21 24.3L29.5 24.3V26L21 26.6Z" />
        <path d="M22.5 21.4L27 19.6L27.7 21.1L23.3 23.3Z" />
      </Work>
    </>
  ),
  "circle-dashed": (
    <>
      <path
        fillRule="evenodd"
        d="M4 17.8A11 11 0 0 1 13 6.7V4.5A1.5 1.5 0 0 1 14.5 3H26A3 3 0 0 1 29 6V17.8H25.6V7.2A.8.8 0 0 0 24.8 6.4H18.5A11 11 0 0 1 26 17.8ZM15 11.3A3.2 3.2 0 1 0 15 17.7A3.2 3.2 0 1 0 15 11.3Z"
      />
      <Metal>
        <path d="M1.5 18.8H30.5V20.9H1.5Z" />
      </Metal>
      <Work>
        <path d="M22.7 21.8L24.1 23.5L21.1 23.9L21.9 26L18.9 25.4L19 27.6L16.3 26.2L15.8 28.4L13.7 26.2L12.5 28.1L11.1 25.4L9.5 26.9L8.9 23.9L6.9 24.8L7.3 21.8Z" />
      </Work>
    </>
  ),
  ruler: (
    <>
      <path
        fillRule="evenodd"
        d="M3 16.5V8A5 5 0 0 1 8 3H17.5A3.5 3.5 0 0 1 21 6.5V8H26A3 3 0 0 1 29 11V16.5ZM8.5 6.5A1.5 1.5 0 0 0 7 8V10.5H17V8A1.5 1.5 0 0 0 15.5 6.5Z"
      />
      <Metal>
        <path d="M2 17.7H14.5L16.5 20.3H2Z" />
        <path d="M18.5 17.7H30V20.3H20.5Z" />
      </Metal>
      <path
        d="M3 24H24.5A2.9 2.9 0 0 1 24.5 29.8A1.7 1.7 0 0 1 23.3 27"
        className="stroke-star"
        fill="none"
        strokeWidth={2.4}
      />
    </>
  ),
  flame: (
    <>
      <path
        fillRule="evenodd"
        d="M16 2C22.5 2 27 6 27 12V19C27 24 22.5 28 18.5 30H13.5C9.5 28 5 24 5 19V12C5 6 9.5 2 16 2ZM9.5 10A1.5 1.5 0 0 0 8 11.5V18.5A1.5 1.5 0 0 0 9.5 20H22.5A1.5 1.5 0 0 0 24 18.5V11.5A1.5 1.5 0 0 0 22.5 10Z"
      />
      <Metal>
        <path d="M2 11H4V18H2Z" />
        <path d="M28 11H30V18H28Z" />
      </Metal>
      <Work>
        <path d="M16 10.8L17.3 13.7L21.5 15L17.3 16.3L16 19.2L14.7 16.3L10.5 15L14.7 13.7Z" />
      </Work>
    </>
  ),
  gauge: (
    <>
      <path d="M7 15H25A5 5 0 0 1 25 25H7A5 5 0 0 1 7 15Z" />
      <path d="M4.5 4.5H12.5V6.5H4.5ZM4.5 7.6H12.5V9.6H4.5ZM5.5 10.7H11.5V14H5.5Z" />
      <Metal>
        <path d="M7.5 26A2.75 2.75 0 1 0 7.5 31.5A2.75 2.75 0 1 0 7.5 26Z" />
        <path d="M22.5 26H26V30.5H22.5Z" />
        <path d="M20.7 12.5H23.3V14H20.7Z" />
        <path d="M13.5 7.5H16V9.5H13.5Z" />
      </Metal>
      <Work>
        <path
          fillRule="evenodd"
          d="M22 1.5A5.25 5.25 0 1 1 22 12A5.25 5.25 0 1 1 22 1.5ZM24.7 3.7L20.7 6.3A1.2 1.2 0 1 0 22.3 7.8Z"
        />
      </Work>
    </>
  ),
  scissors: (
    <>
      <path
        fillRule="evenodd"
        d="M6 15.5A9.5 9.5 0 0 1 8.5 9.3L3 4.8L5.2 2L12 7.3A9.5 9.5 0 0 1 24.5 12.7L29 16.3V25H25.5V18L23.5 16.5H18A3 3 0 0 0 12 16.5H6Z"
      />
      <path d="M2 26.5H30V29.5H2Z" />
      <Metal>
        <path d="M7 17.6H12.3A3 3 0 0 0 17.7 17.6H23A8.2 8.2 0 0 1 7 17.6Z" />
      </Metal>
      <Work>
        <path d="M1 23.4L8.4 23.6L9.6 25.3H1Z" />
        <path d="M1.2 18.6L6.6 20.9L7.5 22.4L.5 20.2Z" />
        <path d="M2.6 14.2L5.6 17L5.8 19.2L1.4 15.4Z" />
      </Work>
    </>
  ),
  hammer: (
    <>
      <g transform="rotate(-10 10 10)">
        <path d="M4.5 12.5V8C4.5 3.5 8.5 1 16 1.2C13.5 2.6 12.5 4.5 12.5 7V12.5Z" />
        <path d="M3.5 13.6H13.5V17.5H3.5Z" />
        <path d="M20 6.5H30.5A1.5 1.5 0 0 1 32 8V10.5A1.5 1.5 0 0 1 30.5 12H20Z" />
        <Metal>
          <path d="M13.5 7.3H19V11.2H13.5Z" />
        </Metal>
      </g>
      <Work>
        <path d="M5.5 20H14.5V22.3H5.5Z" />
        <path d="M8.7 22.3H11.3V28.5L10 31L8.7 28.5Z" />
      </Work>
    </>
  ),
  wrench: (
    <g transform="translate(15.6 16.4) rotate(45) scale(.88) translate(-16 -15.5)">
      <path
        fillRule="evenodd"
        d="M11.2 -2.5V6.8L16 9.8L20.8 6.8V-2.5A8.5 8.5 0 0 1 19.5 12.8V22.2A6 6 0 1 1 12.5 22.2V12.8A8.5 8.5 0 0 1 11.2 -2.5ZM16 24.3L13.4 25.8V28.8L16 30.3L18.6 28.8V25.8Z"
      />
      <Work>
        <path d="M19.4 5.3L16 7.3L12.6 5.3V1.5L16 -.5L19.4 1.5Z" />
      </Work>
    </g>
  ),
  zap: (
    <>
      <path
        fillRule="evenodd"
        d="M6.5 2.5H25.5A4 4 0 0 1 29.5 6.5V25.5A4 4 0 0 1 25.5 29.5H6.5A4 4 0 0 1 2.5 25.5V6.5A4 4 0 0 1 6.5 2.5ZM16 5.5A10.5 10.5 0 1 0 16 26.5A10.5 10.5 0 1 0 16 5.5Z"
      />
      <path d="M9.4 14A2 2 0 1 1 9.4 18A2 2 0 1 1 9.4 14ZM22.6 14A2 2 0 1 1 22.6 18A2 2 0 1 1 22.6 14Z" />
      <Work>
        <path d="M18.3 7.5L11.8 17.3H15.2L13.7 24.5L20.2 14.7H16.8Z" />
      </Work>
    </>
  ),
  cog: (
    <>
      <path d="M7 9H22V11.8H7ZM7 12.9H22V15.7H7ZM7 16.8H22V19.6H7ZM7 20.7H22V23.5H7Z" />
      <path d="M9.5 3.5H19.5V7.9H9.5Z" />
      <path d="M4 26H25V29H4ZM7.5 23.5H11V26H7.5ZM18 23.5H21.5V26H18Z" />
      <Metal>
        <path d="M5.8 9.5V23H4.5A2.5 2.5 0 0 1 2 20.5V12A2.5 2.5 0 0 1 4.5 9.5Z" />
        <path d="M23.2 9.5H24.5L26.5 12V20.5L24.5 23H23.2Z" />
      </Metal>
      <Work>
        <path d="M27.6 14.3H31.5V18.2H27.6Z" />
      </Work>
    </>
  ),
  plug: (
    <>
      <path d="M17 9H30V13.5A5 5 0 0 1 25 18.5H22A5 5 0 0 1 17 13.5Z" />
      <path
        d="M23.5 18V22.5A6 6 0 0 1 17.5 28.5H10A6.5 6.5 0 1 1 16.5 22"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.8}
      />
      <Metal>
        <path d="M10 19.2A2.8 2.8 0 1 0 10 24.8A2.8 2.8 0 1 0 10 19.2Z" />
      </Metal>
      <Work>
        <path d="M19.3 2H22V7.9H19.3Z" />
        <path d="M25 2H27.7V7.9H25Z" />
      </Work>
    </>
  ),
  fan: (
    <>
      <path
        fillRule="evenodd"
        d="M16 1.5A11.5 11.5 0 1 1 16 24.5A11.5 11.5 0 1 1 16 1.5ZM16 4.1A8.9 8.9 0 1 0 16 21.9A8.9 8.9 0 1 0 16 4.1Z"
      />
      <path d="M14.5 25.5H17.5V28H23V30.5H9V28H14.5Z" />
      <Metal>
        <path d="M14.4 10.3C10.8 8.4 12.2 5 16 5C19.8 5 20.6 8 17.8 10.3Z" />
        <path transform="rotate(120 16 13)" d="M14.4 10.3C10.8 8.4 12.2 5 16 5C19.8 5 20.6 8 17.8 10.3Z" />
        <path transform="rotate(240 16 13)" d="M14.4 10.3C10.8 8.4 12.2 5 16 5C19.8 5 20.6 8 17.8 10.3Z" />
      </Metal>
      <Work>
        <path d="M16 10.7A2.3 2.3 0 1 1 16 15.3A2.3 2.3 0 1 1 16 10.7Z" />
      </Work>
    </>
  ),
  pickaxe: (
    <>
      <g transform="rotate(38 16 16)">
        <path d="M0 13C5 4 11 2.5 13.5 2.5H18.5C21 2.5 27 4 32 13C27 9.5 22 8.5 18.5 8.5H13.5C10 8.5 5 9.5 0 13Z" />
        <Metal>
          <path d="M14.3 9.7H17.7V32H14.3Z" />
        </Metal>
      </g>
      <Work>
        <path d="M22 24.5L26 22.5L30 25.5L31 30.5H20.5Z" />
      </Work>
    </>
  ),
  axe: (
    <>
      <g transform="translate(15.5 16) rotate(32) scale(.82) translate(-15.5 -15.5)">
        <path d="M22.5 3.5V13.5H17C13.5 13.5 11.5 15 10 18V-1C11.5 2 13.5 3.5 17 3.5Z" />
        <Work>
          <path d="M8.8 -2.5V19.5C5.5 14 5.5 3 8.8 -2.5Z" />
        </Work>
        <Metal>
          <path d="M18 -1H21.5V2.4H18ZM18 14.6H21.5V33H18Z" />
        </Metal>
      </g>
    </>
  ),
  folder: (
    <>
      <path
        fillRule="evenodd"
        d="M10 9V6A3 3 0 0 1 13 3H19A3 3 0 0 1 22 6V9H27A3 3 0 0 1 30 12V16.5H2V12A3 3 0 0 1 5 9ZM13 9H19V6H13Z"
      />
      <path d="M2 18H12V21.5H20V18H30V26A2.5 2.5 0 0 1 27.5 28.5H4.5A2.5 2.5 0 0 1 2 26Z" />
      <Work>
        <path d="M13.3 14.5H18.7V20.2H13.3Z" />
      </Work>
    </>
  ),
  all: (
    <>
      <path d="M3 3H14.5V14.5H3Z" />
      <Metal>
        <path d="M23.25 3A5.75 5.75 0 1 1 23.25 14.5A5.75 5.75 0 1 1 23.25 3Z" />
        <path d="M3 17.5H14.5V29H3Z" />
      </Metal>
      <Work>
        <path d="M28.8 26L23.25 29.2L17.7 26V19.6L23.25 16.4L28.8 19.6Z" />
      </Work>
    </>
  ),
  more: (
    <>
      <path d="M9.6 18.1L6 20.2L2.4 18.1V13.9L6 11.8L9.6 13.9Z" />
      <path d="M19.6 18.1L16 20.2L12.4 18.1V13.9L16 11.8L19.6 13.9Z" />
      <Work>
        <path d="M29.6 18.1L26 20.2L22.4 18.1V13.9L26 11.8L29.6 13.9Z" />
      </Work>
    </>
  ),
};

export function CategoryGlyph({ name, className }: { name: CategoryGlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden className={className}>
      {GLYPHS[name]}
    </svg>
  );
}
