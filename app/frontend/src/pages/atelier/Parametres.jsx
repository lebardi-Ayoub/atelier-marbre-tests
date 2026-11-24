import React from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext";
import "../../atelier.css";

export default function ParametresAtelier() {
    const navigate = useNavigate();
    const { language, setLanguage } = useLanguage(); // Ken 3andek fonction tbadal l'langue

    return (
        <div className="mobile-app-view" style={{ padding: "20px", paddingBottom: "90px" }}>
            
            {/* HEADER */}
            <div style={{ textAlign: "center", marginBottom: "30px", marginTop: "20px" }}>
                <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#0f172a", margin: "0 0 10px 0" }}>
                    ⚙️ الإعدادات
                </h1>
                <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
                    إدارة تفضيلاتك وإعدادات حسابك.
                </p>
            </div>

            {/* CARTE 1 : LANGUE */}
            <div className="settings-card">
                <div className="settings-icon">🌍</div>
                <div className="settings-content">
                    <h3>لغة التطبيق</h3>
                    <p>Choisissez la langue de l'interface</p>
                    
                    <select 
                        className="settings-select" 
                        value={language} 
                        onChange={(e) => setLanguage && setLanguage(e.target.value)}
                    >
                        <option value="ar">🇹🇳 Arabe</option>
                        <option value="fr">🇫🇷 Français</option>
                        <option value="en">🇬🇧 English</option>
                    </select>
                </div>
            </div>

            {/* CARTE 2 : PROFIL */}
            <div className="settings-card">
                <div className="settings-icon" style={{ background: "#e0e7ff", color: "#4f46e5" }}>👤</div>
                <div className="settings-content">
                    <h3>إعدادات الحساب</h3>
                    <p>معلومات الملف الشخصي</p>
                    
                    <button 
                        onClick={() => navigate("/atelier/profil")}
                        className="settings-btn"
                    >
                        ← Modifier mon profil
                    </button>
                </div>
            </div>

        </div>
    );
}