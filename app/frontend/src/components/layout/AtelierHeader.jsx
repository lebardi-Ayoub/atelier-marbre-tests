import { useNavigate } from "react-router-dom";

export default function AtelierHeader() {

  const navigate = useNavigate();

  const logout = () => {

    localStorage.removeItem("token");

    navigate("/login");

  };

  return (

    <header className="admin-header">

      <div>

        <h2>Atelier</h2>

        <p>Bienvenue dans votre espace atelier</p>

      </div>

      <div className="header-right">

        <button className="logout-btn" onClick={logout}>
          Déconnexion
        </button>

      </div>

    </header>

  );

}