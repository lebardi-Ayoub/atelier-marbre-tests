export const formatDate = (date) => {
  return new Date(date).toLocaleDateString("fr-FR");
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "TND",
  }).format(amount);
};