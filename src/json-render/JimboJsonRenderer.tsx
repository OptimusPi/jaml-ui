"use client";

import type React from "react";
import { render, type JsonNode } from "./engine.js";
import { balatroRegistry } from "./registry.js";
import { JimboApp } from "../ui/JimboApp.js";

export interface JimboJsonRendererProps {
  /** Zero-dependency JSON UI tree rendered against balatroRegistry */
  spec: JsonNode | null;
  /** Optional container className */
  className?: string;
  /** Optional container style */
  style?: React.CSSProperties;
}

/**
 * Jimbo Generative UI Renderer backed by the built-in zero-dependency engine.
 */
export function JimboJsonRenderer({
  spec,
  className = "",
  style,
}: JimboJsonRendererProps) {
  if (!spec) return null;

  return (
    <JimboApp className={className} style={style}>
      {render(spec, balatroRegistry)}
    </JimboApp>
  );
}
