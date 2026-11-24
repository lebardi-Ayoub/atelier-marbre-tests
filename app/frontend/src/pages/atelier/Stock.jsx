import React, { useEffect, useMemo, useState } from "react";
import api from "../../api/api";
import { useLanguage } from "../../contexts/LanguageContext";
import "../../atelier.css";

export default function Stock() {
    const { t } = useLanguage();
    const [stocks, setStocks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    
    // Form states
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        id: null,
        typeMarbre: "",
        prixUnitaire: "",
        longueur: "",
        largeur: "",
        quantite: 1,
        image: null
    });
    const [submitting, setSubmitting] = useState(false);
    const [selectedImageModal, setSelectedImageModal] = useState(null);

    const loadStocks = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await api.get("/stock");
            const data = Array.isArray(res.data) ? res.data : res.data.stocks || res.data.data || [];
            setStocks(data);
        } catch (err) {
            setError("Impossible de charger le stock.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStocks();
    }, []);

    const filteredStocks = useMemo(() => {
        const val = search.toLowerCase();
        return stocks.filter(s => 
            (s.typeMarbre || "").toLowerCase().includes(val)
        );
    }, [stocks, search]);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        setFormData({ ...formData, image: e.target.files[0] });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const data = new FormData();
            data.append("typeMarbre", formData.typeMarbre);
            data.append("prixUnitaire", formData.prixUnitaire);
            data.append("longueur", formData.longueur);
            data.append("largeur", formData.largeur);
            data.append("quantite", formData.quantite);
            if (formData.image) data.append("image", formData.image);

            if (isEditing) {
                data.append("_method", "PUT"); 
                await api.post(`/stock/${formData.id}`, data, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
            } else {
                await api.post("/stock", data, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
            }
            
            setShowForm(false);
            setIsEditing(false);
            setFormData({ id: null, typeMarbre: "", prixUnitaire: "", longueur: "", largeur: "", quantite: 1, image: null });
            loadStocks();
        } catch (err) {
            alert(t("error") + " : " + "Erreur lors de la sauvegarde.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (stock) => {
        setFormData({
            id: stock.id,
            typeMarbre: stock.typeMarbre,
            prixUnitaire: stock.prixUnitaire,
            longueur: stock.longueur,
            largeur: stock.largeur,
            quantite: stock.quantite,
            image: null
        });
        setIsEditing(true);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t("confirmDeleteStock"))) return;
        try {
            await api.delete(`/stock/${id}`);
            loadStocks();
        } catch (err) {
            alert(t("error") + " : " + "Impossible de supprimer ce stock.");
        }
    };

    return (
        <div className="mobile-app-view" style={{ paddingBottom: "90px" }}>
            
            {/* HEADER MTE3 L'PAGE */}
            <div className="page-header" style={{ padding: "20px 20px 10px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "15px" }}>
                <div>
                    <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#0f172a", margin: "0 0 5px" }}>
                        📦 {t("stock")}
                    </h1>
                    <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
                        {t("stockSubtitle")}
                    </p>
                </div>
                
                {/* BOUTON AJOUTER */}
                <button 
                    className="primary" 
                    style={{ width: "100%", padding: "14px", borderRadius: "12px", background: "linear-gradient(135deg, #4f46e5, #7c3aed)", color: "#fff", border: "none", fontWeight: "bold", fontSize: "15px", boxShadow: "0 4px 12px rgba(79,70,229,0.3)" }}
                    onClick={() => {
                        setIsEditing(false);
                        setFormData({ id: null, typeMarbre: "", prixUnitaire: "", longueur: "", largeur: "", quantite: 1, image: null });
                        setShowForm(!showForm);
                    }}
                >
                    {showForm ? `✕ ${t("close")}` : `+ ${t("add")}`}
                </button>
            </div>

            {error && <div className="alert alert-error" style={{ margin: "0 20px", padding: "10px", background: "#fee2e2", color: "#b91c1c", borderRadius: "8px" }}>{error}</div>}

            {/* FORMULAIRE (Ken mawjoud) */}
            {showForm && (
                <div className="section-card" style={{ margin: "0 20px 20px" }}>
                    <h2 style={{ fontSize: "18px", marginBottom: "20px", fontWeight: "bold" }}>
                        {isEditing ? t("editStock") : t("addStock")}
                    </h2>
                    <form onSubmit={handleSubmit} className="form-grid" style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                        
                        <div className="form-group">
                            <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569", marginBottom: "5px", display: "block" }}>{t("marbleType")} *</label>
                            <input type="text" name="typeMarbre" value={formData.typeMarbre} onChange={handleInputChange} required placeholder="Ex: Granit" style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1" }} />
                        </div>
                        
                        <div className="form-group">
                            <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569", marginBottom: "5px", display: "block" }}>{t("prixUnitaire")} (DT/m²) *</label>
                            <input type="number" step="0.01" name="prixUnitaire" value={formData.prixUnitaire} onChange={handleInputChange} required style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1" }} />
                        </div>
                        
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                            <div className="form-group">
                                <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569", marginBottom: "5px", display: "block" }}>{t("length")} *</label>
                                <input type="number" step="0.01" name="longueur" value={formData.longueur} onChange={handleInputChange} required style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1" }} />
                            </div>
                            <div className="form-group">
                                <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569", marginBottom: "5px", display: "block" }}>{t("width")} *</label>
                                <input type="number" step="0.01" name="largeur" value={formData.largeur} onChange={handleInputChange} required style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1" }} />
                            </div>
                        </div>

                        <div className="form-group">
                            <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569", marginBottom: "5px", display: "block" }}>{t("quantity")} *</label>
                            <input type="number" name="quantite" value={formData.quantite} onChange={handleInputChange} required style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1" }} />
                        </div>
                        
                        <div className="form-group">
                            <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569", marginBottom: "5px", display: "block" }}>{t("marbleImage")}</label>
                            <input type="file" accept="image/*" onChange={handleImageChange} style={{ fontSize: "13px" }} />
                        </div>
                        
                        <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                            <button type="submit" className="primary" disabled={submitting} style={{ flex: 1, padding: "12px", borderRadius: "10px", background: "#4f46e5", color: "#fff", border: "none", fontWeight: "bold" }}>
                                {submitting ? t("saving") : t("save")}
                            </button>
                            <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: "12px", borderRadius: "10px", background: "#f1f5f9", color: "#475569", border: "none", fontWeight: "bold" }}>
                                {t("cancel")}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* LISTE DES STOCKS (CARTES) */}
            <div style={{ padding: "0 20px" }}>
                <input 
                    type="search" 
                    placeholder={t("search") + "..."} 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1px solid #cbd5e1", marginBottom: "20px", fontSize: "14px" }}
                />

                {loading ? (
                    <p style={{ textAlign: "center", color: "#64748b" }}>⏳ {t("loading")}</p>
                ) : filteredStocks.length === 0 ? (
                    <p style={{ textAlign: "center", color: "#64748b", padding: "20px" }}>{t("noStockDescription")}</p>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                        {filteredStocks.map((s) => (
                            <div key={s.id} className="stock-mobile-card">
                                
                                {/* IMAGE & TITRE */}
                                <div style={{ display: "flex", gap: "15px", alignItems: "center", marginBottom: "15px" }}>
                                    {s.image ? (
                                        <img 
                                            src={`http://${window.location.hostname}:8000/uploads/stock/${s.image}`} 
                                            alt="Stock" 
                                            onClick={() => setSelectedImageModal(`http://${window.location.hostname}:8000/uploads/stock/${s.image}`)}
                                            style={{ width: "70px", height: "70px", borderRadius: "12px", objectFit: "cover", cursor: "pointer", border: "1px solid #e2e8f0" }}
                                        />
                                    ) : (
                                        <div style={{ width: 70, height: 70, background: "#f1f5f9", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px" }}>🪨</div>
                                    )}
                                    <div>
                                        <h3 style={{ margin: "0 0 5px", fontSize: "16px", fontWeight: "800", color: "#0f172a" }}>{s.typeMarbre}</h3>
                                        <span style={{ background: "#e0e7ff", color: "#4f46e5", padding: "4px 8px", borderRadius: "6px", fontSize: "12px", fontWeight: "bold" }}>
                                            {s.prixUnitaire} DT/m²
                                        </span>
                                    </div>
                                </div>

                                {/* DETAILS (Grid) */}
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", background: "#f8fafc", padding: "12px", borderRadius: "10px", marginBottom: "15px" }}>
                                    <div style={{ fontSize: "12px", color: "#64748b" }}>{t("totalSurface")}: <br/><b style={{ color: "#0f172a", fontSize: "14px" }}>{s.surfaceTotale} m²</b></div>
                                    <div style={{ fontSize: "12px", color: "#64748b" }}>{t("usedSurface")}: <br/><b style={{ color: "#f59e0b", fontSize: "14px" }}>{s.surfaceUtilisee} m²</b></div>
                                    <div style={{ fontSize: "12px", color: "#64748b" }}>{t("availableSurface")}: <br/><b style={{ color: "#16a34a", fontSize: "14px" }}>{s.surfaceDisponible} m²</b></div>
                                    <div style={{ fontSize: "12px", color: "#64748b" }}>{t("quantity")}: <br/><b style={{ color: "#0f172a", fontSize: "14px" }}>{s.quantite}</b></div>
                                </div>

                                {/* ACTIONS */}
                                <div style={{ display: "flex", gap: "10px" }}>
                                    <button onClick={() => handleEdit(s)} style={{ flex: 1, background: "#eff6ff", color: "#2563eb", border: "none", padding: "10px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>
                                        ✏️ {t("edit")}
                                    </button>
                                    <button onClick={() => handleDelete(s.id)} style={{ flex: 1, background: "#fee2e2", color: "#dc2626", border: "none", padding: "10px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>
                                        🗑️ {t("delete")}
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* MODAL IMAGE (Zoom) */}
            {selectedImageModal && (
                <div 
                    onClick={() => setSelectedImageModal(null)}
                    style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}
                >
                    <img src={selectedImageModal} alt="Zoom" style={{ maxWidth: "90%", maxHeight: "90vh", borderRadius: "12px" }} />
                </div>
            )}
        </div>
    );
}