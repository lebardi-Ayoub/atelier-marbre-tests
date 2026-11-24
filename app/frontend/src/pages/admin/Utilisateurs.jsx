import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import "../../index.css";

// =====================================================
// HELPERS (hors composant → références stables)
// =====================================================

const normalizeListe = (data) => {
    if (Array.isArray(data))                    return data;
    if (Array.isArray(data?.users))             return data.users;
    if (Array.isArray(data?.utilisateurs))      return data.utilisateurs;
    if (Array.isArray(data?.["hydra:member"]))  return data["hydra:member"];
    if (Array.isArray(data?.data))              return data.data;
    return [];
};

const getRoles = (utilisateur) => {
    const roles = utilisateur?.roles;

    if (Array.isArray(roles)) return roles;

    if (typeof roles === "string") {
        try {
            const parsed = JSON.parse(roles);
            return Array.isArray(parsed) ? parsed : [roles];
        } catch {
            return [roles];
        }
    }

    return [];
};

const getRoleLabel = (utilisateur) => {
    const roles = getRoles(utilisateur);
    if (roles.includes("ROLE_ADMIN"))   return "Administrateur";
    if (roles.includes("ROLE_ATELIER")) return "Atelier";
    if (roles.includes("ROLE_CLIENT"))  return "Client";
    return roles.length ? roles.join(", ") : "Non défini";
};

const getRoleClass = (utilisateur) => {
    const roles = getRoles(utilisateur);
    if (roles.includes("ROLE_ADMIN"))   return "user-role-admin";
    if (roles.includes("ROLE_ATELIER")) return "user-role-atelier";
    if (roles.includes("ROLE_CLIENT"))  return "user-role-client";
    return "user-role-other";
};

const getInitial = (utilisateur) => {
    const nom = (utilisateur?.nom || utilisateur?.name || utilisateur?.email || "U").trim();
    return nom ? nom.charAt(0).toUpperCase() : "U";
};

export default function Utilisateurs() {
    const navigate = useNavigate();

    const [utilisateurs, setUtilisateurs] = useState([]);
    const [recherche, setRecherche]       = useState("");
    const [filtreRole, setFiltreRole]     = useState("TOUS");
    const [loading, setLoading]           = useState(true);
    const [erreur, setErreur]             = useState("");
    const [refreshing, setRefreshing]     = useState(false);

    // =====================================================
    // AUTH (🔴 sessionStorage, cohérent avec Ateliers/Abonnements)
    // =====================================================

    const getToken = useCallback(() => {
        const token = sessionStorage.getItem("token");
        return token ? token.trim() : null;
    }, []);

    const logout = useCallback(() => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("email");
        navigate("/login", { replace: true });
    }, [navigate]);

    // =====================================================
    // CHARGEMENT
    // =====================================================

    const chargerUtilisateurs = useCallback(async (actualiser = false) => {
        if (!getToken()) {
            navigate("/login");
            return;
        }

        setErreur("");

        if (actualiser) setRefreshing(true);
        else            setLoading(true);

        try {
            const response = await api.get("/users");
            setUtilisateurs(normalizeListe(response.data));
        } catch (error) {
            console.error(
                "Erreur chargement utilisateurs:",
                error.response?.data || error.message
            );

            if (error.response?.status === 401) {
                logout();
                return;
            }

            if (error.response?.status === 403) {
                setErreur("Accès refusé. Cette page est réservée à l'administrateur.");
            } else {
                setErreur(
                    error.response?.data?.message ||
                    error.response?.data?.error   ||
                    "Impossible de charger les utilisateurs."
                );
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [getToken, navigate, logout]);

    useEffect(() => {
        chargerUtilisateurs();
    }, [chargerUtilisateurs]);

    // =====================================================
    // FILTRES
    // =====================================================

    const utilisateursFiltres = useMemo(() => {
        const terme = recherche.trim().toLowerCase();

        return utilisateurs.filter((u) => {
            const nom       = String(u.nom || u.name || "").toLowerCase();
            const email     = String(u.email || "").toLowerCase();
            const telephone = String(u.telephone || u.phone || "").toLowerCase();

            const correspondRecherche =
                !terme ||
                nom.includes(terme) ||
                email.includes(terme) ||
                telephone.includes(terme);

            // ✅ roles directement, plus de variable `role` inutilisée
            const roles = getRoles(u);
            const correspondRole =
                filtreRole === "TOUS"   ||
                (filtreRole === "ADMIN"   && roles.includes("ROLE_ADMIN"))   ||
                (filtreRole === "ATELIER" && roles.includes("ROLE_ATELIER")) ||
                (filtreRole === "CLIENT"  && roles.includes("ROLE_CLIENT"));

            return correspondRecherche && correspondRole;
        });
    }, [utilisateurs, recherche, filtreRole]);

    // =====================================================
    // STATS (✅ useMemo → recalcul uniquement si la liste change)
    // =====================================================

    const stats = useMemo(() => {
        let admins = 0, ateliers = 0, clients = 0;
        for (const u of utilisateurs) {
            const roles = getRoles(u);
            if (roles.includes("ROLE_ADMIN"))   admins++;
            if (roles.includes("ROLE_ATELIER")) ateliers++;
            if (roles.includes("ROLE_CLIENT"))  clients++;
        }
        return { admins, ateliers, clients };
    }, [utilisateurs]);

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="page utilisateurs-page">
            <div className="top-title utilisateurs-header">
                <div>
                    <h1>Gestion des utilisateurs</h1>
                    <p>Consultez et recherchez les comptes de votre plateforme.</p>
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                    <button type="button" className="delete-btn" onClick={logout}>
                        Déconnexion
                    </button>
                    <button
                        type="button"
                        className="primary"
                        onClick={() => chargerUtilisateurs(true)}
                        disabled={refreshing || loading}
                    >
                        {refreshing ? "Actualisation..." : "↻ Actualiser"}
                    </button>
                </div>
            </div>

            {/* STATISTIQUES */}
            <div className="users-stats">
                <div className="user-stat-card">
                    <div className="user-stat-icon">👥</div>
                    <div>
                        <p>Total utilisateurs</p>
                        <h2>{utilisateurs.length}</h2>
                    </div>
                </div>

                <div className="user-stat-card">
                    <div className="user-stat-icon">🛡️</div>
                    <div>
                        <p>Administrateurs</p>
                        <h2>{stats.admins}</h2>
                    </div>
                </div>

                <div className="user-stat-card">
                    <div className="user-stat-icon">🏭</div>
                    <div>
                        <p>Ateliers</p>
                        <h2>{stats.ateliers}</h2>
                    </div>
                </div>

                <div className="user-stat-card">
                    <div className="user-stat-icon">👤</div>
                    <div>
                        <p>Clients</p>
                        <h2>{stats.clients}</h2>
                    </div>
                </div>
            </div>

            {/* LISTE */}
            <div className="box users-list-box">
                <div className="users-list-heading">
                    <div>
                        <h2>Liste des utilisateurs</h2>
                        <p>{utilisateursFiltres.length} résultat(s)</p>
                    </div>
                </div>

                {/* FILTRES */}
                <div className="users-filters">
                    <input
                        type="search"
                        className="input"
                        placeholder="Rechercher par nom, email ou téléphone..."
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                    />

                    <select
                        className="input"
                        value={filtreRole}
                        onChange={(e) => setFiltreRole(e.target.value)}
                    >
                        <option value="TOUS">Tous les rôles</option>
                        <option value="ADMIN">Administrateurs</option>
                        <option value="ATELIER">Ateliers</option>
                        <option value="CLIENT">Clients</option>
                    </select>
                </div>

                {erreur && (
                    <div className="users-error">
                        <p>{erreur}</p>
                        <button
                            type="button"
                            className="edit-btn"
                            onClick={() => chargerUtilisateurs()}
                        >
                            Réessayer
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="users-message">
                        <p>Chargement des utilisateurs...</p>
                    </div>
                ) : !erreur && utilisateursFiltres.length === 0 ? (
                    <div className="users-message">
                        <div className="users-empty-icon">🔎</div>
                        <h3>Aucun utilisateur trouvé</h3>
                        <p>
                            {utilisateurs.length === 0
                                ? "Aucun utilisateur n'est disponible."
                                : "Essayez un autre nom, email ou filtre."}
                        </p>
                    </div>
                ) : !erreur ? (
                    <div className="users-table-wrapper">
                        <table className="modern-table users-table">
                            <thead>
                                <tr>
                                    <th>Utilisateur</th>
                                    <th>Email</th>
                                    <th>Téléphone</th>
                                    <th>Rôle</th>
                                </tr>
                            </thead>

                            <tbody>
                                {utilisateursFiltres.map((u, index) => (
                                    <tr key={u.id ?? u.email ?? index}>
                                        <td>
                                            <div className="user-identity">
                                                <div className="user-avatar">
                                                    {getInitial(u)}
                                                </div>
                                                <div>
                                                    <strong>{u.nom || u.name || "Sans nom"}</strong>
                                                    <small>ID : {u.id ?? "—"}</small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{u.email || "—"}</td>
                                        <td>{u.telephone || u.phone || "—"}</td>

                                        <td>
                                            <span className={getRoleClass(u)}>
                                                {getRoleLabel(u)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : null}
            </div>
        </div>
    );
}