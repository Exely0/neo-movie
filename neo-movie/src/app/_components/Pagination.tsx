"use client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import React from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
  windowSize?: number;
  disabled?: boolean;
}

export function Pagination({
  currentPage,
  totalPages,
  onChange,
  className,
  windowSize = 5,
  disabled = false,
}: PaginationProps) {
  totalPages = Math.max(1, totalPages);
  if (totalPages <= 1) return null;

  const cappedWindow = Math.max(1, windowSize);
  const half = Math.floor(cappedWindow / 2);
  let start = Math.max(1, currentPage - half);
  let end = Math.min(totalPages, currentPage + half);
  if (end - start + 1 < cappedWindow) {
    if (start === 1) end = Math.min(totalPages, start + cappedWindow - 1);
    else if (end === totalPages) start = Math.max(1, end - cappedWindow + 1);
  }

  const pages: number[] = [];
  for (let p = start; p <= end; p++) pages.push(p);

  const go = (p: number) => {
    if (disabled) return;
    const safe = Math.min(Math.max(1, p), totalPages);
    if (safe !== currentPage) onChange(safe);
  };

  return (
    <div className={cn("flex items-center justify-center gap-3", className)} aria-label="Pagination" role="navigation">
      <Button variant="ghost" size="sm" disabled={disabled || currentPage === 1} onClick={() => go(1)} aria-label="Première page" className=" text-white">
        {"<<"}
      </Button>
      <Button variant="ghost" size="sm" disabled={disabled || currentPage === 1} onClick={() => go(currentPage - 1)} aria-label="Page précédente" className=" text-white">
        {"<"}
      </Button>

      <div className="flex items-center gap-1">
        {start > 1 && (
          <>
            <Button variant="ghost" size="sm" onClick={() => go(1)} className={1 === currentPage ? "text-black" : "text-white"} aria-label="Aller à la page 1">
              1
            </Button>
            {start > 2 && <span className="px-1 text-sm text-white">…</span>}
          </>
        )}
        {pages.map((p) => (
          <Button
            key={p}
            variant={p === currentPage ? "default" : "ghost"}
            size="sm"
            onClick={() => go(p)}
            aria-current={p === currentPage ? "page" : undefined}
            className={p === currentPage ? "text-black" : "text-white"}
            aria-label={`Aller à la page ${p}`}
          >
            {p}
          </Button>
        ))}
        {end < totalPages && (
          <>
            {end < totalPages - 1 && <span className="px-1 text-sm text-white">…</span>}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => go(totalPages)}
              aria-label={`Aller à la page ${totalPages}`}
            className={totalPages === currentPage ? "text-black" : "text-white"}
            >
              {totalPages}
            </Button>
          </>
        )}
      </div>

      <Button
        variant="ghost"
        size="sm"
        disabled={disabled || currentPage === totalPages}
        onClick={() => go(currentPage + 1)}
        aria-label="Page suivante"
        className=" text-white"
      >
        {">"}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={disabled || currentPage === totalPages}
        onClick={() => go(totalPages)}
        aria-label="Dernière page"
        className=" text-white"
      >
        {">>"}
      </Button>
    </div>
  );
}

export default Pagination;
