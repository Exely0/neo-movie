// src/app/[resource]/[id]/page.tsx
import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import DetailActions from "@/app/_components/DetailActions";

type Params = { resource: string; id: string };

const TMDB_BASE = "https://api.themoviedb.org/3";

function getTitle(data: any, type: "movie" | "tv") {
  return type === "tv" ? (data.name ?? data.title) : (data.title ?? data.name);
}

function formatRuntime(data: any, type: "movie" | "tv") {
  if (type === "movie") {
    if (data.runtime) {
      const h = Math.floor(data.runtime / 60);
      const m = data.runtime % 60;
      return h > 0 ? `${h}h ${m}m` : `${m}m`;
    }
    return null;
  } else {
    const runtimes: number[] = data.episode_run_time || [];
    if (runtimes.length > 0) {
      return `${runtimes[0]}m / ep.`;
    }
    return null;
  }
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { resource, id } = await params;

  // quick sanity
  if (!id) return notFound();

  const type = resource as "movie" | "tv";
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error("TMDB_API_KEY not configured");
  }
  const detailsUrl = `${TMDB_BASE}/${type}/${encodeURIComponent(id)}?api_key=${apiKey}&language=fr-FR&append_to_response=videos,credits`;
  console.log(detailsUrl);

  let res: Response;
  let data: any = null;

  try {
    res = await fetch(detailsUrl, { cache: "no-store" });
  } catch (err: any) {
    console.error("Fetch to TMDb failed (network)", { detailsUrl, error: err });
    return (
      <main className="min-h-screen bg-black">
        <div className="container mx-auto px-4 py-16 text-white">
          <h2 className="text-xl font-bold">Erreur réseau</h2>
          <p className="mt-3 text-white/80">Impossible de contacter TMDb</p>
          <pre className="mt-4 text-sm text-red-300">
            {String(err?.message ?? err)}
          </pre>
          <Link href="/" scroll={false}>
            <Button className="mt-6" type="button">
              Retour à l'accueil
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  if (!res.ok) {
    let body: any;
    try {
      body = await res.json();
    } catch {
      body = await res.text();
    }

    console.error("TMDb returned non-ok", {
      status: res.status,
      statusText: res.statusText,
      detailsUrl,
      body,
    });

    if (res.status === 404) {
      return notFound();
    }
  }

  try {
    data = await res.json();
  } catch (err) {
    console.error("Failed to parse TMDb JSON", { detailsUrl, error: err });
    return notFound();
  }

  const title = getTitle(data, type);
  const overview = data.overview ?? "";
  const backdrop = data.backdrop_path
    ? `https://image.tmdb.org/t/p/original${data.backdrop_path}`
    : null;
  const poster = data.poster_path
    ? `https://image.tmdb.org/t/p/w500${data.poster_path}`
    : null;
  const vote = data.vote_average ?? null;
  const year =
    (type === "movie" ? data.release_date : data.first_air_date)?.slice?.(
      0,
      4,
    ) ?? "";
  const runtime = formatRuntime(data, type);

  const videos = data.videos?.results ?? [];
  const trailer =
    videos.find((v: any) => v.site === "YouTube" && v.type === "Trailer") ??
    videos[0];
  const trailerUrl =
    trailer && trailer.site === "YouTube"
      ? `https://www.youtube.com/watch?v=${trailer.key}`
      : null;

  const cast = (data.credits?.cast ?? []).slice(0, 6);
  const crew = data.credits?.crew ?? [];
  const directors = crew
    .filter((c: any) => c.job === "Director")
    .map((d: any) => d.name);
  const creators =
    type === "tv"
      ? (data.created_by ?? []).map((c: any) => c.name).filter(Boolean)
      : [];

  const tmdbPage = `https://www.themoviedb.org/${type}/${id}`;

  return (
    <main className="min-h-screen bg-black">
      {/* Hero */}
      <div className="relative h-[60vh] min-h-[320px] w-full">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: backdrop ? `url(${backdrop})` : undefined }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
        <div className="absolute right-6 bottom-6 left-6 max-w-6xl md:bottom-12 md:left-12">
          <div className="flex items-start gap-6">
            {poster ? (
              <div className="hidden sm:block">
                <img
                  src={poster}
                  alt={title}
                  className="w-44 rounded shadow-xl"
                  style={{ maxWidth: 220 }}
                />
              </div>
            ) : null}

            <div className="max-w-4xl">
              <h1 className="text-3xl font-extrabold text-white md:text-5xl">
                {title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-white/90">
                {year && <span className="text-sm">{year}</span>}
                {runtime && <span className="text-sm">{runtime}</span>}
                {vote !== null && (
                  <span className="rounded bg-white/10 px-2 py-1 text-sm font-medium">
                    ⭐ {Number(vote).toFixed(1)}
                  </span>
                )}
                {directors.length > 0 && (
                  <span className="text-sm">
                    • Réalisé par {directors.join(", ")}
                  </span>
                )}
                {creators.length > 0 && (
                  <span className="text-sm">
                    • Créé par {creators.join(", ")}
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <DetailActions
                  resource={type}
                  id={Number(id)}
                  trailerUrl={trailerUrl}
                  tmdbPage={tmdbPage}
                  title={title}
                  posterPath={poster}
                  
                />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-4 left-4 z-50">
          <Link href="/" scroll={false}>
            <Button variant="ghost" className="rounded-full p-2">
              <ArrowLeft className="h-5 w-5 text-white" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card className="border-0 bg-transparent">
              <CardContent>
                <h2 className="text-xl font-bold text-white">Synopsis</h2>
                <p className="mt-3 leading-relaxed text-white/80">
                  {overview || "Pas de description disponible."}
                </p>

                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-white">
                    Acteurs principaux
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {cast.length === 0 ? (
                      <span className="text-white/70">
                        Aucun crédit disponible.
                      </span>
                    ) : (
                      cast.map((c: any) => (
                        <div key={c.cast_id ?? c.credit_id} className="w-36">
                          <div className="text-sm font-medium text-white">
                            {c.name}
                          </div>
                          <div className="text-xs text-white/70">
                            {c.character}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-white">
                    Équipe technique
                  </h3>
                  <div className="mt-2 text-white/80">
                    {directors.length > 0 && (
                      <div>Réalisateur·rice(s) : {directors.join(", ")}</div>
                    )}
                    {crew.length > 0 && (
                      <div className="mt-2">
                        <details className="text-sm text-white/70">
                          <summary className="cursor-pointer">
                            Voir la liste complète des crédits
                          </summary>
                          <ul className="mt-2 list-disc pl-5">
                            {crew.slice(0, 20).map((c: any) => (
                              <li
                                key={c.credit_id}
                                className="text-sm text-white/70"
                              >
                                {c.name} — {c.job}
                              </li>
                            ))}
                          </ul>
                        </details>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
