import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import "../../atelier.css";
import { useLanguage } from "../../contexts/LanguageContext";

export default function Historique() {
    const navigate = useNavigate();
    const { t, language } = useLanguage();

    const [historique, setHistorique] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedCommande, setSelectedCommande] = useState(null);

    // ============================================================
    // CHARGER L'HISTORIQUE
    // ============================================================
    const loadHistorique = async () => {
        try {
            setLoading(true);
            const response = await api.get("/commandes/historique");
            let data = response.data;

            if (Array.isArray(data)) setHistorique(data);
            else if (Array.isArray(data?.member)) setHistorique(data.member);
            else if (Array.isArray(data?.commandes)) setHistorique(data.commandes);
            else if (Array.isArray(data?.data)) setHistorique(data.data);
            else setHistorique([]);
        } catch (error) {
            console.error("ERREUR HISTORIQUE:", error);
            alert(error.response?.data?.message || error.response?.data?.error || "Impossible de charger l'historique.");
            setHistorique([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistorique();
    }, []);

    // ============================================================
    // FORMATTERS
    // ============================================================
    const formatMoney = (value) => {
        const number = Number(value || 0);
        return `${number.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DT`;
    };

    const formatDate = (value) => {
        if (!value) return "-";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;
        return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
    };

    const formatDateTime = (value) => {
        if (!value) return "-";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;
        return date.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
    };

    const getClientName = (c) => c?.clientName || c?.client?.nom || c?.client?.name || c?.client?.fullName || "Client";
    const getMarbre = (c) => c?.typeMarbre || c?.marbre || c?.stock?.typeMarbre || "-";
    const getPhone = (c) => c?.phone || c?.telephone || c?.client?.telephone || "-";
    const getTotal = (c) => Number(c?.totalPrice ?? c?.total ?? c?.prixTotal ?? 0);
    const getAdvance = (c) => Number(c?.advance ?? c?.avance ?? 0);
    const getReste = (c) => Math.max(0, getTotal(c) - getAdvance(c));
    const getStatus = (c) => c?.statut || c?.status || "En attente";

    const getStatusClass = (status) => {
        const value = String(status || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (value.includes("termine") || value.includes("livre") || value.includes("pay")) return "success";
        if (value.includes("annul") || value.includes("refus")) return "danger";
        if (value.includes("cours") || value.includes("fabrication")) return "warning";
        return "info";
    };

    // ============================================================
    // RECHERCHE & STATISTIQUES
    // ============================================================
    const filteredHistorique = useMemo(() => {
        const value = search.trim().toLowerCase();
        if (!value) return historique;

        return historique
            .map((group) => {
                const commandes = Array.isArray(group?.commandes) ? group.commandes : [];
                const filteredCommandes = commandes.filter((c) => {
                    const text = [c?.id, c?.reference, getClientName(c), getPhone(c), getMarbre(c), c?.email, c?.adresse, getStatus(c)]
                        .filter(Boolean).join(" ").toLowerCase();
                    return text.includes(value);
                });
                return { ...group, commandes: filteredCommandes, count: filteredCommandes.length };
            })
            .filter((group) => group.commandes.length > 0);
    }, [historique, search]);

    const stats = useMemo(() => {
        let totalCommandes = 0, chiffreAffaires = 0, totalAvance = 0, totalReste = 0;
        historique.forEach((group) => {
            const commandes = Array.isArray(group?.commandes) ? group.commandes : [];
            commandes.forEach((c) => {
                totalCommandes += 1;
                chiffreAffaires += getTotal(c);
                totalAvance += getAdvance(c);
                totalReste += getReste(c);
            });
        });
        return { totalCommandes, chiffreAffaires, totalAvance, totalReste };
    }, [historique]);

    return (
        <div className="mobile-app-view" style={{ paddingBottom: "90px", direction: language === 'ar' ? 'rtl' : 'ltr' }}>
            
            {/* HEADER */}
            <div className="page-header" style={{ padding: "20px 20px 10px", display: "flex", flexDirection: "column", gap: "15px" }}>
                <div>
                    <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#0f172a", margin: "0 0 5px" }}>
                        📚 {t("historique") || "Historique"}
                    </h1>
                    <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
                        {t("historiqueDesc") || "Consultez les commandes archivées de votre atelier."}
                    </p>
                </div>
                <button
                    onClick={() => navigate("/atelier/commandes")}
                    style={{ width: "100%", padding: "14px", borderRadius: "12px", background: "#f1f5f9", border: "1px solid #e2e8f0", fontWeight: "bold", color: "#334155", cursor: "pointer" }}
                >
                    ← {t("retourCommandes") || "Retour aux commandes"}
                </button>
            </div>

            {/* STATISTIQUES */}
            <div style={{ padding: "0 20px", marginBottom: "20px", display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "10px" }}>
                <div className="stat-card" style={{ minWidth: "140px", flexShrink: 0 }}>
                    <div className="stat-icon" style={{ fontSize: '24px' }}>📦</div>
                    <div>
                        <span className="stat-label" style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>{t("commandesArchivees") || "Archivées"}</span>
                        <strong className="stat-value" style={{ fontSize: '18px' }}>{stats.totalCommandes}</strong>
                    </div>
                </div>
                <div className="stat-card" style={{ minWidth: "140px", flexShrink: 0 }}>
                    <div className="stat-icon" style={{ fontSize: '24px' }}>💰</div>
                    <div>
                        <span className="stat-label" style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>{t("chiffreAffaires") || "C.A"}</span>
                        <strong className="stat-value" style={{ fontSize: '16px' }}>{formatMoney(stats.chiffreAffaires)}</strong>
                    </div>
                </div>
                <div className="stat-card" style={{ minWidth: "140px", flexShrink: 0 }}>
                    <div className="stat-icon" style={{ fontSize: '24px' }}>💵</div>
                    <div>
                        <span className="stat-label" style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>{t("totalAvances") || "Avances"}</span>
                        <strong className="stat-value" style={{ fontSize: '16px' }}>{formatMoney(stats.totalAvance)}</strong>
                    </div>
                </div>
                <div className="stat-card" style={{ minWidth: "140px", flexShrink: 0 }}>
                    <div className="stat-icon" style={{ fontSize: '24px' }}>⏳</div>
                    <div>
                        <span className="stat-label" style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>{t("totalRestant") || "Reste"}</span>
                        <strong className="stat-value" style={{ fontSize: '16px' }}>{formatMoney(stats.totalReste)}</strong>
                    </div>
                </div>
            </div>

            {/* RECHERCHE */}
            <div style={{ padding: "0 20px", marginBottom: "20px" }}>
                <div style={{ background: "#fff", padding: "12px 15px", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.02)" }}>
                    <span style={{ fontSize: "18px", color: "#94a3b8" }}>🔎</span>
                    <input
                        type="text"
                        placeholder={t("search") || "Rechercher..."}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ border: "none", outline: "none", width: "100%", fontSize: "14px", background: "transparent" }}
                    />
                </div>
            </div>

            {/* LOADING & EMPTY */}
            {loading ? (
                <div style={{ textAlign: "center", padding: "50px", color: "#64748b" }}>⏳ {t("loading") || "Chargement..."}</div>
            ) : filteredHistorique.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px", background: "#fff", borderRadius: "16px", margin: "0 20px" }}>
                    <div style={{ fontSize: "40px", marginBottom: "10px" }}>📦</div>
                    <h3 style={{ margin: "0 0 5px" }}>{t("aucuneCommandeArchivee") || "Aucune commande archivée"}</h3>
                    <p style={{ color: "#64748b", margin: 0, fontSize: "14px" }}>{t("lesCommandesArchiveesApparaitrontIci") || "Les commandes archivées apparaîtront ici."}</p>
                </div>
            ) : (
                <div style={{ padding: "0 20px" }}>
                    {filteredHistorique.map((group, groupIndex) => {
                        const commandes = Array.isArray(group?.commandes) ? group.commandes : [];
                        return (
                            <div key={`historique-${group?.date || groupIndex}`} style={{ marginBottom: "25px" }}>
                                
                                {/* DATE HEADER */}
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", paddingBottom: "5px", borderBottom: "2px solid #e2e8f0" }}>
                                    <h3 style={{ margin: 0, fontSize: "16px", color: "#1e293b" }}>
                                        📅 {formatDate(group?.date)}
                                    </h3>
                                    <span style={{ fontSize: "13px", color: "#64748b", background: "#f1f5f9", padding: "4px 10px", borderRadius: "8px", fontWeight: "bold" }}>
                                        {commandes.length} {t("commandes") || "Commande(s)"}
                                    </span>
                                </div>

                                {/* CARTES DES COMMANDES */}
                                <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                                    {commandes.map((commande) => {
                                        const status = getStatus(commande);
                                        const statusClass = getStatusClass(status);

                                        return (
                                            <div key={commande.id} className="historique-mobile-card" style={{ background: "#fff", borderRadius: "16px", padding: "16px", boxShadow: "0 4px 15px rgba(0, 0, 0, 0.03)", border: "1px solid #f1f5f9" }}>
                                                
                                                {/* LIGNE 1 : REF + STATUT */}
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                                                    <div>
                                                        <strong style={{ fontSize: "15px", color: "#0f172a" }}>
                                                            #{commande.id} - {commande.reference || `CMD-${commande.id}`}
                                                        </strong>
                                                        <p style={{ margin: "5px 0 0", fontSize: "13px", color: "#64748b" }}>
                                                            👤 {getClientName(commande)} <br /> 📞 {getPhone(commande)}
                                                        </p>
                                                    </div>
                                                    <span className={`status-badge ${statusClass}`} style={{ padding: "4px 10px", borderRadius: "8px", fontSize: "11px" }}>
                                                        {status}
                                                    </span>
                                                </div>

                                                {/* LIGNE 2 : FINANCES */}
                                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", background: "#f8fafc", padding: "10px", borderRadius: "10px", marginBottom: "15px", textAlign: "center" }}>
                                                    <div>
                                                        <div style={{ fontSize: "11px", color: "#64748b" }}>{t("total") || "Total"}</div>
                                                        <b style={{ fontSize: "13px", color: "#0f172a" }}>{formatMoney(getTotal(commande))}</b>
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: "11px", color: "#64748b" }}>{t("advance") || "Avance"}</div>
                                                        <b style={{ fontSize: "13px", color: "#16a34a" }}>{formatMoney(getAdvance(commande))}</b>
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: "11px", color: "#64748b" }}>{t("remaining") || "Reste"}</div>
                                                        <b style={{ fontSize: "13px", color: "#dc2626" }}>{formatMoney(getReste(commande))}</b>
                                                    </div>
                                                </div>

                                                {/* LIGNE 3 : MARBRE + ACTION */}
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                    <span style={{ fontSize: "13px", color: "#475569" }}>🪨 {getMarbre(commande)}</span>
                                                    <button
                                                        onClick={() => setSelectedCommande(commande)}
                                                        style={{ background: "#eff6ff", color: "#2563eb", border: "none", padding: "8px 15px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" }}
                                                    >
                                                        👁 {t("view") || "Voir"}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* MODAL DÉTAILS */}
            {selectedCommande && (
                <div onClick={() => setSelectedCommande(null)} style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "15px", zIndex: 9999 }}>
                    <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: "500px", maxHeight: "90vh", overflowY: "auto", background: "#fff", borderRadius: "16px", padding: "20px", direction: language === 'ar' ? 'rtl' : 'ltr' }}>
                        
                        {/* MODAL HEADER */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: "18px" }}>{t("commande") || "Commande"} #{selectedCommande.id}</h2>
                                <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "13px" }}>{selectedCommande.reference}</p>
                            </div>
                            <button onClick={() => setSelectedCommande(null)} style={{ width: "35px", height: "35px", border: "none", borderRadius: "50%", background: "#f1f5f9", cursor: "pointer", fontSize: "16px" }}>✕</button>
                        </div>

                        {/* INFORMATIONS (Grid) */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                            <InfoCard label={t("client") || "Client"} value={getClientName(selectedCommande)} />
                            <InfoCard label={t("phone") || "Téléphone"} value={getPhone(selectedCommande)} />
                            <InfoCard label={t("email") || "Email"} value={selectedCommande.email || "-"} />
                            <InfoCard label={t("address") || "Adresse"} value={selectedCommande.adresse || "-"} />
                            <InfoCard label={t("projectType") || "Type de projet"} value={selectedCommande.typeProjet || "-"} />
                            <InfoCard label={t("marble") || "Marbre"} value={getMarbre(selectedCommande)} />
                            <InfoCard label={t("finition") || "Finition"} value={selectedCommande.finition || "-"} />
                            <InfoCard label={t("quantity") || "Quantité"} value={selectedCommande.quantite ?? "-"} />
                            <InfoCard label={t("length") || "Longueur"} value={`${selectedCommande.longueur || 0} cm`} />
                            <InfoCard label={t("width") || "Largeur"} value={`${selectedCommande.largeur || 0} cm`} />
                            <InfoCard label={t("surface") || "Surface"} value={`${selectedCommande.surface || 0} m²`} />
                            <InfoCard label={t("prixM2") || "Prix / m²"} value={formatMoney(selectedCommande.prixM2)} />
                            <InfoCard label={t("total") || "Total"} value={formatMoney(getTotal(selectedCommande))} />
                            <InfoCard label={t("advance") || "Avance"} value={formatMoney(getAdvance(selectedCommande))} />
                            <InfoCard label={t("remaining") || "Reste"} value={formatMoney(getReste(selectedCommande))} />
                            <InfoCard label={t("status") || "Statut"} value={getStatus(selectedCommande)} />
                            <InfoCard label={t("dateCommande") || "Date commande"} value={formatDateTime(selectedCommande.date || selectedCommande.createdAt)} />
                            <InfoCard label={t("livraison") || "Date livraison"} value={formatDate(selectedCommande.livraison)} />
                            <InfoCard label={t("dateArchivage") || "Date archivage"} value={formatDateTime(selectedCommande.archivedAt || selectedCommande.archived_at)} />
                        </div>

                        {/* NOTES */}
                        {selectedCommande.notes && (
                            <div style={{ marginTop: "15px", padding: "12px", background: "#f8fafc", borderRadius: "10px" }}>
                                <strong style={{ fontSize: "13px" }}>{t("notes") || "Notes"}</strong>
                                <p style={{ margin: "5px 0 0", color: "#475569", fontSize: "13px", whiteSpace: "pre-wrap" }}>{selectedCommande.notes}</p>
                            </div>
                        )}

                        {/* FOOTER */}
                        <button onClick={() => setSelectedCommande(null)} style={{ width: "100%", marginTop: "20px", padding: "14px", borderRadius: "10px", background: "#4f46e5", color: "#fff", border: "none", fontWeight: "bold", cursor: "pointer" }}>
                            {t("close") || "Fermer"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ================================================================
// COMPOSANTS UTILITAIRES
// ================================================================
function InfoCard({ label, value }) {
    return (
        <div style={{ padding: "10px", border: "1px solid #e2e8f0", borderRadius: "8px", background: "#f8fafc" }}>
            <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>{label}</div>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "#1e293b", wordBreak: "break-word" }}>{value}</div>
        </div>
    );
}