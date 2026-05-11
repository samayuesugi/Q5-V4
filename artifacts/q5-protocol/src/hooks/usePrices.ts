import { useEffect, useState } from "react";

export interface Price {
  usd: number;
  change24h: number;
}

export interface Prices {
  eth: Price | null;
  btc: Price | null;
  loading: boolean;
  error: boolean;
}

export function usePrices(): Prices {
  const [prices, setPrices] = useState<Prices>({
    eth: null,
    btc: null,
    loading: true,
    error: false,
  });

  const fetchPrices = async () => {
    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,bitcoin&vs_currencies=usd&include_24hr_change=true"
      );
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setPrices({
        eth: {
          usd: data.ethereum.usd,
          change24h: data.ethereum.usd_24h_change,
        },
        btc: {
          usd: data.bitcoin.usd,
          change24h: data.bitcoin.usd_24h_change,
        },
        loading: false,
        error: false,
      });
    } catch {
      setPrices((p) => ({ ...p, loading: false, error: true }));
    }
  };

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 60_000);
    return () => clearInterval(interval);
  }, []);

  return prices;
}
