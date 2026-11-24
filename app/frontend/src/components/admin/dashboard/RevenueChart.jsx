import React from "react";

export default function RevenueChart({ data = [] }) {

    // ============================================================
    // DONNÉES
    // ============================================================

    const defaultData = [
        { mois: "Avril", revenu: 0 },
        { mois: "Mai", revenu: 0 },
        { mois: "Juin", revenu: 0 },
        { mois: "Juillet", revenu: 0 },
        { mois: "Août", revenu: 0 },
        { mois: "Septembre", revenu: 0 },
    ];

    const revenus = data.length > 0 ? data : defaultData;

    const maxRevenue = Math.max(
        ...revenus.map((item) => Number(item.revenu) || 0),
        1
    );

    // ============================================================
    // FORMAT
    // ============================================================

    const formatMoney = (value) => {
        return `${Number(value || 0).toFixed(2)} DT`;
    };

    // ============================================================
    // JSX
    // ============================================================

    return (
        <div
            style={{
                width: "100%",
                height: "300px",
                padding: "20px 10px",
                boxSizing: "border-box",
            }}
        >

            {/* ====================================================
                CHART
            ==================================================== */}

            <div
                style={{
                    width: "100%",
                    height: "220px",
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-around",
                    gap: "15px",
                    borderBottom: "1px solid #ddd",
                    position: "relative",
                }}
            >

                {/* =================================================
                    LIGNES HORIZONTALES
                ================================================= */}

                <div
                    style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: "25%",
                        borderTop: "1px dashed #e5e7eb",
                    }}
                />

                <div
                    style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: "50%",
                        borderTop: "1px dashed #e5e7eb",
                    }}
                />

                <div
                    style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: "75%",
                        borderTop: "1px dashed #e5e7eb",
                    }}
                />

                {/* =================================================
                    BARRES
                ================================================= */}

                {revenus.map((item, index) => {

                    const value = Number(item.revenu) || 0;

                    const height =
                        value === 0
                            ? 4
                            : Math.max(
                                (value / maxRevenue) * 180,
                                8
                            );

                    return (
                        <div
                            key={`${item.mois}-${index}`}
                            style={{
                                height: "100%",
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "flex-end",
                                position: "relative",
                                zIndex: 2,
                            }}
                        >

                            {/* VALEUR */}

                            <span
                                style={{
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    marginBottom: "6px",
                                    color: "#374151",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {formatMoney(value)}
                            </span>

                            {/* BARRE */}

                            <div
                                style={{
                                    width: "55%",
                                    minWidth: "25px",
                                    maxWidth: "55px",
                                    height: `${height}px`,
                                    borderRadius: "7px 7px 0 0",
                                    background:
                                        "linear-gradient(180deg, #2563eb, #60a5fa)",
                                    transition:
                                        "height 0.4s ease",
                                }}
                            />

                            {/* MOIS */}

                            <span
                                style={{
                                    position: "absolute",
                                    bottom: "-25px",
                                    fontSize: "12px",
                                    color: "#6b7280",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {item.mois}
                            </span>

                        </div>
                    );
                })}

            </div>

        </div>
    );
}