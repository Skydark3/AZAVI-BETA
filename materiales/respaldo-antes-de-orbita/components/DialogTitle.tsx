import type { ReactNode } from "react";
// Exactly one visible title is mounted for the current dialog screen.
export function DialogTitle({ children }: { children: ReactNode }) {
  return (
    <h2 id="demo-dialog-title" tabIndex={-1}>
      {children}
    </h2>
  );
}
