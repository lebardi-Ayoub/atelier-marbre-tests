import React, { useState, useEffect, useRef } from "react";
import api from "../../api/api";
import { useAuth } from "../../contexts/AuthContext";
import "../../index.css";

export default function Profil() {
    const { user } = useAuth();
    const fileInputRef = useRef(null);

    const [email, setEmail] = useState("");
    const [avatar, setAvatar] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [hover, setHover] = useState(false); // 👈 Bch n7ammou el hover
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [passLoading, setPassLoading] = useState(false);

    useEffect(() => {
        if (user?.email) setEmail(user.email);
        const fetchProfile = async () => {
            try {
                const res = await api.get("/atelier/me");
                if (res.data?.atelier?.user?.profileImage) {
                    setAvatar(`http://${window.location.hostname}:8000/uploads/avatars/${res.data.atelier.user.profileImage}`);
                }
            } catch (e) {}
        };
        fetchProfile();
    }, [user]);

    const handleImageChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setError("");
        setMessage("");

        const formData = new FormData();
        formData.append("avatar", file);

        try {
            const res = await api.post("/profile/avatar", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            setAvatar(`http://${window.location.hostname}:8000${res.data.url}`);
            setMessage("Photo de profil mise à jour avec succès !");
            setTimeout(() => setMessage(""), 3000);
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'upload.");
        } finally {
            setUploading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            return setError("Les mots de passe ne correspondent pas.");
        }
        setPassLoading(true);
        setError("");
        setMessage("");
        try {
            await api.post("/change-password", passwords);
            setMessage("Mot de passe modifié avec succès.");
            setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
            setTimeout(() => setMessage(""), 3000);
        } catch (err) {
            setError(err.response?.data?.error || "Erreur de mot de passe.");
        } finally {
            setPassLoading(false);
        }
    };

    return (
        <div className="atelier-page" style={{ padding: "30px", maxWidth: "800px" }}>
            <div style={{ marginBottom: "30px" }}>
                <h1 style={{ fontSize: "28px", color: "#1e293b" }}>Mon profil</h1>
                <p style={{ color: "#64748b" }}>Gérez vos informations personnelles et votre mot de passe.</p>
            </div>

            {message && <div style={{ background: "#dcfce7", color: "#166534", padding: "12px", borderRadius: "8px", marginBottom: "20px" }}>{message}</div>}
            {error && <div style={{ background: "#fee2e2", color: "#991b1b", padding: "12px", borderRadius: "8px", marginBottom: "20px" }}>{error}</div>}

            {/* 1. INFORMATIONS DU COMPTE & AVATAR */}
            <div style={{ background: "#fff", borderRadius: "12px", padding: "25px", marginBottom: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.02)" }}>
                <h3 style={{ margin: "0 0 20px 0", color: "#1e293b" }}>Informations du compte</h3>
                
                <div style={{ display: "flex", alignItems: "center", gap: "30px", flexWrap: "wrap" }}>
                    
                    {/* 👇 HNA EL AVATAR ETTI Y5DEM KIMA BOUTON */}
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        onMouseEnter={() => setHover(true)}
                        onMouseLeave={() => setHover(false)}
                        style={{ 
                            width: "120px", height: "120px", borderRadius: "50%", background: "#e2e8f0", 
                            display: "flex", alignItems: "center", justifyContent: "center",
                            overflow: "hidden", border: "4px solid #cbd5e1", position: "relative", cursor: "pointer"
                        }}
                    >
                        {avatar ? (
                            <img src={avatar} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                            <span style={{ fontSize: "50px", color: "#94a3b8" }}>👤</span>
                        )}

                        {/* Overlay camera mli t7ott souris 3liha */}
                        <div style={{
                            position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            opacity: (hover || uploading) ? 1 : 0, transition: "opacity 0.2s", color: "#fff"
                        }}>
                            {uploading ? <span style={{ fontSize: "24px" }}>⏳</span> : <span style={{ fontSize: "32px" }}>📷</span>}
                        </div>
                    </div>

                    <div>
                        <p style={{ fontSize: "15px", color: "#1e293b", fontWeight: "bold" }}>Photo de profil</p>
                        <p style={{ fontSize: "13px", color: "#64748b", marginTop: "5px" }}>Cliquez sur l'image pour la modifier.</p>
                    </div>
                    
                    {/* Input hidden (mch yban) */}
                    <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" style={{ display: "none" }} />
                </div>

                <div style={{ marginTop: "30px", maxWidth: "400px" }}>
                    <label style={{ fontSize: "14px", color: "#64748b", display: "block", marginBottom: "8px" }}>Email</label>
                    <input type="email" value={email} disabled style={{ padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#f8fafc", width: "100%" }} />
                </div>
            </div>

            {/* 2. CHANGER MOT DE PASSE */}
            <div style={{ background: "#fff", borderRadius: "12px", padding: "25px", boxShadow: "0 2px 10px rgba(0,0,0,0.02)" }}>
                <h3 style={{ margin: "0 0 5px 0", color: "#1e293b" }}>Modifier le mot de passe</h3>
                <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "20px" }}>Changez le mot de passe de votre compte.</p>

                <form onSubmit={handlePasswordSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px", maxWidth: "400px" }}>
                    <div>
                        <label style={{ fontSize: "14px", fontWeight: "bold", color: "#334155" }}>Ancien mot de passe</label>
                        <input type="password" placeholder="Entrez votre ancien mot de passe" value={passwords.currentPassword} onChange={e => setPasswords({...passwords, currentPassword: e.target.value})} required style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", marginTop: "5px" }} />
                    </div>
                    <div>
                        <label style={{ fontSize: "14px", fontWeight: "bold", color: "#334155" }}>Nouveau mot de passe</label>
                        <input type="password" placeholder="Minimum 6 caractères" value={passwords.newPassword} onChange={e => setPasswords({...passwords, newPassword: e.target.value})} required style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", marginTop: "5px" }} />
                    </div>
                    <div>
                        <label style={{ fontSize: "14px", fontWeight: "bold", color: "#334155" }}>Confirmer le nouveau mot de passe</label>
                        <input type="password" placeholder="Confirmez votre nouveau mot de passe" value={passwords.confirmPassword} onChange={e => setPasswords({...passwords, confirmPassword: e.target.value})} required style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", marginTop: "5px" }} />
                    </div>
                    <button type="submit" disabled={passLoading} style={{ marginTop: "10px", background: "#1e293b", color: "#fff", padding: "12px", borderRadius: "8px", border: "none", fontWeight: "bold", cursor: "pointer" }}>
                        {passLoading ? "Modification..." : "🔐 Modifier le mot de passe"}
                    </button>
                </form>
            </div>
        </div>
    );
}