import { Link } from "react-router";
import {
  RiShieldCheckLine,
  RiExchangeLine,
  RiGlobalLine,
  RiSmartphoneLine,
  RiArrowRightLine,
  RiCheckLine,
  RiStarFill,
  RiSendPlaneLine,
  RiBankLine,
} from "react-icons/ri";


const features = [
  {
    icon: <RiSendPlaneLine size={28} />,
    title: "Envoi instantané",
    description:
      "Transférez de l'argent à n'importe qui en quelques secondes, où qu'ils soient dans le monde.",
  },
  {
    icon: <RiShieldCheckLine size={28} />,
    title: "Sécurité avancée",
    description:
      "Vos fonds et données personnelles sont protégés par un chiffrement de niveau bancaire.",
  },
  {
    icon: <RiBankLine size={28} />,
    title: "Compte virtuel",
    description:
      "Gérez votre solde, consultez vos transactions et contrôlez vos finances en temps réel.",
  },
  {
    icon: <RiExchangeLine size={28} />,
    title: "Multi-devises",
    description:
      "Envoyez et recevez des paiements dans plusieurs devises avec des taux compétitifs.",
  },
  {
    icon: <RiGlobalLine size={28} />,
    title: "Portée mondiale",
    description:
      "Binary est disponible dans plus de 180 pays pour des transactions sans frontières.",
  },
  {
    icon: <RiSmartphoneLine size={28} />,
    title: "Accessible partout",
    description:
      "Accédez à votre compte depuis n'importe quel appareil, à tout moment.",
  },
];

const testimonials = [
  {
    name: "Marie Chen",
    role: "Entrepreneur",
    text: "Binary a transformé la façon dont je gère mes paiements professionnels. Simple, rapide et fiable.",
    rating: 4,
  },
  {
    name: "Thomas Okafor",
    role: "Freelance Designer",
    text: "Je reçois des paiements internationaux sans frais cachés. L'interface est vraiment intuitive.",
    rating: 5,
  },
  {
    name: "Sophie Martin",
    role: "Directrice Marketing",
    text: "La meilleure plateforme de paiement que j'ai utilisée. Le tableau de bord est exceptionnel.",
    rating: 5,
  },
];

const plans = [
  {
    name: "Gratuit",
    price: "0€",
    period: "/mois",
    features: [
      "Compte virtuel inclus",
      "Envoi jusqu'à 1 000€/mois",
      "Transactions instantanées",
      "Support par email",
    ],
    cta: "Commencer gratuitement",
    highlight: false,
  },
  {
    name: "Pro",
    price: "9,99€",
    period: "/mois",
    features: [
      "Tout le plan gratuit",
      "Envoi illimité",
      "Transferts internationaux prioritaires",
      "Support 24/7",
      "Rapports avancés",
    ],
    cta: "Essai 30 jours",
    highlight: true,
  },
];

export default function DefaultDashboard() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-blue-100/60 blur-3xl translate-x-1/3 -translate-y-1/4" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-blue-50/80 blur-3xl -translate-x-1/4" />
        </div>
        <div className="max-w-7xl mx-auto relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-[var(--secondary)] text-[var(--primary)] text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-blue-200/50">
              <RiShieldCheckLine size={13} />
              Plateforme sécurisée & certifiée
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-[var(--foreground)] leading-tight mb-6">
              L'argent se déplace
              <span className="text-[var(--primary)]"> à la vitesse</span>{" "}
              de votre vie
            </h1>
            <p className="text-lg text-[var(--muted-foreground)] mb-10 max-w-xl leading-relaxed">
              Binary vous offre un compte virtuel sécurisé pour envoyer, recevoir et gérer vos
              fonds instantanément. Simple, moderne et conçu pour vous.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 bg-[var(--primary)] text-white font-semibold px-8 py-4 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300 hover:-translate-y-0.5 transition-all"
              >
                Ouvrir un compte
                <RiArrowRightLine size={18} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 bg-white text-[var(--foreground)] font-semibold px-8 py-4 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] hover:bg-[var(--secondary)] transition-all"
              >
                Se connecter
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 mt-10">
              {["Aucune carte requise", "Inscription gratuite", "Sécurisé 256-bit SSL"].map((t) => (
                <div key={t} className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                  <RiCheckLine size={16} className="text-[var(--primary)]" />
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* Hero card mockup */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 hidden lg:block w-96">
            <img src="#" alt="binary-logo" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-[var(--primary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "10M+", label: "Utilisateurs actifs" },
              { value: "180+", label: "Pays couverts" },
              { value: "99.9%", label: "Disponibilité" },
              { value: "< 3s", label: "Délai de transfert" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl md:text-4xl font-bold font-['Outfit'] text-white mb-1">{stat.value}</p>
                <p className="text-sm text-blue-200">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-['Outfit'] text-[var(--foreground)] mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-lg text-[var(--muted-foreground)] max-w-2xl mx-auto">
              Binary réunit les outils essentiels pour gérer votre argent en toute simplicité,
              sécurité et efficacité.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat) => (
              <div
                key={feat.title}
                className="bg-white rounded-2xl p-6 border border-[var(--border)] hover:border-[var(--primary)] hover:shadow-lg hover:shadow-blue-100 hover:-translate-y-1 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--secondary)] text-[var(--primary)] flex items-center justify-center mb-4 group-hover:bg-[var(--primary)] group-hover:text-white transition-all">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-semibold font-['Outfit'] text-[var(--foreground)] mb-2">{feat.title}</h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4 bg-[var(--muted)]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-['Outfit'] text-[var(--foreground)] mb-4">
              Simple en 3 étapes
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {[
              { step: "01", title: "Créez votre compte", desc: "Inscrivez-vous en moins de 2 minutes avec votre email et vos informations de base." },
              { step: "02", title: "Activez votre portefeuille", desc: "Votre compte virtuel Binary est créé instantanément et prêt à l'emploi." },
              { step: "03", title: "Envoyez & recevez", desc: "Transférez de l'argent à n'importe qui avec juste une adresse email." },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center mx-auto mb-5 font-bold font-['Outfit'] text-xl shadow-lg shadow-blue-200">
                  {s.step}
                </div>
                <h3 className="text-xl font-semibold font-['Outfit'] text-[var(--foreground)] mb-2">{s.title}</h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed max-w-xs mx-auto">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-['Outfit'] text-[var(--foreground)] mb-4">
              Ils font confiance à Binary
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-7 border border-[var(--border)] hover:shadow-md transition-all">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <RiStarFill key={i} size={16} className="text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-[var(--foreground)] leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--secondary)] flex items-center justify-center text-[var(--primary)] text-xs font-bold font-['Outfit']">
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">{t.name}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-4 bg-[var(--muted)]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16"> 
            <h2 className="text-4xl md:text-5xl font-bold font-['Outfit'] text-[var(--foreground)] mb-4">
              Des tarifs transparents
            </h2>
            <p className="text-lg text-[var(--muted-foreground)]">Aucune surprise, aucun frais caché.</p>
          </div>
          <div className="flex flex-col md:flex-row gap-6 justify-center max-w-3xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`flex-1 rounded-2xl p-8 border ${
                  plan.highlight
                    ? "bg-[var(--primary)] border-[var(--primary)] text-white shadow-2xl shadow-blue-300"
                    : "bg-white border-[var(--border)]"
                }`}
              >
                <p className={`text-sm font-semibold mb-3 ${plan.highlight ? "text-blue-200" : "text-[var(--muted-foreground)]"}`}>
                  {plan.name}
                </p>
                <div className="flex items-end gap-1 mb-6">
                  <span className={`text-5xl font-bold font-['Outfit'] ${plan.highlight ? "text-white" : "text-[var(--foreground)]"}`}>
                    {plan.price}
                  </span>
                  <span className={`text-sm mb-2 ${plan.highlight ? "text-blue-200" : "text-[var(--muted-foreground)]"}`}>
                    {plan.period}
                  </span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className={`flex items-center gap-2.5 text-sm ${plan.highlight ? "text-blue-100" : "text-[var(--foreground)]"}`}>
                      <RiCheckLine size={16} className={plan.highlight ? "text-white flex-shrink-0" : "text-[var(--primary)] flex-shrink-0"} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`block text-center font-semibold py-3 rounded-xl transition-all ${
                    plan.highlight
                      ? "bg-white text-[var(--primary)] hover:bg-blue-50"
                      : "bg-[var(--secondary)] text-[var(--primary)] hover:bg-blue-100"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold font-['Outfit'] text-[var(--foreground)] mb-6">
            Prêt à rejoindre Binary ?
          </h2>
          <p className="text-lg text-[var(--muted-foreground)] mb-10">
            Rejoignez plus de 10 millions d'utilisateurs qui gèrent leur argent avec Binary.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-[var(--primary)] text-white font-semibold px-10 py-4 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300 hover:-translate-y-0.5 transition-all text-lg"
          >
            Créer un compte gratuit
            <RiArrowRightLine size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-10 px-4 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
              <span className="text-white font-bold font-['Outfit']">B</span>
            </div>
            <span className="font-['Outfit'] font-semibold text-[var(--foreground)]">Binary</span>
          </div>
          <p className="text-sm text-[var(--muted-foreground)]">
            © 2026 Binary. Tous droits réservés. Plateforme de paiement sécurisée.
          </p>
          <div className="flex gap-5 text-sm text-[var(--muted-foreground)]">
            <a href="#" className="hover:text-[var(--primary)] transition-colors">Confidentialité</a>
            <a href="#" className="hover:text-[var(--primary)] transition-colors">Conditions</a>
            <a href="#" className="hover:text-[var(--primary)] transition-colors">Aide</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
