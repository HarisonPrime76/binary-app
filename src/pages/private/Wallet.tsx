import { useState, type FormEvent } from "react";
import { useAuth } from "../../context/AuthContext";
import { useLedgerHistory } from "../../hooks/useLedgerHistory";
import { apiFetch } from "../../shared/api/client";
import {
  RiSendPlaneLine,
  RiDownloadLine,
  RiSearchLine,
  RiArrowUpLine,
  RiArrowDownLine,
  RiFilterLine,
  RiCheckLine,
  RiCloseLine,
  RiBankLine,
  RiExchangeLine,
  RiTimeLine,
} from "react-icons/ri";

type ModalType = "send" | "receive" | null;

const fmt = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

export default function Wallet() {
  const { user, accessToken, refreshAccount } = useAuth();
  const { entries, refetch } = useLedgerHistory();

  const [modal, setModal] = useState<ModalType>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "CREDIT" | "DEBIT">("all");

  const [sendForm, setSendForm] = useState({ iban: "", amount: "", note: "" });
  const [resolvedRecipient, setResolvedRecipient] = useState<{ id: string; iban: string; currency: string } | null>(null);
  const [sendStep, setSendStep] = useState<"form" | "confirm" | "success">("form");
  const [sendLoading, setSendLoading] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<string>("completed");

  const filtered = entries.filter((tx) => {
    const matchSearch = (tx.reference || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || tx.direction === filter;
    return matchSearch && matchFilter;
  });

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    setSendError(null);
    if (!user || !accessToken) return;

    if (sendStep === "form") {
      const cleanIban = sendForm.iban.replace(/\s+/g, "").toUpperCase();
      if (cleanIban === user.accountNumber) {
        setSendError("Vous ne pouvez pas effectuer un virement vers votre propre compte.");
        return;
      }
      setSendLoading(true);
      try {
        const target = await apiFetch<{ id: string; iban: string; currency: string }>(
          `/accounts/by-iban/${cleanIban}`,
          { token: accessToken }
        );
        setResolvedRecipient(target);
        setSendStep("confirm");
      } catch (err: any) {
        setSendError(err.message || "IBAN bénéficiaire introuvable ou inactif.");
      } finally {
        setSendLoading(false);
      }
      return;
    }

    if (!resolvedRecipient) return;
    setSendLoading(true);
    try {
      const res = await apiFetch<{ id: string; status: string }>("/transfers", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          source_account_id: user.accountId,
          destination_account_id: resolvedRecipient.id,
          amount: sendForm.amount,
          currency: "EUR",
          reference: sendForm.note.trim() || "Virement Binary",
        }),
      });
      setTxStatus(res.status);
      await Promise.all([refreshAccount(), refetch()]);
      setSendStep("success");
    } catch (err: any) {
      setSendError(err.message || "Échec du transfert.");
    } finally {
      setSendLoading(false);
    }
  };

  const closeModal = () => {
    setModal(null);
    setSendStep("form");
    setSendForm({ iban: "", amount: "", note: "" });
    setResolvedRecipient(null);
    setSendError(null);
  };

  const totalIn = entries.filter((t) => t.direction === "CREDIT").reduce((s, t) => s + parseFloat(t.amount), 0);
  const totalOut = entries.filter((t) => t.direction === "DEBIT").reduce((s, t) => s + parseFloat(t.amount), 0);
  return (
    <div className="min-h-screen bg-[var(--background)] pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-['Outfit'] text-[var(--foreground)]">Portefeuille</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">Gérez vos transactions et votre compte</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-gradient-to-br from-[var(--primary)] to-blue-700 rounded-2xl p-7 text-white relative overflow-hidden">
            <div className="relative">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <p className="text-blue-200 text-xs font-medium mb-1 uppercase tracking-wider">Compte Binary</p>
                  <p className="text-sm text-blue-100 font-mono">{user?.accountNumber}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <RiBankLine size={20} className="text-white" />
                </div>
              </div>
              <p className="text-blue-200 text-xs mb-1">Solde disponible</p>
              <p className="text-4xl font-bold font-['Outfit'] mb-6">{fmt(user?.balance ?? 0)}</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-xs">Titulaire</p>
                  <p className="text-sm font-semibold">{user?.firstName} {user?.lastName}</p>
                </div>
                <div className="text-right">
                  <p className="text-blue-200 text-xs">Solde comptable</p>
                  <p className="text-sm font-semibold">{fmt(parseFloat(user?.postedBalance ?? "0"))}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-[var(--border)] p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                <RiArrowDownLine size={20} className="text-green-600" />
              </div>
              <div>
                <p className="text-xs text-[var(--muted-foreground)]">Total reçu</p>
                <p className="text-xl font-bold font-['Outfit'] text-green-600">+{fmt(totalIn)}</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[var(--border)] p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
                <RiArrowUpLine size={20} className="text-red-500" />
              </div>
              <div>
                <p className="text-xs text-[var(--muted-foreground)]">Total envoyé</p>
                <p className="text-xl font-bold font-['Outfit'] text-red-500">-{fmt(totalOut)}</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[var(--border)] p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[var(--secondary)] flex items-center justify-center flex-shrink-0">
                <RiExchangeLine size={20} className="text-[var(--primary)]" />
              </div>
              <div>
                <p className="text-xs text-[var(--muted-foreground)]">Écritures Grand Livre</p>
                <p className="text-xl font-bold font-['Outfit'] text-[var(--foreground)]">{entries.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mb-8">
          <button
            onClick={() => setModal("send")}
            className="flex items-center gap-2.5 bg-[var(--primary)] text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 transition-all"
          >
            <RiSendPlaneLine size={18} />
            Envoyer
          </button>
          <button
            onClick={() => setModal("receive")}
            className="flex items-center gap-2.5 bg-white text-[var(--foreground)] font-semibold px-6 py-3 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all"
          >
            <RiDownloadLine size={18} />
            Recevoir
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-[var(--border)] overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center gap-4">
            <h2 className="text-lg font-semibold font-['Outfit'] text-[var(--foreground)] flex-1">
              Historique du Grand Livre
            </h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <RiSearchLine size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 pr-4 py-2 text-sm border border-[var(--border)] rounded-lg bg-[var(--muted)] w-48"
                />
              </div>
              <div className="flex items-center gap-1 bg-[var(--muted)] p-1 rounded-lg">
                <RiFilterLine size={14} className="text-[var(--muted-foreground)] ml-1" />
                {(["all", "CREDIT", "DEBIT"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                      filter === f ? "bg-white text-[var(--primary)] shadow-sm" : "text-[var(--muted-foreground)]"
                    }`}
                  >
                    {f === "all" ? "Tout" : f === "CREDIT" ? "Reçus" : "Envoyés"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {filtered.length === 0 ? (
              <div className="py-16 text-center text-[var(--muted-foreground)] text-sm">
                Aucune écriture comptable trouvée.
              </div>
            ) : (
              filtered.map((tx) => {
                const isCredit = tx.direction === "CREDIT";
                return (
                  <div key={tx.id} className="flex items-center gap-4 px-6 py-4 hover:bg-[var(--muted)]">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        isCredit ? "bg-green-100 text-green-700" : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                      }`}
                    >
                      {isCredit ? "CR" : "DB"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--foreground)] truncate">{tx.reference}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-[var(--muted-foreground)]">
                        <span>{new Date(tx.created_at).toLocaleString("fr-FR")}</span>
                        <span>·</span>
                        <span className={tx.status === "completed" ? "text-green-600" : "text-amber-500"}>
                          {tx.status === "completed" ? <RiCheckLine className="inline" /> : <RiTimeLine className="inline" />} {tx.status}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-sm font-semibold ${isCredit ? "text-green-600" : "text-[var(--foreground)]"}`}>
                        {isCredit ? "+" : "-"}{fmt(parseFloat(tx.amount))}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        Solde après : {fmt(parseFloat(tx.balance_after))}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {modal === "send" && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                {sendStep === "success" ? "Opération enregistrée" : sendStep === "confirm" ? "Confirmer le transfert" : "Envoyer de l'argent"}
              </h3>
              <button onClick={closeModal} className="p-1.5 rounded-lg hover:bg-[var(--muted)]">
                <RiCloseLine size={20} />
              </button>
            </div>
            <div className="p-6">
              {sendError && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                  {sendError}
                </div>
              )}
              {sendStep === "success" ? (
                <div className="text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <RiCheckLine size={32} className="text-green-600" />
                  </div>
                  <p className="text-xl font-bold mb-1">{fmt(parseFloat(sendForm.amount))}</p>
                  <p className="text-sm text-[var(--muted-foreground)] mb-4">Transféré à {resolvedRecipient?.iban}</p>
                  <button
                    onClick={closeModal}
                    className="bg-[var(--primary)] text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 transition-all"
                  >
                    Fermer
                  </button>
                </div>
              ) : sendStep === "confirm" ? (
                <div>
                  <p className="text-sm text-[var(--muted-foreground)] mb-2">Vous êtes sur le point de transférer :</p>
                  <p className="text-lg font-bold mb-4">{fmt(parseFloat(sendForm.amount))}</p>
                  <p className="text-sm text-[var(--muted-foreground)] mb-2">Vers le compte :</p>
                  <p className="text-lg font-bold mb-4">{resolvedRecipient?.iban}</p>
                  <p className="text-sm text-[var(--muted-foreground)] mb-4">Référence :</p>
                  <p className="text-lg font-bold mb-6">{sendForm.note.trim() || "Virement Binary"}</p>
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => setSendStep("form")}
                      className="px-4 py-2 rounded-lg border border-[var(--border)] text-sm text-[var(--muted-foreground)] hover:bg-[var(--muted)] transition-all"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={handleSend}
                      disabled={sendLoading}
                      className="bg-[var(--primary)] text-white font-semibold px-6 py-2 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sendLoading ? "En cours..." : "Confirmer le transfert"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSend} className="space-y-4">
                  <div>
                    <label htmlFor="iban" className="block text-sm font-medium text-[var(--foreground)] mb-1">
                      IBAN du bénéficiaire
                    </label>
                    <input
                      type="text"
                      id="iban"
                      value={sendForm.iban}
                      onChange={(e) => setSendForm({ ...sendForm, iban: e.target.value })}
                      placeholder="FR76 1234 5678 9012 3456 7890 123"
                      className="w-full border border-[var(--border)] rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-[var(--foreground)] mb-1">
                      Montant (EUR)
                    </label>
                    <input
                      type="number"
                      id="amount"
                      value={sendForm.amount}
                      onChange={(e) => setSendForm({ ...sendForm, amount: e.target.value })}
                      placeholder="100.00"
                      className="w-full border border-[var(--border)] rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="note" className="block text-sm font-medium text-[var(--foreground)] mb-1">
                      Référence (facultatif)
                    </label>
                    <input
                      type="text"
                      id="note"
                      value={sendForm.note}
                      onChange={(e) => setSendForm({ ...sendForm, note: e.target.value })}
                      placeholder="Virement Binary"
                      className="w-full border border-[var(--border)] rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-4 py-2 rounded-lg border border-[var(--border)] text-sm text-[var(--muted-foreground)] hover:bg-[var(--muted)] transition-all"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={sendLoading}
                      className="bg-[var(--primary)] text-white font-semibold px-6 py-2 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sendLoading ? "Vérification..." : "Vérifier le bénéficiaire"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {modal === "receive" && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">Recevoir de l'argent</h3>
              <button onClick={closeModal} className="p-1.5 rounded-lg hover:bg-[var(--muted)]">
                <RiCloseLine size={20} />
              </button>
            </div>
            <div className="p-6 text-center">
              <p className="text-sm text-[var(--muted-foreground)] mb-2">Votre IBAN pour recevoir des virements :</p>
              <p className="text-lg font-bold mb-4">{user?.accountNumber}</p>
              <button
                onClick={() => navigator.clipboard.writeText(user?.accountNumber || "")}
                className="bg-[var(--primary)] text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 transition-all"
              >
                Copier l'IBAN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}