import { useState, type FormEvent } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiLockLine,
  RiShieldCheckLine,
  RiCheckLine,
  RiEyeLine,
  RiEyeOffLine,
  RiBankLine,
  RiNotificationLine,
} from "react-icons/ri";

type TabId = "profile" | "security" | "notifications";

const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: "profile", label: "Profil", icon: <RiUserLine size={16} /> },
  { id: "security", label: "Sécurité", icon: <RiLockLine size={16} /> },
  { id: "notifications", label: "Notifications", icon: <RiNotificationLine size={16} /> },
];

export default function Account() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [saved, setSaved] = useState(false);
  const [showOldPw, setShowOldPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  });

  const [notifs, setNotifs] = useState({
    transactions: true,
    security: true,
    newsletter: false,
    promotions: false,
  });

  const setProfile = (key: string, value: string) =>
    setProfileForm((prev) => ({ ...prev, [key]: value }));

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    updateUser(profileForm);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] pt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-5 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[var(--primary)] flex items-center justify-center text-white text-2xl font-bold font-['Outfit'] shadow-lg shadow-blue-200">
            {user?.avatarInitials}
          </div>
          <div>
            <h1 className="text-2xl font-bold font-['Outfit'] text-[var(--foreground)]">
              {user?.firstName} {user?.lastName}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <RiShieldCheckLine size={14} className="text-[var(--primary)]" />
              <span className="text-sm text-[var(--muted-foreground)]">Compte vérifié · {user?.accountNumber}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-[var(--muted)] p-1 rounded-xl mb-8 w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-white text-[var(--primary)] shadow-sm"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile tab */}
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl border border-[var(--border)] p-7">
                <h2 className="text-lg font-semibold font-['Outfit'] text-[var(--foreground)] mb-6">
                  Informations personnelles
                </h2>
                <form onSubmit={handleProfileSave} className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { key: "firstName", label: "Prénom", icon: <RiUserLine size={15} /> },
                      { key: "lastName", label: "Nom", icon: <RiUserLine size={15} /> },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                          {field.label}
                        </label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
                            {field.icon}
                          </span>
                          <input
                            type="text"
                            value={profileForm[field.key as keyof typeof profileForm]}
                            onChange={(e) => setProfile(field.key, e.target.value)}
                            className="w-full pl-9 pr-4 py-3 bg-[var(--muted)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                      Adresse email
                    </label>
                    <div className="relative">
                      <RiMailLine size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfile("email", e.target.value)}
                        className="w-full pl-9 pr-4 py-3 bg-[var(--muted)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                      Téléphone
                    </label>
                    <div className="relative">
                      <RiPhoneLine size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                      <input
                        type="tel"
                        value={profileForm.phone}
                        onChange={(e) => setProfile("phone", e.target.value)}
                        className="w-full pl-9 pr-4 py-3 bg-[var(--muted)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
                      saved
                        ? "bg-green-500 text-white"
                        : "bg-[var(--primary)] text-white hover:bg-blue-700 shadow-md shadow-blue-200"
                    }`}
                  >
                    {saved ? (
                      <>
                        <RiCheckLine size={16} />
                        Enregistré !
                      </>
                    ) : (
                      "Enregistrer les modifications"
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Account info card */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[var(--border)] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <RiBankLine size={16} className="text-[var(--primary)]" />
                  <h3 className="text-sm font-semibold font-['Outfit'] text-[var(--foreground)]">
                    Informations du compte
                  </h3>
                </div>
                <dl className="space-y-3">
                  {[
                    { label: "ID Compte", value: user?.id },
                    { label: "N° IBAN", value: user?.accountNumber },
                    { label: "Membre depuis", value: user?.createdAt },
                  ].map((item) => (
                    <div key={item.label}>
                      <dt className="text-xs text-[var(--muted-foreground)] mb-0.5">{item.label}</dt>
                      <dd className="text-sm font-medium font-['Outfit'] text-[var(--foreground)] break-all">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="bg-[var(--secondary)] rounded-2xl border border-blue-200/50 p-5">
                <div className="flex items-center gap-2 mb-2">
                  <RiShieldCheckLine size={16} className="text-[var(--primary)]" />
                  <span className="text-sm font-semibold text-[var(--primary)]">Compte vérifié</span>
                </div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                  Votre identité a été vérifiée. Vous bénéficiez de toutes les fonctionnalités Binary.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Security tab */}
        {activeTab === "security" && (
          <div className="max-w-lg">
            <div className="bg-white rounded-2xl border border-[var(--border)] p-7 space-y-6">
              <h2 className="text-lg font-semibold font-['Outfit'] text-[var(--foreground)]">
                Modifier le mot de passe
              </h2>
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Mot de passe actuel
                </label>
                <div className="relative">
                  <RiLockLine size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                  <input
                    type={showOldPw ? "text" : "password"}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-11 py-3 bg-[var(--muted)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                  />
                  <button type="button" onClick={() => setShowOldPw(!showOldPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
                    {showOldPw ? <RiEyeOffLine size={15} /> : <RiEyeLine size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Nouveau mot de passe
                </label>
                <div className="relative">
                  <RiLockLine size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                  <input
                    type={showNewPw ? "text" : "password"}
                    placeholder="Minimum 8 caractères"
                    className="w-full pl-9 pr-11 py-3 bg-[var(--muted)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                  />
                  <button type="button" onClick={() => setShowNewPw(!showNewPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
                    {showNewPw ? <RiEyeOffLine size={15} /> : <RiEyeLine size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Confirmer le nouveau mot de passe
                </label>
                <div className="relative">
                  <RiLockLine size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                  <input
                    type="password"
                    placeholder="Répétez votre mot de passe"
                    className="w-full pl-9 pr-4 py-3 bg-[var(--muted)] border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                  />
                </div>
              </div>
              <button className="bg-[var(--primary)] text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 transition-all text-sm">
                Mettre à jour le mot de passe
              </button>

              <div className="pt-4 border-t border-[var(--border)]">
                <h3 className="text-sm font-semibold font-['Outfit'] text-[var(--foreground)] mb-4">
                  Authentification à deux facteurs
                </h3>
                <div className="flex items-center justify-between p-4 bg-[var(--muted)] rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">2FA par SMS</p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">Envoi d'un code à {user?.phone}</p>
                  </div>
                  <div className="w-11 h-6 bg-[var(--primary)] rounded-full relative cursor-pointer">
                    <div className="absolute right-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Notifications tab */}
        {activeTab === "notifications" && (
          <div className="max-w-lg">
            <div className="bg-white rounded-2xl border border-[var(--border)] p-7 space-y-4">
              <h2 className="text-lg font-semibold font-['Outfit'] text-[var(--foreground)] mb-2">
                Préférences de notifications
              </h2>
              {[
                { key: "transactions", label: "Transactions", desc: "Alertes pour chaque envoi et réception" },
                { key: "security", label: "Sécurité", desc: "Connexions et activités suspectes" },
                { key: "newsletter", label: "Actualités Binary", desc: "Mises à jour et nouveautés de la plateforme" },
                { key: "promotions", label: "Offres & promotions", desc: "Offres spéciales et avantages" },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 rounded-xl hover:bg-[var(--muted)] transition-colors">
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">{item.label}</p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifs((prev) => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                    className={`w-11 h-6 rounded-full relative transition-all ${
                      notifs[item.key as keyof typeof notifs] ? "bg-[var(--primary)]" : "bg-[var(--border)]"
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${
                        notifs[item.key as keyof typeof notifs] ? "right-0.5" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
