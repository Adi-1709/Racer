import React from "react";

export function BracketCorners({ stroke = "currentColor" }: { stroke?: string }) {
  return (
    <>
      <svg className="bracket-corner bracket-corner--tr" viewBox="0 0 10.5 10.5" aria-hidden="true">
        <path d="M0 0.5H10V10.5" fill="none" stroke={stroke} />
      </svg>
      <svg className="bracket-corner bracket-corner--tl" viewBox="0 0 10.5 10.5" aria-hidden="true">
        <path d="M0 0.5H10V10.5" fill="none" stroke={stroke} />
      </svg>
      <svg className="bracket-corner bracket-corner--bl" viewBox="0 0 10.5 10.5" aria-hidden="true">
        <path d="M0 0.5H10V10.5" fill="none" stroke={stroke} />
      </svg>
      <svg className="bracket-corner bracket-corner--br" viewBox="0 0 10.5 10.5" aria-hidden="true">
        <path d="M0 0.5H10V10.5" fill="none" stroke={stroke} />
      </svg>
    </>
  );
}
