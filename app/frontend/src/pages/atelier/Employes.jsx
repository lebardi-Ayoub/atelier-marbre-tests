import React, { useEffect, useState } from "react";
import api from "../../api/api";
import { useLanguage } from "../../contexts/LanguageContext";

export default function Employes() {
    const { t, language } = useLanguage();
    
    const [abonnement, setAbonnement] = useState(null);
    const [employes, setEmployes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ nom: "", email: "", password: "" });
    const [submitting, setSubmitting] = useState(false);

    const loadData = async () => {
        setLoading(true);
        setError("");
        try {
            // 👇 Baddelna b Promise.allSettled bech ken wa7da tfchil l'okhra tkammel
            const results = await Promise.allSettled([
                api.get("/abonnements"),
                api.get("/atelier/users")
            ]);
            
            // 1. L'ABONNEMENT
            if (results[0].status === "fulfilled") {
                const aboRes = results[0].value;
                const abo = aboRes.data?.abonnements?.[0] || aboRes.data?.[0] || aboRes.data;
                setAbonnement(abo);
            }

            // 2. L'EMPLOYÉS
            if (results[1].status === "fulfilled") {
                const usersRes = results[1].value;
                setEmployes(usersRes.data?.users || usersRes.data?.data || usersRes.data || []);
            } else {
                console.error("Erreur API Users:", results[1].reason);
                setError("Erreur API Users: " + (results[1].reason?.response?.data?.error || results[1].reason?.message));
            }

        } catch (err) {
            console.error("Erreur chargement:", err);
            setError("Impossible de charger les données.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");
        try {
            await api.post("/atelier/users", formData);
            setShowForm(false);
            setFormData({ nom: "", email: "", password: "" });
            loadData();
        } catch (err) {
            setError(err.response?.data?.error || "Erreur lors de l'ajout.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div style={{ padding: 50, textAlign: "center" }}>⏳ {t("loading") || "Chargement..."}</div>;

    const planName = String(abonnement?.nom || abonnement?.name || "").toLowerCase();
    const isPro = planName.includes("pro") || planName.includes("entreprise");
    const isStarter = !isPro;

    return (
        <div className="mobile-app-view" style={{ paddingBottom: "90px", direction: language === 'ar' ? 'rtl' : 'ltr' }}>
            
            <div className="page-header" style={{ padding: "20px 20px 10px" }}>
                <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#0f172a", margin: "0 0 5px" }}>
                    👥 {t("employes") || "Employés"}
                </h1>
                <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
                    {t("gererEmployes") || "Gérez les accès de votre équipe."}
                </p>
            </div>

            <div style={{ padding: "0 20px" }}>
                {error && <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "10px", borderRadius: "8px", marginBottom: "15px" }}>{error}</div>}

                {/* 👇 KEN L'PLAN STARTER */}
                {isStarter && (
                    <div style={{ background: "#fef3c7", padding: "20px", borderRadius: "16px", border: "1px solid #fcd34d", textAlign: "center", marginTop: "10px" }}>
                        <div style={{ fontSize: "40px", marginBottom: "10px" }}>🔒</div>
                        <h3 style={{ color: "#b45309", margin: "0 0 10px", fontSize: "18px" }}>
                            {t("planStarterLimite") || "Plan Starter Limité"}
                        </h3>
                        <p style={{ color: "#92400e", fontSize: "14px", lineHeight: "1.5", marginBottom: "20px" }}>
                            {t("starterLimiteDesc") || "Votre abonnement actuel est limité à 1 seul utilisateur (vous)."}
                            <br/>
                            {t("passerProDesc") || "Passez au Plan Pro pour ajouter des employés illimités."}
                        </p>
                        <button 
                            onClick={() => alert("Contactez l'admin")}
                            style={{ background: "#f59e0b", color: "#fff", padding: "12px 24px", borderRadius: "10px", border: "none", fontWeight: "bold", cursor: "pointer", width: "100%" }}
                        >
                            {t("passerPro") || "Passer au Plan Pro"}
                        </button>
                    </div>
                )}

                {/* 👇 KEN L'PLAN PRO */}
                {isPro && (
                    <div>
                        <button 
                            onClick={() => setShowForm(!showForm)}
                            style={{ width: "100%", padding: "14px", borderRadius: "12px", background: "linear-gradient(135deg, #4f46e5, #6366f1)", color: "#fff", border: "none", fontWeight: "bold", fontSize: "15px", marginBottom: "20px", boxShadow: "0 4px 12px rgba(79,70,229,0.3)" }}
                        >
                            {showForm ? `✕ ${t("close") || "Fermer"}` : `+ ${t("ajouterEmploye") || "Ajouter un employé"}`}
                        </button>

                        {showForm && (
                            <div className="section-card" style={{ marginBottom: "20px" }}>
                                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                                    <div>
                                        <label style={labelStyle}>{t("name") || "Nom"}</label>
                                        <input type="text" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} required style={inputStyle} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>{t("email") || "Email"}</label>
                                        <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required style={inputStyle} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>{t("password") || "Mot de passe"}</label>
                                        <input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required style={inputStyle} />
                                    </div>
                                    <button type="submit" disabled={submitting} className="primary" style={{ padding: "12px" }}>
                                        {submitting ? (t("saving") || "Enregistrement...") : (t("save") || "Enregistrer")}
                                    </button>
                                </form>
                            </div>
                        )}

                        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                            {employes.length === 0 ? (
                                <p style={{ textAlign: "center", color: "#64748b" }}>{t("aucunEmploye") || "Aucun employé pour le moment."}</p>
                            ) : (
                                employes.map((emp) => (
                                    <div key={emp.id} className="section-card" style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                                        <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#e0e7ff", color: "#4f46e5", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "16px" }}>
                                            {String(emp.nom || emp.name || "E").charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h4 style={{ margin: "0 0 3px", fontSize: "15px", fontWeight: "bold" }}>{emp.nom || emp.name}</h4>
                                            <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>{emp.email}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

const labelStyle = { display: "block", marginBottom: "5px", fontSize: "13px", fontWeight: "600", color: "#475569" };
const inputStyle = { width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "14px", outline: "none" };