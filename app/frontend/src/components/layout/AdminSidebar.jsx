import React from "react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Building2,
    Users,
    CreditCard,
    Wallet,
    Bell,
    Settings,
    Mail, // 👈 ZIDNA HEDHA
} from "lucide-react";

export default function AdminSidebar() {
    const links = [
        { name: "Dashboard",             short: "Dashboard", path: "/admin/dashboard",         Icon: LayoutDashboard },
        { name: "Ateliers",              short: "Ateliers",  path: "/admin/ateliers",           Icon: Building2 },
        { name: "Abonnements",           short: "Abos",      path: "/admin/abonnements",        Icon: CreditCard },
        { name: "Utilisateurs",          short: "Users",     path: "/admin/utilisateurs",       Icon: Users },
        { name: "Paiements abonnements", short: "Paiements", path: "/admin/paiements",          Icon: Wallet },
        { name: "Demandes de contact",   short: "Contacts",  path: "/admin/contact-messages",   Icon: Mail }, // 👈 ZIDNA HEDHA
        { name: "Notifications",         short: "Notifs",    path: "/admin/notifications",      Icon: Bell },
        { name: "Paramètres",            short: "Params",    path: "/admin/parametres",         Icon: Settings },
    ];

    return (
        <div className="admin-sidebar-wrapper">
            <aside className="admin-sidebar" id="admin-sidebar-navigation">
                <div className="logo">
                    <span aria-hidden="true">🏛</span>
                    <span>Atelier MARBRE</span>
                </div>

                <nav aria-label="Navigation administrateur">
                    {links.map(({ name, short, path, Icon }) => (
                        <NavLink
                            key={path}
                            to={path}
                            end={path === "/admin/dashboard"}
                            title={name}
                            className={({ isActive }) =>
                                `menu-item ${isActive ? "menu-active" : ""}`
                            }
                        >
                            <Icon size={20} aria-hidden="true" />
                            <span className="menu-label">
                                <span className="label-desktop">{name}</span>
                                <span className="label-mobile">{short}</span>
                            </span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    © {new Date().getFullYear()} Atelier MARBRE
                </div>
            </aside>
        </div>
    );
}