"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Menu, X, User, Film, Tv, Heart, LogOut, Eye, Crown } from "lucide-react";
import { signIn, signOut, useSession } from "next-auth/react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  const go = (path: string) => {
    setOpen(false);
    router.push(path);
  };

  return (
    <header className="absolute inset-x-0 top-0 z-50 w-full">
      <div className="w-full px-6">
        <div className="flex h-20 items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-3">
              <span
                aria-hidden
                className="inline-block h-9 w-9 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-emerald-300 shadow-[0_8px_24px_rgba(0,255,255,0.25)]"
              />
              <span className="gradient-text text-lg font-extrabold tracking-tight sm:text-2xl md:text-3xl lg:text-4xl">
                NeoMovies
              </span>
            </Link>

            <nav className="ml-8 hidden items-center gap-4 md:flex">
              <Button
                variant="ghost"
                size="lg"
                onClick={() => go("/movie")}
                className="hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white"
              >
                <Film className="h-5 w-5 opacity-90" />
                Films
              </Button>

              <Button
                variant="ghost"
                size="lg"
                onClick={() => go("/tv")}
                className="hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white"
              >
                <Tv className="h-5 w-5 opacity-90" />
                Séries
              </Button>

              <Button
                variant="ghost"
                size="lg"
                onClick={() => go("/subscribe")}
                className="hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white"
              >
                <Crown className="h-5 w-5 opacity-90" />
                Abonnement
              </Button>

              {session && (
                <>
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => go("/favourites")}
                    className="hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white"
                  >
                    <Heart className="h-5 w-5 opacity-90" />
                    Mes favoris
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => go("/watched")}
                    className="hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white"
                  >
                    <Eye className="h-5 w-5 opacity-90" />
                    Visionnés
                  </Button>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden gap-3 md:flex">
              {session ? (
                <>
                  <Button
                    size="lg"
                    variant="ghost"
                    onClick={() => go("/profile")}
                    className="hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white"
                  >
                    <User className="h-4 w-4" />
                    Profil
                  </Button>
                  <Button
                    size="lg"
                    variant="ghost"
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white"
                  >
                    <LogOut className="h-4 w-4" />
                    Se déconnecter
                  </Button>
                </>
              ) : (
                <Button
                  size="lg"
                  variant="ghost"
                  onClick={() => go("/signin")}
                  className="hover:bg-primary inline-flex cursor-pointer items-center gap-2 text-lg font-medium text-white"
                >
                  <User className="h-4 w-4" />
                  Se connecter
                </Button>
              )}
            </div>

            {/* Burger menu */}
            <div className="md:hidden">
              <button
                onClick={() => setOpen((s) => !s)}
                aria-label="Toggle menu"
                className="inline-flex items-center justify-center rounded-md p-2 text-white hover:text-cyan-300"
              >
                {open ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] h-screen w-screen bg-black/90 p-6 backdrop-blur-md min-w-0">
          <div className="mb-8 flex items-center justify-between">
            <span className="text-2xl font-bold text-white text-center">Menu</span>
            <button
              onClick={() => setOpen(false)}
              className="text-white hover:text-cyan-300"
            >
              <X className="h-8 w-8" />
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <Button
              variant="ghost"
              className="justify-start text-lg text-white hover:bg-white/5 hover:text-cyan-300"
              onClick={() => go("/movies")}
            >
              <Film className="mr-3 h-5 w-5" />
              Films
            </Button>

            <Button
              variant="ghost"
              className="justify-start text-lg text-white hover:bg-white/5 hover:text-cyan-300"
              onClick={() => go("/series")}
            >
              <Tv className="mr-3 h-5 w-5" />
              Séries
            </Button>

            <Button
              variant="ghost"
              className="justify-start text-lg text-white hover:bg-white/5 hover:text-cyan-300"
              onClick={() => go("/subscribe")}
            >
              <Crown className="mr-3 h-5 w-5" />
              Abonnement
            </Button>

            {session && (
              <>
                <Button
                  variant="ghost"
                  className="justify-start text-lg text-white hover:bg-white/5 hover:text-cyan-300"
                  onClick={() => go("/favourites")}
                >
                  <Heart className="mr-3 h-5 w-5" />
                  Mes favoris
                </Button>
                
                <Button
                  variant="ghost"
                  className="justify-start text-lg text-white hover:bg-white/5 hover:text-cyan-300"
                  onClick={() => go("/watched")}
                >
                  <Eye className="mr-3 h-5 w-5" />
                  Visionnés
                </Button>
              </>
            )}

            <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-4 [&>button]:w-fit">
              {session ? (
                <>
                  <Button
                    variant="ghost"
                    className="justify-start text-lg text-white hover:bg-white/5 hover:text-cyan-300"
                    onClick={() => go("/profile")}
                  >
                    <User className="mr-2 h-4 w-4" />
                    Profil
                  </Button>
                  <Button
                    variant="ghost"
                    className="justify-start text-lg text-white hover:bg-white/5 hover:text-cyan-300"
                    onClick={() => {
                      setOpen(false);
                      signOut({ callbackUrl: "/" });
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Se déconnecter
                  </Button>
                </>
              ) : (
                <Button
                  variant="ghost"
                  className="justify-start text-lg text-white hover:bg-white/5 hover:text-cyan-300"
                  onClick={() => {
                    setOpen(false);
                    go("/signin");
                  }}
                >
                  <User className="mr-2 h-4 w-4" />
                  Se connecter
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
