import { useEffect } from "react";

const useWebSocket = (stocks, setStocks) => {
  useEffect(() => {
    if (!stocks || stocks.length === 0) return;

    const interval = setInterval(() => {
      setStocks((prevStocks) =>
        prevStocks.map((stock) => {
          const change = (Math.random() - 0.5) * 2;

          const newPrice = +(stock.price + change).toFixed(2);

          return {
            ...stock,
            price: newPrice,
            change: +(newPrice - stock.open).toFixed(2),
            changePercent: +(
              ((newPrice - stock.open) / stock.open) *
              100
            ).toFixed(2),
          };
        })
      );
    }, 1000); // 🔥 every second

    return () => clearInterval(interval);
  }, [stocks, setStocks]);
};

export default useWebSocket;