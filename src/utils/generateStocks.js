export const generateStocks = (count = 5000) => {
  const stocks = [];

  for (let i = 0; i < count; i++) {
    const open = +(Math.random() * 1000 + 100).toFixed(2);
    const close = +(open + (Math.random() - 0.5) * 50).toFixed(2);

    const changePercent =
      open !== 0
        ? +(((close - open) / open) * 100).toFixed(2)
        : 0;

    stocks.push({
      symbol: `STK${i}`,
      description: `Company ${i}`,
      open,
      price: close,
      changePercent,
      volume: Math.floor(Math.random() * 1000000),
    });
  }

  return stocks;
};