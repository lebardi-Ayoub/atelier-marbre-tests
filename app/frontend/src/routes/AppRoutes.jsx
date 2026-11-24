import { Routes, Route, Navigate } from "react-router-dom";

// =====================================================
// HOME & CONTACT
// =====================================================
import Home from "../pages/Home";
import Contact from "../pages/Contact";

// =====================================================
// AUTH
// =====================================================
import Login from "../pages/Login";

// =====================================================
// PUBLIC / CLIENT
// =====================================================
import DashboardClient from "../pages/client/DashboardClient";
import CommandeDetailsClient from "../pages/client/CommandeDetailsClient";
import ClientLayout from "../components/layout/ClientLayout"; 
import ProtectedRoute from "../guards/ProtectedRoute"; 

// =====================================================
// ADMIN
// =====================================================
import AdminLayout from "../components/layout/AdminLayout";
import Dashboard from "../pages/admin/Dashboard";
import Ateliers from "../pages/admin/Ateliers";
import AtelierDetails from "../pages/admin/AtelierDetails";
import Abonnements from "../pages/admin/Abonnements";
import Utilisateurs from "../pages/admin/Utilisateurs";
import Paiements from "../pages/admin/Paiements";
import Notifications from "../pages/admin/Notifications";
import Parametres from "../pages/admin/Parametres";
import Rapports from "../pages/admin/Rapports";
import Support from "../pages/admin/Support";
import Profil from "../pages/admin/Profil";
import Statistiques from "../pages/admin/Statistiques";
import ContactMessages from "../pages/admin/ContactMessages";

// =====================================================
// ATELIER
// =====================================================
import AtelierLayout from "../components/layout/AtelierLayout";
import DashboardAtelier from "../pages/atelier/Dashboard";
import Clients from "../pages/atelier/Clients";
import Commandes from "../pages/atelier/Commandes";
import CommandeDetails from "../pages/atelier/CommandeDetails";
import CommandeForm from "../components/atelier/commandes/CommandeForm";
import Historique from "../pages/atelier/Historique";
import Stock from "../pages/atelier/Stock";
import Factures from "../pages/atelier/Factures";
import ParametresAtelier from "../pages/atelier/Parametres";
import ProfilAtelier from "../pages/atelier/Profil";
import Employes from "../pages/atelier/Employes"; // 👈 ZIDNA HEDHA

// =====================================================
// APP ROUTES
// =====================================================
export default function AppRoutes() {
    return (
        <Routes>

            {/* =================================================
                PUBLIC (HOME, CONTACT, LOGIN)
            ================================================= */}
            <Route path="/" element={<Home />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />

            {/* =================================================
                PUBLIC CLIENT QR TRACKING (Bla Login)
            ================================================= */}
            <Route path="/client/tracking/:token" element={<DashboardClient />} />
            <Route path="/tracking/:token" element={<DashboardClient />} />

            {/* =================================================
                CLIENT (PROTÉGÉ)
            ================================================= */}
            <Route path="/client" element={
                <ProtectedRoute allowedRoles={["ROLE_CLIENT", "ROLE_USER"]}>
                    <ClientLayout />
                </ProtectedRoute>
            }>
                <Route index element={<Navigate to="/client/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardClient />} />
                <Route path="commandes/:id" element={<CommandeDetailsClient />} />
            </Route>

            {/* =================================================
                ADMIN
            ================================================= */}
            <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="ateliers" element={<Ateliers />} />
                <Route path="ateliers/:id" element={<AtelierDetails />} />
                <Route path="abonnements" element={<Abonnements />} />
                <Route path="utilisateurs" element={<Utilisateurs />} />
                <Route path="paiements" element={<Paiements />} />
                <Route path="contact-messages" element={<ContactMessages />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="statistiques" element={<Statistiques />} />
                <Route path="rapports" element={<Rapports />} />
                <Route path="support" element={<Support />} />
                <Route path="parametres" element={<Parametres />} />
                <Route path="profil" element={<Profil />} />
            </Route>

            {/* =================================================
                ATELIER
            ================================================= */}
            <Route path="/atelier" element={<AtelierLayout />}>
                <Route index element={<DashboardAtelier />} />
                <Route path="dashboard" element={<DashboardAtelier />} />
                <Route path="clients" element={<Clients />} />
                <Route path="commandes" element={<Commandes />} />
                <Route path="commandes/new" element={<CommandeForm />} />
                <Route path="commandes/:id" element={<CommandeDetails />} />
                <Route path="historique" element={<Historique />} />
                <Route path="stock" element={<Stock />} />
                <Route path="factures" element={<Factures />} />
                <Route path="employes" element={<Employes />} /> {/* 👈 ZIDNA HEDHA */}
                <Route path="parametres" element={<ParametresAtelier />} />
                <Route path="profil" element={<ProfilAtelier />} />
            </Route>

            {/* =================================================
                FALLBACK (404)
            ================================================= */}
            <Route path="*" element={
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'sans-serif' }}>
                    <h1 style={{ fontSize: '50px', color: '#4f46e5', margin: '0' }}>404</h1>
                    <p style={{ color: '#64748b', fontSize: '18px' }}>Page introuvable</p>
                    <a href="/" style={{ marginTop: '20px', padding: '10px 20px', background: '#4f46e5', color: '#fff', textDecoration: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
                        Retour à l'accueil
                    </a>
                </div>
            } />
        </Routes>
    );
}