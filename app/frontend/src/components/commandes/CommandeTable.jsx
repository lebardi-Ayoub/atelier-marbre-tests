export default function CommandeTable({ commandes }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "16px", overflow: "hidden" }}>
      <thead>
        <tr style={{ backgroundColor: "#f8fafc" }}>
          <th style={{ padding: "12px", textAlign: "left" }}>ID</th>
          <th style={{ padding: "12px", textAlign: "left" }}>Client</th>
          <th style={{ padding: "12px", textAlign: "left" }}>Date</th>
          <th style={{ padding: "12px", textAlign: "left" }}>Montant</th>
          <th style={{ padding: "12px", textAlign: "left" }}>Statut</th>
        </tr>
      </thead>
      <tbody>
        {commandes.map(cmd => (
          <tr key={cmd.id}>
            <td style={{ padding: "12px", borderTop: "1px solid #e2e8f0" }}>#{cmd.id}</td>
            <td style={{ padding: "12px", borderTop: "1px solid #e2e8f0" }}>{cmd.client}</td>
            <td style={{ padding: "12px", borderTop: "1px solid #e2e8f0" }}>{cmd.date}</td>
            <td style={{ padding: "12px", borderTop: "1px solid #e2e8f0" }}>{cmd.montant} DT</td>
            <td style={{ padding: "12px", borderTop: "1px solid #e2e8f0" }}>{cmd.statut}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}