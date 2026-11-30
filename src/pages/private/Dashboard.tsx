import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { useLedgerHistory } from "../../hooks/useLedgerHistory";
import {
  RiArrowUpLine,
  RiArrowDownLine,
  RiSendPlaneLine,
  RiDownloadLine,
  RiQrCodeLine,
  RiMoreLine,
  RiArrowRightLine,
  RiShieldCheckLine,
  RiBankLine,
  RiExchangeLine,
} from "react-icons/ri";

const quickActions = [
  { label: "Envoyer", icon: <RiSendPlaneLine size={22} />, to: "/wallet?action=send" },
  { label: "Recevoir", icon: <RiDownloadLine size={22} />, to: "/wallet?action=receive" },
  { label: "QR Code", icon: <RiQrCodeLine size={22} />, to: "/wallet" },
  { label: "Échange", icon: <RiExchangeLine size={22} />, to: "/wallet" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { entries, loading } = useLedgerHistory();
  const [showBalance, setShowBalance] = useState(true);

  const thisMonthIn = entries
    .filter((t) => t.direction === "CREDIT")
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  const thisMonthOut = entries
    .filter((t) => t.direction === "DEBIT")
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  return (
    <div className="min-h-screen bg-[var(--background)] pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <p className="text-[var(--muted-foreground)] text-sm mb-1">Bonjour,</p>
          <h1 className="text-3xl font-bold font-['Outfit'] text-[var(--foreground)]">
            {user?.firstName} {user?.lastName}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Balance card */}
          <div className="lg:col-span-2">
            <div className="bg-[var(--primary)] rounded-2xl p-7 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 translate-x-20 -translate-y-20" />
              <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full bg-white/5 -translate-x-16 translate-y-16" />
              <div className="relative">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <p className="text-blue-200 text-sm font-medium mb-1">Solde disponible</p>
                    <button
                      onClick={() => setShowBalance(!showBalance)}
                      className="text-4xl font-bold font-['Outfit'] tracking-tight hover:opacity-80 transition-opacity"
                    >
                      {showBalance
                        ? new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(user?.balance ?? 0)
                        : "••••••"}
                    </button>
                  </div>
                  <button className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors">
                    <RiMoreLine size={20} />
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-6 text-xs text-blue-200 font-mono">
                  <RiShieldCheckLine size={14} />
                  <span>IBAN : {user?.accountNumber}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {quickActions.map((action) => (
                    <Link
                      key={action.label}
                      to={action.to}
                      className="flex items-center gap-3 bg-white/10 hover:bg-white/20 rounded-xl px-4 py-3 transition-all group"
                    >
                      <span className="text-white">{action.icon}</span>
                      <span className="text-sm font-medium text-white">{action.label}</span>
                      <RiArrowRightLine size={14} className="ml-auto opacity-50 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Month summary */}
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl p-6 border border-[var(--border)]">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                  <RiArrowDownLine size={20} className="text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-[var(--muted-foreground)] font-medium">Total reçu</p>
                  <p className="text-xl font-bold font-['Outfit'] text-green-600">
                    +{new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(thisMonthIn)}
                  </p>
                </div>
              </div>
              <div className="h-1.5 bg-green-100 rounded-full">
                <div className="h-full bg-green-500 rounded-full w-3/4" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[var(--border)]">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                  <RiArrowUpLine size={20} className="text-red-500" />
                </div>
                <div>
                  <p className="text-xs text-[var(--muted-foreground)] font-medium">Total envoyé</p>
                  <p className="text-xl font-bold font-['Outfit'] text-red-500">
                    -{new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(thisMonthOut)}
                  </p>
                </div>
              </div>
              <div className="h-1.5 bg-red-100 rounded-full">
                <div className="h-full bg-red-400 rounded-full w-1/2" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[var(--border)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--secondary)] flex items-center justify-center">
                  <RiBankLine size={20} className="text-[var(--primary)]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[var(--muted-foreground)] font-medium">Solde comptable</p>
                  <p className="text-sm font-semibold font-['Outfit'] text-[var(--foreground)] truncate">
                    {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
                      parseFloat(user?.postedBalance ?? "0")
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions */}
        <div className="mt-8 bg-white rounded-2xl border border-[var(--border)] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
            <h2 className="text-lg font-semibold font-['Outfit'] text-[var(--foreground)]">
              Transactions récentes
            </h2>
            <Link
              to="/wallet"
              className="flex items-center gap-1.5 text-sm text-[var(--primary)] font-medium hover:underline"
            >
              Tout voir
              <RiArrowRightLine size={14} />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {loading ? (
              <div className="py-10 text-center text-sm text-[var(--muted-foreground)]">
                Chargement des écritures comptables...
              </div>
            ) : entries.length === 0 ? (
              <div className="py-10 text-center text-sm text-[var(--muted-foreground)]">
                Aucune transaction pour le moment.
              </div>
            ) : (
              entries.slice(0, 6).map((tx) => {
                const isCredit = tx.direction === "CREDIT";
                const val = parseFloat(tx.amount);
                return (
                  <div
                    key={tx.id}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-[var(--muted)] transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold font-['Outfit'] flex-shrink-0 ${
                        isCredit
                          ? "bg-green-100 text-green-700"
                          : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                      }`}
                    >
                      {isCredit ? "CR" : "DB"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--foreground)] truncate">
                        {tx.reference || "Virement Binary"}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {new Date(tx.created_at).toLocaleString("fr-FR")}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p
                        className={`text-sm font-semibold font-['Outfit'] ${
                          isCredit ? "text-green-600" : "text-[var(--foreground)]"
                        }`}
                      >
                        {isCredit ? "+" : "-"}
                        {new Intl.NumberFormat("fr-FR", { style: "currency", currency: tx.currency || "EUR" }).format(val)}
                      </p>
                      <span className="text-xs text-[var(--muted-foreground)]">{tx.status}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
