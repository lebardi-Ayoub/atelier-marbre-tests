import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import "../../atelier.css";

export default function Abonnements() {
    const navigate = useNavigate();

    const [abonnements, setAbonnements] = useState([]);
    const [ateliers, setAteliers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    
    // Form states
    const [nom, setNom] = useState("");
    const [prix, setPrix] = useState("");
    
    // Atelier Search
    const [atelierId, setAtelierId] = useState("");
    const [atelierSearch, setAtelierSearch] = useState("");
    const [showAtelierSuggestions, setShowAtelierSuggestions] = useState(false);

    const [dateDebut, setDateDebut] = useState("");
    const [dateExpiration, setDateExpiration] = useState("");
    
    const [editingId, setEditingId] = useState(null);

    // ==========================================
    // HELPERS (Dates & Images)
    // ==========================================
    const getTodayString = () => {
        const d = new Date();
        return d.toISOString().split('T')[0];
    };

    const getDatePlusDays = (days) => {
        const d = new Date();
        d.setDate(d.getDate() + days);
        return d.toISOString().split('T')[0];
    };

    const getProfileImageUrl = (abonnement) => {
        const imgName = abonnement?.atelier?.profileImage;
        if (!imgName) return null;
        return `http://${window.location.hostname}:8000/uploads/avatars/${imgName}`;
    };

    // ==========================================
    // CHARGEMENT DES DONNÉES
    // ==========================================
    const loadData = async () => {
        setLoading(true);
        try {
            const [aboRes, ateliersRes] = await Promise.all([
                api.get("/abonnements"),
                api.get("/atelier")
            ]);
            
            setAbonnements(aboRes.data?.abonnements || aboRes.data || []);
            setAteliers(ateliersRes.data?.data || ateliersRes.data || []);
        } catch (err) {
            console.error("Erreur chargement:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // ==========================================
    // FILTRAGE DES ATELIERS (Autocomplete)
    // ==========================================
    const filteredAteliers = useMemo(() => {
        const searchValue = atelierSearch.trim().toLowerCase();
        if (!searchValue) return ateliers;

        return ateliers.filter((a) => {
            const name = String(a.name || "").toLowerCase();
            const email = String(a.email || "").toLowerCase();
            return name.includes(searchValue) || email.includes(searchValue);
        });
    }, [ateliers, atelierSearch]);

    const handleSelectAtelier = (atelier) => {
        setAtelierId(String(atelier.id));
        setAtelierSearch(atelier.name);
        setShowAtelierSuggestions(false);
    };

    // ==========================================
    // ACTIONS (Plan & Form)
    // ==========================================
    const selectPlan = (value) => {
        setNom(value);
        const today = getTodayString();
        setDateDebut(today);

        if (value === "Starter") {
            setPrix("30");
            setDateExpiration(getDatePlusDays(15)); // +15 jours
        } else if (value === "Pro") {
            setPrix("50");
            setDateExpiration(getDatePlusDays(30)); // +30 jours
        } else {
            setPrix("");
            setDateExpiration("");
        }
    };

    const resetForm = () => {
        setNom("");
        setPrix("");
        setAtelierId("");
        setAtelierSearch("");
        setShowAtelierSuggestions(false);
        setDateDebut("");
        setDateExpiration("");
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!atelierId) return alert("Veuillez choisir un atelier dans la liste.");
        
        setSaving(true);
        try {
            const payload = {
                nom,
                prix: Number(prix),
                atelierId: Number(atelierId),
                dateDebut: dateDebut || null,
                dateExpiration: dateExpiration || null
            };

            if (editingId) {
                await api.put(`/abonnements/${editingId}`, payload);
            } else {
                await api.post("/abonnements/create", payload);
            }

            resetForm();
            loadData();
        } catch (err) {
            alert(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (abo) => {
        setEditingId(abo.id);
        setNom(abo.nom);
        setPrix(abo.prix);
        setAtelierId(abo.atelierId);
        
        const atelier = ateliers.find(a => String(a.id) === String(abo.atelierId));
        setAtelierSearch(atelier ? atelier.name : "");

        setDateDebut(abo.dateDebut || "");
        setDateExpiration(abo.dateExpiration || "");
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Supprimer cet abonnement ?")) return;
        try {
            await api.delete(`/abonnements/${id}`);
            loadData();
        } catch (err) {
            alert("Erreur lors de la suppression.");
        }
    };

    return (
        <div className="page">
            <div className="top-title">
                <div>
                    <h1>Plans d'abonnement</h1>
                    <p>Gérez les abonnements des ateliers</p>
                </div>
                <button className="primary" onClick={loadData} disabled={loading}>
                    {loading ? "Chargement..." : "Actualiser"}
                </button>
            </div>

            {/* PLANS */}
            <div className="plans" style={{ gridTemplateColumns: "repeat(2, 1fr)", maxWidth: "600px" }}>
                <div className="plan-card">
                    <h3>Starter</h3>
                    <h2>30 DT</h2>
                    <button type="button" className="plan-btn" onClick={() => selectPlan("Starter")}>Choisir</button>
                </div>
                <div className="plan-card">
                    <h3>Pro</h3>
                    <h2>50 DT</h2>
                    <button type="button" className="plan-btn" onClick={() => selectPlan("Pro")}>Choisir</button>
                </div>
            </div>

            {/* FORMULAIRE */}
            <div className="box">
                <h2>{editingId ? "Modifier abonnement" : "Ajouter abonnement"}</h2>
                <form onSubmit={handleSubmit} className="form-grid">
                    <select className="input" value={nom} onChange={(e) => selectPlan(e.target.value)} required>
                        <option value="">Choisir plan</option>
                        <option value="Starter">Starter</option>
                        <option value="Pro">Pro</option>
                    </select>

                    <input className="input" placeholder="Prix DT" type="number" value={prix} onChange={(e) => setPrix(e.target.value)} required readOnly />
                    
                    {/* RECHERCHE ATELIER */}
                    <div className="atelier-search-container">
                        <input
                            className="input"
                            type="text"
                            placeholder="Rechercher un atelier par nom ou email..."
                            value={atelierSearch}
                            autoComplete="off"
                            required
                            onChange={(e) => {
                                setAtelierSearch(e.target.value);
                                setAtelierId("");
                                setShowAtelierSuggestions(true);
                            }}
                            onFocus={() => setShowAtelierSuggestions(true)}
                            onBlur={() => setTimeout(() => setShowAtelierSuggestions(false), 180)}
                        />

                        {showAtelierSuggestions && (
                            <div className="atelier-suggestions">
                                {filteredAteliers.length > 0 ? (
                                    filteredAteliers.map((a) => (
                                        <button
                                            key={a.id}
                                            type="button"
                                            className="atelier-suggestion"
                                            onMouseDown={(e) => e.preventDefault()}
                                            onClick={() => handleSelectAtelier(a)}
                                        >
                                            <strong>{a.name}</strong>
                                            <small>{a.email || "Email absent"}</small>
                                        </button>
                                    ))
                                ) : (
                                    <div className="atelier-no-results">Aucun atelier correspondant.</div>
                                )}
                            </div>
                        )}

                        {atelierId && (
                            <small className="atelier-selected">
                                Atelier sélectionné : {atelierSearch}
                            </small>
                        )}
                    </div>

                    <input className="input" type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} />
                    <input className="input" type="date" value={dateExpiration} onChange={(e) => setDateExpiration(e.target.value)} />

                    <button type="submit" className="primary" disabled={saving}>
                        {saving ? "Enregistrement..." : editingId ? "Modifier" : "Ajouter"}
                    </button>
                    {editingId && (
                        <button type="button" className="delete-btn" onClick={resetForm}>Annuler</button>
                    )}
                </form>
            </div>

            {/* LISTE */}
            <div className="box">
                <h2>Liste abonnements</h2>
                <div className="table-responsive">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>Atelier</th>
                                <th>Plan</th>
                                <th>Status</th>
                                <th>Date début</th>
                                <th>Date expiration</th>
                                <th>Montant</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {abonnements.map((a) => {
                                const imgUrl = getProfileImageUrl(a);
                                return (
                                    <tr key={a.id}>
                                        <td>
                                            <div className="atelier-cell">
                                                {/* IMAGE DE PROFIL M3A FALLBACK */}
                                                {imgUrl ? (
                                                    <img 
                                                        src={imgUrl} 
                                                        alt="Profil" 
                                                        className="atelier-logo" 
                                                        style={{ objectFit: "cover" }}
                                                        onError={(e) => {
                                                            e.target.style.display = "none";
                                                            e.target.nextSibling.style.display = "flex";
                                                        }}
                                                    />
                                                ) : null}
                                                
                                                <div className="atelier-logo" style={{ display: imgUrl ? "none" : "flex", background: "#e0e7ff", color: "#4f46e5", fontWeight: "bold" }}>
                                                    {a.atelier?.name?.charAt(0).toUpperCase() || "A"}
                                                </div>

                                                <div>
                                                    <b>{a.atelier?.name || "Atelier inconnu"}</b><br/>
                                                    <small>{a.atelier?.email}</small>
                                                </div>
                                            </div>
                                        </td>
                                        <td><span className="badge-plan">{a.nom}</span></td>
                                        <td>
                                            <span className={`status-badge ${a.isExpired ? "red" : "green"}`}>
                                                {a.isExpired ? "Expiré" : "Actif"}
                                            </span>
                                        </td>
                                        <td>{a.dateDebut}</td>
                                        <td>
                                            {a.dateExpiration}<br/>
                                            <small style={{ color: a.isExpired ? "#dc2626" : "#16a34a", fontWeight: "bold" }}>
                                                {a.daysLeft} jours restants
                                            </small>
                                        </td>
                                        <td>{Number(a.prix).toFixed(2)} DT</td>
                                        <td>
                                            <button className="edit-btn" onClick={() => handleEdit(a)}>Modifier</button>
                                            <button className="delete-btn" onClick={() => handleDelete(a.id)}>Supprimer</button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}