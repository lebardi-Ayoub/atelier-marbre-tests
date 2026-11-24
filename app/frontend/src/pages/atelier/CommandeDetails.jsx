import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/api";
import "../../atelier.css";

export default function CommandeDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [commande, setCommande] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    // 👇 State pour gérer l'erreur de chargement de l'image QR
    const [qrError, setQrError] = useState(false);

    // ================= FORMATTERS =================
    const formatMoney = (value) => {
        const num = Number(value ?? 0);
        return Number.isFinite(num) 
            ? num.toLocaleString("fr-TN", { minimumFractionDigits: 3, maximumFractionDigits: 3 }) 
            : "0,000";
    };

    const getStatusClass = (status) => {
        const s = String(status || "").toLowerCase();
        if (s.includes("annul")) return "danger";
        if (s.includes("termin") || s.includes("livr")) return "success";
        if (s.includes("fabric") || s.includes("production")) return "warning";
        return "pending"; // En attente
    };

    // ================= LOAD DATA =================
    useEffect(() => {
        setLoading(true);
        setError("");
        setQrError(false); // Reset l'erreur QR ki tbadel commande

        api.get(`/commandes/${id}`)
            .then((res) => {
                // Gestion des différentes formes de réponses API
                const data = res.data?.data || res.data?.commande || res.data;
                if (!data || typeof data !== "object") {
                    throw new Error("Format de données invalide.");
                }
                setCommande(data);
            })
            .catch((err) => {
                console.error("DETAIL ERROR:", err.response?.data || err);
                setError(
                    err.response?.data?.message || 
                    "Impossible de charger les détails de cette commande."
                );
            })
            .finally(() => {
                setLoading(false);
            });
    }, [id]);

    // ================= LOADING & ERROR VIEWS =================
    if (loading) {
        return (
            <div style={{ padding: 20, textAlign: "center", marginTop: "50px", color: "#4f46e5" }}>
                <div style={{ fontSize: "30px", marginBottom: "10px" }}>⏳</div>
                <h3>Chargement des détails...</h3>
            </div>
        );
    }

    if (error || !commande) {
        return (
            <div className="mobile-app-view" style={{ padding: "20px" }}>
                <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "20px", borderRadius: "16px", textAlign: "center", marginTop: "30px" }}>
                    <h2 style={{ margin: "0 0 10px" }}>⚠️ Erreur</h2>
                    <p style={{ marginBottom: "20px" }}>{error || "Commande introuvable."}</p>
                    <button 
                        className="primary" 
                        style={{ width: "100%", padding: "14px", borderRadius: "10px", border: "none", background: "#b91c1c", color: "#fff", fontWeight: "bold", cursor: "pointer" }} 
                        onClick={() => navigate("/atelier/commandes")}
                    >
                        Retour aux commandes
                    </button>
                </div>
            </div>
        );
    }

    // ================= CALCULS SÉCURISÉS =================
    const total = Number(commande.totalPrice || 0);
    const advance = Number(commande.advance || 0);
    const reste = total - advance;

    // 👇 Logique pour construire l'URL du QR Code de manière sécurisée
    const getQrUrl = () => {
        if (!commande.qrCode) return null;
        const baseUrl = `http://${window.location.hostname}:8000`;
        
        if (commande.qrCode.startsWith("http")) {
            return commande.qrCode; // L'API a déjà donné le lien complet
        }
        if (commande.qrCode.includes("uploads/")) {
            return `${baseUrl}/${commande.qrCode}`; // L'API a donné le chemin depuis public/
        }
        return `${baseUrl}/uploads/qrcode/${commande.qrCode}`; // Chemin par défaut
    };

    return (
        <div className="mobile-app-view">
            {/* HEADER MOBILE (Retour + Titre + Badge) */}
            <header className="mobile-app-header" style={{ paddingBottom: "10px" }}>
                <div className="header-left">
                    <button 
                        onClick={() => navigate("/atelier/commandes")} 
                        style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer", color: "#4f46e5", paddingRight: "10px" }}
                    >
                        ←
                    </button>
                    <div className="header-titles">
                        <h1>Commande #{commande.id}</h1>
                        <p>Détails du projet</p>
                    </div>
                </div>
                
                {/* Badge Statut dans le header */}
                <span className={`status-badge ${getStatusClass(commande.statut)}`} style={{ fontSize: "12px", padding: "6px 12px" }}>
                    {commande.statut || "En attente"}
                </span>
            </header>

            <div className="mobile-app-content" style={{ paddingTop: "10px", paddingBottom: "100px" }}>
                
                {/* SECTION 1 : CLIENT */}
                <div className="section-card">
                    <h3 style={{ margin: "0 0 15px", fontSize: "16px", color: "#0f172a" }}>👤 Informations Client</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        <div className="detail-row"><span>Nom</span> <b>{commande.clientName || "-"}</b></div>
                        <div className="detail-row"><span>Téléphone</span> <b>{commande.phone || "-"}</b></div>
                        <div className="detail-row"><span>Email</span> <b>{commande.email || "-"}</b></div>
                        <div className="detail-row"><span>Adresse</span> <b>{commande.adresse || "-"}</b></div>
                    </div>
                </div>

                {/* SECTION 2 : MARBRE ET DIMENSIONS */}
                <div className="section-card">
                    <h3 style={{ margin: "0 0 15px", fontSize: "16px", color: "#0f172a" }}>🪨 Spécifications Marbre</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        <div className="detail-row"><span>Type de marbre</span> <b>{commande.typeMarbre || "-"}</b></div>
                        <div className="detail-row"><span>Projet</span> <b>{commande.typeProjet || "-"}</b></div>
                        <div className="detail-row"><span>Finition</span> <b>{commande.finition || "-"}</b></div>
                        
                        <hr style={{ border: "0", borderTop: "1px solid #f1f5f9", margin: "5px 0" }} />
                        
                        <div className="detail-row"><span>Longueur</span> <b>{commande.longueur || 0} m</b></div>
                        <div className="detail-row"><span>Largeur</span> <b>{commande.largeur || 0} m</b></div>
                        <div className="detail-row"><span>Quantité</span> <b>{commande.quantite || 1}</b></div>
                        <div className="detail-row"><span>Surface totale</span> <b style={{ color: "#4f46e5" }}>{commande.surface || 0} m²</b></div>
                    </div>
                </div>

                {/* SECTION 3 : FINANCES */}
                <div className="section-card" style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                    <h3 style={{ margin: "0 0 15px", fontSize: "16px", color: "#0f172a" }}>💰 Détails Financiers</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        <div className="detail-row"><span>Prix / m²</span> <b>{formatMoney(commande.prixM2)} DT</b></div>
                        <div className="detail-row"><span>Total à payer</span> <b style={{ fontSize: "18px", color: "#0f172a" }}>{formatMoney(total)} DT</b></div>
                        <div className="detail-row"><span>Avance versée</span> <b style={{ color: "#16a34a" }}>{formatMoney(advance)} DT</b></div>
                        
                        <hr style={{ border: "0", borderTop: "1px dashed #cbd5e1", margin: "5px 0" }} />
                        
                        <div className="detail-row" style={{ alignItems: "center" }}>
                            <span style={{ fontWeight: "bold", color: "#ef4444" }}>Reste à payer</span> 
                            <b style={{ fontSize: "20px", color: "#ef4444" }}>{formatMoney(reste)} DT</b>
                        </div>
                    </div>
                </div>

                {/* SECTION 4 : QR CODE (AVEC SÉCURITÉ) */}
                <div className="section-card" style={{ textAlign: "center" }}>
                    <h3 style={{ margin: "0 0 15px", fontSize: "16px", color: "#0f172a" }}>📱 QR Code Tracking</h3>
                    
                    {commande.qrCode && !qrError ? (
                        <div style={{ display: "inline-block", padding: "10px", background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                            <img
                                src={getQrUrl()}
                                width="180"
                                alt="QR Code"
                                onError={() => setQrError(true)} // 👈 Si l'image échoue, on affiche le fallback
                                style={{ display: "block", borderRadius: "8px" }}
                            />
                        </div>
                    ) : (
                        <div style={{ padding: "25px 15px", background: "#f8fafc", borderRadius: "12px", border: "1px dashed #cbd5e1" }}>
                            <span style={{ fontSize: "30px", opacity: 0.5 }}>🔗</span>
                            <p style={{ margin: "10px 0 0", color: "#64748b", fontSize: "14px", fontWeight: "500" }}>
                                QR Code non disponible
                            </p>
                        </div>
                    )}
                    
                    <p style={{ margin: "15px 0 0", fontSize: "13px", color: "#64748b" }}>
                        Scannez pour suivre l'état de la commande
                    </p>
                </div>

                {/* BOUTON RETOUR */}
                <button 
                    className="primary" 
                    style={{ width: "100%", marginTop: "10px", padding: "16px", fontSize: "15px", borderRadius: "12px", fontWeight: "bold" }}
                    onClick={() => navigate("/atelier/commandes")}
                >
                    ← Retour aux commandes
                </button>

            </div>
        </div>
    );
}