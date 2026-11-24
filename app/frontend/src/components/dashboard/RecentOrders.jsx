export default function RecentOrders({ commandes }) {
  return (
    <div className="card">
      <h3>Commandes récentes</h3>

      <table>
        <thead>
          <tr>
            <th>Client</th>
            <th>Montant</th>
          </tr>
        </thead>

        <tbody>
          {commandes.map((c) => (
            <tr key={c.id}>
              <td>{c.client}</td>
              <td>{c.montant} DT</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}