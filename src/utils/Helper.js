// Helper utility functions

export const formatCurrency = (amount) => {
  return `$${parseFloat(amount).toFixed(2)}`;
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
