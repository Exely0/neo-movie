import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tv, Film } from "lucide-react";

export default function HomeContent() {
  return (
    <>
      <h1 className="z-50 mb-6 max-w-3xl text-center leading-tight font-extrabold text-white">
        <span className="gradient-text block text-3xl sm:text-5xl md:text-6xl">
          NeoMovies
        </span>
        <span className="mt-3 block text-lg font-medium text-neutral-300 sm:text-xl">
          Une constellation de films et séries à portée de main
        </span>
      </h1>

      <div className="z-50 max-w-2xl text-neutral-400 text-center">
        Parcourez notre vaste collection de films et séries, découvrez les
        dernières nouveautés et retrouvez vos classiques préférés.
      </div>

      <div className="z-50 mt-3 flex gap-3 sm:flex-row sm:gap-6">
        <Link href="/movie" aria-label="Voir les films">
          <Button
            variant={"secondary"}
            className="inline-flex cursor-pointer items-center gap-2 hover:scale-110"
            size={"lg"}
          >
            <Film className="h-4 w-4" />
            Voir les films
          </Button>
        </Link>

        <Link href="/tv" aria-label="Voir les séries">
          <Button
            variant={"secondary"}
            className="inline-flex cursor-pointer items-center gap-2 hover:scale-110"
            size={"lg"}
          >
            <Tv className="h-4 w-4" />
            Voir les séries
          </Button>
        </Link>
      </div>
    </>
  );
}
