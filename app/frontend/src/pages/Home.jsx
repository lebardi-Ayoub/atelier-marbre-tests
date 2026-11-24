import React from "react";
import { Link } from "react-router-dom";
import "../home.css";

export default function Home() {
    // ============================================================
    // PLANS D'ABONNEMENT (Hardcoded pour la vente)
    // ============================================================
    const plans = [
        {
            id: "basic",
            nom: "Plan Basic",
            prix: 50,
            icon: "🌱",
            features: [
                "1 Utilisateur",
                "Gestion des clients",
                "Gestion des commandes",
                "Gestion du stock",
                "Accès plateforme"
            ],
            featured: false
        },
        {
            id: "pro",
            nom: "Plan Pro",
            prix: 100,
            icon: "💎",
            features: [
                "Utilisateurs illimités",
                "Toutes les fonctionnalités",
                "Suivi des commandes",
                "Support prioritaire",
                "Facturation avancée"
            ],
            featured: true
        }
    ];

    return (
        <div className="home-page">
            {/* NAVBAR */}
            <header className="home-navbar">
                <div className="home-container home-navbar-content">
                    <Link to="/" className="home-logo">
                        <div className="home-logo-icon">◈</div>
                        <div>
                            <span className="home-logo-title">ATELIER</span>
                            <span className="home-logo-subtitle">MARBRE</span>
                        </div>
                    </Link>

                    <nav className="home-nav">
                        <a href="#accueil">Accueil</a>
                        <a href="#fonctionnalites">Fonctionnalités</a>
                        <a href="#abonnements">Abonnements</a>
                        <a href="#apropos">À propos</a>
                    </nav>

                    <div className="home-navbar-actions">
                        <Link to="/login" className="home-login-button">
                            Se connecter
                        </Link>
                    </div>
                </div>
            </header>

            <main>
                {/* HERO */}
                <section id="accueil" className="home-hero">
                    <div className="home-container home-hero-grid">
                        <div className="home-hero-content">
                            <div className="home-badge">
                                <span>✦</span> Solution digitale pour les ateliers de marbrerie
                            </div>

                            <h1>
                                Gérez votre atelier de marbrerie
                                <span>simplement et efficacement.</span>
                            </h1>

                            <p>
                                Atelier Marbre vous permet de centraliser vos clients, commandes,
                                stocks, factures et suivis dans une seule plateforme.
                            </p>

                            <div className="home-hero-buttons">
                                <Link to="/login" className="home-primary-button">
                                    Se connecter <span>→</span>
                                </Link>
                                <Link to="/contact" className="home-secondary-button">
                                    S'inscrire (Contact)
                                </Link>
                            </div>

                            <div className="home-hero-stats">
                                <div>
                                    <strong>1</strong>
                                    <span>Plateforme</span>
                                </div>
                                <div>
                                    <strong>6+</strong>
                                    <span>Fonctionnalités</span>
                                </div>
                                <div>
                                    <strong>24/7</strong>
                                    <span>Suivi</span>
                                </div>
                            </div>
                        </div>

                        {/* DASHBOARD PREVIEW */}
                        <div className="home-hero-visual">
                            <div className="marble-decoration marble-one"></div>
                            <div className="marble-decoration marble-two"></div>

                            <div className="home-dashboard-card">
                                <div className="dashboard-card-top">
                                    <div>
                                        <span className="dashboard-small-title">ATELIER MARBRE</span>
                                        <h3>Tableau de bord</h3>
                                    </div>
                                    <div className="dashboard-icon">◈</div>
                                </div>

                                <div className="dashboard-stats">
                                    <div className="dashboard-stat">
                                        <span>Commandes</span>
                                        <strong>128</strong>
                                        <small>↑ 12% ce mois</small>
                                    </div>
                                    <div className="dashboard-stat">
                                        <span>Clients</span>
                                        <strong>86</strong>
                                        <small>Actifs</small>
                                    </div>
                                </div>

                                <div className="dashboard-order">
                                    <div className="order-icon">✓</div>
                                    <div>
                                        <strong>Commande #CMD-0248</strong>
                                        <span>Cuisine • Marbre</span>
                                    </div>
                                    <span className="order-status">En cours</span>
                                </div>

                                <div className="dashboard-order">
                                    <div className="order-icon">✓</div>
                                    <div>
                                        <strong>Commande #CMD-0247</strong>
                                        <span>Salle de bain</span>
                                    </div>
                                    <span className="order-status completed">Terminée</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* FONCTIONNALITÉS */}
                <section id="fonctionnalites" className="home-section home-features">
                    <div className="home-container">
                        <div className="home-section-heading">
                            <span className="home-section-label">FONCTIONNALITÉS</span>
                            <h2>Tout ce dont votre atelier a besoin</h2>
                            <p>Une plateforme pensée pour simplifier la gestion quotidienne de votre atelier.</p>
                        </div>

                        <div className="home-features-grid">
                            <div className="feature-card">
                                <div className="feature-icon">👥</div>
                                <h3>Gestion des clients</h3>
                                <p>Centralisez les informations de vos clients et retrouvez leur historique.</p>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">📋</div>
                                <h3>Gestion des commandes</h3>
                                <p>Créez et suivez toutes vos commandes depuis une seule interface.</p>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">📦</div>
                                <h3>Gestion du stock</h3>
                                <p>Contrôlez les surfaces, quantités et prix de votre stock de marbre.</p>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">📱</div>
                                <h3>Suivi par QR Code</h3>
                                <p>Le client peut suivre l'avancement de sa commande grâce au QR Code.</p>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">🧾</div>
                                <h3>Facturation</h3>
                                <p>Gardez une vue claire sur les montants, avances et paiements.</p>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">📷</div>
                                <h3>Schéma & mesures</h3>
                                <p>Utilisez la caméra et ajoutez manuellement les points de votre pièce.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* PROCESS */}
                <section className="home-section home-process">
                    <div className="home-container">
                        <div className="home-section-heading">
                            <span className="home-section-label">COMMENT ÇA MARCHE ?</span>
                            <h2>Une gestion simple en quelques étapes</h2>
                        </div>
                        <div className="home-process-grid">
                            <div className="process-card">
                                <span>01</span>
                                <div>🔐</div>
                                <h3>Connectez-vous</h3>
                                <p>Accédez à votre espace professionnel avec vos identifiants.</p>
                            </div>
                            <div className="process-card">
                                <span>02</span>
                                <div>📦</div>
                                <h3>Gérez votre stock</h3>
                                <p>Enregistrez vos types de marbre, surfaces et prix.</p>
                            </div>
                            <div className="process-card">
                                <span>03</span>
                                <div>📋</div>
                                <h3>Créez vos commandes</h3>
                                <p>Ajoutez le client et les détails de son projet.</p>
                            </div>
                            <div className="process-card">
                                <span>04</span>
                                <div>📱</div>
                                <h3>Suivez le travail</h3>
                                <p>Suivez la commande jusqu'à sa livraison.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ABONNEMENTS */}
                <section id="abonnements" className="home-section home-pricing">
                    <div className="home-container">
                        <div className="home-section-heading">
                            <span className="home-section-label">ABONNEMENTS</span>
                            <h2>Les formules disponibles</h2>
                            <p>Consultez les formules proposées pour les ateliers de marbrerie.</p>
                        </div>

                        <div className="pricing-grid">
                            {plans.map((plan, index) => (
                                <div
                                    className={`pricing-card ${plan.featured ? "pricing-card-featured" : ""}`}
                                    key={plan.id}
                                >
                                    {plan.featured && (
                                        <div className="popular-badge">Formule populaire</div>
                                    )}

                                    <div className="pricing-icon">{plan.icon}</div>
                                    <h3>{plan.nom}</h3>

                                    <div className="pricing-price">
                                        <strong>{plan.prix.toFixed(2)}</strong>
                                        <span>DT</span>
                                    </div>

                                    <div className="pricing-divider"></div>

                                    <ul>
                                        {plan.features.map((feature, i) => (
                                            <li key={i}>✓ {feature}</li>
                                        ))}
                                    </ul>

                                    {/* Bouton mte3 el Pricing yemchi l /contact */}
                                    <Link to="/contact" className="pricing-button">
                                        S'inscrire
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* À PROPOS */}
                <section id="apropos" className="home-section home-about">
                    <div className="home-container home-about-grid">
                        <div className="about-visual">
                            <div className="about-marble-card">
                                <span>ATELIER</span>
                                <strong>MARBRE</strong>
                                <small>Gestion • Suivi • Performance</small>
                            </div>
                        </div>

                        <div className="about-content">
                            <span className="home-section-label">À PROPOS</span>
                            <h2>Une solution digitale pour les professionnels du marbre</h2>
                            <p>
                                Atelier Marbre est une plateforme destinée à simplifier la gestion
                                quotidienne des ateliers de marbrerie.
                            </p>
                            <p>
                                Elle permet de centraliser les clients, commandes, stocks et informations
                                de suivi dans un seul espace.
                            </p>

                            <div className="about-points">
                                <div>
                                    <span>✓</span> <strong>Interface simple</strong>
                                </div>
                                <div>
                                    <span>✓</span> <strong>Gestion centralisée</strong>
                                </div>
                                <div>
                                    <span>✓</span> <strong>Suivi des commandes</strong>
                                </div>
                                <div>
                                    <span>✓</span> <strong>PC et mobile</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="home-cta">
                    <div className="home-container">
                        <div className="cta-box">
                            <div>
                                <span>DÉJÀ CLIENT ?</span>
                                <h2>Accédez à votre espace atelier.</h2>
                                <p>Connectez-vous pour gérer vos commandes, clients et stocks.</p>
                            </div>
                            <Link to="/login" className="cta-button">
                                Se connecter <span>→</span>
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            {/* FOOTER */}
            <footer className="home-footer">
                <div className="home-container home-footer-grid">
                    <div className="footer-brand">
                        <Link to="/" className="home-logo">
                            <div className="home-logo-icon">◈</div>
                            <div>
                                <span className="home-logo-title">ATELIER</span>
                                <span className="home-logo-subtitle">MARBRE</span>
                            </div>
                        </Link>
                        <p>La plateforme digitale pour gérer votre atelier de marbrerie.</p>
                    </div>

                    <div className="footer-column">
                        <h4>Plateforme</h4>
                        <a href="#fonctionnalites">Fonctionnalités</a>
                        <a href="#abonnements">Abonnements</a>
                        <a href="#apropos">À propos</a>
                    </div>

                    <div className="footer-column">
                        <h4>Compte</h4>
                        <Link to="/login">Se connecter</Link>
                    </div>
                </div>

                <div className="footer-bottom">
                    <div className="home-container">
                        © 2026 Atelier Marbre — Tous droits réservés.
                    </div>
                </div>
            </footer>
        </div>
    );
}