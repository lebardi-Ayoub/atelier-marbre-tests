import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import "../home.css";

export default function Contact() {
    const [formData, setFormData] = useState({ nom: "", email: "", telephone: "", message: "" });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess(false);

        try {
            const res = await api.post("/contact", formData, { skipAuth: true });
            if (res.data.success) {
                setSuccess(true);
                setFormData({ nom: "", email: "", telephone: "", message: "" });
            }
        } catch (err) {
            setError(err.response?.data?.message || "Une erreur est survenue lors de l'envoi.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="contact-page">
            <div className="contact-card">
                <div className="contact-header">
                    <h1>Contactez-nous</h1>
                    <p>Laissez vos coordonnées et nous vous recontacterons très rapidement pour activer votre compte.</p>
                </div>

                {success && (
                    <div className="contact-alert success">
                        ✅ Votre message a été envoyé avec succès ! Nous vous contacterons très vite.
                    </div>
                )}

                {error && (
                    <div className="contact-alert error">
                        ⚠️ {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="contact-form">
                    <div className="form-group">
                        <label>Nom complet *</label>
                        <input type="text" name="nom" value={formData.nom} onChange={handleChange} required className="form-control" placeholder="Ex: Ahmed 3amar" />
                    </div>
                    <div className="form-group">
                        <label>Email *</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} required className="form-control" placeholder="Ex: ahmed@gmail.com" />
                    </div>
                    <div className="form-group">
                        <label>Téléphone *</label>
                        <input type="tel" name="telephone" value={formData.telephone} onChange={handleChange} required className="form-control" placeholder="Ex: 25 174 096" />
                    </div>
                    <div className="form-group">
                        <label>Message (optionnel)</label>
                        <textarea name="message" value={formData.message} onChange={handleChange} rows="4" className="form-control" placeholder="Dites-nous en plus sur votre atelier..."></textarea>
                    </div>

                    <button type="submit" disabled={loading} className="contact-submit-btn">
                        {loading ? "Envoi en cours..." : "Envoyer la demande"}
                    </button>
                </form>

                <div className="contact-back-link">
                    <Link to="/">← Retour à l'accueil</Link>
                </div>
            </div>
        </div>
    );
}