
import React, { useState } from "react";
import { Settings, UserRound, Languages, Palette, Monitor, Save } from "lucide-react";
import "../../index.css";

export default function Parametres() {
    const [nom, setNom] = useState(
        localStorage.getItem("adminNom") || "Super Admin"
    );
    const [email, setEmail] = useState(
        localStorage.getItem("email") || ""
    );
    const [langue, setLangue] = useState(
        localStorage.getItem("language") || "fr"
    );
    const [theme, setTheme] = useState(
        localStorage.getItem("adminTheme") || "light"
    );
    const [message, setMessage] = useState("");

    const enregistrer = (e) => {
        e.preventDefault();

        localStorage.setItem("adminNom", nom.trim());
        localStorage.setItem("language", langue);
        localStorage.setItem("adminTheme", theme);

        setMessage("Paramètres enregistrés sur cet appareil.");
    };

    return (
        <main className="settings-page">
            <header className="settings-header">
                <div className="settings-title-icon">
                    <Settings size={26} />
                </div>
                <div>
                    <h1>Paramètres</h1>
                    <p>Gérez vos préférences et les paramètres de votre compte.</p>
                </div>
            </header>

            <form onSubmit={enregistrer} className="settings-form">
                <section className="settings-card">
                    <div className="settings-card-heading">
                        <UserRound size={21} />
                        <div>
                            <h2>Profil administrateur</h2>
                            <p>Informations affichées pour votre compte.</p>
                        </div>
                    </div>

                    <div className="settings-fields">
                        <label>
                            Nom affiché
                            <input
                                value={nom}
                                onChange={(e) => setNom(e.target.value)}
                                required
                                maxLength={100}
                                placeholder="Votre nom"
                            />
                        </label>

                        <label>
                            Adresse e-mail
                            <input
                                type="email"
                                value={email}
                                readOnly
                                aria-describedby="email-info"
                            />
                            <small id="email-info">
                                L’e-mail est affiché à titre informatif.
                            </small>
                        </label>
                    </div>
                </section>

                <section className="settings-card">
                    <div className="settings-card-heading">
                        <Languages size={21} />
                        <div>
                            <h2>Langue</h2>
                            <p>Choisissez votre langue préférée.</p>
                        </div>
                    </div>

                    <label className="settings-full-field">
                        Langue de l’interface
                        <select
                            value={langue}
                            onChange={(e) => setLangue(e.target.value)}
                        >
                            <option value="fr">Français</option>
                            <option value="ar">العربية</option>
                            <option value="en">English</option>
                        </select>
                    </label>
                    <small>
                        Cette préférence est enregistrée sur cet appareil.
                        L’application doit prendre en charge la langue choisie
                        pour traduire toutes les pages.
                    </small>
                </section>

                <section className="settings-card">
                    <div className="settings-card-heading">
                        <Palette size={21} />
                        <div>
                            <h2>Apparence</h2>
                            <p>Choisissez votre préférence d’affichage.</p>
                        </div>
                    </div>

                    <label className="settings-full-field">
                        Thème
                        <select
                            value={theme}
                            onChange={(e) => setTheme(e.target.value)}
                        >
                            <option value="light">Clair</option>
                            <option value="dark">Sombre</option>
                        </select>
                    </label>
                    <small>
                        Le choix est enregistré, mais l’application doit
                        appliquer le thème globalement pour changer les couleurs.
                    </small>
                </section>

                {message && (
                    <p className="settings-success" role="status">
                        {message}
                    </p>
                )}

                <div className="settings-actions">
                    <button type="submit" className="settings-save-button">
                        <Save size={18} />
                        Enregistrer les paramètres
                    </button>
                </div>
            </form>
        </main>
    );
}
