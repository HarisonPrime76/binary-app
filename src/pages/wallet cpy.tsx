import { useState, useEffect, type FormEvent } from "react";
import { useSearchParams } from "react-router";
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
  RiQrCodeLine,
  RiRefund2Line,
} from "react-icons/ri";

type ModalType = "send" | "receive" | "pay_code" | null;

interface Recipient {
  id: string;
  iban: string;
  email?: string;
}

const fmt = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

const getErrorMessage = (err: unknown, fallback: string): string => {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
};

export default function Wallet() {
  const { user, accessToken, refreshAccount } = useAuth();
  const { entries, refetch } = useLedgerHistory();
  const [searchParams, setSearchParams] = useSearchParams();

  const [modal, setModal] = useState<ModalType>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "CREDIT" | "DEBIT">("all");

  // 1. États Envoi P2P / IBAN
  const [sendForm, setSendForm] = useState({ query: "", amount: "", note: "" });
  const [resolvedRecipient, setResolvedRecipient] = useState<Recipient | null>(null);
  const [sendStep, setSendStep] = useState<"form" | "confirm" | "success">("form");
  const [attemptIdemKey, setAttemptIdemKey] = useState("");
  const [txStatus, setTxStatus] = useState("completed");

  // 2. États Demande de paiement (Payment Intent - Recevoir)
  const [requestAmount, setRequestAmount] = useState("");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  // 3. États Paiement par Code Tokenisé (PAY-XXXX)
  const [payCode, setPayCode] = useState("");
  const [paySuccess, setPaySuccess] = useState(false);

  // États partagés modales & remboursement
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refundingId, setRefundingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<"code" | "iban" | null>(null);

  useEffect(() => {
    const action = searchParams.get("action");
    if (action === "send" || action === "receive" || action === "pay_code") {
      setModal(action);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const closeModal = () => {
    setModal(null);
    setSendStep("form");
    setSendForm({ query: "", amount: "", note: "" });
    setResolvedRecipient(null);
    setRequestAmount("");
    setGeneratedCode(null);
    setPayCode("");
    setPaySuccess(false);
    setError(null);
    setCopiedKey(null);
  };

  const handleCopy = async (value: string, key: "code" | "iban") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setError("Impossible de copier dans le presse-papiers.");
    }
  };

  // Action 1 : Virement direct par Email ou IBAN
  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user || !accessToken) return;

    if (sendStep === "form") {
      const q = sendForm.query.trim();
      const normalizedIban = q.replace(/\s+/g, "").toUpperCase();
      if (
        q.toLowerCase() === user.email.toLowerCase() ||
        normalizedIban === user.accountNumber.replace(/\s+/g, "").toUpperCase()
      ) {
        setError("Vous ne pouvez pas effectuer un virement vers votre propre compte.");
        return;
      }

      const parsedAmount = parseFloat(sendForm.amount);
      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        setError("Veuillez saisir un montant valide.");
        return;
      }

      setLoading(true);
      try {
        const target = await apiFetch<Recipient>(
          `/accounts/lookup?q=${encodeURIComponent(q)}`,
          { token: accessToken }
        );
        setResolvedRecipient(target);
        setAttemptIdemKey(crypto.randomUUID());
        setSendStep("confirm");
      } catch (err: unknown) {
        setError(getErrorMessage(err, "Destinataire introuvable."));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!resolvedRecipient) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ id: string; status: string }>("/transfers", {
        method: "POST",
        token: accessToken,
        idempotencyKey: attemptIdemKey,
        body: JSON.stringify({
          source_account_id: user.accountId,
          destination_account_id: resolvedRecipient.id,
          amount: sendForm.amount,
          currency: "EUR",
          reference:
            sendForm.note.trim() ||
            `Transfert vers ${resolvedRecipient.email || resolvedRecipient.iban}`,
        }),
      });
      setTxStatus(res.status);
      await Promise.all([refreshAccount(), refetch()]);
      setSendStep("success");
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Échec du transfert."));
    } finally {
      setLoading(false);
    }
  };

  // Action 2 : Générer une demande de paiement tokenisée (PAY-XXXXXXXX)
  const handleCreateIntent = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user || !accessToken) return;

    const parsedAmount = parseFloat(requestAmount);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Veuillez saisir un montant valide.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch<{ reference_code: string }>("/payments/intents", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          payee_account_id: user.accountId,
          amount: requestAmount,
          currency: "EUR",
          flow_type: "P2P",
          capture_method: "automatic",
        }),
      });
      setGeneratedCode(res.reference_code);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Impossible de générer le code de paiement."));
    } finally {
      setLoading(false);
    }
  };

  // Action 3 : Autoriser et régler un code de paiement (Apple Pay / PayPal Checkout)
  const handlePayCode = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user || !accessToken) return;

    const normalizedCode = payCode.trim().toUpperCase();
    if (!normalizedCode) {
      setError("Veuillez saisir un code de paiement.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch(`/payments/intents/${encodeURIComponent(normalizedCode)}/authorize`, {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({ payer_account_id: user.accountId }),
      });
      await Promise.all([refreshAccount(), refetch()]);
      setPaySuccess(true);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Code invalide, expiré ou solde insuffisant."));
    } finally {
      setLoading(false);
    }
  };

  // Action 4 : Remboursement d'un crédit reçu
  const handleRefund = async (transactionId: string) => {
    if (
      !accessToken ||
      !window.confirm("Confirmer le remboursement intégral de cette transaction ?")
    ) {
      return;
    }
    setRefundingId(transactionId);
    try {
      await apiFetch(`/payments/transactions/${encodeURIComponent(transactionId)}/refund`, {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({ reason: "Remboursement client Binary" }),
      });
      await Promise.all([refreshAccount(), refetch()]);
    } catch (err: unknown) {
      alert(getErrorMessage(err, "Impossible de rembourser cette opération."));
    } finally {
      setRefundingId(null);
    }
  };

  const filtered = entries.filter((tx) => {
    const matchSearch = (tx.reference || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || tx.direction === filter;
    return matchSearch && matchFilter;
  });

  const totalIn = entries
    .filter((t) => t.direction === "CREDIT")
    .reduce((s, t) => s + parseFloat(t.amount), 0);
  const totalOut = entries
    .filter((t) => t.direction === "DEBIT")
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  return (
    <div className="min-h-screen bg-[var(--background)] pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-['Outfit'] text-[var(--foreground)]">
            Portefeuille
          </h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">
            Paiements instantanés, tokens et grand livre ACID
          </p>
        </div>

        {/* Carte de solde et statistiques */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-gradient-to-br from-[var(--primary)] to-blue-700 rounded-2xl p-7 text-white relative overflow-hidden">
            <div className="relative">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <p className="text-blue-200 text-xs font-medium mb-1 uppercase tracking-wider">
                    IBAN Externe (ISO 13616)
                  </p>
                  <p className="text-sm text-blue-100 font-mono">{user?.accountNumber}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <RiBankLine size={20} className="text-white" />
                </div>
              </div>
              <p className="text-blue-200 text-xs mb-1">Solde disponible</p>
              <p className="text-4xl font-bold font-['Outfit'] mb-6">
                {fmt(user?.balance ?? 0)}
              </p>
              <div className="flex items-center justify-between text-sm">
                <div>
                  <p className="text-blue-200 text-xs">Titulaire</p>
                  <p className="font-semibold">
                    {user?.firstName} {user?.lastName}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-blue-200 text-xs">Solde comptable</p>
                  <p className="font-semibold">
                    {fmt(parseFloat(user?.postedBalance ?? "0"))}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-[var(--border)] p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center">
                <RiArrowDownLine size={20} className="text-green-600" />
              </div>
              <div>
                <p className="text-xs text-[var(--muted-foreground)]">Total reçu</p>
                <p className="text-xl font-bold text-green-600">+{fmt(totalIn)}</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[var(--border)] p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center">
                <RiArrowUpLine size={20} className="text-red-500" />
              </div>
              <div>
                <p className="text-xs text-[var(--muted-foreground)]">Total envoyé</p>
                <p className="text-xl font-bold text-red-500">-{fmt(totalOut)}</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[var(--border)] p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[var(--secondary)] flex items-center justify-center">
                <RiExchangeLine size={20} className="text-[var(--primary)]" />
              </div>
              <div>
                <p className="text-xs text-[var(--muted-foreground)]">Écritures Grand Livre</p>
                <p className="text-xl font-bold text-[var(--foreground)]">{entries.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Boutons d'actions standards */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            type="button"
            onClick={() => setModal("send")}
            className="flex items-center gap-2.5 bg-[var(--primary)] text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 transition-all"
          >
            <RiSendPlaneLine size={18} />
            Envoyer (Email / IBAN)
          </button>
          <button
            type="button"
            onClick={() => setModal("pay_code")}
            className="flex items-center gap-2.5 bg-slate-900 text-white font-semibold px-6 py-3 rounded-xl hover:bg-slate-800 transition-all"
          >
            <RiQrCodeLine size={18} />
            Payer un code (PAY-...)
          </button>
          <button
            type="button"
            onClick={() => setModal("receive")}
            className="flex items-center gap-2.5 bg-white text-[var(--foreground)] font-semibold px-6 py-3 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all"
          >
            <RiDownloadLine size={18} />
            Recevoir / Demander
          </button>
        </div>

        {/* Historique du Grand Livre */}
        <div className="bg-white rounded-2xl border border-[var(--border)] overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center gap-4">
            <h2 className="text-lg font-semibold text-[var(--foreground)] flex-1">
              Historique du Grand Livre
            </h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <RiSearchLine
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                />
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
                    type="button"
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                      filter === f
                        ? "bg-white text-[var(--primary)] shadow-sm"
                        : "text-[var(--muted-foreground)]"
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
                Aucune écriture comptable.
              </div>
            ) : (
              filtered.map((tx) => {
                const isCredit = tx.direction === "CREDIT";
                const canRefund =
                  isCredit &&
                  tx.status === "completed" &&
                  !tx.reference.startsWith("Remboursement");

                return (
                  <div
                    key={tx.id}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-[var(--muted)]"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        isCredit
                          ? "bg-green-100 text-green-700"
                          : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                      }`}
                    >
                      {isCredit ? "CR" : "DB"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--foreground)] truncate">
                        {tx.reference}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-[var(--muted-foreground)]">
                        <span>{new Date(tx.created_at).toLocaleString("fr-FR")}</span>
                        <span>·</span>
                        <span
                          className={
                            tx.status === "completed" ? "text-green-600" : "text-amber-500"
                          }
                        >
                          {tx.status === "completed" ? (
                            <RiCheckLine className="inline" />
                          ) : (
                            <RiTimeLine className="inline" />
                          )}{" "}
                          {tx.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {canRefund && (
                        <button
                          type="button"
                          onClick={() => handleRefund(tx.transaction_id)}
                          disabled={refundingId === tx.transaction_id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-white text-xs font-medium text-[var(--muted-foreground)] hover:text-red-600 hover:border-red-200 transition-colors"
                        >
                          <RiRefund2Line size={13} />
                          {refundingId === tx.transaction_id ? "..." : "Rembourser"}
                        </button>
                      )}
                      <div className="text-right">
                        <p
                          className={`text-sm font-semibold ${
                            isCredit ? "text-green-600" : "text-[var(--foreground)]"
                          }`}
                        >
                          {isCredit ? "+" : "-"}
                          {fmt(parseFloat(tx.amount))}
                        </p>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          Solde : {fmt(parseFloat(tx.balance_after))}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* MODALE 1 : ENVOYER (EMAIL OU IBAN) */}
      {modal === "send" && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                {sendStep === "success"
                  ? "Opération enregistrée"
                  : sendStep === "confirm"
                    ? "Confirmer le transfert"
                    : "Envoyer de l'argent"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              >
                <RiCloseLine size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            {sendStep === "success" ? (
              <div className="space-y-4">
                <p className="text-2xl font-bold text-[var(--foreground)]">
                  {fmt(parseFloat(sendForm.amount) || 0)}
                </p>
                <p className="text-sm text-[var(--muted-foreground)]">
                  {txStatus === "awaiting_approval"
                    ? "Fonds réservés : en attente d'approbation par un validateur."
                    : `Transfert ACID effectué vers ${
                        resolvedRecipient?.email || resolvedRecipient?.iban
                      }.`}
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full py-3 rounded-xl bg-[var(--primary)] text-white font-semibold text-sm hover:bg-blue-700"
                >
                  Terminer
                </button>
              </div>
            ) : sendStep === "confirm" ? (
              <form onSubmit={handleSend} className="space-y-4">
                <div className="p-4 rounded-xl bg-[var(--muted)] space-y-2 text-sm">
                  {resolvedRecipient?.email && (
                    <div className="flex justify-between">
                      <span className="text-[var(--muted-foreground)]">Email</span>
                      <span className="font-medium">{resolvedRecipient.email}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">IBAN</span>
                    <span className="font-mono text-xs">{resolvedRecipient?.iban}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Montant</span>
                    <span className="font-bold">
                      {fmt(parseFloat(sendForm.amount) || 0)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setSendStep("form")}
                    className="flex-1 py-3 rounded-xl border border-[var(--border)] text-sm font-medium"
                  >
                    Modifier
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                  >
                    {loading ? "Envoi..." : "Confirmer"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSend} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
                    Email Binary ou IBAN
                  </label>
                  <input
                    type="text"
                    required
                    value={sendForm.query}
                    onChange={(e) => setSendForm((p) => ({ ...p, query: e.target.value }))}
                    placeholder="bob@binary.bank ou FR76..."
                    className="w-full px-4 py-3 border border-[var(--border)] rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
                    Montant (€)
                  </label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    max={user?.balance}
                    step="0.01"
                    value={sendForm.amount}
                    onChange={(e) => setSendForm((p) => ({ ...p, amount: e.target.value }))}
                    className="w-full px-4 py-3 border border-[var(--border)] rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
                    Référence
                  </label>
                  <input
                    type="text"
                    value={sendForm.note}
                    onChange={(e) => setSendForm((p) => ({ ...p, note: e.target.value }))}
                    className="w-full px-4 py-3 border border-[var(--border)] rounded-xl text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {loading ? "Vérification..." : "Continuer"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODALE 2 : PAYER UN CODE (PAY-XXXX) */}
      {modal === "pay_code" && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                Payer une demande (Token)
              </h3>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              >
                <RiCloseLine size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            {paySuccess ? (
              <div className="space-y-4 text-center">
                <p className="text-sm font-semibold text-green-600">
                  Paiement autorisé et réglé !
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <form onSubmit={handlePayCode} className="space-y-4">
                <p className="text-xs text-[var(--muted-foreground)]">
                  Saisissez le code de paiement généré par un client ou un commerçant
                  (aucun IBAN requis).
                </p>
                <input
                  type="text"
                  required
                  value={payCode}
                  onChange={(e) => setPayCode(e.target.value)}
                  placeholder="PAY-8F92A1B4"
                  className="w-full px-4 py-3 border border-[var(--border)] rounded-xl text-center font-mono text-lg uppercase tracking-wider"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
                >
                  {loading ? "Autorisation en cours..." : "Autoriser & Payer"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODALE 3 : RECEVOIR (IBAN EXTERNE OU DEMANDE DE PAIEMENT TOKENISÉE) */}
      {modal === "receive" && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                Recevoir ou demander un paiement
              </h3>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              >
                <RiCloseLine size={20} />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            {/* Option A : Générer un code PAY-XXXX */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[var(--foreground)]">
                1. Demander un montant précis (Code instantané)
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                Générez un code unique sans partager votre IBAN.
              </p>

              {generatedCode ? (
                <div className="p-4 rounded-xl bg-green-50 border border-green-200">
                  <p className="text-xs text-green-800 mb-1">
                    Code à transmettre au payeur ({requestAmount} €) :
                  </p>
                  <p className="font-mono font-bold text-lg text-green-900">
                    {generatedCode}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopy(generatedCode, "code")}
                    className="mt-2 text-xs font-semibold text-green-700 hover:underline"
                  >
                    {copiedKey === "code" ? "Copié !" : "Copier le code"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateIntent} className="flex gap-2">
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={requestAmount}
                    onChange={(e) => setRequestAmount(e.target.value)}
                    placeholder="Montant (€)"
                    className="flex-1 px-4 py-2.5 border border-[var(--border)] rounded-xl text-sm"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                  >
                    {loading ? "..." : "Générer"}
                  </button>
                </form>
              )}
            </div>

            {/* Option B : IBAN pour virements bancaires externes */}
            <div className="pt-4 border-t border-[var(--border)] space-y-2">
              <p className="text-sm font-semibold text-[var(--foreground)]">
                2. Virement externe (IBAN ISO 13616)
              </p>
              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[var(--muted)]">
                <span className="font-mono text-xs truncate">{user?.accountNumber}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(user?.accountNumber ?? "", "iban")}
                  className="text-xs text-[var(--primary)] font-semibold hover:underline flex-shrink-0"
                >
                  {copiedKey === "iban" ? "Copié !" : "Copier"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
