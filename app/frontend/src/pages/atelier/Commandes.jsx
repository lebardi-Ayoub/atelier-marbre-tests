import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import { useLanguage } from "../../contexts/LanguageContext";
import "../../atelier.css";

export default function Commandes() {
    const navigate = useNavigate();
    const { t, language } = useLanguage();

    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    
    // Modal QR
    const [selectedCommandeQR, setSelectedCommandeQR] = useState(null);

    // ==========================================
    // CHARGEMENT DES COMMANDES
    // ==========================================
    const loadCommandes = async () => {
        try {
            setLoading(true);
            const response = await api.get("/commandes");
            const data = Array.isArray(response.data) 
                ? response.data 
                : response.data?.commandes || response.data?.data || [];
            setCommandes(data);
        } catch (error) {
            console.error("Erreur chargement commandes:", error);
            alert(t("erreurChargement") || "Impossible de charger les commandes.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCommandes();
    }, []);

    // ==========================================
    // ACTIONS
    // ==========================================
    const handleDelete = async (id) => {
        if (!window.confirm(t("confirm") + " : " + t("delete") + " ?")) return;
        try {
            await api.delete(`/commandes/${id}`);
            setCommandes(commandes.filter(c => c.id !== id));
        } catch (error) {
            alert(t("error") + " : " + t("delete"));
        }
    };

    const handleDeleteAll = async () => {
        if (!window.confirm(t("confirm") + " : " + t("supprimerTout") + " ?")) return;
        try {
            await api.post("/commandes/archive-all");
            setCommandes([]);
            alert(t("success"));
        } catch (error) {
            alert(t("error"));
        }
    };

    const handleUpdateStatut = async (id, newStatut) => {
        try {
            setCommandes(prev => prev.map(c => c.id === id ? { ...c, statut: newStatut } : c));
            await api.put(`/commandes/${id}`, { statut: newStatut });
        } catch (error) {
            alert(t("error"));
            loadCommandes();
        }
    };

    // ==========================================
    // FILTRAGE
    // ==========================================
    const filteredCommandes = useMemo(() => {
        const val = search.toLowerCase();
        return commandes.filter((c) => 
            (c.clientName || "").toLowerCase().includes(val) ||
            (c.reference || "").toLowerCase().includes(val) ||
            (c.phone || "").toLowerCase().includes(val) ||
            (c.typeMarbre || "").toLowerCase().includes(val)
        );
    }, [commandes, search]);

    // ==========================================
    // HELPERS
    // ==========================================
    const getStatusClass = (status) => {
        const s = String(status || "").toLowerCase();
        if (s.includes("annul")) return "red";
        if (s.includes("termin") || s.includes("livr")) return "green";
        if (s.includes("fabric") || s.includes("cours")) return "blue";
        return "orange";
    };

    // 👇 FONCTION BEch TSALE7 L'URL MTE3 L'IMAGE (T7AWEL localhost L'IP)
    const getQrUrl = (commande) => {
        if (!commande) return null;
        let url = commande.qrCodeUrl || commande.qrCode;
        if (!url) return null;

        // 1. Ken fiha localhost, nbadlouha b'IP mte3 l'serveur
        if (url.includes("localhost")) {
            url = url.replace("localhost", window.location.hostname);
        }
        // 2. Ken ma t7attaitch http, nzidouha
        if (!url.startsWith("http")) {
            url = `http://${window.location.hostname}:8000${url.startsWith("/") ? "" : "/"}${url}`;
        }
        return url;
    };

    // ==========================================
    // RENDER
    // ==========================================
    return (
        <div className="mobile-app-view" style={{ paddingBottom: "90px", direction: language === 'ar' ? 'rtl' : 'ltr' }}>
            
            {/* HEADER */}
            <div className="page-header" style={{ padding: "20px 20px 10px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "15px" }}>
                <div>
                    <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#0f172a", margin: "0 0 5px" }}>
                        📦 {t("commandesTitle")}
                    </h1>
                    <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
                        {t("gererCommandes") || "Gérez et suivez l'état de vos commandes."}
                    </p>
                </div>
                
                {/* BOUTONS D'ACTION */}
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", width: "100%" }}>
                    <button 
                        onClick={() => navigate("/atelier/historique")}
                        style={{ flex: 1, padding: "12px", borderRadius: "10px", background: "#f1f5f9", border: "1px solid #e2e8f0", fontWeight: "bold", color: "#334155", cursor: "pointer" }}
                    >
                        📚 {t("historique")}
                    </button>
                    <button 
                        onClick={handleDeleteAll}
                        style={{ flex: 1, padding: "12px", borderRadius: "10px", background: "#fef2f2", border: "1px solid #fecaca", fontWeight: "bold", color: "#dc2626", cursor: "pointer" }}
                    >
                        🗑️ {t("supprimerTout")}
                    </button>
                </div>

                <button 
                    onClick={() => navigate("/atelier/commandes/new")}
                    style={{ width: "100%", padding: "14px", borderRadius: "12px", background: "linear-gradient(135deg, #4f46e5, #7c3aed)", color: "#fff", border: "none", fontWeight: "bold", fontSize: "15px", boxShadow: "0 4px 12px rgba(79,70,229,0.3)", cursor: "pointer" }}
                >
                    + {t("nouvelleCommande")}
                </button>
            </div>

            {/* BARRE DE RECHERCHE */}
            <div style={{ padding: "0 20px", marginBottom: "20px" }}>
                <div style={{ background: "#fff", padding: "12px 15px", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.02)" }}>
                    <span style={{ fontSize: "18px", color: "#94a3b8" }}>🔎</span>
                    <input 
                        type="text" 
                        placeholder={t("searchCommandes")} 
                        value={search} 
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ border: "none", outline: "none", width: "100%", fontSize: "14px", background: "transparent" }}
                    />
                </div>
            </div>

            {/* LISTE DES COMMANDES (MOBILE CARDS) */}
            <div style={{ padding: "0 20px" }}>
                {loading ? (
                    <div style={{ textAlign: "center", padding: "50px", color: "#64748b" }}>⏳ {t("loading")}</div>
                ) : filteredCommandes.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8", background: "#fff", borderRadius: "16px" }}>
                        {t("noCommandes")}
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                        {filteredCommandes.map((commande) => {
                            const status = commande.statut || "En attente";
                            const statusClass = getStatusClass(status);

                            return (
                                <div key={commande.id} className="commande-mobile-card">
                                    
                                    {/* LIGNE 1 : ID + CLIENT + STATUT */}
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                                        <div>
                                            <h3 style={{ margin: "0 0 4px", fontSize: "16px", fontWeight: "800", color: "#0f172a" }}>
                                                #{commande.id} - {commande.clientName || "-"}
                                            </h3>
                                            <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                                                📞 {commande.phone || "-"}
                                            </p>
                                        </div>
                                        <span className={`status-badge ${statusClass}`} style={{ fontSize: "11px", padding: "5px 10px" }}>
                                            {status}
                                        </span>
                                    </div>

                                    {/* LIGNE 2 : DETAILS (Marbre, Prix) */}
                                    <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", marginBottom: "15px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                                        <div style={{ fontSize: "12px", color: "#64748b" }}>
                                            {t("typeMarbre")}: <br/><b style={{ color: "#0f172a", fontSize: "13px" }}>{commande.typeMarbre || "-"}</b>
                                        </div>
                                        <div style={{ fontSize: "12px", color: "#64748b" }}>
                                            {t("total")}: <br/><b style={{ color: "#0f172a", fontSize: "13px" }}>{commande.totalPrice || 0} DT</b>
                                        </div>
                                        <div style={{ fontSize: "12px", color: "#64748b" }}>
                                            {t("avance")}: <br/><b style={{ color: "#16a34a", fontSize: "13px" }}>{commande.advance || 0} DT</b>
                                        </div>
                                        <div style={{ fontSize: "12px", color: "#64748b" }}>
                                            {t("reste")}: <br/><b style={{ color: "#dc2626", fontSize: "13px" }}>{commande.reste || 0} DT</b>
                                        </div>
                                    </div>

                                    {/* LIGNE 3 : CHANGEMENT DE STATUT */}
                                    <div style={{ marginBottom: "15px" }}>
                                        <select 
                                            value={status} 
                                            onChange={(e) => handleUpdateStatut(commande.id, e.target.value)}
                                            style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", fontSize: "13px", fontWeight: "600", color: "#334155", cursor: "pointer" }}
                                        >
                                            <option value="En attente">{t("enAttente")}</option>
                                            <option value="En fabrication">{t("fabrication")}</option>
                                            <option value="Terminée">{t("termine")}</option>
                                            <option value="Livrée">{t("livree")}</option>
                                            <option value="Annulée">{t("annulee")}</option>
                                        </select>
                                    </div>

                                    {/* LIGNE 4 : ACTIONS */}
                                    <div style={{ display: "flex", gap: "8px", borderTop: "1px solid #f1f5f9", paddingTop: "12px" }}>
                                        <button onClick={() => navigate(`/atelier/commandes/${commande.id}`)} style={{ flex: 1, background: "#eff6ff", color: "#2563eb", border: "none", padding: "10px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" }}>
                                            👁️ {t("view")}
                                        </button>
                                        <button onClick={() => setSelectedCommandeQR(commande)} style={{ flex: 1, background: "#fdf4ff", color: "#c026d3", border: "none", padding: "10px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" }}>
                                            📱 QR Code
                                        </button>
                                        <button onClick={() => handleDelete(commande.id)} style={{ flex: 1, background: "#fef2f2", color: "#dc2626", border: "none", padding: "10px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" }}>
                                            🗑️
                                        </button>
                                    </div>

                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* MODAL QR CODE */}
            {selectedCommandeQR && (
                <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }} onClick={() => setSelectedCommandeQR(null)}>
                    <div style={{ background: "#fff", borderRadius: "20px", maxWidth: "400px", width: "100%", padding: "25px", textAlign: "center", boxShadow: "0 10px 40px rgba(0,0,0,0.2)", direction: language === 'ar' ? 'rtl' : 'ltr' }} onClick={(e) => e.stopPropagation()}>
                        
                        <h2 style={{ fontSize: "18px", marginBottom: "5px", color: "#0f172a" }}>{t("qrTrackingTitle") || "Suivi par QR Code"}</h2>
                        <p style={{ color: "#64748b", marginBottom: "20px", fontSize: "13px" }}>{t("commande") || "Commande"} #{selectedCommandeQR.id} - {selectedCommandeQR.clientName}</p>
                        
                        {/* 👇 L'IMAGE MTE3 L'QR CODE M3A L'FIX */}
                        <div style={{ width: "220px", height: "220px", margin: "0 auto", background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                            {getQrUrl(selectedCommandeQR) ? (
                                <img 
                                    src={getQrUrl(selectedCommandeQR)} 
                                    alt="QR Code" 
                                    style={{ width: "100%", height: "100%", objectFit: "contain" }} 
                                    onError={(e) => {
                                        e.target.style.display = "none";
                                        e.target.parentElement.innerHTML = `<div style="padding:20px; color:#b91c1c; font-size:13px;">⚠️ Image introuvable sur le serveur. Veuillez régénérer le QR Code.</div>`;
                                    }}
                                />
                            ) : (
                                <div style={{ padding: "20px", color: "#64748b", fontSize: "13px" }}>
                                    ⚠️ QR Code non généré
                                </div>
                            )}
                        </div>

                        {/* 👇 L'LIEN MTE3 L'TRACKING */}
                        {selectedCommandeQR.qrToken && (
                            <div style={{ marginTop: "20px", background: "#f8fafc", padding: "12px", borderRadius: "8px", fontSize: "13px", wordBreak: "break-all" }}>
                                <strong style={{ display: "block", marginBottom: "5px", color: "#334155" }}>{t("trackingLink") || "Lien de suivi"} :</strong>
                                <a href={`/tracking/${selectedCommandeQR.qrToken}`} target="_blank" rel="noreferrer" style={{ color: "#2563eb", fontWeight: "bold", textDecoration: "none" }}>
                                    {t("view") || "Afficher le lien"}
                                </a>
                            </div>
                        )}

                        <button 
                            onClick={() => setSelectedCommandeQR(null)} 
                            style={{ marginTop: "25px", width: "100%", padding: "14px", borderRadius: "10px", background: "#4f46e5", color: "#fff", fontWeight: "bold", border: "none", cursor: "pointer" }}
                        >
                            {t("close") || "Fermer"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}