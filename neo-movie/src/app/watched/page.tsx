"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { api } from "@/trpc/react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EyeOff } from "lucide-react";
import Pagination from "@/app/_components/Pagination";
import { CardContent } from "@/components/ui/card";
import PosterCard from "@/app/_components/PosterCard";
import Searchbar from "@/app/_components/Searchbar";

const PAGE_SIZE = 12;

export default function WatchedPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const utils = api.useUtils();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/signin");
      return;
    }
  }, [session, status, router]);

  if (status === "loading" || !session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white/80">Chargement...</div>
      </div>
    );
  }

  const watchedQuery = api.watched.list.useQuery();
  const removeMutation = api.watched.remove.useMutation({
    async onMutate(input) {
      await utils.watched.list.cancel();
      const previous = utils.watched.list.getData();
      utils.watched.list.setData(undefined, (old) =>
        old ? old.filter((w) => w.tmdbId !== input.tmdbId) : old,
      );
      return { previous };
    },
    onError(_error, _input, context) {
      if (context?.previous) {
        utils.watched.list.setData(undefined, context.previous);
      }
    },
    onSuccess() {
      utils.watched.list.invalidate();
    },
  });

  const [tab, setTab] = useState<"ALL" | "MOVIE" | "TV">("ALL");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filteredItems = useMemo(() => {
    if (!watchedQuery.data) return [];

    let items = watchedQuery.data;

    if (tab !== "ALL") {
      items = items.filter((item) => item.type === tab);
    }

    if (query.trim()) {
      const lowerQuery = query.toLowerCase();
      items = items.filter(
        (item) =>
          item.title?.toLowerCase().includes(lowerQuery) ||
          false,
      );
    }

    return items;
  }, [watchedQuery.data, tab, query]);

  const total = filteredItems.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const offset = (page - 1) * PAGE_SIZE;
  const pageItems = filteredItems.slice(offset, offset + PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [tab, query]);

  const isLoading = watchedQuery.isLoading || removeMutation.isPending;

  return (
    <div className="min-h-screen pb-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className=" pt-28 relative z-10 container mx-auto flex h-full flex-col justify-center px-4">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          Films et séries visionnées
        </h1>
        <p className="mt-2 text-white/80">
          Retrouve tous les films et séries que tu as déjà vus.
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
              placeholder="Rechercher dans les visionnés..."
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
              Aucun film visionné trouvé.
            </div>
          ) : (
            pageItems.map((w) => {
              const title = w.title ?? "Titre inconnu";
              const route = `/${w.type === "TV" ? "tv" : "movie"}/${w.tmdbId}`;
              return (
                <PosterCard
                  key={w.id}
                  title={title}
                  posterPath={w.posterPath}
                  href={route}
                  typeLabel={w.type === "TV" ? "Série" : "Film"}
                  onRemove={() => removeMutation.mutate({ tmdbId: w.tmdbId })}
                  removeLabel={`Supprimer ${title} des visionnés`}
                  actionIcon={<EyeOff className="h-4 w-4 text-gray-400" />}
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
