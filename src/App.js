import React, { useEffect, useState, useMemo } from "react";
import StockTable from "./components/StockTable";
import StockChart from "./components/StockChart";
import { generateStocks } from "./utils/generateStocks";
import useWebSocket from "./hooks/useWebSocket";

function App() {
  const [stocks, setStocks] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // 🔹 Filters
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minChange, setMinChange] = useState("");

  // 🔹 Load 5000 stocks
  useEffect(() => {
    try {
      const start = performance.now();

      const data = generateStocks(5000);
      setStocks(Array.isArray(data) ? data : []);

      const end = performance.now();
      console.log(`⚡ Data load: ${(end - start).toFixed(2)} ms`);
    } catch (err) {
      console.log("❌ Error generating stocks:", err);
      setStocks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🔴 WebSocket simulation (SAFE)
  try {
    useWebSocket(stocks, setStocks);
  } catch (e) {
    console.log("WebSocket fallback activated");
  }

  // 🔹 Fallback real-time update (IMPORTANT)
  useEffect(() => {
    const interval = setInterval(() => {
      setStocks((prev) =>
        prev.map((stock) => {
          if (!stock?.price || !stock?.open) return stock;

          const newPrice =
            stock.price + (Math.random() - 0.5) * 5;

          const changePercent =
            stock.open !== 0
              ? +(((newPrice - stock.open) / stock.open) * 100).toFixed(2)
              : 0;

          return {
            ...stock,
            price: +newPrice.toFixed(2),
            changePercent,
          };
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // 🔹 Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // 🔹 Optimized filtering
  const filteredStocks = useMemo(() => {
    if (!Array.isArray(stocks)) return [];

    const start = performance.now();

    const result = stocks.filter((stock) => {
      if (!stock?.symbol) return false;

      const matchesSearch = stock.symbol
        .toLowerCase()
        .includes(debouncedSearch.toLowerCase());

      const matchesPrice =
        (!minPrice || stock.price >= Number(minPrice)) &&
        (!maxPrice || stock.price <= Number(maxPrice));

      const matchesChange =
        !minChange || stock.changePercent >= Number(minChange);

      return matchesSearch && matchesPrice && matchesChange;
    });

    const end = performance.now();
    console.log(`⚡ Filter time: ${(end - start).toFixed(2)} ms`);

    return result;
  }, [stocks, debouncedSearch, minPrice, maxPrice, minChange]);

  return (
    <div style={containerStyle}>
      <div style={{ maxWidth: "900px", margin: "auto" }}>
        
        {/* HEADER */}
        <h1 style={headerStyle}>
          📊 Real-Time Stock Screener
        </h1>

        {/* SEARCH */}
        <input
          type="text"
          placeholder="🔍 Search stock..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSelected(null);
          }}
          style={inputStyle}
        />

        {/* FILTERS */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <input
            type="number"
            placeholder="Min Price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="Max Price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="Min % Change"
            value={minChange}
            onChange={(e) => setMinChange(e.target.value)}
            style={inputStyle}
          />
        </div>

        {/* TABLE */}
        <div style={cardStyle}>
          {loading ? (
            <p style={msgStyle}>Loading 5000 stocks...</p>
          ) : filteredStocks.length === 0 ? (
            <p style={msgStyle}>No stocks found</p>
          ) : (
            <StockTable
              stocks={filteredStocks}
              onSelect={setSelected}
            />
          )}
        </div>

        {/* CHART */}
        {selected && (
          <div style={{ ...cardStyle, marginTop: "30px" }}>
            <h2 style={{ color: "#38bdf8" }}>
              {selected} Performance
            </h2>
            <StockChart symbol={selected} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

// 🎨 STYLES

const containerStyle = {
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0f172a, #020617)",
  padding: "40px 20px",
  fontFamily: "Segoe UI",
  color: "#fff",
};

const headerStyle = {
  textAlign: "center",
  marginBottom: "30px",
  fontSize: "32px",
  fontWeight: "600",
  background: "linear-gradient(90deg, #38bdf8, #22c55e)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

const inputStyle = {
  flex: 1,
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid #1e293b",
  background: "#020617",
  color: "#fff",
};

const cardStyle = {
  background: "rgba(255,255,255,0.05)",
  padding: "20px",
  borderRadius: "16px",
  backdropFilter: "blur(10px)",
  boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
};

const msgStyle = {
  textAlign: "center",
  color: "#94a3b8",
};