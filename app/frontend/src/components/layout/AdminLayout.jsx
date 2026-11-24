import React, { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom"; // 👈 Zid useLocation

import AdminSidebar from "./AdminSidebar";
import Header from "./Header";
import MobileBottomNav from "./MobileBottomNav";

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);

    // 👇 Nchoufou kenna fil Dashboard wala le
    const isDashboard = location.pathname.includes("/dashboard");

    return (
        <div className="admin-layout">
            {sidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
            )}

            <div className={`admin-sidebar-wrapper ${sidebarOpen ? "sidebar-open" : ""}`}>
                <AdminSidebar />
            </div>

            <div className="admin-content">
                
                {/* 👇 Nkhabbiw l'Header l'9dim KEN fil Dashboard */}
                {!isDashboard && <Header />}

                {/* 👇 Hamburger l'9dim nkhabbiwh 3la mobile (5aterna mawjoud fi Dashboard) */}
                {!isDashboard && (
                    <button type="button" className="mobile-menu-btn" onClick={() => setSidebarOpen(prev => !prev)}>
                        {sidebarOpen ? "✕" : "☰"}
                    </button>
                )}

                {/* 👇 Houni n7atou classe bech n7iwe l'padding ken fil Dashboard */}
                <main className={`admin-main ${isDashboard ? "is-dashboard-page" : ""}`}>
                    <Outlet />
                </main>
            </div>

            <MobileBottomNav role="admin" />
        </div>
    );
}