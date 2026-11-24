import React, { useEffect, useState } from "react";
import api from "../../api/api";
import "../../index.css";

export default function ContactMessages() {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadMessages = async () => {
        try {
            const res = await api.get("/admin/contact-messages");
            if (res.data.success) {
                setMessages(res.data.messages);
            }
        } catch (error) {
            console.error("Erreur chargement messages", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMessages();
    }, []);

    const markRead = async (id) => {
        try {
            await api.put(`/admin/contact-messages/${id}/read`);
            setMessages(messages.map(m => m.id === id ? { ...m, isRead: true } : m));
        } catch (e) { console.error(e); }
    };

    const deleteMsg = async (id) => {
        if (!window.confirm("Supprimer ce message ?")) return;
        try {
            await api.delete(`/admin/contact-messages/${id}`);
            setMessages(messages.filter(m => m.id !== id));
        } catch (e) { console.error(e); }
    };

    return (
        <div className="page">
            <div className="top-title">
                <h1>Demandes de contact</h1>
                <p>Gérez les demandes d'inscription de nouveaux ateliers.</p>
            </div>

            <div className="box">
                {loading ? (
                    <p>Chargement...</p>
                ) : messages.length === 0 ? (
                    <p style={{ textAlign: "center", padding: "30px", color: "#888" }}>Aucune demande de contact.</p>
                ) : (
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Nom</th>
                                <th>Contact</th>
                                <th>Message</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {messages.map((m) => (
                                <tr key={m.id} style={{ background: m.isRead ? "#fff" : "#f0fdf4" }}>
                                    <td>{m.createdAt}</td>
                                    <td>
                                        <strong>{m.nom}</strong>
                                        {!m.isRead && <span style={{ marginLeft: 10, background: "#22c55e", color: "#fff", padding: "2px 8px", borderRadius: "10px", fontSize: "10px" }}>NOUVEAU</span>}
                                    </td>
                                    <td>
                                        <div>📧 {m.email}</div>
                                        <div>📞 {m.telephone}</div>
                                    </td>
                                    <td style={{ maxWidth: "300px", whiteSpace: "pre-wrap", fontSize: "13px" }}>{m.message || "—"}</td>
                                    <td>
                                        {!m.isRead && (
                                            <button onClick={() => markRead(m.id)} className="edit-btn" style={{ marginRight: 5 }}>Marquer lu</button>
                                        )}
                                        <button onClick={() => deleteMsg(m.id)} className="delete-btn">Supprimer</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}