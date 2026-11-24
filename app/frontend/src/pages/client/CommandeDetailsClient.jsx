import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/api";
import { useLanguage } from "../../contexts/LanguageContext";
import "./ClientMobile.css";

// 👇 1. IMAGE PAR DÉFAUT (Marbre) - Te5dem 100% bla internet
const DEFAULT_MARBLE_IMAGE = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="#f1f5f9"/>
    <path d="M20,40 Q60,20 100,60 T180,80" stroke="#cbd5e1" stroke-width="3" fill="none"/>
    <path d="M10,120 Q50,100 90,140 T190,160" stroke="#94a3b8" stroke-width="3" fill="none"/>
    <path d="M30,180 Q80,160 130,190" stroke="#cbd5e1" stroke-width="3" fill="none"/>
    <text x="100" y="110" font-size="40" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif">🪨</text>
  </svg>`
);

export default function CommandeDetailsClient({ orderData }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t, language } = useLanguage();

    const [commande, setCommande] = useState(orderData || null);
    const [loading, setLoading] = useState(!orderData);
    const [error, setError] = useState("");

    // 👇 2. FIX DATE (Ken l'date fergha, n7ottou l'youm)
    const formatDate = (value) => {
        if (!value) return new Date().toLocaleDateString(language === 'ar' ? 'ar-TN' : 'fr-FR');
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? new Date().toLocaleDateString(language === 'ar' ? 'ar-TN' : 'fr-FR') : date.toLocaleDateString(language === 'ar' ? 'ar-TN' : 'fr-FR');
    };

    const formatMoney = (value) => {
        const num = Number(value ?? 0);
        return Number.isFinite(num) ? num.toLocaleString("fr-TN", { minimumFractionDigits: 3 }) : "0,000";
    };

    // 👇 3. GET IMAGE (M3a Fallback l'image l'asliya)
    const getOrderImage = (cmd) => {
        if (cmd?.imageUrl) {
            return cmd.imageUrl.startsWith("http") 
                ? cmd.imageUrl 
                : `http://${window.location.hostname}:8000${cmd.imageUrl}`;
        }
        return DEFAULT_MARBLE_IMAGE;
    };

    const getStatusClass = (status) => {
        const s = String(status || "").toLowerCase();
        if (s.includes("annul")) return "red";
        if (s.includes("termin") || s.includes("livr")) return "green";
        if (s.includes("fabric") || s.includes("cours") || s.includes("poli")) return "blue";
        return "orange";
    };

    const translateStatus = (status) => {
        if (!status) return t("enAttente") || "En attente";
        const s = status.toLowerCase();
        if (s.includes("fabric")) return t("fabrication") || "En fabrication";
        if (s.includes("cours")) return t("enCours") || "En cours";
        if (s.includes("termin") || s.includes("livr")) return t("termine") || "Terminée";
        if (s.includes("annul")) return t("annulee") || "Annulée";
        return status;
    };

    const getTimelineSteps = (statutActuel) => {
        const s = String(statutActuel || "").toLowerCase();
        const steps = [
            { label: t("commandeRecue") || "Commande reçue", icon: "✔" },
            { label: t("enFabrication") || "En fabrication", icon: "✔" },
            { label: t("enPolissage") || "En polissage", icon: "⚙️" },
            { label: t("preteLivraison") || "Prête à livraison", icon: "4" },
            { label: t("livree") || "Livrée", icon: "5" },
        ];

        let currentIdx = 0;
        if (s.includes("fabric") || s.includes("cours")) currentIdx = 1;
        if (s.includes("poli") || s.includes("finition")) currentIdx = 2;
        if (s.includes("pret") || s.includes("termin")) currentIdx = 3;
        if (s.includes("livr")) currentIdx = 4;

        return steps.map((step, index) => {
            if (index < currentIdx) return { ...step, state: "completed", date: "Terminé" };
            if (index === currentIdx) return { ...step, state: "active", date: "En cours" };
            return { ...step, state: "pending", date: "En attente" };
        });
    };

    useEffect(() => {
        if (orderData) {
            setCommande(orderData);
            setLoading(false);
            return;
        }

        const fetchCommande = async () => {
            setLoading(true);
            setError("");
            try {
                const res = await api.get(`/commandes/${id}`);
                const data = res.data?.commande || res.data;
                if (!data) throw new Error("Commande introuvable.");
                setCommande(data);
            } catch (err) {
                setError("Impossible de charger les détails de cette commande.");
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchCommande();
    }, [id, orderData]);

    if (loading) return <div style={{ padding: 50, textAlign: "center", color: "#4f46e5", fontWeight: "bold" }}>⏳ {t("loading") || "Chargement..."}</div>;
    if (error || !commande) return <div style={{ padding: 20, color: "red", textAlign: "center" }}>⚠️ {error}</div>;

    const steps = getTimelineSteps(commande.statut);
    const activeIndex = steps.findIndex(s => s.state === "active");
    const progress = activeIndex === -1 ? (steps[steps.length - 1].state === "completed" ? 100 : 0) : Math.round((activeIndex / (steps.length - 1)) * 100);

    return (
        <div className="client-app-view" style={{ paddingBottom: orderData ? "0" : "80px", background: orderData ? "transparent" : "#f8fafc", direction: language === 'ar' ? 'rtl' : 'ltr' }}>
            {!orderData && (
                <header className="client-header-dark">
                    <button className="back-btn" onClick={() => navigate("/client/dashboard")}>←</button>
                    <h1>{t("commande") || "Commande"} #{commande.id}</h1>
                    <div style={{ width: "24px" }}></div>
                </header>
            )}

            <div className="client-content" style={{ paddingTop: orderData ? "10px" : "15px" }}>
                
                {/* 👇 CARTE MTE3 L'COMMANDE M3A L'IMAGE */}
                <div className="detail-card-main">
                    <img 
                        src={getOrderImage(commande)} 
                        alt="Marbre" 
                        style={{ background: "#f1f5f9", objectFit: "cover" }}
                        onError={(e) => { 
                            e.target.onerror = null; 
                            e.target.src = DEFAULT_MARBLE_IMAGE; 
                        }}
                    />
                    <div className="detail-info">
                        <h3>{t("commande") || "Commande"} #{commande.id}</h3>
                        <p>{commande.typeProjet || "Projet"} - {commande.typeMarbre || "Marbre"}</p>
                        <p>{commande.longueur || 0} × {commande.largeur || 0} {language === 'ar' ? "سم" : "cm"}</p>
                        <span className={`status-badge ${getStatusClass(commande.statut)}`}>
                            {translateStatus(commande.statut)}
                        </span>
                        <div className="detail-date-price">
                            <span>📅 {formatDate(commande.createdAt || commande.date)}</span>
                            <strong>{formatMoney(commande.totalPrice)} DT</strong>
                        </div>
                    </div>
                </div>

                {/* SUIVI DE FABRICATION */}
                <h3 className="section-title">{t("suiviFabrication") || "Suivi de fabrication"}</h3>
                <div className="timeline">
                    {steps.map((step, idx) => (
                        <div className={`timeline-step ${step.state}`} key={idx}>
                            <div className="step-icon">{step.icon}</div>
                            <div className="step-content">
                                <h4>{step.label}</h4>
                                <p>{step.date}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* PROGRESS BAR */}
                <div className="progress-card">
                    <p>{t("avancement") || "Avancement"}</p>
                    <div className="progress-header">
                        <h2>{progress}%</h2>
                    </div>
                    <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>

                {/* INFOS ATELIER */}
                <div className="info-card">
                    <h3>{t("informations") || "Informations"}</h3>
                    <div className="info-row">
                        <span>🏭 {t("atelier") || "Atelier"}</span> 
                        <b>{commande.atelierName || commande.atelier?.name || "Atelier"}</b>
                    </div>
                    <div className="info-row">
                        <span>📞 {t("telephone") || "Téléphone"}</span> 
                        <b>{commande.atelier?.phone || commande.phone || "—"}</b>
                    </div>
                    <div className="info-row">
                        <span>📍 {t("adresse") || "Adresse"}</span> 
                        <b>{commande.atelier?.adresse || commande.adresse || "—"}</b>
                    </div>
                </div>

            </div>
        </div>
    );
}