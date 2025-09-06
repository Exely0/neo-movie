"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { api } from "@/trpc/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin,
  Crown,
  Calendar,
  CreditCard,
  HelpCircle,
  Edit3,
  Save,
  X,
  Settings,
  CheckCircle,
  AlertCircle
} from "lucide-react";

const profileSchema = z.object({
  name: z.string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom ne peut pas dépasser 50 caractères")
    .optional()
    .or(z.literal("")),
  email: z.string()
    .email("Format d'email invalide (exemple: nom@domaine.com)")
    .optional()
    .or(z.literal("")),
  phone: z.string()
    .regex(
      /^(?:\+33|0)[1-9](?:[0-9]{8})$/,
      "Format de téléphone français invalide. Exemples valides: 0123456789, +33123456789"
    )
    .optional()
    .or(z.literal("")),
  location: z.string()
    .max(100, "La localisation ne peut pas dépasser 100 caractères")
    .optional()
    .or(z.literal("")),
  bio: z.string()
    .max(500, "La biographie ne peut pas dépasser 500 caractères")
    .optional()
    .or(z.literal("")),
});

type ValidationErrors = {
  [key: string]: string;
};

export default function ProfileClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"profile" | "subscription">("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    bio: "",
  });

  const { data: userProfile, refetch: refetchProfile } = api.user.getProfile.useQuery();

  React.useEffect(() => {
    if (userProfile) {
      setFormData({
        name: userProfile.name || "",
        email: userProfile.email || "",
        phone: userProfile.phone || "",
        location: userProfile.location || "",
        bio: userProfile.bio || "",
      });
    }
  }, [userProfile]);

  const { data: currentSubscription, refetch: refetchSubscription } = 
    api.subscription.getCurrentSubscription.useQuery();
    
  const { data: subscriptionHistory } = api.subscription.getHistory.useQuery();

  const updateProfileMutation = api.user.updateProfile.useMutation({
    onSuccess: () => {
      refetchProfile();
      setIsEditing(false);
      setSuccessMessage("Profil mis à jour avec succès !");
      setValidationErrors({});
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      console.error("Profile update error:", error);
      
      if (error.message.includes("email") && error.message.includes("unique")) {
        setValidationErrors({ 
          email: "Cette adresse email est déjà utilisée par un autre compte" 
        });
      } else if (error.message.includes("phone") && error.message.includes("unique")) {
        setValidationErrors({ 
          phone: "Ce numéro de téléphone est déjà utilisé par un autre compte" 
        });
      } else if (error.message.includes("Invalid email format")) {
        setValidationErrors({ 
          email: "Format d'email invalide" 
        });
      } else if (error.message.includes("Invalid phone format")) {
        setValidationErrors({ 
          phone: "Format de téléphone invalide" 
        });
      } else {
        setValidationErrors({ 
          general: `Erreur lors de la mise à jour : ${error.message}` 
        });
      }
    }
  });

  const cancelSubscriptionMutation = api.subscription.cancel.useMutation({
    onSuccess: () => {
      refetchSubscription();
      setSuccessMessage("✅ Abonnement annulé avec succès !");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      setValidationErrors({ 
        subscription: `Erreur lors de l'annulation : ${error.message}` 
      });
    }
  });

  React.useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") return;
  }, [status, router]); 

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Chargement...</div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  const validateField = (fieldName: string, value: string) => {
    if (!value.trim()) return "";
    
    try {
      const fieldSchema = profileSchema.shape[fieldName as keyof typeof profileSchema.shape];
      fieldSchema.parse(value);
      return "";
    } catch (error) {
      if (error instanceof z.ZodError) {
        return error.errors[0]?.message || "Format invalide";
      }
      return "Format invalide";
    }
  };

  const handleSaveProfile = () => {
    setValidationErrors({});
    setSuccessMessage("");

    const dataToSend: any = {};
    
    if (formData.name?.trim()) {
      dataToSend.name = formData.name.trim();
    }
    
    if (formData.email?.trim()) {
      dataToSend.email = formData.email.trim();
    }
    
    if (formData.phone?.trim()) {
      dataToSend.phone = formData.phone.trim();
    }
    
    if (formData.location?.trim()) {
      dataToSend.location = formData.location.trim();
    }
    
    if (formData.bio?.trim()) {
      dataToSend.bio = formData.bio.trim();
    }

    try {
      profileSchema.parse(dataToSend);
      updateProfileMutation.mutate(dataToSend);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors: ValidationErrors = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            errors[err.path[0] as string] = err.message;
          }
        });
        setValidationErrors(errors);
      }
    }
  };

  const handleCancelEdit = () => {
    if (userProfile) {
      setFormData({
        name: userProfile.name || "",
        email: userProfile.email || "",
        phone: userProfile.phone || "",
        location: userProfile.location || "",
        bio: userProfile.bio || "",
      });
    }
    setIsEditing(false);
    setValidationErrors({});
    setSuccessMessage("");
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
      <div className=" mt-28 sm:mt-0 mb-6 container mx-auto px-4 sm:px-6 max-w-4xl">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold gradient-text mb-4">Mon Profil</h1>
          <p className="text-gray-300 text-sm sm:text-base">Gérez vos informations personnelles et votre abonnement</p>
        </div>

        {successMessage && (
          <div className="mb-6 p-4 bg-green-900/30 border border-green-600 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
            <span className="text-green-300 text-sm sm:text-base">{successMessage}</span>
          </div>
        )}

        {validationErrors.general && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-600 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span className="text-red-300 text-sm sm:text-base">{validationErrors.general}</span>
          </div>
        )}

        {validationErrors.subscription && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-600 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span className="text-red-300 text-sm sm:text-base">{validationErrors.subscription}</span>
          </div>
        )}

        {/* Tabs Navigation */}
        <div className="flex justify-center mb-6 sm:mb-8">
          <div className="bg-gray-900/50 backdrop-blur-md rounded-lg p-1 border border-gray-700 w-full max-w-md sm:w-auto">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab("profile")}
                className={`flex-1 sm:flex-none px-3 sm:px-6 py-2 sm:py-3 rounded-md font-medium transition-all text-sm sm:text-base ${
                  activeTab === "profile"
                    ? "bg-gradient-to-r from-cyan-600 to-emerald-600 text-white shadow-lg"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <User className="w-4 h-4 inline mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Informations personnelles</span>
                <span className="sm:hidden">Profil</span>
              </button>
              <button
                onClick={() => setActiveTab("subscription")}
                className={`flex-1 sm:flex-none px-3 sm:px-6 py-2 sm:py-3 rounded-md font-medium transition-all text-sm sm:text-base ${
                  activeTab === "subscription"
                    ? "bg-gradient-to-r from-cyan-600 to-emerald-600 text-white shadow-lg"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Crown className="w-4 h-4 inline mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Abonnement</span>
                <span className="sm:hidden">Abonnement</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/50 backdrop-blur-md rounded-xl border min-h-[600px] border-gray-700 p-4 sm:p-6 md:p-8">
          {activeTab === "profile" && (
            <div className="space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-3">
                  <User className="w-5 h-5 sm:w-6 sm:h-6" />
                  Informations personnelles
                </h2>
                {!isEditing ? (
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="outline"
                    className="bg-blue-600 hover:bg-blue-700 border-blue-600 w-full sm:w-auto"
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Modifier
                  </Button>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={updateProfileMutation.isPending}
                      className="bg-green-600 hover:bg-green-700 w-full sm:w-auto order-1"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {updateProfileMutation.isPending ? "Sauvegarde..." : "Sauvegarder"}
                    </Button>
                    <Button
                      onClick={handleCancelEdit}
                      variant="outline"
                      className="border-gray-600 w-full sm:w-auto order-2"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Annuler
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <User className="w-4 h-4 inline mr-1" />
                    Nom complet
                  </label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (validationErrors.name) {
                        setValidationErrors({ ...validationErrors, name: "" });
                      }
                    }}
                    disabled={!isEditing}
                    className={`bg-gray-800 border-gray-700 text-white ${
                      validationErrors.name ? "border-red-500" : ""
                    }`}
                    placeholder="Votre nom complet"
                  />
                  {validationErrors.name && (
                    <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" />
                    Email
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (validationErrors.email) {
                        setValidationErrors({ ...validationErrors, email: "" });
                      }
                      if (e.target.value.trim()) {
                        const error = validateField("email", e.target.value);
                        if (error) {
                          setValidationErrors({ ...validationErrors, email: error });
                        }
                      }
                    }}
                    disabled={!isEditing}
                    className={`bg-gray-800 border-gray-700 text-white ${
                      validationErrors.email ? "border-red-500" : ""
                    }`}
                    placeholder="votre@email.com"
                  />
                  {validationErrors.email && (
                    <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Phone className="w-4 h-4 inline mr-1" />
                    Téléphone
                  </label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => {
                      setFormData({ ...formData, phone: e.target.value });
                      if (validationErrors.phone) {
                        setValidationErrors({ ...validationErrors, phone: "" });
                      }
                      if (e.target.value.trim()) {
                        const error = validateField("phone", e.target.value);
                        if (error) {
                          setValidationErrors({ ...validationErrors, phone: error });
                        }
                      }
                    }}
                    disabled={!isEditing}
                    className={`bg-gray-800 border-gray-700 text-white ${
                      validationErrors.phone ? "border-red-500" : ""
                    }`}
                    placeholder="0123456789 ou +33123456789"
                  />
                  {validationErrors.phone && (
                    <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.phone}
                    </p>
                  )}
                  <p className="text-gray-500 text-xs mt-1">
                    Formats acceptés: 0123456789, +33123456789
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Localisation
                  </label>
                  <Input
                    type="text"
                    value={formData.location}
                    onChange={(e) => {
                      setFormData({ ...formData, location: e.target.value });
                      if (validationErrors.location) {
                        setValidationErrors({ ...validationErrors, location: "" });
                      }
                    }}
                    disabled={!isEditing}
                    className={`bg-gray-800 border-gray-700 text-white ${
                      validationErrors.location ? "border-red-500" : ""
                    }`}
                    placeholder="Paris, France"
                  />
                  {validationErrors.location && (
                    <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {validationErrors.location}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Settings className="w-4 h-4 inline mr-1" />
                  Biographie
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => {
                    setFormData({ ...formData, bio: e.target.value });
                    if (validationErrors.bio) {
                      setValidationErrors({ ...validationErrors, bio: "" });
                    }
                  }}
                  disabled={!isEditing}
                  className={`w-full px-3 py-2 bg-gray-800 border rounded-md text-white placeholder-gray-400 disabled:opacity-60 resize-none min-h-[100px] ${
                    validationErrors.bio ? "border-red-500" : "border-gray-700"
                  }`}
                  rows={4}
                  placeholder="Parlez-nous un peu de vous..."
                  maxLength={500}
                />
                {validationErrors.bio && (
                  <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {validationErrors.bio}
                  </p>
                )}
                <p className="text-gray-500 text-xs mt-1">
                  {formData.bio.length}/500 caractères
                </p>
              </div>

              <div className="border-t border-gray-700 pt-6">
                <h3 className="text-lg font-medium text-white mb-3">Informations du compte</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Membre depuis :</span>
                    <span className="text-white ml-2">
                      {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Dernière mise à jour :</span>
                    <span className="text-white ml-2">
                      {userProfile?.updatedAt ? new Date(userProfile.updatedAt).toLocaleDateString('fr-FR') : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "subscription" && (
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 sm:gap-3">
                <Crown className="w-5 h-5 sm:w-6 sm:h-6" />
                Gestion des abonnements
              </h2>

              <div className="border border-gray-700 rounded-lg p-4 sm:p-6">
                <h3 className="text-base sm:text-lg font-medium text-white mb-3 sm:mb-4 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
                  Abonnement actuel
                </h3>
                
                {currentSubscription ? (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                      <div className="flex-1">
                        <h4 className="text-lg sm:text-xl font-bold text-white">{currentSubscription.plan.name}</h4>
                        <p className="text-gray-400 text-sm sm:text-base">{currentSubscription.plan.description || "Plan standard"}</p>
                        <p className="text-base sm:text-lg font-semibold text-cyan-400 mt-1">
                          {currentSubscription.plan.price.toFixed(2).replace('.', ',')} €/mois
                        </p>
                      </div>
                      <div className="text-left sm:text-right flex-shrink-0">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${
                          currentSubscription.isActive ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                        }`}>
                          {currentSubscription.isActive ? 'Actif' : 'Annulé'}
                        </span>
                        <p className="text-gray-400 text-xs sm:text-sm mt-1">
                          Depuis le {new Date(currentSubscription.startDate).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>

                    {currentSubscription.isActive && (
                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-4 border-t border-gray-700">
                        <Button
                          onClick={() => {
                            if (confirm("Êtes-vous sûr de vouloir annuler votre abonnement ?")) {
                              cancelSubscriptionMutation.mutate();
                            }
                          }}
                          disabled={cancelSubscriptionMutation.isPending}
                          variant="outline"
                          className="bg-red-600 hover:bg-red-700 border-red-600 w-full sm:w-auto"
                        >
                          Annuler l'abonnement
                        </Button>
                        <Button
                          onClick={() => alert("Contacter le support: support@neomovies.com\nTéléphone: 01 23 45 67 89")}
                          variant="outline"
                          className="bg-blue-600 hover:bg-blue-700 border-blue-600 w-full sm:w-auto"
                        >
                          <HelpCircle className="w-4 h-4 mr-2" />
                          Assistance
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6 sm:py-8">
                    <Crown className="w-12 h-12 sm:w-16 sm:h-16 text-gray-600 mx-auto mb-3 sm:mb-4" />
                    <h4 className="text-lg sm:text-xl text-white mb-2">Aucun abonnement actif</h4>
                    <p className="text-gray-400 mb-4 sm:mb-6 text-sm sm:text-base">Souscrivez à un plan pour profiter de tous nos contenus</p>
                    <Button
                      onClick={() => router.push('/subscribe')}
                      className="bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-700 hover:to-emerald-700 w-full sm:w-auto max-w-xs"
                    >
                      Voir les offres
                    </Button>
                  </div>
                )}
              </div>

              <div className="border border-gray-700 rounded-lg p-4 sm:p-6">
                <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Historique des abonnements
                </h3>
                
                {subscriptionHistory && subscriptionHistory.length > 0 ? (
                  <div className="space-y-3">
                    {subscriptionHistory.map((sub) => (
                      <div key={sub.id} className="flex justify-between items-center p-4 bg-gray-800/50 rounded-lg">
                        <div>
                          <h4 className="font-medium text-white">{sub.plan.name}</h4>
                          <p className="text-sm text-gray-400">
                            Du {new Date(sub.startDate).toLocaleDateString('fr-FR')}
                            {sub.endDate && ` au ${new Date(sub.endDate).toLocaleDateString('fr-FR')}`}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-white">
                            {sub.plan.price.toFixed(2).replace('.', ',')} €/mois
                          </p>
                          <span className={`inline-block px-2 py-1 rounded text-xs ${
                            sub.action === 'SUBSCRIBED' ? 'bg-green-600 text-white' : 
                            sub.action === 'CANCELLED' ? 'bg-red-600 text-white' :
                            'bg-blue-600 text-white'
                          }`}>
                            {sub.action === 'SUBSCRIBED' ? 'Souscrit' : 
                             sub.action === 'CANCELLED' ? 'Annulé' :
                             'Renouvelé'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Aucun historique d'abonnement</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
