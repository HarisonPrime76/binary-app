import { useState, type FormEvent  } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";

import {
  RiMailLine,
  RiLockLine,
  RiEyeLine,
  RiEyeOffLine,
  RiUserLine,
  RiPhoneLine,
  RiShieldCheckLine,
  RiCheckLine,
} from "react-icons/ri";

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const set = (key: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (form.password.length < 10) {
      setError("Le mot de passe doit contenir au moins 10 caractères.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!form.terms) {
      setError("Veuillez accepter les conditions d'utilisation.");
      return;
    }

    setLoading(true);
    try {
      await signUp(form);
      navigate("/dashboard", {replace : true});
    } catch (err: any) {
      setError(err.message || "Erreur lors de la création du compte.");
    } finally {
      setLoading(false);
    }
  };


  const passwordStrength = (() => {
    const p = form.password;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  })();

  const strengthLabels = ["", "Faible", "Moyen", "Bien", "Fort"];
  const strengthColors = ["", "bg-red-400", "bg-amber-400", "bg-blue-400", "bg-green-500"];

  const fields = [
    { key: "firstName", label: "Prénom", icon: <RiUserLine size={16} />, type: "text", placeholder: "Prénom", half: true },
    { key: "lastName", label: "Nom", icon: <RiUserLine size={16} />, type: "text", placeholder: "Nom", half: true },
    { key: "email", label: "Adresse email", icon: <RiMailLine size={16} />, type: "email", placeholder: "xxxxxx@gmail.com", half: false },
    { key: "phone", label: "Téléphone (optionnel)", icon: <RiPhoneLine size={16} />, type: "tel", placeholder: "+261 xxx xxx xxx", half: false },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-2/5 bg-[var(--primary)] p-12">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            <span className="text-white font-bold font-['Outfit'] text-lg">B</span>
          </div>
          <span className="font-['Outfit'] font-semibold text-white text-xl">Binary</span>
        </Link>
        <div>
          <h2 className="text-3xl font-bold font-['Outfit'] text-white mb-6">Rejoignez Binary aujourd'hui</h2>
          <ul className="space-y-4">
            {[
              "Compte virtuel sécurisé instantané",
              "Transactions sans frais cachés",
              "Protection acheteur incluse",
              "Accessible partout dans le monde",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-blue-100 text-sm">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <RiCheckLine size={12} className="text-white" />
                </div>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-3 text-blue-200 text-sm">
          <RiShieldCheckLine size={16} />
          Données chiffrées · Conforme RGPD
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-20 bg-[var(--background)] overflow-y-auto">
        <div className="w-full max-w-lg">
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary)] flex items-center justify-center">
              <span className="text-white font-bold font-['Outfit'] text-lg">B</span>
            </div>
            <span className="font-['Outfit'] font-semibold text-[var(--foreground)] text-xl">Binary</span>
          </Link>

          <h1 className="text-3xl font-bold font-['Outfit'] text-[var(--foreground)] mb-2">
            Créer un compte
          </h1>
          <p className="text-[var(--muted-foreground)] mb-8">
            Rejoignez Binary et gérez vos finances librement.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {fields
                .filter((f) => f.half)
                .map((field) => (
                  <div key={field.key}>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                      {field.label}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
                        {field.icon}
                      </span>
                      <input
                        type={field.type}
                        value={form[field.key as keyof typeof form] as string}
                        onChange={(e) => set(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className="w-full pl-9 pr-4 py-3 bg-white border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all placeholder:text-[var(--muted-foreground)]"
                      />
                    </div>
                  </div>
                ))}
            </div>

            {fields
              .filter((f) => !f.half)
              .map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                    {field.label}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
                      {field.icon}
                    </span>
                    <input
                      type={field.type}
                      value={form[field.key as keyof typeof form] as string}
                      onChange={(e) => set(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full pl-9 pr-4 py-3 bg-white border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all placeholder:text-[var(--muted-foreground)]"
                    />
                  </div>
                </div>
              ))}

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <RiLockLine size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  placeholder="Minimum 8 caractères"
                  className="w-full pl-9 pr-11 py-3 bg-white border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all placeholder:text-[var(--muted-foreground)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                >
                  {showPassword ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all ${
                          i <= passwordStrength ? strengthColors[passwordStrength] : "bg-[var(--border)]"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Force : <span className="font-medium">{strengthLabels[passwordStrength]}</span>
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <RiLockLine size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => set("confirmPassword", e.target.value)}
                  placeholder="Répétez votre mot de passe"
                  className="w-full pl-9 pr-4 py-3 bg-white border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all placeholder:text-[var(--muted-foreground)]"
                />
              </div>
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.terms}
                onChange={(e) => set("terms", e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[var(--border)] text-[var(--primary)] accent-[var(--primary)]"
              />
              <span className="text-sm text-[var(--muted-foreground)]">
                J'accepte les{" "}
                <a href="#" className="text-[var(--primary)] hover:underline">
                  conditions d'utilisation
                </a>{" "}
                et la{" "}
                <a href="#" className="text-[var(--primary)] hover:underline">
                  politique de confidentialité
                </a>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--primary)] text-white font-semibold py-3.5 rounded-xl hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-blue-200 hover:shadow-lg hover:shadow-blue-300 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Créer mon compte"
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[var(--muted-foreground)] mt-8">
            Déjà un compte ?{" "}
            <Link to="/login" className="text-[var(--primary)] font-medium hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
