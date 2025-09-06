"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { notFound, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Search, ChevronLeft, ChevronRight, Star, List } from "lucide-react";
import PosterCard from "./PosterCard";
import Pagination from "./Pagination";
import Searchbar from "./Searchbar";

type MediaItem = {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  genre_ids?: number[];
};

type Genre = { id: number; name: string };

interface ContentClientProps {
  initialPopular?: MediaItem[];
  initialGenres?: Genre[];
  resource?: "movie" | "tv"; 
}

export default function ContentClient({
  initialPopular = [],
  initialGenres = [],
  resource,
}: ContentClientProps) {
  const pathname = usePathname();

  const MAX_PAGES = 100;

  const activeResource: "movie" | "tv" | null = resource
    ? resource
    : ((pathname?.split("/").filter(Boolean)[0] as "movie" | "tv") ?? null);

  if (!activeResource) {
    return notFound();
  }

  const [popular, setPopular] = useState<MediaItem[]>(initialPopular);
  const [genres, setGenres] = useState<Genre[]>(initialGenres);
  const [query, setQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [year, setYear] = useState<string>("");
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hero, setHero] = useState<MediaItem | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [lastAction, setLastAction] = useState<"discover" | "search">(
    "discover",
  );

  const carouselRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // If we already have initial data for this resource, skip refetch on mount.
    if (popular.length === 0) void fetchPopular();
    if (genres.length === 0) void fetchGenres();
    setQuery("");
    setSelectedGenre(null);
    setYear("");
    setResults([]);
    setCurrentPage(1);
    setLastAction("discover");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeResource]);

  useEffect(() => {
    if (popular.length > 0) {
      const idx = Math.floor(Math.random() * popular.length);
      setHero(popular[idx] ?? null);
      handleSearch();
    }
  }, [popular]);

  async function fetchPopular() {
    try {
      const res = await fetch(
        `/api/tmdb?action=popular&type=${activeResource}&page=1`,
      );
      const data = await res.json();
      setPopular(data.results ?? []);
    } catch (err) {
      console.error("fetchPopular", err);
    }
  }

  async function fetchGenres() {
    try {
      const res = await fetch(`/api/tmdb?action=genres&type=${activeResource}`);
      const data = await res.json();
      setGenres(data.genres ?? []);
    } catch (err) {
      console.error("fetchGenres", err);
    }
  }

  async function discover(opts: {
    genre?: string | null;
    year?: string;
    sort_by?: string;
    page?: number;
  }) {
    setLoading(true);
    try {
      const page = opts.page ?? 1;
      const params = new URLSearchParams();
      params.set("action", "discover");
      params.set("type", activeResource!);
      params.set("page", String(page));
      if (opts.genre && opts.genre !== "all") params.set("genre", opts.genre);
      if (opts.year) params.set("year", opts.year);
      if (opts.sort_by)
        params.set("sort_by", opts.sort_by ?? "popularity.desc");
      const res = await fetch(`/api/tmdb?${params.toString()}`);
      const data = await res.json();
      setResults(data.results ?? []);
      setCurrentPage(data.page ?? page);
  setTotalPages(Math.min(MAX_PAGES, data.total_pages ?? 1));
      setLastAction("discover");
    } catch (err) {
      console.error("discover error", err);
      setResults([]);
      setCurrentPage(1);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }

  async function searchMovies(
    q: string,
    opts?: { year?: string; page?: number },
  ) {
    setLoading(true);
    try {
      const page = opts?.page ?? 1;
      const params = new URLSearchParams();
      params.set("action", "search");
      params.set("type", activeResource!);
      params.set("query", q);
      params.set("page", String(page));
      if (opts?.year) params.set("year", opts.year);
      const res = await fetch(`/api/tmdb?${params.toString()}`);
      const data = await res.json();
      setResults(data.results ?? []);
      setCurrentPage(data.page ?? page);
  setTotalPages(Math.min(MAX_PAGES, data.total_pages ?? 1));
      setLastAction("search");
    } catch (err) {
      console.error("search error", err);
      setResults([]);
      setCurrentPage(1);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setCurrentPage(1);
    if (!query) {
      await discover({ genre: selectedGenre, year, page: 1 });
      return;
    }
    await searchMovies(query, { year, page: 1 });
  }

  function scrollCarousel(dir: "left" | "right") {
    const el = carouselRef.current;
    if (!el) return;
    const w = el.clientWidth;
    el.scrollBy({
      left: dir === "left" ? -w * 0.8 : w * 0.8,
      behavior: "smooth",
    });
  }

  function onSelectGenre(id: string | null) {
    setSelectedGenre(id);
    setCurrentPage(1);
    void discover({ genre: id, year, page: 1 });
  }

  async function goToPage(page: number) {
    if (page < 1) page = 1;
    const cappedTotal = Math.min(totalPages, MAX_PAGES);
    if (page > cappedTotal) page = cappedTotal;
    setCurrentPage(page);
    if (lastAction === "search") {
      await searchMovies(query, { year, page });
    } else {
      await discover({ genre: selectedGenre, year, page });
    }
  }


  const label = activeResource === "tv" ? "Séries" : "Films";

  return (
    <section className="space-y-8">
      {hero && (
        <div
          className="relative h-[65vh] min-h-[320px] w-full bg-black"
          aria-hidden={false}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: hero.backdrop_path
                ? `url(https://image.tmdb.org/t/p/original${hero.backdrop_path})`
                : `linear-gradient(90deg, rgba(0,0,0,0.8), rgba(0,0,0,0.4))`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 max-w-3xl md:right-auto md:bottom-12 md:left-12">
            <h1 className="text-3xl font-extrabold text-white drop-shadow-lg md:text-5xl">
              {activeResource === "tv"
                ? (hero.name ?? hero.title)
                : (hero.title ?? hero.name)}
            </h1>
            <p className="mt-2 line-clamp-2 max-w-xl text-sm text-white/80">
              {hero.overview}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <Link scroll={false} href={`/${activeResource}/${hero.id}`}>
                <Button className="px-5 py-3" variant="default">
                  Voir
                </Button>
              </Link>
              <div className="flex items-center gap-2 text-white/90">
                <Star className="h-5 w-5 text-yellow-400" />
                <span>{hero.vote_average?.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-0 md:px-4 lg:px-8">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Tendances {label}</h2>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                className="hidden md:inline-flex"
                onClick={() => scrollCarousel("left")}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="ghost"
                className="hidden md:inline-flex"
                onClick={() => scrollCarousel("right")}
              >
                <ChevronRight />
              </Button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="relative flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4"
          >
            {popular
              .filter((p) => p.id !== hero?.id)
              .map((m) => {
                const title =
                  activeResource === "tv"
                    ? (m.name ?? m.title)
                    : (m.title ?? m.name);
                const itemHref = `/${activeResource}/${m.id}`;
                return (
                  <Link
                    key={m.id}
                    href={itemHref}
                    scroll={false}
                    aria-label={`Voir la fiche de ${title}`}
                    className="group min-w-[70%] snap-center overflow-hidden rounded-lg shadow-xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:min-w-[40%] lg:min-w-[30%]"
                  >
                    <Card className="border-0 bg-transparent transition-all cursor-pointer">
                      <div className="relative flex h-64 items-end overflow-hidden bg-center md:h-96">
                        <div className="absolute inset-0 h-full w-full overflow-hidden transition-all group-hover:scale-125">
                          <img
                            src={
                              m.backdrop_path
                                ? `https://image.tmdb.org/t/p/w1280${m.backdrop_path}`
                                : "/assets/poster-placeholder.png"
                            }
                            alt={title ?? "Affiche"}
                            className="h-full w-full object-cover transition-transform duration-500 ease-out"
                          />
                        </div>

                        <div className="absolute inset-0 z-50 hidden h-full w-full bg-black/30 group-hover:block" />

                        <div className="relative z-10 w-full bg-gradient-to-t from-black/80 via-transparent p-4">
                          <h3 className="text-xl font-bold text-white md:text-2xl">
                            {title}
                          </h3>
                          <p className="line-clamp-2 text-sm text-white/80">
                            {m.overview}{" "}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <Star className="h-4 w-4 text-yellow-400" />
                            <span className="text-sm text-white">
                              {m.vote_average?.toFixed(1)}
                            </span>
                          </div>
                          <div className="mt-3 text-xs text-white/70 opacity-0 transition-opacity group-hover:opacity-100">
                            Cliquer pour voir les détails →
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
          </div>
        </div>

        {/* Search + filters */}
        <div className="my-8 rounded-lg bg-black/60 py-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSearch();
            }}
            className="flex flex-col items-start gap-3 md:flex-row md:items-center"
          >
            <div className="w-full md:max-w-3xl flex flex-col gap-2 md:flex-row md:items-center">
              <div className="flex-1">
                <label className="sr-only" htmlFor="key-words">Recherche</label>
                <Searchbar
                  onQueryChange={setQuery}
                  placeholder={`Rechercher ${label.toLowerCase()}...`}
                  className=""
                  value={query}
                />
              </div>
              <div className="w-full md:w-32">
                <label className="sr-only" htmlFor="year-filter">Année</label>
                <Searchbar
                  placeholder="Année"
                  value={year}
                  onQueryChange={(v) => {
                    const digits = v.replace(/[^0-9]/g, '').slice(0,4);
                    setYear(digits);
                  }}
                  className="[&>div>div>input]:text-center"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    className="inline-flex h-12 !px-6 cursor-pointer items-center gap-2 rounded-[2px]"
                    type="button"
                  >
                    <List className="h-4 w-4" />
                    <span>
                      {selectedGenre
                        ? (genres.find((g) => String(g.id) === selectedGenre)
                            ?.name ?? "Genre")
                        : "Genre"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-[320px] p-4 bg-gray-800 text-white border border-gray-700 shadow-lg">
                  <DropdownMenuLabel className="mb-2">Genres</DropdownMenuLabel>

                  <div className="grid max-h-64 grid-cols-2 gap-2 overflow-auto pr-2">
                    <Button
                      type="button"
                      variant={"ghost"}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectGenre(null);
                      }}
                      className={`cursor-pointer rounded px-3 py-2 text-left text-sm transition text-white ${selectedGenre === null ? "bg-white/15 font-semibold" : "hover:bg-white/10"}`}
                    >
                      Tous
                    </Button>

                    {genres.map((g) => {
                      const isActive = String(g.id) === selectedGenre;
                      return (
                        <Button
                          type="button"
                          variant={"ghost"}
                          key={g.id}
                          onClick={(e) => {
                            e.preventDefault();
                            onSelectGenre(String(g.id));
                          }}
                          className={`cursor-pointer rounded px-3 py-2 text-sm transition text-white ${isActive ? "bg-white/15 font-semibold" : "hover:bg-white/10"}`}
                        >
                          {g.name}
                        </Button>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="text-xs text-white/80">
                      Filtrer par genre — sélection active :{" "}
                      <span className="font-medium text-white">
                        {selectedGenre
                          ? (genres.find((g) => String(g.id) === selectedGenre)
                              ?.name ?? "—")
                          : "Tous"}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant={"destructive"}
                      size="sm"
                      className="cursor-pointer rounded-[2px] px-3 py-1 text-xs bg-white/10 hover:bg-white/20 text-white"
                      onClick={() => {
                        setSelectedGenre(null);
                        setCurrentPage(1);
                        void discover({ genre: null, year, page: 1 });
                      }}
                    >
                      Réinitialiser
                    </Button>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                type="submit"
                className="flex h-12 w-36 cursor-pointer items-center justify-center gap-2 rounded-[2px]"
              >
                <Search className="h-4 w-4" /> Rechercher
              </Button>

              <Button
                type="button"
                variant={"destructive"}
                className="h-12 w-36 cursor-pointer rounded-[2px]"
                onClick={() => {
                  setQuery("");
                  setSelectedGenre(null);
                  setYear("");
                  setResults(popular.slice(0, 20));
                  setCurrentPage(1);
                  setTotalPages(1);
                  setLastAction("discover");
                }}
              >
                Réinitialiser
              </Button>
            </div>
          </form>
        </div>

        <div>
          <h3 className="mb-4 text-2xl font-semibold text-white">Résultats</h3>
          {loading ? (
            <div className="text-white">Chargement...</div>
          ) : results.length === 0 ? (
            <div className="text-white/70">Aucun résultat.</div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {results.map((item) => {
                  const title =
                    activeResource === "tv"
                      ? (item.name ?? item.title)
                      : (item.title ?? item.name);
                  return (
                    <PosterCard
                      key={item.id}
                      title={title ?? "Titre"}
                      posterPath={item.poster_path}
                      href={`/${activeResource}/${item.id}`}
                      voteAverage={item.vote_average}
                      typeLabel={activeResource === "tv" ? "Série" : "Film"}
                    />
                  );
                })}
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onChange={goToPage}
                className="mt-6"
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
