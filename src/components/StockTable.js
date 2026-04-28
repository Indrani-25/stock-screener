import React, { useState } from "react";

const StockTable = ({ stocks = [], onSelect }) => {
  const [sortKey, setSortKey] = useState("symbol");
  const [ascending, setAscending] = useState(true);

  if (!Array.isArray(stocks) || stocks.length === 0) {
    return <p style={{ color: "#94a3b8" }}>Loading...</p>;
  }

  // 🔹 Sorting logic (SAFE)
  const sortedStocks = [...stocks].sort((a, b) => {
    const valA = a?.[sortKey] ?? 0;
    const valB = b?.[sortKey] ?? 0;

    if (sortKey === "price" || sortKey === "changePercent") {
      return ascending ? valA - valB : valB - valA;
    } else {
      return ascending
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    }
  });

  // 🔹 Toggle sorting
  const toggleSort = (key) => {
    if (sortKey === key) {
      setAscending(!ascending);
    } else {
      setSortKey(key);
      setAscending(true);
    }
  };

  return (
    <div style={{ maxHeight: "400px", overflowY: "auto" }}>
      
      {/* 🔥 HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "10px",
          borderBottom: "2px solid #334155",
          fontWeight: "bold",
          color: "#38bdf8",
        }}
      >
        <span onClick={() => toggleSort("symbol")} style={{ cursor: "pointer" }}>
          Symbol
        </span>
        <span onClick={() => toggleSort("price")} style={{ cursor: "pointer" }}>
          Price
        </span>
        <span
          onClick={() => toggleSort("changePercent")}
          style={{ cursor: "pointer" }}
        >
          % Change
        </span>
      </div>

      {/* 🔹 DATA */}
      {sortedStocks.slice(0, 100).map((stock, index) => {
        const price = Number.isFinite(stock?.price) ? stock.price : 0;

        const changePercent = Number.isFinite(stock?.changePercent)
          ? stock.changePercent
          : 0;

        return (
          <div
            key={index}
            onClick={() => onSelect && onSelect(stock.symbol)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "10px",
              borderBottom: "1px solid #1e293b",
              cursor: "pointer",
              transition: "0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#1e293b")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            {/* SYMBOL */}
            <span style={{ color: "#fff", fontWeight: "500" }}>
              {stock.symbol || "-"}
            </span>

            {/* PRICE */}
            <span style={{ color: "#e2e8f0" }}>
              ₹ {price.toFixed(2)}
            </span>

            {/* % CHANGE */}
            <span
              style={{
                color: changePercent >= 0 ? "#22c55e" : "#ef4444",
                fontWeight: "500",
              }}
            >
              {changePercent.toFixed(2)}%
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default StockTable;