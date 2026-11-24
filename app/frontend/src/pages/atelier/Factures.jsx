import React, { useEffect, useMemo, useState } from "react";
import api from "../../api/api";
import { useLanguage } from "../../contexts/LanguageContext";
import "../../atelier.css";

const STORAGE_KEY = "atelier_factures_comptabilite";

export default function Factures() {
    const { t, language } = useLanguage();

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedCommande, setSelectedCommande] = useState(null);

    const [selectedMonth, setSelectedMonth] = useState(currentMonth);
    const [monthlyExpenses, setMonthlyExpenses] = useState("0");
    const [workerSalary, setWorkerSalary] = useState("0");
    const [workersCount, setWorkersCount] = useState("3");
    const [partnersCount, setPartnersCount] = useState("2");

    const text = (key, fallback) => {
        const value = t(key);
        return value === key ? fallback : value;
    };

    const locale = language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-TN";

    // Charger les paramètres comptables sauvegardés
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const data = JSON.parse(saved);
                setMonthlyExpenses(String(data.monthlyExpenses ?? "0"));
                setWorkerSalary(String(data.workerSalary ?? "0"));
                setWorkersCount(String(data.workersCount ?? "3"));
                setPartnersCount(String(data.partnersCount ?? "2"));
            }
        } catch (err) {
            console.error("Erreur chargement paramètres comptables :", err);
        }
    }, []);

    // Sauvegarder les paramètres comptables
    useEffect(() => {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    monthlyExpenses,
                    workerSalary,
                    workersCount,
                    partnersCount,
                })
            );
        } catch (err) {
            console.error("Erreur sauvegarde paramètres comptables :", err);
        }
    }, [monthlyExpenses, workerSalary, workersCount, partnersCount]);

    const loadCommandes = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await api.get("/commandes");
            const data = Array.isArray(response.data)
                ? response.data
                : response.data?.commandes || response.data?.data || response.data?.["hydra:member"] || [];
            setCommandes(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Erreur chargement factures :", err);
            setError(
                err.response?.data?.message || text("invoiceLoadError", "Impossible de charger les factures.")
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCommandes();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const formatPrice = (value) =>
        `${Number(value || 0).toLocaleString(locale, {
            minimumFractionDigits: 3,
            maximumFractionDigits: 3,
        })} DT`;

    const formatDate = (value) => {
        if (!value) return "-";
        const raw = String(value);
        const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        const date = match
            ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
            : new Date(value);
        if (Number.isNaN(date.getTime())) return raw;
        return date.toLocaleDateString(locale);
    };

    const getTotal = (commande) => Number(commande?.totalPrice ?? commande?.prix ?? 0);
    const getAdvance = (commande) => Number(commande?.advance ?? commande?.avance ?? 0);
    const getReste = (commande) => Math.max(0, getTotal(commande) - getAdvance(commande));

    const getCommandeMonth = (commande) => {
        const value = commande?.date || commande?.createdAt;
        if (!value) return "";
        const match = String(value).match(/^(\d{4})-(\d{2})/);
        if (match) return `${match[1]}-${match[2]}`;
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    };

    // Recherche dans les factures
    const filteredCommandes = useMemo(() => {
        const value = search.trim().toLowerCase();
        if (!value) return commandes;
        return commandes.filter((commande) =>
            [commande.reference, commande.clientName, commande.phone, commande.email].some((field) =>
                String(field || "").toLowerCase().includes(value)
            )
        );
    }, [commandes, search]);

    // Statistiques des factures affichées
    const totalFactures = filteredCommandes.length;
    const totalMontant = filteredCommandes.reduce((sum, c) => sum + getTotal(c), 0);
    const totalAvance = filteredCommandes.reduce((sum, c) => sum + getAdvance(c), 0);
    const totalReste = filteredCommandes.reduce((sum, c) => sum + getReste(c), 0);

    // Commandes du mois choisi
    const monthlyCommandes = useMemo(
        () => commandes.filter((c) => getCommandeMonth(c) === selectedMonth),
        [commandes, selectedMonth]
    );

    const monthlyIncome = monthlyCommandes.reduce((sum, c) => sum + getTotal(c), 0);
    const monthlyAdvances = monthlyCommandes.reduce((sum, c) => sum + getAdvance(c), 0);

    // Validation des nombres saisis
    const otherExpenses = Math.max(0, Number(monthlyExpenses) || 0);
    const salaryPerWorker = Math.max(0, Number(workerSalary) || 0);
    const validWorkersCount = Math.max(0, Math.floor(Number(workersCount) || 0));
    const validPartnersCount = Math.max(1, Math.floor(Number(partnersCount) || 1));

    // Calcul des dépenses, bénéfices et parts
    const totalWorkerSalaries = salaryPerWorker * validWorkersCount;
    const totalMonthlyExpenses = otherExpenses + totalWorkerSalaries;
    const netProfit = monthlyIncome - totalMonthlyExpenses;
    const partnerShare = netProfit / validPartnersCount;

    const handlePrint = (commande) => {
        setSelectedCommande(commande);
        setTimeout(() => {
            window.print();
        }, 300);
    };

    if (loading) {
        return (
            <div className="mobile-app-view" style={{ padding: 50, textAlign: "center" }}>
                <div style={{ fontSize: 40 }}>⏳</div>
                <p style={{ color: "#64748b" }}>{text("loadingInvoices", "Chargement...")}</p>
            </div>
        );
    }

    return (
        <div className="mobile-app-view" style={{ paddingBottom: "90px", direction: language === 'ar' ? 'rtl' : 'ltr' }}>
            
            {/* HEADER */}
            <div className="page-header" style={{ padding: "20px 20px 10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#0f172a", margin: "0 0 5px" }}>
                        🧾 {text("invoices", "Factures")}
                    </h1>
                    <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
                        {text("manageInvoices", "Gestion des factures")}
                    </p>
                </div>
                <button
                    className="primary"
                    onClick={loadCommandes}
                    style={{ padding: "10px", borderRadius: "10px", background: "#f1f5f9", border: "none", cursor: "pointer", fontSize: "18px" }}
                >
                    🔄
                </button>
            </div>

            {error && <div style={{ margin: "0 20px 15px", padding: "10px", background: "#fee2e2", color: "#b91c1c", borderRadius: "8px" }}>⚠️ {error}</div>}

            {/* STATISTIQUES GÉNÉRALES */}
            <div style={{ padding: "0 20px", marginBottom: "20px", display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "10px" }}>
                <div className="stat-card" style={{ minWidth: "140px", flexShrink: 0, display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div className="stat-icon" style={{ fontSize: '24px' }}>🧾</div>
                    <div>
                        <span className="stat-label" style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>{text("invoices", "Factures")}</span>
                        <strong className="stat-value" style={{ fontSize: '18px' }}>{totalFactures}</strong>
                    </div>
                </div>
                <div className="stat-card" style={{ minWidth: "140px", flexShrink: 0, display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div className="stat-icon" style={{ fontSize: '24px' }}>💰</div>
                    <div>
                        <span className="stat-label" style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>{text("total", "Total")}</span>
                        <strong className="stat-value" style={{ fontSize: '16px' }}>{formatPrice(totalMontant)}</strong>
                    </div>
                </div>
                <div className="stat-card" style={{ minWidth: "140px", flexShrink: 0, display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div className="stat-icon" style={{ fontSize: '24px' }}>💵</div>
                    <div>
                        <span className="stat-label" style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>{text("advance", "Avance")}</span>
                        <strong className="stat-value" style={{ fontSize: '16px' }}>{formatPrice(totalAvance)}</strong>
                    </div>
                </div>
                <div className="stat-card" style={{ minWidth: "140px", flexShrink: 0, display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div className="stat-icon" style={{ fontSize: '24px' }}>⏳</div>
                    <div>
                        <span className="stat-label" style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>{text("remaining", "Reste")}</span>
                        <strong className="stat-value" style={{ fontSize: '16px' }}>{formatPrice(totalReste)}</strong>
                    </div>
                </div>
            </div>

            {/* COMPTABILITÉ MENSUELLE */}
            <div className="section-card" style={{ margin: "0 20px 20px" }}>
                <div className="section-header">
                    <h3 style={{ fontSize: "16px", margin: 0 }}>📊 {text("monthlyAccounting", "Comptabilité mensuelle")}</h3>
                </div>
                <p style={{ fontSize: "12px", color: "#64748b", marginTop: "5px", marginBottom: "15px" }}>
                    {text("accountingDesc", "Revenus, dépenses, bénéfice net et part des associés")}
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "20px" }}>
                    <div>
                        <label style={labelStyle}>{text("monthAndYear", "Mois")}</label>
                        <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                        <label style={labelStyle}>{text("otherExpenses", "Autres dépenses")}</label>
                        <input type="number" min="0" step="0.001" value={monthlyExpenses} onChange={(e) => setMonthlyExpenses(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                        <label style={labelStyle}>{text("workerSalary", "Salaire / ouvrier")}</label>
                        <input type="number" min="0" step="0.001" value={workerSalary} onChange={(e) => setWorkerSalary(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                        <label style={labelStyle}>{text("workersCount", "Nb ouvriers")}</label>
                        <input type="number" min="0" step="1" value={workersCount} onChange={(e) => setWorkersCount(e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                        <label style={labelStyle}>{text("partnersCount", "Nb associés")}</label>
                        <input type="number" min="1" step="1" value={partnersCount} onChange={(e) => setPartnersCount(e.target.value)} style={inputStyle} />
                    </div>
                </div>

                <div style={{ background: "#f8fafc", borderRadius: "12px", padding: "15px", marginBottom: "15px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", fontSize: "14px", flexWrap: 'wrap', gap: '5px' }}>
                        <span>📈 {text("monthlyIncome", "Revenus")} ({monthlyCommandes.length} {text("cmd", "cmd")})</span>
                        <b style={{ color: "#16a34a" }}>{formatPrice(monthlyIncome)}</b>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", fontSize: "14px", flexWrap: 'wrap', gap: '5px' }}>
                        <span>👷 {text("workerSalaries", "Salaires")} ({validWorkersCount} × {formatPrice(salaryPerWorker)})</span>
                        <b style={{ color: "#dc2626" }}>{formatPrice(totalWorkerSalaries)}</b>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", fontSize: "14px", flexWrap: 'wrap', gap: '5px' }}>
                        <span>💸 {text("totalExpenses", "Total Dépenses")}</span>
                        <b style={{ color: "#dc2626" }}>{formatPrice(totalMonthlyExpenses)}</b>
                    </div>
                    <hr style={{ border: "0", borderTop: "1px solid #e2e8f0", margin: "10px 0" }} />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "16px", fontWeight: "bold", flexWrap: 'wrap', gap: '5px' }}>
                        <span>💰 {text("netProfit", "Bénéfice net")}</span>
                        <span style={{ color: netProfit >= 0 ? "#16a34a" : "#dc2626" }}>{formatPrice(netProfit)}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px", fontSize: "14px", color: "#4f46e5", flexWrap: 'wrap', gap: '5px' }}>
                        <span>🤝 {text("partnerShare", "Part / associé")} ({validPartnersCount})</span>
                        <b>{formatPrice(partnerShare)}</b>
                    </div>
                </div>
            </div>

            {/* LISTE DES FACTURES */}
            <div style={{ padding: "0 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                    <h3 style={{ margin: 0, fontSize: "16px" }}>{text("invoiceList", "Liste des factures")}</h3>
                    <div className="search-box" style={{ margin: 0, padding: "8px 12px", width: "180px", background: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', gap: '5px' }}>
                        <span>🔍</span>
                        <input
                            type="text"
                            placeholder={text("search", "Chercher...")}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ fontSize: "13px", border: 'none', outline: 'none', width: '100%' }}
                        />
                    </div>
                </div>

                {filteredCommandes.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "40px", background: "#fff", borderRadius: "16px", color: "#94a3b8" }}>
                        <div style={{ fontSize: "30px", marginBottom: "10px" }}>🧾</div>
                        <h3>{text("noInvoice", "Aucune facture")}</h3>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                        {filteredCommandes.map((commande, index) => {
                            const reste = getReste(commande);
                            return (
                                <div key={commande.id || index} className="facture-mobile-card">
                                    
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", flexWrap: 'wrap', gap: '5px' }}>
                                        <strong style={{ fontSize: "15px", color: "#0f172a" }}>
                                            {commande.reference || `FAC-${String(index + 1).padStart(4, "0")}`}
                                        </strong>
                                        <span className={`status-badge ${reste <= 0 ? "green" : "orange"}`}>
                                            {reste <= 0 ? text("paid", "Payée") : text("pending", "En attente")}
                                        </span>
                                    </div>

                                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px", flexWrap: 'wrap' }}>
                                        <div className="client-avatar" style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#e0e7ff", color: "#4f46e5", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "16px" }}>
                                            {String(commande.clientName || "C").charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <b style={{ display: "block", fontSize: "14px" }}>{commande.clientName || "-"}</b>
                                            <small style={{ color: "#64748b", fontSize: "12px" }}>📅 {formatDate(commande.date || commande.createdAt)}</small>
                                        </div>
                                    </div>

                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", background: "#f8fafc", padding: "10px", borderRadius: "10px", marginBottom: "15px", textAlign: "center" }}>
                                        <div>
                                            <div style={{ fontSize: "11px", color: "#64748b" }}>{text("total", "Total")}</div>
                                            <b style={{ fontSize: "13px", color: "#0f172a" }}>{formatPrice(getTotal(commande))}</b>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: "11px", color: "#64748b" }}>{text("advance", "Avance")}</div>
                                            <b style={{ fontSize: "13px", color: "#16a34a" }}>{formatPrice(getAdvance(commande))}</b>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: "11px", color: "#64748b" }}>{text("remaining", "Reste")}</div>
                                            <b style={{ fontSize: "13px", color: "#dc2626" }}>{formatPrice(reste)}</b>
                                        </div>
                                    </div>

                                    <div style={{ display: "flex", gap: "10px" }}>
                                        <button onClick={() => setSelectedCommande(commande)} style={{ flex: 1, padding: "10px", borderRadius: "8px", background: "#eff6ff", border: "none", color: "#2563eb", fontWeight: "bold", cursor: "pointer" }}>
                                            👁️ {text("view", "Voir")}
                                        </button>
                                        <button onClick={() => handlePrint(commande)} style={{ flex: 1, padding: "10px", borderRadius: "8px", background: "#f1f5f9", border: "none", color: "#334155", fontWeight: "bold", cursor: "pointer" }}>
                                            🖨️ {text("print", "Imprimer")}
                                        </button>
                                    </div>

                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* MODAL DÉTAILS FACTURE */}
            {selectedCommande && (
                <div className="modal-overlay" onClick={() => setSelectedCommande(null)} style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "15px", position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999 }}>
                    <div className="modal-content facture-modal" onClick={(event) => event.stopPropagation()} style={{ width: "100%", maxWidth: "450px", background: "#fff", borderRadius: "16px", padding: "20px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
                            <h2 style={{ fontSize: "18px", margin: 0 }}>🧾 {text("invoice", "Facture")}</h2>
                            <button onClick={() => setSelectedCommande(null)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>✕</button>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}>
                            <Detail label={text("client", "Client")}>{selectedCommande.clientName || "-"}</Detail>
                            <Detail label={text("phone", "Téléphone")}>{selectedCommande.phone || "-"}</Detail>
                            <Detail label={text("reference", "Référence")}>{selectedCommande.reference || "-"}</Detail>
                            <Detail label={text("projectType", "Type de projet")}>{selectedCommande.typeProjet || "-"}</Detail>
                            <Detail label={text("total", "Total")}>{formatPrice(getTotal(selectedCommande))}</Detail>
                            <Detail label={text("advance", "Avance")}>{formatPrice(getAdvance(selectedCommande))}</Detail>
                            <Detail label={text("remaining", "Reste")}>{formatPrice(getReste(selectedCommande))}</Detail>
                            <Detail label={text("orderStatus", "Statut")}>{selectedCommande.statut || "-"}</Detail>
                        </div>

                        <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                            <button onClick={() => setSelectedCommande(null)} style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontWeight: "bold" }}>
                                {text("close", "Fermer")}
                            </button>
                            <button onClick={() => handlePrint(selectedCommande)} style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "none", background: "#4f46e5", color: "#fff", cursor: "pointer", fontWeight: "bold" }}>
                                🖨️ {text("print", "Imprimer")}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const inputStyle = {
    width: "100%",
    padding: "10px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "13px",
    boxSizing: "border-box",
    direction: "ltr", // Bech l'champs mte3 l'flous yab9a ltr 7atta fil 3arbi
    textAlign: "right"
};

const labelStyle = {
    display: "block",
    marginBottom: "5px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#475569"
};

function Detail({ label, children }) {
    return (
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "5px" }}>
            <span style={{ color: "#64748b" }}>{label}</span>
            <strong style={{ color: "#0f172a" }}>{children}</strong>
        </div>
    );
}