import type { ReactNode } from "react";
const shapes: Record<string, ReactNode> = {
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  bag: (
    <>
      <path d="M5 7h14l1 14H4L5 7Z" />
      <path d="M8 8V6a4 4 0 0 1 8 0v2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="7" r="4" />
      <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  box: (
    <>
      <path d="m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5M12 12v10M7 4.8l10 5.5" />
    </>
  ),
  bolt: (
    <>
      <path d="m14 2-9 12h7l-2 8 9-12h-7l2-8Z" />
    </>
  ),
  compare: (
    <>
      <path d="M7 3v18M17 3v18M3 7h8M13 17h8" />
      <circle cx="7" cy="7" r="2" fill="white" />
      <circle cx="17" cy="17" r="2" fill="white" />
    </>
  ),
  brush: (
    <>
      <path d="m14 3 7 7-10 10-7-7L14 3ZM4 13l-2 9 9-2M10 7l7 7" />
    </>
  ),
};
export function Icon({ name }: { name: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {shapes[name]}
    </svg>
  );
}
