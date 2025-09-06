import { NextResponse } from "next/server";

const TMDB_BASE = "https://api.themoviedb.org/3";

function normalizeResource(r: string | null | undefined) {
  if (!r) return null;
  const s = String(r).trim().toLowerCase();
  if (["tv", "series", "serie"].includes(s)) return "tv";
  if (["movie", "movies", "film", "films"].includes(s)) return "movie";
  return null;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);

    const action = url.searchParams.get("action");
    const rawType = url.searchParams.get("type");

    const resolved = normalizeResource(rawType) ?? "movie";

    const type = resolved as "movie" | "tv";
    const query = url.searchParams.get("query") ?? "";
    const page = url.searchParams.get("page") ?? "1";
    const genre = url.searchParams.get("genre") ?? "";
    const year = url.searchParams.get("year") ?? "";
    const sort_by = url.searchParams.get("sort_by") ?? "popularity.desc";
    const id = url.searchParams.get("id") ?? "";
    const apiKey = process.env.TMDB_API_KEY;

    if (!action) {
      return NextResponse.json(
        { error: "missing action parameter" },
        { status: 400 },
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: "TMDB_API_KEY not set" },
        { status: 500 },
      );
    }

    let target = "";

    switch (action) {
      case "popular": {
        // /movie/popular or /tv/popular
        target = `${TMDB_BASE}/${type}/popular?api_key=${apiKey}&language=fr-FR&page=${page}`;
        break;
      }

      case "search": {
        // /search/movie or /search/tv
        if (!query) {
          return NextResponse.json(
            { error: "missing query parameter" },
            { status: 400 },
          );
        }
        target = `${TMDB_BASE}/search/${type}?api_key=${apiKey}&language=fr-FR&query=${encodeURIComponent(
          query,
        )}&page=${page}&include_adult=false`;
        break;
      }

      case "genres": {
        const genreKind = type === "tv" ? "tv" : "movie";
        target = `${TMDB_BASE}/genre/${genreKind}/list?api_key=${apiKey}&language=fr-FR`;
        break;
      }

      case "discover": {
        target = `${TMDB_BASE}/discover/${type}?api_key=${apiKey}&language=fr-FR&page=${page}&sort_by=${encodeURIComponent(
          sort_by,
        )}`;
        if (genre) target += `&with_genres=${encodeURIComponent(genre)}`;
        if (year) {
          if (type === "movie") {
            target += `&primary_release_year=${encodeURIComponent(year)}`;
          } else {
            target += `&first_air_date_year=${encodeURIComponent(year)}`;
          }
        }
        break;
      }

      case "details": {
        if (!id) {
          return NextResponse.json(
            { error: "missing id parameter" },
            { status: 400 },
          );
        }
        target = `${TMDB_BASE}/${type}/${encodeURIComponent(id)}?api_key=${apiKey}&language=fr-FR&append_to_response=videos,credits`;
        break;
      }

      default:
        return NextResponse.json({ error: "invalid action" }, { status: 400 });
    }

    const res = await fetch(target);
    if (!res.ok) {
      let body: any;
      try {
        body = await res.json();
      } catch {
        body = await res.text();
      }
      return NextResponse.json({ error: body }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message ?? "unknown error" },
      { status: 500 },
    );
  }
}
