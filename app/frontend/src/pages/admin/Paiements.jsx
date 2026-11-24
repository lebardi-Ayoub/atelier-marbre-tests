
import React, { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../api/api.js";
import "../../index.css";

const formatMontant = (montant) =>
  new Intl.NumberFormat("fr-TN", {
    style: "currency",
    currency: "TND",
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(Number(montant) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("fr-TN");
};

export default function Paiements() {
  const [paiements, setPaiements] = useState([]);
  const [stats, setStats] = useState({
    totalPaye: 0,
    totalAttente: 0,
    nombreAbonnements: 0,
  });
  const [methodes, setMethodes] = useState({});
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState("Tous");
  const [chargement, setChargement] = useState(true);
  const [confirmation, setConfirmation] = useState(null);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const chargerPaiements = useCallback(async (silencieux = false) => {
    if (!silencieux) setChargement(true);

    try {
      setErreur("");

      const response = await api.get("/paiements-abonnements");
      const data = response.data;

      setPaiements(Array.isArray(data?.paiements) ? data.paiements : []);
      setStats({
        totalPaye: Number(data?.stats?.totalPaye) || 0,
        totalAttente: Number(data?.stats?.totalAttente) || 0,
        nombreAbonnements: Number(data?.stats?.nombreAbonnements) || 0,
      });
    } catch (error) {
      console.error("Erreur chargement paiements abonnements :", error);

      setErreur(
        error.response?.status === 401
          ? "Session expirée. Reconnectez-vous en tant qu'administrateur."
          : error.response?.status === 403
            ? "Accès refusé : cette page est réservée à l'administrateur."
            : "Impossible de charger les paiements depuis le serveur."
      );
    } finally {
      if (!silencieux) setChargement(false);
    }
  }, []);

  useEffect(() => {
    chargerPaiements();

    const interval = setInterval(() => {
      chargerPaiements(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [chargerPaiements]);

  const confirmerPaiement = async (paiement) => {
    const methode = methodes[paiement.id] || "Espèces";

    const accepte = window.confirm(
      `Confirmer la réception de ${formatMontant(paiement.montant)} pour l'abonnement "${paiement.abonnement}" par ${methode} ?`
    );

    if (!accepte) return;

    setConfirmation(paiement.id);
    setErreur("");
    setMessage("");

    try {
      const response = await api.post(
        `/paiements-abonnements/${paiement.id}/confirmer`,
        { methode }
      );

      setMessage(
        response.data?.message || "Paiement confirmé avec succès."
      );

      await chargerPaiements(true);
    } catch (error) {
      console.error("Erreur confirmation paiement :", error);

      setErreur(
        error.response?.data?.message ||
          "Impossible de confirmer le paiement."
      );
    } finally {
      setConfirmation(null);
    }
  };

  const paiementsFiltres = useMemo(() => {
    const terme = recherche.trim().toLowerCase();

    return paiements.filter((paiement) => {
      const nomAtelier =
        paiement.atelier?.name ||
        paiement.atelier?.nom ||
        `Atelier #${paiement.atelierId || ""}`;

      const correspondRecherche =
        nomAtelier.toLowerCase().includes(terme) ||
        (paiement.abonnement || "").toLowerCase().includes(terme);

      const correspondStatut =
        filtre === "Tous" || paiement.statut === filtre;

      return correspondRecherche && correspondStatut;
    });
  }, [paiements, recherche, filtre]);

  return (
    <div className="paiements-page">
      <div className="paiements-header">
        <div>
          <h1>Paiements des abonnements</h1>
          <p>
            Suivez les paiements et confirmez les abonnements réglés
            par les ateliers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => chargerPaiements()}
          disabled={chargement || confirmation !== null}
        >
          {chargement ? "Chargement..." : "Actualiser"}
        </button>
      </div>

      {erreur && (
        <div role="alert" className="paiements-empty">
          {erreur}
        </div>
      )}

      {message && (
        <div role="status" className="paiements-empty">
          {message}
        </div>
      )}

      <div className="paiements-stats">
        <div className="paiement-stat-card total-encaisse">
          <p>Total encaissé confirmé</p>
          <h2>{formatMontant(stats.totalPaye)}</h2>
        </div>

        <div className="paiement-stat-card total-attente">
          <p>Montant en attente</p>
          <h2>{formatMontant(stats.totalAttente)}</h2>
        </div>

        <div className="paiement-stat-card total-nombre">
          <p>Nombre d'abonnements</p>
          <h2>{stats.nombreAbonnements}</h2>
        </div>
      </div>

      <div className="paiements-table-card">
        <div className="paiements-filtres">
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un atelier ou un abonnement..."
            className="paiements-recherche"
          />

          <select
            value={filtre}
            onChange={(e) => setFiltre(e.target.value)}
            className="paiements-select"
          >
            <option value="Tous">Tous les statuts</option>
            <option value="En attente">En attente</option>
            <option value="Payé">Payé</option>
          </select>
        </div>

        <div className="paiements-table-wrapper">
          <table className="paiements-table">
            <thead>
              <tr>
                <th>Atelier</th>
                <th>Abonnement</th>
                <th>Montant</th>
                <th>Date de début</th>
                <th>Date d'expiration</th>
                <th>Date de paiement</th>
                <th>Méthode</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {chargement && paiements.length === 0 ? (
                <tr>
                  <td colSpan={9} className="paiements-empty">
                    Chargement des paiements...
                  </td>
                </tr>
              ) : paiementsFiltres.length > 0 ? (
                paiementsFiltres.map((paiement) => (
                  <tr key={paiement.id}>
                    <td className="paiement-reference">
                      {paiement.atelier?.name ||
                        paiement.atelier?.nom ||
                        `Atelier #${paiement.atelierId || "—"}`}
                    </td>

                    <td>{paiement.abonnement}</td>

                    <td className="paiement-montant">
                      {formatMontant(paiement.montant)}
                    </td>

                    <td>{formatDate(paiement.dateDebut)}</td>
                    <td>{formatDate(paiement.dateExpiration)}</td>
                    <td>{formatDate(paiement.datePaiement)}</td>

                    <td>
                      {paiement.statut === "Payé" ? (
                        paiement.methode || "—"
                      ) : (
                        <select
                          aria-label={`Méthode de paiement pour ${paiement.abonnement}`}
                          value={methodes[paiement.id] || "Espèces"}
                          onChange={(e) =>
                            setMethodes((previous) => ({
                              ...previous,
                              [paiement.id]: e.target.value,
                            }))
                          }
                          disabled={confirmation === paiement.id}
                        >
                          <option value="Espèces">Espèces</option>
                          <option value="Virement">Virement</option>
                          <option value="Carte">Carte</option>
                        </select>
                      )}
                    </td>

                    <td>
                      <span
                        className={`paiement-statut ${
                          paiement.statut === "Payé" ? "paye" : "attente"
                        }`}
                      >
                        {paiement.statut}
                      </span>
                    </td>

                    <td>
                      {paiement.statut === "Payé" ? (
                        <span>Confirmé</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => confirmerPaiement(paiement)}
                          disabled={confirmation !== null}
                        >
                          {confirmation === paiement.id
                            ? "Confirmation..."
                            : "Confirmer le paiement"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="paiements-empty">
                    {erreur
                      ? "Les paiements n'ont pas pu être chargés."
                      : recherche
                        ? "Aucun résultat pour cette recherche."
                        : "Aucun abonnement trouvé."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
