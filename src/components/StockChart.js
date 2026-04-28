import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";

const StockChart = ({ symbol }) => {
  const [series, setSeries] = useState([]);
  const [rsiSeries, setRsiSeries] = useState([]);

  // 🔹 SMA
  const calculateSMA = (data, period = 5) => {
    return data
      .map((item, i, arr) => {
        if (i < period) return null;
        const avg =
          arr.slice(i - period, i).reduce((sum, d) => sum + d.y[3], 0) /
          period;
        return { x: item.x, y: avg };
      })
      .filter(Boolean);
  };

  // 🔹 EMA
  const calculateEMA = (data, period = 10) => {
    let k = 2 / (period + 1);
    let emaArray = [];
    let ema = data[0]?.y[3] || 0;

    data.forEach((item, i) => {
      if (i === 0) {
        emaArray.push({ x: item.x, y: ema });
      } else {
        ema = item.y[3] * k + ema * (1 - k);
        emaArray.push({ x: item.x, y: +ema.toFixed(2) });
      }
    });

    return emaArray;
  };

  // 🔹 MACD
  const calculateMACD = (data) => {
    const ema12 = calculateEMA(data, 12);
    const ema26 = calculateEMA(data, 26);

    return ema12.map((item, i) => ({
      x: item.x,
      y: +(item.y - (ema26[i]?.y || 0)).toFixed(2),
    }));
  };

  // 🔹 Bollinger
  const calculateBollinger = (data, period = 20) => {
    let bands = [];

    for (let i = period; i < data.length; i++) {
      let slice = data.slice(i - period, i);

      let avg =
        slice.reduce((sum, d) => sum + d.y[3], 0) / period;

      let variance =
        slice.reduce((sum, d) => sum + Math.pow(d.y[3] - avg, 2), 0) /
        period;

      let stdDev = Math.sqrt(variance);

      bands.push({
        x: data[i].x,
        upper: +(avg + 2 * stdDev).toFixed(2),
        lower: +(avg - 2 * stdDev).toFixed(2),
      });
    }

    return bands;
  };

  // 🔹 RSI
  const calculateRSI = (data, period = 14) => {
    let gains = 0;
    let losses = 0;
    let rsiArray = [];

    for (let i = 1; i < data.length; i++) {
      let diff = data[i].y[3] - data[i - 1].y[3];

      if (diff > 0) gains += diff;
      else losses -= diff;

      if (i >= period) {
        let rs = gains / (losses || 1);
        let rsi = 100 - 100 / (1 + rs);

        rsiArray.push({
          x: data[i].x,
          y: +rsi.toFixed(2),
        });

        gains = 0;
        losses = 0;
      }
    }

    return rsiArray;
  };

  // 🔹 Generate initial data
  useEffect(() => {
    let data = [];
    let base = 100;

    for (let i = 0; i < 30; i++) {
      let open = base;
      let close = open + (Math.random() - 0.5) * 8;
      let high = Math.max(open, close) + Math.random() * 4;
      let low = Math.min(open, close) - Math.random() * 4;

      data.push({
        x: new Date(Date.now() + i * 60000),
        y: [open, high, low, close],
      });

      base = close;
    }

    updateAll(data);
  }, [symbol]);

  // 🔹 Update all indicators
  const updateAll = (data) => {
    if (!data || data.length < 20) return;

    const sma = calculateSMA(data);
    const ema = calculateEMA(data);
    const macd = calculateMACD(data);
    const bollinger = calculateBollinger(data);
    const rsi = calculateRSI(data);

    setSeries([
      { name: "Candles", type: "candlestick", data },
      { name: "SMA", type: "line", data: sma },
      { name: "EMA", type: "line", data: ema },
      { name: "MACD", type: "line", data: macd },
      {
        name: "Upper Band",
        type: "line",
        data: bollinger.map((b) => ({ x: b.x, y: b.upper })),
      },
      {
        name: "Lower Band",
        type: "line",
        data: bollinger.map((b) => ({ x: b.x, y: b.lower })),
      },
    ]);

    setRsiSeries([
      {
        name: "RSI",
        data: rsi,
      },
    ]);
  };

  // 🔹 Real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSeries((prev) => {
        if (!prev.length) return prev;

        const candleData = prev[0].data;
        const last = candleData[candleData.length - 1];

        const newClose = last.y[3] + (Math.random() - 0.5) * 5;

        const newCandle = {
          x: new Date(),
          y: [
            last.y[3],
            newClose + Math.random() * 3,
            newClose - Math.random() * 3,
            newClose,
          ],
        };

        const updated = [...candleData.slice(-30), newCandle];

        updateAll(updated);

        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const options = {
    chart: {
      type: "candlestick",
      background: "#020617",
      toolbar: { show: true },
    },
    theme: { mode: "dark" },
    grid: { borderColor: "#334155" },
    xaxis: {
      type: "datetime",
      labels: { style: { colors: "#94a3b8" } },
    },
    yaxis: {
      labels: { style: { colors: "#94a3b8" } },
    },
  };

  const rsiOptions = {
    chart: { background: "#020617" },
    theme: { mode: "dark" },
    xaxis: { type: "datetime" },
    yaxis: { min: 0, max: 100 },
    annotations: {
      yaxis: [
        { y: 70, borderColor: "#ef4444", label: { text: "Overbought" } },
        { y: 30, borderColor: "#22c55e", label: { text: "Oversold" } },
      ],
    },
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <Chart options={options} series={series} type="candlestick" height={350} />

      {/* 🔥 RSI PANEL */}
      <div style={{ marginTop: "20px" }}>
        <Chart options={rsiOptions} series={rsiSeries} type="line" height={200} />
      </div>
    </div>
  );
};

export default React.memo(StockChart);