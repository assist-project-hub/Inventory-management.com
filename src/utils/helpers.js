export const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString();
};

export const formatCurrency = (amount, currency = '$') => {
  return `${currency}${Number(amount).toLocaleString()}`;
};
