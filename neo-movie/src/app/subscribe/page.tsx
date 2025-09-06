"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { api } from "@/trpc/react";
import { Button } from "@/components/ui/button";
import { Check, Crown } from "lucide-react";

const getPlanDisplayData = (plan: any) => {
  const displayMap: Record<string, any> = {
    essentiel: {
      features: [
        "Qualité vidéo : Bonne (480p)",
        "1 écran simultané", 
        "Téléchargement sur 1 appareil",
        "Accès à tout le catalogue",
      ],
      color: "bg-gray-700",
      highlight: false,
    },
    standard: {
      features: [
        "Qualité vidéo : Très bonne (1080p)",
        "2 écrans simultanés",
        "Téléchargement sur 2 appareils", 
        "Accès à tout le catalogue",
        "Sans publicité",
      ],
      color: "bg-gradient-to-r from-blue-600 to-blue-700", 
      highlight: true,
    },
    premium: {
      features: [
        "Qualité vidéo : Excellente (4K + HDR)",
        "4 écrans simultanés",
        "Téléchargement sur 6 appareils",
        "Accès à tout le catalogue", 
        "Sans publicité",
        "Audio spatial",
      ],
      color: "bg-gradient-to-r from-purple-600 to-pink-600",
      highlight: false,
    },
  };

  const displayData = displayMap[plan.id] || displayMap.essentiel;
  
  return {
    ...plan,
    priceDisplay: `${plan.price.toFixed(2).replace('.', ',')} €/mois`,
    ...displayData,
  };
};

interface PricingCardProps {
  plan: any;
  onSubscribe: (planId: string) => void;
  isLoading: boolean;
  currentPlan?: string;
  localCurrentPlan?: string | null;
}

function PricingCard({ plan, onSubscribe, isLoading, currentPlan, localCurrentPlan }: PricingCardProps) {
  const isCurrentPlan = localCurrentPlan === plan.id || currentPlan === plan.id;
  
  return (
    <div
      className={`relative flex flex-col p-8 bg-gray-900/50 backdrop-blur-md rounded-xl border ${
        plan.highlight ? "border-blue-500 scale-105 shadow-xl shadow-blue-500/20" : "border-gray-700"
      } ${isCurrentPlan ? "ring-2 ring-green-500" : ""}`}
    >
      {plan.highlight && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">
            <Crown className="h-4 w-4" />
            Plus populaire
          </span>
        </div>
      )}

      {isCurrentPlan && (
        <div className="absolute -top-4 right-4">
          <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
            Actuel
          </span>
        </div>
      )}

      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
        <div className="mb-4">
          <span className="text-4xl font-extrabold text-white">{plan.priceDisplay}</span>
        </div>
        <p className="text-gray-400">{plan.description}</p>
      </div>

      <ul className="space-y-4 mb-8 flex-grow">
        {plan.features.map((feature: string, index: number) => (
          <li key={index} className="flex items-start gap-3">
            <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
            <span className="text-gray-300">{feature}</span>
          </li>
        ))}
      </ul>

      <Button
        onClick={() => onSubscribe(plan.id)}
        disabled={isLoading || isCurrentPlan}
        className={`w-full py-3 text-lg font-medium ${
          plan.highlight
            ? "bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-700 hover:to-emerald-700 text-white"
            : "bg-blue-600 hover:bg-blue-700 text-white"
        }`}
      >
        {isCurrentPlan ? "Plan actuel" : isLoading ? "..." : "Choisir ce plan"}
      </Button>
    </div>
  );
}

export default function SubscribePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [localCurrentPlan, setLocalCurrentPlan] = useState<string | null>(null);

  const { data: plans = [], isLoading: plansLoading } = api.subscription.getPlans.useQuery();
  
  const subscriptionMutation = api.subscription.subscribe.useMutation({
    onSuccess: (data) => {
      setLocalCurrentPlan(data.planId);
      alert("Abonnement souscrit avec succès !");
      refetchCurrentSubscription();
    },
    onError: (error) => {
      alert("Erreur lors de la souscription : " + error.message);
    },
  });

  const { data: currentSubscription, refetch: refetchCurrentSubscription } = api.subscription.getCurrentSubscription.useQuery(
    undefined,
    { enabled: !!session }
  );

  const handleSubscribe = (planId: string) => {
    if (!session) {
      router.push("/signup");
      return;
    }

    subscriptionMutation.mutate({ planId });
  };

  if (status === "loading" || plansLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Chargement...</div>
      </div>
    );
  }

  return (
    <>
      <div className="relative min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="mt-28 sm:mt-0 mb-6 container mx-auto px-6">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-extrabold gradient-text mb-6">
              Choisissez votre plan
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Profitez de milliers de films et séries en streaming. 
              Annulez à tout moment.
            </p>
            {!session && (
              <p className="text-cyan-400 mt-4 font-medium">
                Connectez-vous ou créez un compte pour souscrire
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((dbPlan) => {
              const plan = getPlanDisplayData(dbPlan);
              return (
                <PricingCard
                  key={plan.id}
                  plan={plan}
                  onSubscribe={handleSubscribe}
                  isLoading={subscriptionMutation.isPending}
                  currentPlan={currentSubscription?.plan?.id}
                  localCurrentPlan={localCurrentPlan}
                />
              );
            })}
          </div>

          <div className="text-center mt-16 text-gray-400">
            <p className="mb-4">
              ✨ Tous les plans incluent un accès complet au catalogue
            </p>
            <p>
              🔒 Annulation facile • Sans engagement • Support client 24/7
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
