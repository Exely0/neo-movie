"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { api } from "@/trpc/react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HeartCrack } from "lucide-react";
import Pagination from "@/app/_components/Pagination";
import { CardContent } from "@/components/ui/card";
import PosterCard from "@/app/_components/PosterCard";
import Searchbar from "@/app/_components/Searchbar";

const PAGE_SIZE = 12;

export default function FavouritesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const utils = api.useUtils();

  // Redirect to signin if not authenticated
  useEffect(() => {
    if (status === "loading") return; // Still loading
    if (!session) {
      router.push("/signin");
      return;
    }
  }, [session, status, router]);

  // Show loading while checking auth or redirecting
  if (status === "loading" || !session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white/80">Chargement...</div>
      </div>
    );
  }

  const favQuery = api.favourites.list.useQuery();
  const removeMutation = api.favourites.remove.useMutation({
    async onMutate(input) {
      await utils.favourites.list.cancel();
      const previous = utils.favourites.list.getData();
      utils.favourites.list.setData(undefined, (old) =>
        old ? old.filter((f) => f.tmdbId !== input.tmdbId) : old,
      );
      return { previous };
    },
    onError(_err, _vars, context: any) {
      if (context?.previous) {
        utils.favourites.list.setData(undefined, context.previous);
      }
    },
    onSettled() {
      void utils.favourites.list.invalidate();
    },
  });

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"ALL" | "MOVIE" | "TV">("ALL");
  const [page, setPage] = useState(1);

  const favourites = favQuery.data ?? [];

  const byTab = useMemo(() => {
    if (tab === "ALL") return favourites;
    return favourites.filter((f) => f.type === tab);
  }, [favourites, tab]);

  const filtered = useMemo(() => {
    const t = query.trim().toLowerCase();
    if (!t) return byTab;
    return byTab.filter((f) => (f.title ?? "").toLowerCase().includes(t));
  }, [byTab, query]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  React.useEffect(() => setPage(1), [tab, query]);

  if (favQuery.isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-white/80">Chargement de vos favoris…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className=" pt-28 relative z-10 container mx-auto flex h-full flex-col justify-center px-4">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          Vos favoris
        </h1>
        <p className="mt-2 text-white/80">
          Retrouve tes films et séries préférés.
        </p>
      </div>

      <main className="container mx-auto mt-4 px-4">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Button
              variant={tab === "ALL" ? "default" : "ghost"}
              onClick={() => setTab("ALL")}
              className={`hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white ${tab === "ALL" && "text-black"}`}
            >
              Tous
            </Button>
            <Button
              variant={tab === "MOVIE" ? "default" : "ghost"}
              onClick={() => setTab("MOVIE")}
              className={`hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white ${tab === "MOVIE" && "text-black"}`}
            >
              Films
            </Button>
            <Button
              variant={tab === "TV" ? "default" : "ghost"}
              onClick={() => setTab("TV")}
              className={`hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white ${tab === "TV" && "text-black"}`}
            >
              Séries
            </Button>
          </div>

          <div className="ml-auto flex w-full items-center gap-3 sm:w-auto max-w-md">
            <Searchbar
              placeholder="Rechercher dans les favoris..."
              value={query}
              onQueryChange={(v) => setQuery(v)}
            />
          </div>
        </div>

        {/* counts */}
        <div className="mb-4 flex items-center justify-between">
          <div className="text-sm text-white/70">
            {total} résultat{total > 1 ? "s" : ""} — page {page} / {totalPages}
          </div>
        </div>

        {/* grid of cards styled like ContentClient */}
  <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-6">
          {pageItems.length === 0 ? (
            <div className="col-span-full rounded-lg bg-white/3 p-8 text-center text-white/80">
              Aucun favori trouvé.
            </div>
          ) : (
            pageItems.map((f) => {
              const title = f.title ?? "Titre inconnu";
              const route = `/${f.type === "TV" ? "tv" : "movie"}/${f.tmdbId}`;
              return (
                <PosterCard
                  key={f.id}
                  title={title}
                  posterPath={f.posterPath}
                  href={route}
                  typeLabel={f.type === "TV" ? "Série" : "Film"}
                  onRemove={() => removeMutation.mutate({ tmdbId: f.tmdbId })}
                  removeLabel={`Supprimer ${title} des favoris`}
                  actionIcon={<HeartCrack className="h-4 w-4 text-red-400" />}
                />
              );
            })
          )}
        </div>

  <Pagination currentPage={page} totalPages={totalPages} onChange={setPage} className="mt-6" />
      </main>
    </div>
  );
}
