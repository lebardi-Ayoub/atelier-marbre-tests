import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import MobileBottomNav from "./MobileBottomNav";
// import "../../pages/client/client.css"; // 👈 Ken 3andek CSS 5ass b l'layout

export default function ClientLayout() {
    const location = useLocation();
    
    // Nchoufou kenna fil Dashboard bech n7iwe l'padding ki ykoun lezm
    const isDashboard = location.pathname.includes("/dashboard");

    return (
        <div style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}>
            
            {/* L'Contenu mte3 les pages (DashboardClient, etc.) */}
            <main 
                className={isDashboard ? "is-dashboard-page" : ""}
                style={{ 
                    paddingBottom: "80px", // Blassa l'BottomNav ta7t
                    width: "100%" 
                }}
            >
                <Outlet />
            </main>

            {/* L'Barre de navigation louta */}
            <MobileBottomNav role="client" />
        </div>
    );
}