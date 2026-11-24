import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import api from "../../api/api";
import { useLanguage } from "../../contexts/LanguageContext";

export default function MobileBottomNav({ role = "atelier" }) {
    const [showMore, setShowMore] = useState(false);
    const [abonnement, setAbonnement] = useState(null);
    const { t } = useLanguage(); 

    useEffect(() => {
        if (role === "atelier") {
            const fetchSub = async () => {
                try {
                    const res = await api.get("/abonnements");
                    const data = res.data?.abonnements || res.data?.data || res.data;
                    if (Array.isArray(data) && data.length > 0) setAbonnement(data[0]);
                    else if (data && typeof data === 'object' && !Array.isArray(data)) setAbonnement(data);
                } catch (e) {
                    console.error("Erreur chargement abonnement pour Nav:", e);
                }
            };
            fetchSub();
        }
    }, [role]);

    // 👇 N7ASBOU KEN L'PLAN PRO
    const cleanPlanName = String(abonnement?.nom || abonnement?.name || "").toLowerCase();
    const isPro = cleanPlanName.includes("pro") || cleanPlanName.includes("entreprise");

    const getMainItems = () => {
        switch (role) {
            case "admin":
                return [
                    { path: "/admin/dashboard", icon: "🏠", label: t("dashboard") || "Accueil" },
                    { path: "/admin/ateliers", icon: "🏭", label: t("ateliers") || "Ateliers" },
                    { path: "/admin/abonnements", icon: "💳", label: t("abonnements") || "Abos" },
                    { path: "/admin/utilisateurs", icon: "👥", label: t("utilisateurs") || "Users" },
                ];
            case "client":
                return [
                    { path: "/client/dashboard", icon: "🏠", label: t("dashboard") || "Accueil" },
                    { path: "/client/commandes", icon: "📋", label: t("commandes") || "Commandes" },
                    { path: "/client/notifications", icon: "🔔", label: t("notifications") || "Notifs" },
                    { path: "/client/profil", icon: "👤", label: t("profil") || "Profil" },
                ];
            case "atelier":
            default:
                return [
                    { path: "/atelier/dashboard", icon: "🏠", label: t("dashboard") || "Dashboard" },
                    { path: "/atelier/commandes", icon: "📋", label: t("commandes") || "Commandes" },
                    { path: "/atelier/stock", icon: "📦", label: t("stock") || "Stock" },
                    { path: "/atelier/clients", icon: "👥", label: t("clients") || "Clients" },
                ];
        }
    };

    const getExtraItems = () => {
        switch (role) {
            case "admin":
                return [
                    { path: "/admin/notifications", icon: "🔔", label: t("notifications") || "Notifs" },
                    { path: "/admin/paiements", icon: "💰", label: t("paiements") || "Paiements" },
                    { path: "/admin/parametres", icon: "⚙️", label: t("parametres") || "Paramètres" },
                    { path: "/admin/profil", icon: "👤", label: t("profil") || "Profil" },
                ];
            case "client":
                return [
                    { path: "/client/factures", icon: "🧾", label: t("factures") || "Factures" },
                    { path: "/client/support", icon: "🆘", label: t("support") || "Support" },
                    { path: "/client/parametres", icon: "⚙️", label: t("parametres") || "Paramètres" },
                ];
            case "atelier":
            default:
                return [
                    // 👇 Lien Employés ybane KEN ken l'plan Pro
                    ...(isPro ? [{ path: "/atelier/employes", icon: "👥", label: t("employes") || "Employés" }] : []),
                    { path: "/atelier/factures", icon: "🧾", label: t("factures") || "Factures" },
                    { path: "/atelier/historique", icon: "⏱️", label: t("historique") || "Historique" },
                    { path: "/atelier/parametres", icon: "⚙️", label: t("parametres") || "Paramètres" },
                    { path: "/atelier/profil", icon: "👤", label: t("profil") || "Profil" },
                ];
        }
    };

    const mainItems = getMainItems();
    const extraItems = getExtraItems();
    const leftItems = mainItems.slice(0, 2);
    const rightItems = mainItems.slice(2, 4);

    const formatDate = (val) => {
        if (!val) return "—";
        const d = new Date(val);
        return isNaN(d.getTime()) ? "—" : d.toLocaleDateString("fr-FR");
    };
    const calculateDaysLeft = (date) => {
        if (!date) return 0;
        const end = new Date(date);
        const today = new Date();
        const diff = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : 0;
    };

    return (
        <>
            {showMore && (
                <div className="more-menu-overlay" onClick={() => setShowMore(false)}>
                    <div className="more-menu-content" onClick={(e) => e.stopPropagation()}>
                        <div className="more-menu-handle"></div>
                        
                        {role === "atelier" && abonnement && (
                            <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '12px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
                                <h4 style={{ margin: '0 0 5px', fontSize: '14px', color: '#0f172a', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>💎 {t("monAbonnement") || "Mon Abonnement"}</span>
                                    <span style={{ color: '#4f46e5' }}>{abonnement.nom || "Plan"}</span>
                                </h4>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b' }}>
                                    <span>{formatDate(abonnement.dateExpiration || abonnement.dateFin)}</span>
                                    <span style={{ fontWeight: 'bold', color: calculateDaysLeft(abonnement.dateExpiration) > 7 ? '#16a34a' : '#ef4444' }}>
                                        {calculateDaysLeft(abonnement.dateExpiration)} {t("joursRestants") || "jours restants"}
                                    </span>
                                </div>
                            </div>
                        )}

                        <h3 className="more-menu-title">{t("plusOptions") || "Plus d'options"}</h3>
                        
                        <div className="more-menu-grid">
                            {extraItems.map((item, idx) => (
                                <NavLink key={idx} to={item.path} className="more-menu-item" onClick={() => setShowMore(false)}>
                                    <span className="icon-wrapper">{item.icon}</span>
                                    <span>{item.label}</span>
                                </NavLink>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <div className="mobile-bottom-nav">
                {leftItems.map((item, idx) => (
                    <NavLink key={idx} to={item.path} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                        <span className="icon">{item.icon}</span>
                        <span>{item.label}</span>
                    </NavLink>
                ))}

                <div className="nav-fab-container">
                    <button className={`nav-fab ${showMore ? "fab-active" : ""}`} onClick={() => setShowMore(!showMore)} aria-label="Plus d'options">
                        +
                    </button>
                </div>

                {rightItems.map((item, idx) => (
                    <NavLink key={idx} to={item.path} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                        <span className="icon">{item.icon}</span>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </div>
        </>
    );
}