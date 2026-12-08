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
import { QRCodeSVG } from "qrcode.react";

type ModalType = "send" | "receive" | null;

const fmt = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

export default function Wallet() {
  const { user, accessToken, refreshAccount } = useAuth();
  const { entries, refetch } = useLedgerHistory();

  const [modal, setModal] = useState<ModalType>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "CREDIT" | "DEBIT">("all");


  const filtered = entries.filter((tx) => {
    const matchSearch = (tx.reference || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || tx.direction === filter;
    return matchSearch && matchFilter;
  });

   const [transferMode, setTransferMode] = useState<"local" | "external">("local");
  const [sendForm, setSendForm] = useState({ target: "", amount: "", note: "" });
  const [resolvedRecipient, setResolvedRecipient] = useState<{ id: string; iban: string; currency: string } | null>(null);
  const [sendStep, setSendStep] = useState<"form" | "confirm" | "success">("form");
  const [sendLoading, setSendLoading] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<string>("completed");

  const [binaryToken, setBinaryToken] = useState<string | null>(null);
  const [binaryRequestAmount, setBinaryRequestAmount] = useState("");
  const [generatingToken, setGeneratingToken] = useState(false);

  const handleGenerateBinaryToken = async () => {
    if (!user || !accessToken) return;
    setGeneratingToken(true);
    setSendError(null);
    try {
      const res = await apiFetch<{ binary_token: string }>("/transfers/local/token", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          account_id: user.accountId,
          amount: binaryRequestAmount.trim(),
        }),
      });
      setBinaryToken(res.binary_token);
    } catch (err: any) {
      setSendError(err.message || "Impossible de générer le token binary.");
    } finally {
      setGeneratingToken(false);
    }
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    setSendError(null);
    if (!user || !accessToken) return;

    const cleanTarget = sendForm.target.trim();

    // Étape 1 : Validation avant écran de confirmation
    if (sendStep === "form") {
      const parsedAmount = parseFloat(sendForm.amount);
      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        setSendError("Veuillez saisir un montant valide.");
        return;
      }
      if (parsedAmount > user.balance) {
        setSendError("Solde disponible insuffisant pour ce virement.");
        return;
      }
      if (transferMode === "local") {
        if (!cleanTarget.startsWith("BIN-")) {
          setSendError("Un transfert local nécessite un jeton valide commençant par BIN-");
          return;
        }
        setResolvedRecipient({ id: "LOCAL_BIN", iban: cleanTarget, currency: "EUR" });
        setSendStep("confirm");
        return;
      }

      // Mode Externe (IBAN)
      const cleanIban = cleanTarget.replace(/\s+/g, "").toUpperCase();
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

    // Étape 2 : Exécution sur le point d'entrée dédié (/transfers/local ou /transfers/external)
    if (!resolvedRecipient) return;
    setSendLoading(true);
    try {
      const res =
        transferMode === "local"
          ? await apiFetch<{ id: string; status: string }>("/transfers/local", {
              method: "POST",
              token: accessToken,
              body: JSON.stringify({
                source_account_id: user.accountId,
                binary_token: cleanTarget,
                amount: sendForm.amount,
                currency: "EUR",
                reference: sendForm.note.trim() || "Transfert Local Binary P2P",
              }),
            })
          : await apiFetch<{ id: string; status: string }>("/transfers/external", {
              method: "POST",
              token: accessToken,
              body: JSON.stringify({
                source_account_id: user.accountId,
                destination_account_id: resolvedRecipient.id,
                amount: sendForm.amount,
                currency: "EUR",
                reference: sendForm.note.trim() || "Virement Externe IBAN",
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
    setTransferMode("local");
    setSendStep("form");
    setSendForm({ target: "", amount: "", note: "" });
    setResolvedRecipient(null);
    setBinaryToken(null);
    setBinaryRequestAmount("");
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
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
              <h3 className="text-lg font-semibold font-['Outfit'] text-[var(--foreground)]">
                {sendStep === "success"
                  ? txStatus === "awaiting_approval"
                    ? "En attente de validation"
                    : "Transfert réussi !"
                  : sendStep === "confirm"
                  ? "Vérification avant virement"
                  : "Envoyer de l'argent"}
              </h3>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg hover:bg-[var(--muted)] transition-colors text-[var(--muted-foreground)]"
              >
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
                  <p className="text-xl font-bold font-['Outfit'] text-[var(--foreground)] mb-1">
                    {fmt(parseFloat(sendForm.amount) || 0)}
                  </p>
                  <p className="text-sm text-[var(--muted-foreground)] mb-6">
                    {txStatus === "awaiting_approval"
                      ? "Montant élevé : vos fonds sont réservés et en attente d'approbation par un validateur."
                      : transferMode === "local"
                      ? "Transfert Local Binary P2P exécuté instantanément."
                      : `Virement externe exécuté vers ${resolvedRecipient?.iban}`}
                  </p>
                  <button
                    onClick={closeModal}
                    className="w-full bg-[var(--primary)] text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-all"
                  >
                    Fermer
                  </button>
                </div>
              ) : sendStep === "confirm" ? (
                <div className="space-y-5">
                  <div className="bg-[var(--muted)] rounded-xl p-5 space-y-3 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--muted-foreground)]">Canal</span>
                      <span className="font-semibold text-[var(--primary)]">
                        {transferMode === "local" ? "Local P2P (Token Binary)" : "Externe (IBAN)"}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--muted-foreground)]">
                        {transferMode === "local" ? "Jeton Binary" : "IBAN Bénéficiaire"}
                      </span>
                      <span className="font-mono text-xs font-medium text-[var(--foreground)] text-right break-all max-w-[220px]">
                        {transferMode === "local"
                          ? `${sendForm.target.trim().slice(0, 18)}...`
                          : resolvedRecipient?.iban}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--muted-foreground)]">Montant</span>
                      <span className="font-semibold text-[var(--foreground)]">
                        {fmt(parseFloat(sendForm.amount) || 0)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--muted-foreground)]">Référence</span>
                      <span className="font-medium text-[var(--foreground)] text-right">
                        {sendForm.note.trim() || (transferMode === "local" ? "Transfert Local Binary P2P" : "Virement Externe IBAN")}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[var(--border)] flex justify-between gap-2">
                      <span className="text-[var(--muted-foreground)]">Solde disponible après</span>
                      <span className="font-bold text-[var(--foreground)]">
                        {fmt((user?.balance ?? 0) - (parseFloat(sendForm.amount) || 0))}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSendStep("form");
                        setSendError(null);
                      }}
                      className="flex-1 py-3 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)] transition-all"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={handleSend}
                      disabled={sendLoading}
                      className="flex-1 bg-[var(--primary)] text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                    >
                      {sendLoading ? (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        "Confirmer & Envoyer"
                      )}
                    </button>
                  </div>
                </div>
                        ) : (
                <form onSubmit={handleSend} className="space-y-4">
                  <div className="grid grid-cols-2 gap-1 bg-[var(--muted)] p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setTransferMode("local");
                        setSendForm((p) => ({ ...p, target: "" }));
                        setSendError(null);
                      }}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                        transferMode === "local"
                          ? "bg-white text-[var(--primary)] shadow-sm"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      Local P2P (Token Binary)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTransferMode("external");
                        setSendForm((p) => ({ ...p, target: "" }));
                        setSendError(null);
                      }}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                        transferMode === "external"
                          ? "bg-white text-[var(--primary)] shadow-sm"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      Externe (IBAN)
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                      {transferMode === "local" ? "Jeton Binary du bénéficiaire" : "IBAN du destinataire"}
                    </label>
                    <input
                      type="text"
                      required
                      value={sendForm.target}
                      onChange={(e) => setSendForm((p) => ({ ...p, target: e.target.value }))}
                      placeholder={transferMode === "local" ? "BIN-eyJhY2N..." : "FR76 3000 4008 12..."}
                      className="w-full px-4 py-3 border border-[var(--border)] rounded-xl text-sm font-mono focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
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
                      placeholder="0.00"
                      className="w-full px-4 py-3 border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">
                      Solde disponible : {fmt(user?.balance ?? 0)}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                      Référence / Note
                    </label>
                    <input
                      type="text"
                      value={sendForm.note}
                      onChange={(e) => setSendForm((p) => ({ ...p, note: e.target.value }))}
                      placeholder="Loyer, remboursement..."
                      className="w-full px-4 py-3 border border-[var(--border)] rounded-xl text-sm focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sendLoading}
                    className="w-full bg-[var(--primary)] text-white font-semibold py-3.5 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 transition-all flex items-center justify-center gap-2"
                  >
                    <RiSendPlaneLine size={16} />
                    {sendLoading ? "Vérification en cours..." : "Vérifier le virement"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}


            {modal === "receive" && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
              <h3 className="text-lg font-semibold font-['Outfit'] text-[var(--foreground)]">
                Recevoir de l'argent
              </h3>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)]"
              >
                <RiCloseLine size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Sélecteur identique au payeur : Local P2P vs Externe IBAN */}
              <div className="grid grid-cols-2 gap-1 bg-[var(--muted)] p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setTransferMode("local");
                    setSendError(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    transferMode === "local"
                      ? "bg-white text-[var(--primary)] shadow-sm"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  Local P2P (Jeton Binary)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTransferMode("external");
                    setSendError(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                    transferMode === "external"
                      ? "bg-white text-[var(--primary)] shadow-sm"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  Externe (IBAN)
                </button>
              </div>

              {sendError && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                  {sendError}
                </div>
              )}

              {transferMode === "local" ? (
                <div className="space-y-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Générez un jeton sécurisé valable 30 minutes. Votre IBAN n'est jamais exposé au payeur.
                  </p>
                  {binaryToken ? (
                    <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-5 flex flex-col items-center space-y-4">
                      <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-blue-100">
                        <QRCodeSVG
                          value={binaryToken}
                          size={168}
                          level="M"
                          fgColor="#0f172a"
                          bgColor="#ffffff"
                        />
                      </div>

                      <p className="text-xs font-mono text-blue-900 break-all select-all text-center bg-white/80 px-3 py-2 rounded-lg border border-blue-100 w-full">
                        {binaryToken}
                      </p>

                      <div className="flex items-center justify-between w-full pt-1">
                        <button
                          type="button"
                          onClick={() => navigator.clipboard.writeText(binaryToken)}
                          className="text-xs font-semibold text-[var(--primary)] hover:underline"
                        >
                          Copier le Jeton Binary
                        </button>
                        <button
                          type="button"
                          onClick={() => setBinaryToken(null)}
                          className="text-xs text-[var(--muted-foreground)] hover:underline"
                        >
                          Nouveau Jeton
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-[var(--foreground)] mb-1.5">
                          Montant demandé en € (optionnel)
                        </label>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={binaryRequestAmount}
                          onChange={(e) => setBinaryRequestAmount(e.target.value)}
                          placeholder="Laisser vide pour montant libre"
                          className="w-full px-4 py-2.5 border border-[var(--border)] rounded-xl text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleGenerateBinaryToken}
                        disabled={generatingToken}
                        className="w-full py-3 bg-[var(--primary)] text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-60 transition-all"
                      >
                        {generatingToken ? "Génération..." : "Générer mon Jeton & QR Code"}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-4">
                  <p className="text-xs text-[var(--muted-foreground)] text-center">
                    Scannez ce QR Code ou copiez votre IBAN officiel.
                  </p>
                  {user?.accountNumber && (
                    <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-[var(--border)]">
                      <QRCodeSVG
                        value={user.accountNumber}
                        size={168}
                        level="M"
                        fgColor="#0f172a"
                        bgColor="#ffffff"
                      />
                    </div>
                  )}
                  <div className="w-full bg-[var(--muted)] rounded-xl px-4 py-3.5 flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm text-[var(--foreground)] font-mono font-semibold truncate">
                      {user?.accountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(user?.accountNumber ?? "")}
                      className="text-xs text-[var(--primary)] font-semibold flex-shrink-0 hover:underline"
                    >
                      Copier
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}