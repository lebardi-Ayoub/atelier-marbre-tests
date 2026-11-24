import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";

export default function Tracking() {

    const { id } = useParams();

    const [commande, setCommande] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {

        if (!id) {
            setError("Token de commande manquant");
            return;
        }

        setCommande(null);
        setError("");

        api.get(`/commandes/tracking/${id}`)
            .then((res) => {

                console.log("TRACKING RESPONSE:", res.data);

                setCommande(res.data);

            })
            .catch((err) => {

                console.error(
                    "TRACKING ERROR:",
                    err.response?.data || err.message
                );

                setError("Commande introuvable");

            });

    }, [id]);

    // ==============================
    // ERROR
    // ==============================

    if (error) {

        return (
            <div className="tracking">

                <h2>
                    {error}
                </h2>

            </div>
        );

    }

    // ==============================
    // LOADING
    // ==============================

    if (!commande) {

        return (
            <div className="tracking">

                <h2>
                    Chargement...
                </h2>

            </div>
        );

    }

    // ==============================
    // QR CODE
    // ==============================

    const qrCodeUrl = commande.qrCode
        ? `http://localhost:8000/uploads/qrcode/${commande.qrCode}`
        : null;

    // ==============================
    // JSX
    // ==============================

    return (

        <div className="tracking">

            <h1>
                Suivi commande
            </h1>

            <h3>
                Client : {commande.clientName || "-"}
            </h3>

            <p>
                Marbre : {commande.typeMarbre || "-"}
            </p>

            <p>
                Surface : {commande.surface ?? 0} m²
            </p>

            <p>
                Prix total : {commande.totalPrice ?? 0} DT
            </p>

            <p>
                Etat :{" "}
                <b>
                    {commande.statut || "-"}
                </b>
            </p>

            {qrCodeUrl && (

                <div>

                    <img
                        src={qrCodeUrl}
                        width="150"
                        height="150"
                        alt="QR Code commande"
                    />

                </div>

            )}

        </div>

    );
}