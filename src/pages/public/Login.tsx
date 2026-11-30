import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { RiMailLine, RiLockLine, RiEyeLine, RiEyeOffLine, RiShieldCheckLine } from "react-icons/ri";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

     const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);

    if (ok) {
      navigate("/dashboard",{replace : true});
    } else {
      setError("Identifiants incorrects ou serveur inaccessible.");
    }
  };


  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-[var(--primary)] p-12">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            <span className="text-white font-bold font-['Outfit'] text-lg">B</span>
          </div>
          <span className="font-['Outfit'] font-semibold text-white text-xl">Binary</span>
        </Link>
        <div>
          <blockquote className="text-3xl font-semibold font-['Outfit'] text-white leading-snug mb-4">
            "Gérez votre argent avec une plateforme conçue pour le futur."
          </blockquote>
          <p className="text-blue-200 text-sm">Binary · Plateforme e-money sécurisée</p>
        </div>
        <div className="flex items-center gap-3 text-blue-200 text-sm">
          <RiShieldCheckLine size={16} />
          Chiffrement bancaire 256-bit SSL
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-20 bg-[var(--background)]">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary)] flex items-center justify-center">
              <span className="text-white font-bold font-['Outfit'] text-lg">B</span>
            </div>
            <span className="font-['Outfit'] font-semibold text-[var(--foreground)] text-xl">Binary</span>
          </Link>

          <h1 className="text-3xl font-bold font-['Outfit'] text-[var(--foreground)] mb-2">
            Bon retour !
          </h1>
          <p className="text-[var(--muted-foreground)] mb-8">
            Connectez-vous à votre compte Binary.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Adresse email
              </label>
              <div className="relative">
                <RiMailLine
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@exemple.com"
                  className="w-full pl-10 pr-4 py-3 bg-white border border-[var(--border)] rounded-xl text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-[var(--foreground)]">
                  Mot de passe
                </label>
                <a href="#" className="text-sm text-[var(--primary)] hover:underline">
                  Mot de passe oublié ?
                </a>
              </div>
              <div className="relative">
                <RiLockLine
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-3 bg-white border border-[var(--border)] rounded-xl text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                >
                  {showPassword ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--primary)] text-white font-semibold py-3.5 rounded-xl hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-blue-200 hover:shadow-lg hover:shadow-blue-300 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Se connecter"
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[var(--muted-foreground)] mt-8">
            Pas encore de compte ?{" "}
            <Link to="/register" className="text-[var(--primary)] font-medium hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
