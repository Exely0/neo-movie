"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface AuthFormProps {
  type: "signin" | "signup";
}

const AuthForm = ({ type }: AuthFormProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isSignIn = type === "signin";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (isSignIn) {
      const result = await signIn("credentials", { 
        email, 
        password,
        remember: rememberMe.toString(),
        callbackUrl: "/",
        redirect: false
      });
      
      if (result?.error) {
        setError("Email ou mot de passe incorrect");
      } else if (result?.ok) {
        window.location.href = "/";
      }
    } else {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name }),
        });
        
        if (res.ok) {
          const result = await signIn("credentials", { 
            email, 
            password, 
            callbackUrl: "/",
            redirect: false
          });
          
          if (result?.ok) {
            window.location.href = "/";
          } else {
            setError("Erreur lors de la connexion automatique");
          }
        } else {
          const errorData = await res.json().catch(() => ({}));
          if (res.status === 409) {
            setError("Cette adresse email est déjà utilisée");
          } else {
            setError(errorData.error || "Erreur lors de l'inscription");
          }
        }
      } catch (err) {
        setError("Erreur de connexion au serveur");
      }
    }
    
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <span
              aria-hidden
              className="inline-block h-9 w-9 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-emerald-300 shadow-[0_8px_24px_rgba(0,255,255,0.25)]"
            />
            <span className="gradient-text text-2xl font-extrabold tracking-tight">
              NeoMovies
            </span>
          </Link>
        </div>

        <div className="bg-gray-900/50 backdrop-blur-md rounded-lg border border-gray-800 p-8">
          <h1 className="text-2xl font-bold text-white text-center mb-6">
            {isSignIn ? "Se connecter" : "S'inscrire"}
          </h1>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            {!isSignIn && (
              <Input
                type="text"
                placeholder="Nom"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
                required
              />
            )}
            
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
              required
            />
            
            <Input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
              required
            />

            {isSignIn && (
              <div className="flex items-center gap-3">
                <Switch
                  id="remember-me"
                  checked={rememberMe}
                  onCheckedChange={setRememberMe}
                  className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-cyan-500 data-[state=checked]:to-emerald-500 data-[state=unchecked]:bg-gray-800"
                />
                <label
                  htmlFor="remember-me"
                  className="text-sm text-gray-300 cursor-pointer"
                >
                  Se souvenir de moi
                </label>
              </div>
            )}

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-600 hover:to-emerald-600 text-white font-medium"
            >
              {loading ? "..." : (isSignIn ? "Se connecter" : "S'inscrire")}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-400">
            {isSignIn ? (
              <>
                Pas de compte ?{" "}
                <Link href="/signup" className="text-cyan-400 hover:text-cyan-300 underline">
                  S'inscrire
                </Link>
              </>
            ) : (
              <>
                Déjà un compte ?{" "}
                <Link href="/signin" className="text-cyan-400 hover:text-cyan-300 underline">
                  Se connecter
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export { AuthForm };