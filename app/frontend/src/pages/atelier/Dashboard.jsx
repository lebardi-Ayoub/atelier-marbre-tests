import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import "../../atelier.css";
import { useLanguage } from "../../contexts/LanguageContext";

export default function Dashboard() {
    const navigate = useNavigate();
    const { t, language } = useLanguage(); 

    const [atelier, setAtelier] = useState(null);
    const [clients, setClients] = useState([]);
    const [commandes, setCommandes] = useState([]);
    const [abonnement, setAbonnement] = useState(null);
    const [notifications, setNotifications] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [statusLoading, setStatusLoading] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [imageError, setImageError] = useState(false);

    // HELPERS
    const getApiMessage = (err) => {
        const data = err?.response?.data;
        if (typeof data === "string" && data.trim()) return data;
        return data?.message || data?.detail || data?.error || err?.message || "Une erreur inattendue est survenue.";
    };

    const getArray = (responseData, keys = []) => {
        let data = responseData;
        if (data && !Array.isArray(data) && typeof data === "object") {
            for (const key of keys) {
                if (data[key] !== undefined && data[key] !== null) {
                    data = data[key];
                    break;
                }
            }
        }
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.["hydra:member"])) return data["hydra:member"];
        if (Array.isArray(data?.member)) return data.member;
        return [];
    };

    const getAbonnement = (responseData) => {
        if (!responseData || typeof responseData !== "object") return null;
        const isSubscription = (item) =>
            item && typeof item === "object" && (item.nom !== undefined || item.name !== undefined || item.prix !== undefined || item.dateDebut !== undefined);
        if (!Array.isArray(responseData) && isSubscription(responseData)) return responseData;
        const candidates = [responseData.abonnement, responseData.abonnements, responseData.data, responseData["hydra:member"], responseData.member, responseData];
        for (const candidate of candidates) {
            if (Array.isArray(candidate)) {
                const found = candidate.find(isSubscription);
                if (found) return found;
            }
            if (isSubscription(candidate)) return candidate;
        }
        return null;
    };

    const parseDateSafe = (val) => {
        if (!val) return null;
        if (typeof val === "string") val = val.replace(" ", "T");
        const d = new Date(val);
        return isNaN(d.getTime()) ? null : d;
    };

    const formatDate = (value) => {
        const date = parseDateSafe(value);
        if (!date) return "—";
        const locale = language === "ar" ? "ar-TN" : language === "en" ? "en-US" : "fr-FR";
        return date.toLocaleDateString(locale, { timeZone: "Africa/Tunis" });
    };

    const formatMoney = (value) => {
        const number = Number(value ?? 0);
        return Number.isFinite(number) ? number.toLocaleString("fr-TN", { minimumFractionDigits: 3, maximumFractionDigits: 3 }) : "0,000";
    };

    const calculateDaysLeft = (date) => {
        const end = parseDateSafe(date);
        if (!end) return 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const diff = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : 0;
    };

    const getStatus = (commande) => commande?.statut || commande?.status || "En attente";
    
    const getStatusClass = (status) => {
        const s = String(status || "").toLowerCase();
        if (s.includes("annul")) return "red";
        if (s.includes("termin") || s.includes("livr") || s.includes("fini")) return "green";
        if (s.includes("fabric") || s.includes("production") || s.includes("poli") || s.includes("cours")) return "blue";
        return "orange";
    };

    const getCommandeDate = (commande) => commande?.createdAt || commande?.created_at || commande?.dateCommande || commande?.date || null;
    
    const getTunisiaDateKey = (value) => {
        const date = parseDateSafe(value);
        if (!date) return null;
        const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Tunis", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
        const getPart = (type) => parts.find((part) => part.type === type)?.value;
        return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
    };

    const isOpen = atelier?.isOpen === true || atelier?.isOpen === 1 || atelier?.isOpen === "1" || ["open", "ouvert"].includes(String(atelier?.status ?? "").toLowerCase());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            let atelierResponse;
            try {
                atelierResponse = await api.get("/atelier/me");
            } catch (err) {
                const status = err?.response?.status;
                if (status === 401) { sessionStorage.clear(); navigate("/login", { replace: true }); return; }
                if (status === 403) { setError("Accès refusé."); return; }
                setError(`Impossible de charger les informations : ${getApiMessage(err)}`); return;
            }

            const responseData = atelierResponse?.data;
            const atelierData = responseData?.atelier || responseData?.data || responseData;
            setAtelier(atelierData);

            const results = await Promise.allSettled([api.get("/clients"), api.get("/commandes"), api.get("/abonnements"), api.get("/notifications")]);
            
            if (results[0].status === "fulfilled") setClients(getArray(results[0].value.data, ["clients", "data", "hydra:member"]));
            if (results[1].status === "fulfilled") setCommandes(getArray(results[1].value.data, ["commandes", "data", "hydra:member"]));
            if (results[2].status === "fulfilled") setAbonnement(getAbonnement(results[2].value.data));
            if (results[3].status === "fulfilled") setNotifications(getArray(results[3].value.data, ["notifications", "data", "hydra:member"]));

        } catch (err) {
            setError(getApiMessage(err));
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => { loadDashboard(); }, [loadDashboard]);

    const toggleStatus = async () => {
        if (statusLoading || !atelier?.id) return;
        const newStatus = !isOpen;
        setStatusLoading(true);
        try {
            const response = await api.put(`/atelier/${atelier.id}/status`, { isOpen: newStatus });
            const updated = response?.data?.atelier || response?.data?.data || response?.data;
            setAtelier((prev) => ({ ...prev, ...(updated && typeof updated === "object" ? updated : {}), isOpen: newStatus, status: newStatus ? "ouvert" : "ferme" }));
        } catch (err) {
            alert(`Erreur : ${getApiMessage(err)}`);
        } finally {
            setStatusLoading(false);
        }
    };

    const todayKey = getTunisiaDateKey(currentTime);
    const chiffreAffaires = commandes.reduce((total, c) => {
        const status = String(getStatus(c)).toLowerCase();
        if (status.includes("annul")) return total;
        const cDate = getTunisiaDateKey(getCommandeDate(c));
        if (!cDate || cDate !== todayKey) return total;
        return total + Number(c?.prix || c?.totalPrice || 0);
    }, 0);

    const commandesEnAttente = commandes.filter((c) => getStatusClass(getStatus(c)) === "orange").length;
    const commandesProduction = commandes.filter((c) => getStatusClass(getStatus(c)) === "blue").length;
    const commandesTerminees = commandes.filter((c) => getStatusClass(getStatus(c)) === "green").length;

    const commandesRecentesActives = commandes
        .filter((c) => {
            const s = String(getStatus(c)).toLowerCase();
            if (s.includes("termin") || s.includes("livr") || s.includes("annul")) return false;
            const cDate = parseDateSafe(getCommandeDate(c));
            if (!cDate) return true;
            const diffDays = Math.ceil(Math.abs(new Date() - cDate) / (1000 * 60 * 60 * 24));
            return diffDays <= 7; 
        })
        .sort((a, b) => (parseDateSafe(getCommandeDate(b))?.getTime() || 0) - (parseDateSafe(getCommandeDate(a))?.getTime() || 0))
        .slice(0, 4);

    const profileImage = atelier?.user?.profileImage && !imageError
        ? `http://${window.location.hostname}:8000/uploads/avatars/${atelier.user.profileImage}` 
        : null;

    const localeDate = language === "ar" ? "ar-TN" : "fr-FR";
    const formattedDate = currentTime.toLocaleDateString(localeDate, { weekday: 'short', day: 'numeric', month: 'short' });
    const formattedTime = currentTime.toLocaleTimeString(localeDate, { hour: '2-digit', minute: '2-digit' });

    // 👇 حساب حالة الاشتراك (Sécurité: On lit depuis le backend si disponible)
    const daysLeft = abonnement?.daysLeft !== undefined ? abonnement.daysLeft : calculateDaysLeft(abonnement?.dateExpiration);
    const isSubActive = abonnement?.isExpired !== undefined ? !abonnement.isExpired : daysLeft > 0;

    if (loading) return <div style={{ padding: 20, textAlign: "center", marginTop: "50px" }}>⏳ {t("loading")}</div>;
    if (error && !atelier) return <div style={{ padding: 20, color: "red", textAlign: "center", marginTop: "50px" }}>⚠️ {error}</div>;

    return (
        <div className="mobile-app-view">
            <header className="mobile-app-header">
                <div className="header-left">
                    <div className="header-profile-pic">
                        {profileImage ? (
                            <img src={profileImage} alt="Profil" onError={() => setImageError(true)} />
                        ) : (
                            <span>{atelier?.name ? atelier.name.charAt(0).toUpperCase() : "A"}</span>
                        )}
                    </div>
                    <div className="header-titles">
                        <h1>{atelier?.name || atelier?.nom || "Mon Atelier"}</h1>
                        <p>{t("dashboard")}</p>
                    </div>
                </div>
                <div className="header-right">
                    <div className="notification-bell" onClick={() => navigate("/atelier/notifications")}>
                        🔔 <span className="badge-count">{notifications.length}</span>
                    </div>
                </div>
            </header>

            <div className="mobile-app-content">
                
                {/* 👇 ALERTE ABONNEMENT EXPIRÉ (Bannière Rouge) */}
                {!isSubActive && abonnement && (
                    <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "12px", padding: "15px", marginBottom: "20px", display: "flex", alignItems: "center", gap: "15px" }}>
                        <span style={{ fontSize: "24px" }}>⚠️</span>
                        <div style={{ flex: 1 }}>
                            <h4 style={{ margin: "0 0 5px", color: "#b91c1c", fontSize: "15px", fontWeight: "bold" }}>
                                {t("abonnementExpire") || "Abonnement expiré"}
                            </h4>
                            <p style={{ margin: 0, color: "#7f1d1d", fontSize: "13px", lineHeight: 1.4 }}>
                                Votre abonnement est expiré. Vous ne pouvez plus ajouter de nouvelles commandes. Contactez l'administrateur pour le renouveler.
                            </p>
                        </div>
                    </div>
                )}

                <div className="welcome-banner" style={{ 
                    background: isOpen ? "linear-gradient(135deg, #4f46e5, #6366f1)" : "linear-gradient(135deg, #ef4444, #f87171)",
                    flexDirection: "column",
                    alignItems: "stretch"
                }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                        <div>
                            <h2 style={{ margin: "0 0 5px 0" }}>{t("bonjour")} ! 👋</h2>
                            <p style={{ margin: 0 }}>{isOpen ? t("atelierOuvert") : t("atelierFerme")}</p>
                        </div>
                        <button className="date-btn" onClick={toggleStatus} disabled={statusLoading} style={{ marginTop: 0 }}>
                            {statusLoading ? "..." : isOpen ? `${t("ferme")} 🔴` : `${t("ouvert")} 🟢`}
                        </button>
                    </div>

                    <div style={{ display: "flex", gap: "15px", alignItems: "center", background: "rgba(255,255,255,0.15)", padding: "8px 12px", borderRadius: "10px", alignSelf: "flex-start" }}>
                        <span style={{ fontSize: "13px", fontWeight: "600" }}>📅 {formattedDate}</span>
                        <span style={{ fontSize: "13px", fontWeight: "600", borderLeft: language === "ar" ? "none" : "1px solid rgba(255,255,255,0.3)", borderRight: language === "ar" ? "1px solid rgba(255,255,255,0.3)" : "none", paddingLeft: language === "ar" ? "0" : "15px", paddingRight: language === "ar" ? "15px" : "0" }}>🕒 {formattedTime}</span>
                    </div>
                </div>

                <div className="kpi-grid">
                    <div className="kpi-card" onClick={() => navigate("/atelier/commandes")}>
                        <div className="kpi-icon bg-blue">📋</div>
                        <div className="kpi-info">
                            <p>{t("commandes")}</p>
                            <h3>{commandes.length}</h3>
                            <span className="positive">{t("total")}</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="kpi-card" onClick={() => navigate("/atelier/commandes")}>
                        <div className="kpi-icon bg-orange">⏳</div>
                        <div className="kpi-info">
                            <p>{t("enCours")}</p>
                            <h3>{commandesProduction + commandesEnAttente}</h3>
                            <span className="positive">{t("actif")}</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="kpi-card" onClick={() => navigate("/atelier/commandes")}>
                        <div className="kpi-icon bg-green">✅</div>
                        <div className="kpi-info">
                            <p>{t("terminees")}</p>
                            <h3>{commandesTerminees}</h3>
                            <span className="positive">{t("livrees")}</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="kpi-card">
                        <div className="kpi-icon bg-purple">💰</div>
                        <div className="kpi-info">
                            <p>{t("revenusJour")}</p>
                            <h3>{formatMoney(chiffreAffaires)} DT</h3>
                            <span className="positive">{t("aujourdhui")}</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                </div>

                {/* CARTE MTE3 L'ABONNEMENT */}
                <div className="section-card" style={{ marginBottom: "24px" }}>
                    <div className="section-header">
                        <h3>{t("monAbonnement")}</h3>
                        {abonnement && (
                            <span className={`status-badge ${isSubActive ? "green" : "red"}`}>
                                {isSubActive ? `${daysLeft} ${t("joursRestants")}` : t("abonnementExpire")}
                            </span>
                        )}
                    </div>
                    {abonnement ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                            <div>
                                <h4 style={{ margin: 0, color: '#4f46e5', fontSize: '18px' }}>
                                    {abonnement.nom || abonnement.name || "Plan Standard"}
                                </h4>
                                <p style={{ margin: '5px 0 0', fontSize: '13px', color: '#64748b' }}>
                                    {t("dateExpiration")}: {formatDate(abonnement.dateExpiration || abonnement.dateFin || abonnement.date_expiration)}
                                </p>
                            </div>
                            <div style={{ background: '#e0e7ff', width: "45px", height: "45px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "12px", fontSize: '24px' }}>
                                💎
                            </div>
                        </div>
                    ) : (
                        <p style={{ color: "#888", fontSize: "14px" }}>{t("aucunAbonnement")}</p>
                    )}
                </div>

                <div className="section-card">
                    <div className="section-header">
                        <h3>{t("recentCommandes")}</h3>
                        <a onClick={() => navigate("/atelier/commandes")}>{t("viewAll")}</a>
                    </div>
                    
                    {commandesRecentesActives.length === 0 ? (
                        <p style={{ color: "#888", padding: "10px 0" }}>{t("noCommandes")}</p>
                    ) : (
                        commandesRecentesActives.map((commande, idx) => {
                            const status = getStatus(commande);
                            const statusClass = getStatusClass(status);
                            const commandeDate = getCommandeDate(commande);
                            const isToday = getTunisiaDateKey(commandeDate) === todayKey;
                            
                            let translatedStatus = status;
                            if (status.toLowerCase() === "en attente") translatedStatus = t("enAttente");
                            if (status.toLowerCase() === "en fabrication") translatedStatus = t("fabrication");
                            if (status.toLowerCase() === "terminée") translatedStatus = t("termine");
                            if (status.toLowerCase() === "livrée") translatedStatus = t("livree");
                            if (status.toLowerCase() === "annulée") translatedStatus = t("annulee");
                            
                            return (
                                <div 
                                    className={`list-item ${isToday ? "item-urgent" : ""}`} 
                                    key={commande.id ?? idx} 
                                    onClick={() => navigate(`/atelier/commandes/${commande.id}`)} 
                                    style={{ cursor: "pointer" }}
                                >
                                    <div className={`item-icon ${isToday ? "bg-red-light" : "bg-blue-light"}`}>
                                        {isToday ? "🔥" : "📦"}
                                    </div>
                                    <div className="item-details">
                                        <b>#{commande.id} - {commande.clientName || commande.client?.nom || "Client"}</b>
                                        <p>{commande.description || t("details")}</p>
                                    </div>
                                    <div className="item-meta">
                                        <span className={`status-badge ${statusClass}`}>{translatedStatus}</span>
                                        <small style={{ color: isToday ? "#ef4444" : "#94a3b8", fontWeight: isToday ? "bold" : "normal" }}>
                                            {isToday ? t("aujourdhui") : formatDate(commandeDate)}
                                        </small>
                                    </div>
                                    <span className="chevron">›</span>
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="section-card">
                    <div className="section-header">
                        <h3>{t("status")} {t("commandes")}</h3>
                    </div>
                    
                    <div className="chart-container">
                        <div className="donut-chart">
                            <div className="donut-inner">
                                <h4>{commandes.length}</h4>
                                <p>{t("total")}</p>
                            </div>
                        </div>
                        <div className="chart-legend">
                            <div className="legend-item"><span className="dot orange"></span> {t("enAttente")} <b>{commandesEnAttente}</b></div>
                            <div className="legend-item"><span className="dot blue"></span> {t("enCours")} <b>{commandesProduction}</b></div>
                            <div className="legend-item"><span className="dot green"></span> {t("terminees")} <b>{commandesTerminees}</b></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}