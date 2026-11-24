import React from "react";
import "./DashboardMobile.css";

export default function DashboardMobile() {
    return (
        <div className="mobile-app-view">
            {/* 1. HEADER */}
            <header className="mobile-app-header">
                <div className="header-left">
                    <button className="menu-icon">☰</button>
                    <div className="header-titles">
                        <h1>Atelier Paradis</h1>
                        <p>Tableau de bord</p>
                    </div>
                </div>
                <div className="header-right">
                    <div className="notification-bell">
                        🔔 <span className="badge-count">5</span>
                    </div>
                </div>
            </header>

            <div className="mobile-app-content">
                {/* 2. BANNIÈRE BLEUE */}
                <div className="welcome-banner">
                    <div>
                        <h2>Bonjour ! 👋</h2>
                        <p>Voici ce qui se passe aujourd'hui.</p>
                    </div>
                    <button className="date-btn">📅 Aujourd'hui ⌄</button>
                </div>

                {/* 3. KPI CARDS (2x2) */}
                <div className="kpi-grid">
                    <div className="kpi-card">
                        <div className="kpi-icon bg-blue">📋</div>
                        <div className="kpi-info">
                            <p>Commandes totales</p>
                            <h3>56</h3>
                            <span className="positive">+14% ce mois</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="kpi-card">
                        <div className="kpi-icon bg-orange">⏳</div>
                        <div className="kpi-info">
                            <p>En cours</p>
                            <h3>18</h3>
                            <span className="positive">+8% ce mois</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="kpi-card">
                        <div className="kpi-icon bg-green">✅</div>
                        <div className="kpi-info">
                            <p>Terminées</p>
                            <h3>32</h3>
                            <span className="positive">+10% ce mois</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                    <div className="kpi-card">
                        <div className="kpi-icon bg-purple">💰</div>
                        <div className="kpi-info">
                            <p>Revenus ce mois</p>
                            <h3>8,750 DT</h3>
                            <span className="positive">+16% ce mois</span>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                </div>

                {/* 4. COMMANDES RÉCENTES */}
                <div className="section-card">
                    <div className="section-header">
                        <h3>Commandes récentes</h3>
                        <a href="#">Voir toutes</a>
                    </div>
                    
                    <div className="list-item">
                        <div className="item-icon bg-blue-light">📦</div>
                        <div className="item-details">
                            <b>#1254 - Mohamed Ali</b>
                            <p>Plan de travail - Marbre Blanc</p>
                        </div>
                        <div className="item-meta">
                            <span className="status-badge blue">En cours</span>
                            <small>Il y a 10 min</small>
                        </div>
                        <span className="chevron">›</span>
                    </div>

                    <div className="list-item">
                        <div className="item-icon bg-blue-light">📦</div>
                        <div className="item-details">
                            <b>#1253 - Ahmed Ben Salah</b>
                            <p>Table - Noir Galaxy</p>
                        </div>
                        <div className="item-meta">
                            <span className="status-badge orange">Fabrication</span>
                            <small>Il y a 1 h</small>
                        </div>
                        <span className="chevron">›</span>
                    </div>
                </div>

                {/* 5. STATUT (DONUT CHART) */}
                <div className="section-card">
                    <div className="section-header">
                        <h3>Statut des commandes</h3>
                        <a href="#">Voir toutes</a>
                    </div>
                    
                    <div className="chart-container">
                        <div className="donut-chart">
                            <div className="donut-inner">
                                <h4>70</h4>
                                <p>Total</p>
                            </div>
                        </div>
                        <div className="chart-legend">
                            <div className="legend-item"><span className="dot blue"></span> En attente <b>6 (10%)</b></div>
                            <div className="legend-item"><span className="dot orange"></span> En cours <b>18 (32%)</b></div>
                            <div className="legend-item"><span className="dot purple"></span> Fabrication <b>14 (25%)</b></div>
                            <div className="legend-item"><span className="dot green"></span> Terminées <b>32 (33%)</b></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}