import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom"; // 👈 Zid useLocation
import api from "../../api/api";
import { useAuth } from "../../contexts/AuthContext";
import AtelierSidebar from "./AtelierSidebar";
import MobileBottomNav from "./MobileBottomNav"; 
import "../../atelier.css";

export default function AtelierLayout() {
    const { logout, user } = useAuth();
    const location = useLocation(); // 👈 Zidha
    const [atelierName, setAtelierName] = useState("");
    const [profileImage, setProfileImage] = useState(null);

    // 👇 Nchoufou kenna fil Dashboard
    const isDashboard = location.pathname.includes("/dashboard");

    useEffect(() => {
        const fetchProfile = async () => {
            // ... code mte3ek l9dim ...
        };
        fetchProfile();
    }, [user, logout]);

    return (
        <div className="admin-layout">
            <AtelierSidebar />

            <div className="main-content">
                {/* 👇 Nkhabbiw l'Header l'9dim KEN fil Dashboard */}
                {!isDashboard && (
                    <header className="admin-header">
                       {/* ... L'code l9dim mte3 Header (Profil w Déconnexion) ... */}
                    </header>
                )}

                {/* 👇 Houni n7atou classe bech n7iwe l'padding ken fil Dashboard */}
                <main className={`content ${isDashboard ? "is-dashboard-page" : ""}`}>
                    <Outlet />
                </main>
            </div>

            <MobileBottomNav role="atelier" />
        </div>
    );
}