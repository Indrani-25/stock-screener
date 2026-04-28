import axios from "axios";

const API_KEY = "d7m55i1r01qk7lvv3ru0d7m55i1r01qk7lvv3rug";

export const getStocks = async () => {
  try {
    const res = await axios.get(
      `https://finnhub.io/api/v1/stock/symbol?exchange=US&token=${API_KEY}`
    );
    return res.data;
  } catch (error) {
    console.log(error);
    return [];
  }
};