"use client";

import { forwardRef, type HTMLAttributes } from "react";

export type JimboTapeProps = HTMLAttributes<HTMLDivElement>;

/**
 * Dense grid strip for sampling long PRNG streams. Grid keeps cell wrapping
 * deterministic inside host iframes — no flexbox flow differences.
 */
export const JimboTape = forwardRef<HTMLDivElement, JimboTapeProps>(function JimboTape(
  { className = "", ...rest },
  ref,
) {
  return <div ref={ref} className={["j-tape", className].filter(Boolean).join(" ")} {...rest} />;
});

export interface JimboTapeCellProps {
  value: boolean | number;
  title?: string;
  className?: string;
}

/** One roll in a JimboTape. Boolean streams are pips; numeric streams show digits. */
export function JimboTapeCell({ value, title, className = "" }: JimboTapeCellProps) {
  const hit = typeof value === "boolean" ? value : value !== 0;
  const numeric = typeof value !== "boolean";

  return (
    <span
      title={title}
      className={[
        "j-tape-cell",
        hit ? "j-tape-cell--hit" : "j-tape-cell--miss",
        numeric ? "j-tape-cell--number" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {numeric ? String(value) : null}
    </span>
  );
}
