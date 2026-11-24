import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";

export default function Dashboard() {
    const navigate = useNavigate();
    const [time, setTime] = useState(new Date());
    const [stats, setStats] = useState({ ateliers: 0, abonnements: 0, users: 0, money: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const extractList = (data) => {
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.["hydra:member"])) return data["hydra:member"];
        if (Array.isArray(data?.data)) return data.data;
        if (Array.isArray(data?.items)) return data.items;
        if (Array.isArray(data?.ateliers)) return data.ateliers;
        if (Array.isArray(data?.abonnements)) return data.abonnements;
        if (Array.isArray(data?.users)) return data.users;
        return [];
    };

    useEffect(() => {
        const loadStats = async () => {
            setLoading(true);
            let ateliers = 0, abonnements = 0, users = 0, money = 0;

            try { const res = await api.get("/atelier"); ateliers = extractList(res.data).length; } catch (e) { console.error(e); }
            try { 
                const res = await api.get("/abonnements"); 
                const list = extractList(res.data); 
                abonnements = list.length; 
                money = list.reduce((total, a) => total + Number(a?.prix || a?.price || 0), 0); 
            } catch (e) { console.error(e); }
            try { const res = await api.get("/users"); users = extractList(res.data).length; } catch (e) { console.error(e); }

            setStats({ ateliers, abonnements, users, money });
            setLoading(false);
        };
        loadStats();
    }, []);

    return (
        <div className="mobile-app-view">
            {/* HEADER MOBILE (PHOTO DE PROFIL ADMIN) */}
            <header className="mobile-app-header">
                <div className="header-left">
                    {/* 👇 PHOTO DE PROFIL (Ou Initiale Admin) */}
                    <div className="header-profile-pic" style={{ background: "#4f46e5" }}>
                        <span>A</span> {/* Tu peux remplacer par <img src={adminImage} /> si tu as l'image */}
                    </div>
                    <div className="header-titles">
                        <h1>Super Admin</h1>
                        <p>Tableau de bord</p>
                    </div>
                </div>
                <div className="header-right">
                    <div className="notification-bell">
                        🔔 <span className="badge-count">3</span>
                    </div>
                </div>
            </header>

            <div className="mobile-app-content">
                {/* BANNIÈRE BLEUE */}
                <div className="welcome-banner">
                    <div>
                        <h2>Bonjour Admin ! 👋</h2>
                        <p>Vue globale de la plateforme.</p>
                    </div>
                    <button className="date-btn">📅 Aujourd'hui</button>
                </div>

                {/* KPI CARDS */}
                <div className="kpi-grid">
                    <div className="kpi-card" onClick={() => navigate("/admin/ateliers")}>
                        <div className="kpi-icon bg-blue">🏭</div>
                        <div className="kpi-info">
                            <p>Total Ateliers</p>
                            <h3>{loading ? "..." : stats.ateliers}</h3>
                            <span className="positive">Enregistrés</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="kpi-card" onClick={() => navigate("/admin/abonnements")}>
                        <div className="kpi-icon bg-orange">💳</div>
                        <div className="kpi-info">
                            <p>Abonnements</p>
                            <h3>{loading ? "..." : stats.abonnements}</h3>
                            <span className="positive">Actifs</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="kpi-card" onClick={() => navigate("/admin/utilisateurs")}>
                        <div className="kpi-icon bg-green">👥</div>
                        <div className="kpi-info">
                            <p>Utilisateurs</p>
                            <h3>{loading ? "..." : stats.users}</h3>
                            <span className="positive">Comptes</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="kpi-card">
                        <div className="kpi-icon bg-purple">💰</div>
                        <div className="kpi-info">
                            <p>Chiffre d'affaires</p>
                            <h3>{loading ? "..." : `${Number(stats.money).toFixed(0)} DT`}</h3>
                            <span className="positive">Total</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                </div>

                {/* STATUT GLOBAL (DONUT CHART) */}
                <div className="section-card">
                    <div className="section-header">
                        <h3>Répartition plateforme</h3>
                    </div>
                    <div className="chart-container">
                        <div className="donut-chart" style={{ background: 'conic-gradient(#22c55e 0% 50%, #a855f7 50% 100%)' }}>
                            <div className="donut-inner">
                                <h4>{stats.ateliers + stats.users}</h4>
                                <p>Total</p>
                            </div>
                        </div>
                        <div className="chart-legend">
                            <div className="legend-item"><span className="dot green"></span> Ateliers <b>{stats.ateliers}</b></div>
                            <div className="legend-item"><span className="dot purple"></span> Utilisateurs <b>{stats.users}</b></div>
                        </div>
                    </div>
                </div>

                {/* ACCÈS RAPIDES (Optionnel, remplace les commandes pour l'admin) */}
                <div className="section-card">
                    <div className="section-header">
                        <h3>Gestion rapide</h3>
                    </div>
                    <div className="list-item" onClick={() => navigate("/admin/ateliers")}>
                        <div className="item-icon bg-blue-light">🏭</div>
                        <div className="item-details">
                            <b>Gérer les ateliers</b>
                            <p>Voir, ajouter ou modifier</p>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="list-item" onClick={() => navigate("/admin/utilisateurs")}>
                        <div className="item-icon bg-blue-light">👥</div>
                        <div className="item-details">
                            <b>Gérer les utilisateurs</b>
                            <p>Comptes et rôles</p>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                </div>

            </div>
        </div>
    );
}