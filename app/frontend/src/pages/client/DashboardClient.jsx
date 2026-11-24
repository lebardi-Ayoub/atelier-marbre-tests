import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext"; 
import CommandeDetailsClient from "./CommandeDetailsClient"; 
import "./ClientMobile.css"; 

// 👇 1. IMAGE PAR DÉFAUT INTÉGRÉE (Fonctionne sans internet)
const DEFAULT_MARBLE_IMAGE = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="#f1f5f9"/>
    <path d="M10,20 Q30,10 50,30 T90,40" stroke="#cbd5e1" stroke-width="1.5" fill="none"/>
    <path d="M5,60 Q25,50 45,70 T95,80" stroke="#94a3b8" stroke-width="1.5" fill="none"/>
    <text x="50" y="55" font-size="24" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif">📦</text>
  </svg>`
);

export default function DashboardClient() {
    const navigate = useNavigate();
    const { token } = useParams();
    const { user } = useAuth() || {};
    const { t, language } = useLanguage();

    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState(false);
    const [clientName, setClientName] = useState("Client");
    const [initials, setInitials] = useState("CL");
    const [selectedOrder, setSelectedOrder] = useState(null); 
    const [workshopStatus, setWorkshopStatus] = useState(null);

    const formatDate = (value) => {
        if (!value) return "—";
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(language === 'ar' ? 'ar-TN' : 'fr-FR', { timeZone: "Africa/Tunis" });
    };

    const formatMoney = (value) => {
        const number = Number(value ?? 0);
        return Number.isFinite(number) ? number.toLocaleString("fr-TN", { minimumFractionDigits: 3 }) : "0,000";
    };

    // 👇 2. GET IMAGE (Avec Fallback Local)
    const getOrderImage = (commande) => {
        if (commande?.imageUrl) {
            return commande.imageUrl.startsWith("http") 
                ? commande.imageUrl 
                : `http://${window.location.hostname}:8000${commande.imageUrl}`;
        }
        return DEFAULT_MARBLE_IMAGE; // Image par défaut intégrée
    };

    const getStatusClass = (status) => {
        const s = String(status || "").toLowerCase();
        if (s.includes("annul")) return "red";
        if (s.includes("termin") || s.includes("livr")) return "green";
        if (s.includes("fabric") || s.includes("cours")) return "blue";
        return "orange";
    };

    const translateStatus = (status) => {
        if (!status) return t("enAttente") || "En attente";
        const s = status.toLowerCase();
        if (s.includes("fabric")) return t("fabrication") || "En fabrication";
        if (s.includes("cours")) return t("enCours") || "En cours";
        if (s.includes("termin") || s.includes("livr")) return t("termine") || "Terminée";
        if (s.includes("annul")) return t("annulee") || "Annulée";
        return t("enAttente") || "En attente";
    };

    const handleOrderClick = (order) => {
        if (token) setSelectedOrder(order);
        else navigate(`/client/commandes/${order.id}`);
    };

    useEffect(() => {
        const initData = async () => {
            setLoading(true);
            setApiError(false);

            if (token) {
                try {
                    const res = await api.get(`/commandes/tracking/${token}`, { skipAuth: true });
                    const data = res.data?.commande || res.data;
                    if (data) {
                        setCommandes([data]);
                        setClientName(data.clientName || "Client");
                        setInitials((data.clientName || "CL").substring(0, 2).toUpperCase());
                        setWorkshopStatus(data.atelier?.isOpen ?? null);
                    }
                } catch (err) { 
                    setApiError(true); 
                } finally { 
                    setLoading(false); 
                }
                return;
            }

            if (user && (user.nom || user.name || user.email)) {
                const name = user.nom || user.name || user.email.split("@")[0];
                setClientName(name);
                setInitials(name.substring(0, 2).toUpperCase());
            } else {
                const storedEmail = sessionStorage.getItem("email");
                if (storedEmail) {
                    const name = storedEmail.split("@")[0];
                    setClientName(name);
                    setInitials(name.substring(0, 2).toUpperCase());
                }
            }

            try {
                const res = await api.get("/commandes");
                let list = res.data?.commandes || res.data || [];
                setCommandes(list);
                if (list.length > 0 && list[0].atelierIsOpen !== undefined) {
                    setWorkshopStatus(list[0].atelierIsOpen);
                }
            } catch (err) {
                setApiError(true);
            } finally {
                setLoading(false);
            }
        };
        initData();
    }, [user, token]);

    const stats = {
        total: commandes.length,
        enAttente: commandes.filter(c => getStatusClass(c.statut) === "orange").length,
        enCours: commandes.filter(c => getStatusClass(c.statut) === "blue").length,
        terminees: commandes.filter(c => getStatusClass(c.statut) === "green").length,
        annulees: commandes.filter(c => getStatusClass(c.statut) === "red").length,
    };

    const recentOrders = [...commandes].slice(0, 3);

    if (loading) return <div style={{ padding: 50, textAlign: "center", color: "#4f46e5", fontWeight: "bold" }}>⏳ {t("loading") || "Chargement..."}</div>;

    return (
        <div className="client-app-view" style={{ direction: language === 'ar' ? 'rtl' : 'ltr' }}>
            {apiError && <div style={{ background: "#fef2f2", color: "#b91c1c", padding: "10px", textAlign: "center", fontSize: "12px", fontWeight: "bold" }}>⚠️ Mode Démo</div>}

            <header className="client-header">
                <div>
                    <p className="client-greeting">{t("bonjour") || "Bonjour"},</p>
                    <h1 className="client-name">{clientName} 👋</h1>
                </div>
                <div className="client-header-actions">
                    <div className="client-bell">🔔 <span className="badge">3</span></div>
                    <div className="client-avatar">{initials}</div>
                </div>
            </header>

            <div className="client-content">
                {/* Bannière Atelier Ouvert / Fermé */}
                {workshopStatus !== null && (
                    <div style={{ background: workshopStatus ? "#dcfce7" : "#fee2e2", border: `1px solid ${workshopStatus ? "#bbf7d0" : "#fecaca"}`, borderRadius: "12px", padding: "12px 15px", marginBottom: "20px", display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ fontSize: "24px" }}>{workshopStatus ? "🟢" : "🔴"}</div>
                        <div>
                            <h4 style={{ margin: "0 0 3px", color: workshopStatus ? "#166534" : "#b91c1c", fontSize: "14px", fontWeight: "bold" }}>
                                {workshopStatus ? (t("atelierOuvert") || "الورشة مفتوحة") : (t("atelierFerme") || "الورشة مغلقة")}
                            </h4>
                            <p style={{ margin: 0, color: workshopStatus ? "#15803d" : "#991b1b", fontSize: "12px" }}>
                                {workshopStatus ? (language === 'ar' ? "يمكنك تقديم طلباتك الآن." : "Vous pouvez passer vos commandes maintenant.") : (language === 'ar' ? "الطلبات متوقفة مؤقتاً." : "Les commandes sont temporairement suspendues.")}
                            </p>
                        </div>
                    </div>
                )}

                {/* Bannière Bleue */}
                <div className="client-blue-banner">
                    <div>
                        <h2>{t("commandes") || "Mes commandes"}</h2>
                        <div className="banner-number">{stats.total}</div>
                        <p>{t("commandesTotal") || "commandes au total"}</p>
                    </div>
                    <div className="banner-icon">🛍️</div>
                </div>

                {/* KPI Grid */}
                <div className="client-kpi-grid">
                    <div className="client-kpi-card">
                        <div className="kpi-icon orange">⏳</div>
                        <h3>{stats.enAttente}</h3>
                        <p>{t("enAttente") || "En attente"}</p>
                    </div>
                    <div className="client-kpi-card">
                        <div className="kpi-icon blue">⚙️</div>
                        <h3>{stats.enCours}</h3>
                        <p>{t("enCours") || "En cours"}</p>
                    </div>
                    <div className="client-kpi-card">
                        <div className="kpi-icon green">✅</div>
                        <h3>{stats.terminees}</h3>
                        <p>{t("terminees") || "Terminées"}</p>
                    </div>
                    <div className="client-kpi-card">
                        <div className="kpi-icon red">✖️</div>
                        <h3>{stats.annulees}</h3>
                        <p>{t("annulee") || "Annulées"}</p>
                    </div>
                </div>

                {/* Liste des commandes récentes */}
                <div className="client-section">
                    <div className="client-section-header">
                        <h3>{t("recentCommandes") || "Mes commandes récentes"}</h3>
                        <span onClick={() => !token && navigate("/client/commandes")}>{t("viewAll") || "Voir tout"}</span>
                    </div>
                    
                    {recentOrders.length === 0 ? (
                        <p style={{ color: "#64748b", fontSize: "14px" }}>{t("noCommandes") || "Aucune commande récente."}</p>
                    ) : (
                        recentOrders.map((order) => (
                            <div className="client-order-card" key={order.id} onClick={() => handleOrderClick(order)}>
                                {/* 👇 L'IMAGE AVEC FALLBACK INTÉGRÉ */}
                                <img 
                                    src={getOrderImage(order)} 
                                    alt="Marbre" 
                                    className="order-img" 
                                    onError={(e) => { 
                                        e.target.onerror = null; 
                                        e.target.src = DEFAULT_MARBLE_IMAGE; 
                                    }} 
                                />
                                
                                <div className="order-info">
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%" }}>
                                        <div>
                                            <h4>{order.typeProjet || "Projet"} - {order.typeMarbre || "Marbre"}</h4>
                                            <p>{order.longueur || 0} × {order.largeur || 0} {language === 'ar' ? "سم" : "cm"}</p>
                                        </div>
                                        <span className={`status-badge ${getStatusClass(order.statut)}`} style={{ marginInlineStart: "10px" }}>
                                            {translateStatus(order.statut)}
                                        </span>
                                    </div>
                                    <div className="order-bottom" style={{ marginTop: "10px" }}>
                                        <span className="order-date">📅 {formatDate(order.createdAt || order.date)}</span>
                                        <strong className="order-price">{formatMoney(order.totalPrice)} DT</strong>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* QR Code */}
                <div className="client-quick-qr">
                    <div className="qr-icon">🔳</div>
                    <div style={{ flex: 1 }}>
                        <h4>{t("qrTrackingTitle") || "Suivi rapide"}</h4>
                        <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#3b82f6" }}>
                            {language === 'ar' ? "امسح رمز QR الخاص بك لمعرفة حالة طلبك" : "Scannez votre QR Code pour voir l'état de votre commande"}
                        </p>
                    </div>
                    <span className="chevron">‹</span>
                </div>

                {/* Notifications */}
                <div className="client-section">
                    <div className="client-section-header">
                        <h3>{t("notifications") || "Notifications"}</h3>
                        <span>{t("viewAll") || "Voir tout"}</span>
                    </div>
                    <div className="client-notif-item">
                        <div className="notif-icon green">✔</div>
                        <div>
                            <p><b>{t("commande") || "Commande"} #1254</b> {language === 'ar' ? "قيد التنفيذ" : "est en fabrication"}</p>
                            <small>{language === 'ar' ? "منذ ساعة" : "Il y a 1h"}</small>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal pour les détails */}
            {selectedOrder && (
                <div className="custom-modal-overlay" onClick={() => setSelectedOrder(null)}>
                    <div className="custom-modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="close-modal-btn" onClick={() => setSelectedOrder(null)}>✕</button>
                        <CommandeDetailsClient orderData={selectedOrder} />
                    </div>
                </div>
            )}
        </div>
    );
}