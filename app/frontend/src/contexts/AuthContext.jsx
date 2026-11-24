import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // 👈 MOHIM: State bech y9oul "mazel ychargi"

    const logout = useCallback(() => {
        sessionStorage.clear();
        setUser(null);
        window.location.href = "/login"; // (Tnajjem tna7iha w tkhalli ProtectedRoute yt3amel m3aha)
    }, []);

    useEffect(() => {
        const token = sessionStorage.getItem("token");
        const email = sessionStorage.getItem("email");

        if (token && email) {
            try {
                const decoded = jwtDecode(token);
                if (decoded.exp * 1000 > Date.now()) {
                    setUser({
                        email,
                        token,
                        roles: decoded.roles || [],
                        atelierId: decoded.atelierId || null,
                    });
                } else {
                    logout(); // Token expiré
                }
            } catch (e) {
                console.error("Token invalide:", e);
                logout();
            }
        }
        
        // 👇 MOHIM BARCHA: N9oulou l'application "Kemmelna l'chargement"
        setLoading(false); 
    }, [logout]);

    const login = (token, email, decoded) => {
        sessionStorage.setItem("token", token);
        sessionStorage.setItem("email", email);
        
        setUser({
            email,
            token,
            roles: decoded.roles || [],
            atelierId: decoded.atelierId || null,
        });
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth lezmou ykoun fih AuthProvider");
    }
    return context;
};