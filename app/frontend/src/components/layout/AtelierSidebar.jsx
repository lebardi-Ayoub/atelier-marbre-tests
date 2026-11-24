import React, { useCallback, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import api from "../../api/api";
import { useLanguage } from "../../contexts/LanguageContext";

export default function AtelierSidebar() {
    const { t } = useLanguage();

    const [abo, setAbo] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [aboLoading, setAboLoading] = useState(true);

    // -----------------------------------------------------
    // HELPERS
    // -----------------------------------------------------
    const formatDate = (date) => {
        if (!date) return "--";
        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) return "--";
        return parsed.toLocaleDateString("fr-FR");
    };

    const formatPrice = (price) => {
        const value = Number(price ?? 0);
        if (!Number.isFinite(value)) return "0,000";
        return value.toLocaleString("fr-TN", {
            minimumFractionDigits: 3,
            maximumFractionDigits: 3,
        });
    };

    const daysLeft = (date) => {
        if (!date) return 0;
        const end = new Date(date);
        if (Number.isNaN(end.getTime())) return 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);
        return Math.max(0, Math.ceil((end.getTime() - today.getTime()) / 86400000));
    };

    const extractSubscriptions = (response) => {
        if (Array.isArray(response)) return response;
        if (!response || typeof response !== "object") return [];
        const possibleLists = [response.abonnements, response["hydra:member"], response.data, response.items];
        for (const list of possibleLists) {
            if (Array.isArray(list)) return list;
            if (list && typeof list === "object") {
                const nested = extractSubscriptions(list);
                if (nested.length) return nested;
            }
        }
        if (response.id !== undefined && (response.nom !== undefined || response.name !== undefined)) {
            return [response];
        }
        return [];
    };

    // -----------------------------------------------------
    // LOAD SUBSCRIPTION
    // -----------------------------------------------------
    const loadAbonnement = useCallback(async () => {
        setAboLoading(true);
        try {
            const res = await api.get("/abonnements");
            const subscriptions = extractSubscriptions(res.data);
            if (subscriptions.length > 0) {
                setAbo(subscriptions[0]);
            } else {
                setAbo(null);
            }
        } catch (error) {
            console.error("SIDEBAR LOAD ABONNEMENT ERROR:", error);
            setAbo(null);
        } finally {
            setAboLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAbonnement();
    }, [loadAbonnement]);

    const handleNavigation = () => {
        if (window.innerWidth <= 768) setSidebarOpen(false);
    };

    const navLinkClass = ({ isActive }) => isActive ? "active" : "";

    const planName = abo?.nom ?? abo?.name ?? "--";
    const price = abo?.prix ?? abo?.prixTotal ?? null;
    const startDate = abo?.dateDebut ?? abo?.date_debut;
    const expirationDate = abo?.dateExpiration ?? abo?.date_expiration;

    // 👇 N7ASBOU L'PLAN KEN PRO WALA LE
    const cleanPlanName = String(planName).toLowerCase();
    const isPro = cleanPlanName.includes("pro") || cleanPlanName.includes("entreprise");

    return (
        <>
            <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setSidebarOpen((open) => !open)}
                aria-label="Menu"
            >
                {sidebarOpen ? "✕" : "☰"}
            </button>

            {sidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
            )}

            <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
                <div className="logo">
                    <h2>ATELIER</h2>
                </div>

                <nav>
                    <NavLink to="/atelier/dashboard" end className={navLinkClass} onClick={handleNavigation}>
                        📊 {t("dashboard") || "Tableau de bord"}
                    </NavLink>
                    <NavLink to="/atelier/clients" className={navLinkClass} onClick={handleNavigation}>
                        👥 {t("clients") || "Clients"}
                    </NavLink>
                    <NavLink to="/atelier/commandes" className={navLinkClass} onClick={handleNavigation}>
                        📦 {t("commandes") || "Commandes"}
                    </NavLink>
                    <NavLink to="/atelier/stock" className={navLinkClass} onClick={handleNavigation}>
                        📦 {t("stock") || "Stock"}
                    </NavLink>
                    <NavLink to="/atelier/factures" className={navLinkClass} onClick={handleNavigation}>
                        🧾 {t("factures") || "Factures"}
                    </NavLink>

                    {/* 👇 Lien Employés : Ybane KEN ken l'plan Pro */}
                    {isPro && (
                        <NavLink to="/atelier/employes" className={navLinkClass} onClick={handleNavigation}>
                            👥 {t("employes") || "Employés"}
                        </NavLink>
                    )}

                    <NavLink to="/atelier/profil" className={navLinkClass} onClick={handleNavigation}>
                        👤 {t("profil") || "Profil"}
                    </NavLink>
                    <NavLink to="/atelier/parametres" className={navLinkClass} onClick={handleNavigation}>
                        ⚙️ {t("parametres") || "Paramètres"}
                    </NavLink>
                </nav>

                <div className="subscription-box">
                    <h4>{t("monAbonnement") || "Mon Abonnement"}</h4>

                    {aboLoading ? (
                        <p>{t("loading") || "Chargement..."}</p>
                    ) : abo ? (
                        <>
                            <p>{t("plan") || "plan"} : <b>{planName}</b></p>
                            <p>{t("prix") || "prix"} : <b>{price !== null ? `${formatPrice(price)} TND` : "--"}</b></p>
                            <p>{t("dateDebut") || "dateDebut"} : <b>{formatDate(startDate)}</b></p>
                            <p>{t("dateExpiration") || "Date d'expiration"} : <b>{formatDate(expirationDate)}</b></p>
                            <p>{t("joursRestants") || "jours restants"} : <b>{daysLeft(expirationDate)} {t("jours") || "jours"}</b></p>
                        </>
                    ) : (
                        <p>{t("aucunAbonnement") || "Aucun abonnement"}</p>
                    )}
                </div>
            </aside>
        </>
    );
}