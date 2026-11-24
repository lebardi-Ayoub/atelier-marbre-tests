import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
    // 👇 T2AKKED ELLI AuthContext 3ANDOU "loading" (wala "isLoading")
    const { user, token, loading } = useAuth(); 
    const location = useLocation();

    // 1. Ken l'AuthContext mazel ychargi, ma tna7ich l'user
    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", fontSize: "20px" }}>
                ⏳ Chargement de la session...
            </div>
        );
    }

    // 2. Ken mazel ma 3meltch login (wala l'AuthContext 9al elli ma fama chay)
    if (!user && !token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // 3. Nchoufou les rôles (n9ablou ken l'backend yeb3ath user.role wala user.roles)
    const userRoles = Array.isArray(user?.roles) 
        ? user.roles 
        : user?.role 
            ? [user.role] 
            : [];

    // 4. Ken l'role mch mawjoud fil les rôles autorisés
    if (allowedRoles && allowedRoles.length > 0) {
        // N7awlou nna7iw "ROLE_" bech n9ablou mrigel (ex: "ROLE_CLIENT" twali "CLIENT")
        const hasPermission = allowedRoles.some(role => 
            userRoles.includes(role) || 
            userRoles.includes(role.replace("ROLE_", ""))
        );

        if (!hasPermission) {
            console.warn("🚨 Accès refusé ! Rôle de l'utilisateur:", userRoles, "Rôles autorisés:", allowedRoles);
            return <Navigate to="/login" replace />;
        }
    }

    return children;
}