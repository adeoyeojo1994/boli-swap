import type { Address } from "viem";

export type Token = {
  symbol: string;
  name: string;
  address?: Address;
  decimals: number;
  native?: boolean;
  description: string;
  explorerUrl?: string;
  listingStatus: "curated";
};

// Initial BNB Smart Chain asset registry. "Curated" means included by the
// Boli Swap team; it is NOT an audit, endorsement, or guarantee of liquidity.
export const tokens: Token[] = [
  {
    symbol: "BNB",
    name: "BNB",
    decimals: 18,
    native: true,
    description: "Native BNB Chain asset",
    listingStatus: "curated",
  },
  {
    symbol: "WBNB",
    name: "Wrapped BNB",
    address: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
    decimals: 18,
    description: "Wrapped BNB",
    explorerUrl: "https://bscscan.com/token/0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
    listingStatus: "curated",
  },
  {
    symbol: "USDT",
    name: "Tether USD (Binance-Peg)",
    address: "0x55d398326f99059fF775485246999027B3197955",
    decimals: 18,
    description: "Binance-Peg BSC-USD",
    explorerUrl: "https://bscscan.com/token/0x55d398326f99059fF775485246999027B3197955",
    listingStatus: "curated",
  },
  {
    symbol: "USDC",
    name: "USD Coin (Binance-Peg)",
    address: "0x8AC76a51cc950d9822D68b83F1Ad97B32Cd580d",
    decimals: 18,
    description: "Binance-Peg USDC",
    explorerUrl: "https://bscscan.com/token/0x8AC76a51cc950d9822D68b83F1Ad97B32Cd580d",
    listingStatus: "curated",
  },
];
