import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import "../../atelier.css";

export default function Clients() {
    const navigate = useNavigate();

    const [clients, setClients] = useState([]);
    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    // ============================================================
    // CHARGEMENT CLIENTS & COMMANDES
    // ============================================================
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [clientsRes, commandesRes] = await Promise.all([
                    api.get("/clients"),
                    api.get("/commandes")
                ]);

                const clientsData = Array.isArray(clientsRes.data)
                    ? clientsRes.data
                    : clientsRes.data?.clients || clientsRes.data?.data || [];

                const commandesData = Array.isArray(commandesRes.data)
                    ? commandesRes.data
                    : commandesRes.data?.commandes || commandesRes.data?.data || [];

                setClients(clientsData);
                setCommandes(commandesData);
            } catch (error) {
                console.error("Erreur chargement clients:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // ============================================================
    // FILTRAGE & STATISTIQUES
    // ============================================================
    const filteredClients = useMemo(() => {
        const term = search.toLowerCase().trim();
        if (!term) return clients;

        return clients.filter(c => 
            (c.name || "").toLowerCase().includes(term) ||
            (c.phone || "").toLowerCase().includes(term) ||
            (c.email || "").toLowerCase().includes(term) ||
            (c.adresse || "").toLowerCase().includes(term)
        );
    }, [clients, search]);

    const totalCommandes = commandes.length;

    // ============================================================
    // RENDU
    // ============================================================
    if (loading) {
        return <div style={{ padding: "50px", textAlign: "center" }}>Chargement...</div>;
    }

    return (
        <div className="clients-page">
            
            {/* HEADER */}
            <div className="page-header" style={{ marginBottom: "25px" }}>
                <div>
                    <h1 style={{ fontSize: "28px", margin: 0, fontWeight: "800" }}>👥 Clients</h1>
                    <p style={{ color: "#64748b", margin: "5px 0 0 0" }}>Les clients sont ajoutés automatiquement lors de la création d'une commande.</p>
                </div>
            </div>

            {/* ALERT */}
            <div className="clients-alert">
                ℹ️ Lorsqu'une nouvelle commande est créée, le client est automatiquement enregistré ici à partir de ses informations.
            </div>

            {/* STATISTIQUES */}
            <div className="clients-stats-grid">
                <div className="clients-stat-card">
                    <div className="clients-stat-icon">👥</div>
                    <div className="clients-stat-info">
                        <p>Total clients</p>
                        <strong>{clients.length}</strong>
                    </div>
                </div>
                <div className="clients-stat-card">
                    <div className="clients-stat-icon">📦</div>
                    <div className="clients-stat-info">
                        <p>Total commandes</p>
                        <strong>{totalCommandes}</strong>
                    </div>
                </div>
                <div className="clients-stat-card">
                    <div className="clients-stat-icon">🔎</div>
                    <div className="clients-stat-info">
                        <p>Résultats</p>
                        <strong>{filteredClients.length}</strong>
                    </div>
                </div>
            </div>

            {/* SEARCH */}
            <div className="clients-search-box">
                <span style={{ fontSize: "20px", color: "#94a3b8" }}>🔎</span>
                <input 
                    type="text" 
                    placeholder="Rechercher par nom, téléphone, email ou adresse..." 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* TABLEAU */}
            <div className="clients-table-wrapper">
                <table className="clients-table">
                    <thead>
                        <tr>
                            <th>Client</th>
                            <th>Téléphone</th>
                            <th>Email</th>
                            <th>Adresse</th>
                            <th>Commandes</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredClients.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>
                                    Aucun client trouvé.
                                </td>
                            </tr>
                        ) : (
                            filteredClients.map((client) => {
                                // 7seb 3adad el commandes mte3 kol client
                                const clientCommandesCount = commandes.filter(c => c.clientId === client.id || c.client?.id === client.id).length;

                                return (
                                    <tr key={client.id}>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center" }}>
                                                <div className="client-avatar-circle">
                                                    {client.name ? client.name.substring(0, 2).toUpperCase() : "CL"}
                                                </div>
                                                <div>
                                                    <strong>{client.name}</strong>
                                                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>ID #{client.id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{client.phone}</td>
                                        <td>{client.email || "—"}</td>
                                        <td>{client.adresse}</td>
                                        <td>
                                            <span className="client-commandes-badge">{clientCommandesCount}</span>
                                        </td>
                                        <td>
                                            <div className="client-actions">
                                                <button className="client-action-btn" title="Voir" onClick={() => alert("Détails bientôt...")}>👁️</button>
                                                <button className="client-action-btn" title="Modifier" onClick={() => alert("Modification bientôt...")}>✏️</button>
                                                <button className="client-action-btn" title="Supprimer" onClick={() => alert("Suppression bientôt...")}>🗑️</button>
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
    );
}