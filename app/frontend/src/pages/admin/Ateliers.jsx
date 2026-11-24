import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import "../../index.css";

export default function Ateliers() {
    const navigate = useNavigate();
    const [ateliers, setAteliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    // 👇 1. FONCTION BEch TJIB L'URL MTE3 L'IMAGE
    const getProfileImageUrl = (atelier) => {
        const imgName = atelier?.user?.profileImage;
        if (!imgName) return null;
        
        // Nbadlou localhost b'IP mte3 l'serveur (bech tekhdem 3la mobile)
        return `http://${window.location.hostname}:8000/uploads/avatars/${imgName}`;
    };

    const loadAteliers = async () => {
        setLoading(true);
        try {
            const response = await api.get("/atelier");
            const data = response.data?.data || response.data || [];
            setAteliers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Erreur chargement ateliers:", error);
            alert("Impossible de charger les ateliers.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAteliers();
    }, []);

    const filtered = ateliers.filter((a) => {
        const val = search.toLowerCase();
        return (
            String(a.name || "").toLowerCase().includes(val) ||
            String(a.email || "").toLowerCase().includes(val) ||
            String(a.ville || "").toLowerCase().includes(val) ||
            String(a.phone || "").toLowerCase().includes(val)
        );
    });

    return (
        <div className="page">
            <div className="top-title">
                <div>
                    <h1>Gestion des ateliers</h1>
                    <p>Administration des ateliers</p>
                </div>
                <button className="primary" onClick={() => alert("Formulaire d'ajout (à faire)")}>
                    + Ajouter
                </button>
            </div>

            <div className="box">
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
                    <h2>Liste des ateliers ({filtered.length})</h2>
                    <span>Total : {ateliers.length}</span>
                </div>

                <input 
                    className="input" 
                    placeholder="Rechercher par nom, email, ville..." 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)} 
                    style={{ marginBottom: "15px" }}
                />

                <div className="table-responsive">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>Photo</th> {/* 👈 ZIDNA HEDHA */}
                                <th>ID</th>
                                <th>Nom</th>
                                <th>Email</th>
                                <th>Téléphone</th>
                                <th>Ville</th>
                                <th>Gouvernorat</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="8" style={{ textAlign: "center" }}>Chargement...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan="8" style={{ textAlign: "center" }}>Aucun atelier trouvé.</td></tr>
                            ) : (
                                filtered.map((atelier) => {
                                    const imgUrl = getProfileImageUrl(atelier);
                                    return (
                                        <tr key={atelier.id}>
                                            {/* 👇 2. CELLULE MTE3 L'IMAGE */}
                                            <td>
                                                {imgUrl ? (
                                                    <img 
                                                        src={imgUrl} 
                                                        alt="Profil" 
                                                        style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover", border: "1px solid #e2e8f0" }}
                                                        onError={(e) => {
                                                            // Ken l'image m3atla, nbadlouha b'l'awel 7arf
                                                            e.target.style.display = "none";
                                                            e.target.nextSibling.style.display = "flex";
                                                        }}
                                                    />
                                                ) : null}
                                                
                                                {/* Fallback (Awel 7arf) */}
                                                <div style={{ 
                                                    width: "40px", 
                                                    height: "40px", 
                                                    borderRadius: "50%", 
                                                    background: "#e0e7ff", 
                                                    color: "#4f46e5", 
                                                    display: imgUrl ? "none" : "flex", 
                                                    alignItems: "center", 
                                                    justifyContent: "center", 
                                                    fontWeight: "bold", 
                                                    fontSize: "16px" 
                                                }}>
                                                    {atelier.name?.charAt(0).toUpperCase() || "A"}
                                                </div>
                                            </td>
                                            
                                            <td>{atelier.id}</td>
                                            <td>{atelier.name || "—"}</td>
                                            <td>{atelier.email || "—"}</td>
                                            <td>{atelier.phone || "—"}</td>
                                            <td>{atelier.ville || "—"}</td>
                                            <td>{atelier.gouvernorat || "—"}</td>
                                            <td>
                                                <div style={{ display: "flex", gap: "8px" }}>
                                                    <button className="btn-edit" onClick={() => navigate(`/admin/ateliers/${atelier.id}`)}>
                                                        Modifier
                                                    </button>
                                                    <button className="btn-delete" onClick={() => alert("Suppression")}>
                                                        Supprimer
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}