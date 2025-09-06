"use client";
import React from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface PosterCardProps {
  title: string;
  posterPath?: string | null;
  href?: string;
  voteAverage?: number | null;
  typeLabel?: string;
  className?: string;
  onRemove?: () => void; 
  removeLabel?: string;
  actionIcon?: React.ReactNode;
  children?: React.ReactNode; 
}

export function PosterCard({
  title,
  posterPath,
  href,
  voteAverage,
  typeLabel,
  className,
  onRemove,
  removeLabel = "Retirer",
  actionIcon,
  children,
}: PosterCardProps) {
  const Wrapper: React.ElementType = href ? Link : "div";
  const wrapperProps: any = href
    ? { href, scroll: false, "aria-label": `Voir la fiche de ${title}` }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      className={cn(
        "group relative block overflow-hidden rounded-lg bg-white/5 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white transition",
        className,
      )}
    >
      <div className="relative w-full aspect-[2/3] overflow-hidden">
        {posterPath ? (
          <img
            src={`https://image.tmdb.org/t/p/w500${posterPath}`}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-neutral-800 text-xs text-white/60">
            Pas d'image
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-3 pt-10">
          <h4 className="line-clamp-2 text-sm font-semibold text-white drop-shadow">
            {title}
          </h4>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/80">
            {typeof voteAverage === "number" && !Number.isNaN(voteAverage) && (
              <span className="flex items-center gap-1">
                <Star className="h-3 w-3 text-yellow-400" />
                {voteAverage.toFixed(1)}
              </span>
            )}
            {typeLabel && (
              <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white/80">
                {typeLabel}
              </span>
            )}
            {children}
          </div>
        </div>
        {onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onRemove();
            }}
            aria-label={removeLabel}
            className="absolute top-2 right-2 z-20 rounded-full bg-black/60 p-2 text-white opacity-0 transition-opacity hover:bg-black/80 group-hover:opacity-100"
          >
            {actionIcon ?? <span className="text-xs">×</span>}
          </button>
        )}
      </div>
    </Wrapper>
  );
}

export default PosterCard;
