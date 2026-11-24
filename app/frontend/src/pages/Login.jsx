import React, { useState } from "react";
import { jwtDecode } from "jwt-decode";
import api from "../api/api";
import { useAuth } from "../contexts/AuthContext";
import "../index.css";

export default function Login() {
    const { login } = useAuth();

    /* ============================================================
       STATES
    ============================================================ */
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    /* ============================================================
       LOGIN
    ============================================================ */
    const submit = async (e) => {
        e.preventDefault();

        if (loading) return;

        const cleanEmail = email.trim();

        if (!cleanEmail || !password) {
            setError("Veuillez saisir votre email et votre mot de passe.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            /* ====================================================
               LOGIN REQUEST
            ==================================================== */
            const response = await api.post("/login_check", {
                email: cleanEmail,
                password: password,
            });

            /* ====================================================
               GET JWT
            ==================================================== */
            const token =
                response.data?.token ||
                response.data?.access_token ||
                response.data?.jwt;

            if (!token) {
                setError("Token JWT manquant dans la réponse du serveur.");
                return;
            }

            /* ====================================================
               DECODE JWT
            ==================================================== */
            let decoded;
            try {
                decoded = jwtDecode(token);
            } catch (decodeError) {
                sessionStorage.clear();
                setError("Le token JWT reçu est invalide.");
                return;
            }

            /* ====================================================
               CHECK EXPIRATION
            ==================================================== */
            if (decoded?.exp && decoded.exp * 1000 <= Date.now()) {
                sessionStorage.clear();
                setError("Le token JWT est déjà expiré.");
                return;
            }

            /* ====================================================
               GET ROLES
            ==================================================== */
            let roles = decoded?.roles || decoded?.data?.roles || decoded?.user?.roles || [];
            if (!Array.isArray(roles)) roles = [roles];
            roles = roles.filter(Boolean);

            /* ====================================================
               CHECK AUTHORIZED ROLE
            ==================================================== */
            const isAdmin = roles.includes("ROLE_ADMIN");
            const isAtelier = roles.includes("ROLE_ATELIER");
            const isClient = roles.includes("ROLE_CLIENT");

            if (!isAdmin && !isAtelier && !isClient) {
                sessionStorage.clear();
                setError(`Role non autorisé : ${roles.length > 0 ? roles.join(", ") : "aucun rôle"}`);
                return;
            }

            /* ====================================================
               FIX: NA77IW EL DATA L 9DIMA 9BAL MA N7OTTOU EL JDIDA
            ==================================================== */
            sessionStorage.clear(); 

            /* ====================================================
               SAVE TOKEN (Via AuthContext)
            ==================================================== */
            login(token, cleanEmail, decoded);

            /* ====================================================
               REDIRECTION
            ==================================================== */
            if (isAdmin) {
                window.location.href = "/admin/dashboard";
                return;
            }

            if (isAtelier) {
                window.location.href = "/atelier/dashboard";
                return;
            }

            if (isClient) {
                window.location.href = "/client/dashboard";
                return;
            }

        } catch (err) {
            console.error("LOGIN ERROR:", err.message);

            /* ====================================================
               NETWORK ERROR (FIX: MESSAGE DYNAMIQUE)
            ==================================================== */
            if (err.request && !err.response) {
                const apiHost = window.location.hostname;
                setError(`Impossible de contacter le serveur Symfony. Vérifiez que Symfony est démarré sur http://${apiHost}:8000.`);
                return;
            }

            /* ====================================================
               STATUS ERRORS
            ==================================================== */
            if (err.response?.status === 401) {
                setError(err.response?.data?.message || "Email ou mot de passe incorrect.");
            } else if (err.response?.status === 403) {
                setError("Accès refusé par le serveur.");
            } else if (err.response?.status === 404) {
                setError("La route /api/login_check est introuvable.");
            } else if (err.response?.status >= 500) {
                setError("Erreur interne du serveur Symfony.");
            } else {
                setError(err.response?.data?.message || err.response?.data?.detail || err.message || "Une erreur est survenue pendant la connexion.");
            }

        } finally {
            setLoading(false);
        }
    };

    /* ============================================================
       UI
    ============================================================ */
    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-logo">🏛️</div>
                <h1>Login</h1>
                <p>Connexion au système</p>

                {error && (
                    <div
                        className="error"
                        style={{
                            marginBottom: "15px",
                            padding: "12px 15px",
                            borderRadius: "10px",
                            background: "#fee2e2",
                            color: "#b91c1c",
                            fontSize: "14px",
                            textAlign: "center",
                            border: "1px solid #fecaca",
                        }}
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={submit}>
                    {/* EMAIL */}
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError("");
                        }}
                        required
                        autoComplete="email"
                        disabled={loading}
                    />

                    {/* PASSWORD */}
                    <div className="password-wrapper" style={{ position: "relative", width: "100%" }}>
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Mot de passe"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                if (error) setError("");
                            }}
                            required
                            autoComplete="current-password"
                            disabled={loading}
                            style={{ width: "100%", paddingRight: "55px" }}
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowPassword((prev) => !prev)}
                            disabled={loading}
                            aria-label={showPassword ? "Cacher le mot de passe" : "Afficher le mot de passe"}
                            style={{
                                position: "absolute",
                                right: "8px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                width: "40px",
                                height: "40px",
                                border: "none",
                                background: "transparent",
                                cursor: loading ? "not-allowed" : "pointer",
                                fontSize: "20px",
                                padding: 0,
                            }}
                        >
                            {showPassword ? "🙈" : "👁️"}
                        </button>
                    </div>

                    {/* SUBMIT */}
                    <button
                        type="submit"
                        disabled={loading || !email.trim() || !password}
                    >
                        {loading ? "Connexion..." : "Se connecter"}
                    </button>
                </form>

                <div className="login-footer">
                    Atelier Marbre • Administration
                </div>
            </div>
        </div>
    );
}