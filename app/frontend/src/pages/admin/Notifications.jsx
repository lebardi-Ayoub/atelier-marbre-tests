import React, { useEffect, useMemo, useState } from "react";
import api from "../../api/api"; // 👈 ZIDNA EL API
import "../../index.css";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState("Toutes");

  // ============================================================
  // CHARGEMENT DES NOTIFICATIONS (API)
  // ============================================================
  const chargerNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get("/notifications");
      // Map el données mel backend l el format mte3 frontend
      const mapped = (res.data.notifications || []).map((n) => ({
        id: n.id,
        titre: n.type === "SYSTEM" ? "Système" : "Mise à jour", // Titre dynamique
        message: n.message,
        date: n.createdAt,
        type: n.type || "Autre",
        lu: n.isRead,
      }));
      setNotifications(mapped);
    } catch (error) {
      console.error("Erreur chargement notifications", error);
      setErreur("Impossible de charger les notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerNotifications();
  }, []);

  const nonLues = notifications.filter((n) => !n.lu).length;

  const notificationsFiltrees = useMemo(() => {
    return notifications.filter((n) => {
      const terme = recherche.toLowerCase();

      const correspondRecherche =
        n.titre.toLowerCase().includes(terme) ||
        n.message.toLowerCase().includes(terme);

      const correspondFiltre =
        filtre === "Toutes" ||
        (filtre === "Non lues" && !n.lu) ||
        (filtre === "Lues" && n.lu);

      return correspondRecherche && correspondFiltre;
    });
  }, [notifications, recherche, filtre]);

  // ============================================================
  // ACTIONS (API)
  // ============================================================
  const marquerCommeLue = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, lu: true } : n))
      );
    } catch (error) {
      console.error("Erreur marquage", error);
    }
  };

  const toutMarquerCommeLu = async () => {
    try {
      await api.put("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
    } catch (error) {
      console.error("Erreur marquage global", error);
    }
  };

  const supprimerNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (error) {
      console.error("Erreur suppression", error);
    }
  };

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div>
          <h1>Notifications</h1>
          <p>Consultez les actualités de votre atelier.</p>
        </div>

        {nonLues > 0 && (
          <button
            type="button"
            className="notifications-read-all"
            onClick={toutMarquerCommeLu}
          >
            Tout marquer comme lu
          </button>
        )}
      </div>

      {erreur && <div className="error-banner">{erreur}</div>}

      <div className="notifications-stats">
        <div className="notification-stat-card">
          <p>Total des notifications</p>
          <h2>{notifications.length}</h2>
        </div>

        <div className="notification-stat-card notification-unread-card">
          <p>Notifications non lues</p>
          <h2>{nonLues}</h2>
        </div>

        <div className="notification-stat-card notification-read-card">
          <p>Notifications lues</p>
          <h2>{notifications.length - nonLues}</h2>
        </div>
      </div>

      <div className="notifications-list-card">
        <div className="notifications-filters">
          <input
            type="text"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher une notification..."
            className="notifications-search"
          />

          <select
            value={filtre}
            onChange={(e) => setFiltre(e.target.value)}
            className="notifications-select"
          >
            <option value="Toutes">Toutes les notifications</option>
            <option value="Non lues">Non lues</option>
            <option value="Lues">Lues</option>
          </select>
        </div>

        <div className="notifications-list">
          {loading ? (
            <div className="notifications-empty">
              <h3>Chargement...</h3>
            </div>
          ) : (
            notificationsFiltrees.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${
                  notification.lu ? "notification-is-read" : "notification-is-unread"
                }`}
              >
                <div className="notification-icon">
                  {notification.type === "commande_statut"
                    ? "📦"
                    : notification.type === "paiement"
                    ? "💳"
                    : notification.type === "SYSTEM"
                    ? "⚙️"
                    : "🔔"}
                </div>

                <div className="notification-content">
                  <div className="notification-title-row">
                    <h3>{notification.titre}</h3>
                    {!notification.lu && (
                      <span className="notification-new-badge">
                        Non lue
                      </span>
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <div className="notification-meta">
                    <span>{notification.type}</span>
                    <span>{notification.date}</span>
                  </div>
                </div>

                <div className="notification-actions">
                  {!notification.lu && (
                    <button
                      type="button"
                      className="notification-read-button"
                      onClick={() => marquerCommeLue(notification.id)}
                    >
                      Marquer comme lue
                    </button>
                  )}

                  <button
                    type="button"
                    className="notification-delete-button"
                    onClick={() => supprimerNotification(notification.id)}
                    aria-label="Supprimer la notification"
                    title="Supprimer"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))
          )}

          {!loading && notificationsFiltrees.length === 0 && (
            <div className="notifications-empty">
              <span>🔔</span>
              <h3>Aucune notification</h3>
              <p>Aucun résultat ne correspond à votre recherche.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}