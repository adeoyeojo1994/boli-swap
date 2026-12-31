import { createConfig } from "wagmi";
import { bsc } from "wagmi/chains";
import { custom, fallback, http } from "viem";
import { injected, walletConnect } from "wagmi/connectors";

const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID;

if (!projectId) console.error("WalletConnect is not configured: VITE_WALLETCONNECT_PROJECT_ID is missing.");

export const wagmiConfig = createConfig({
  chains: [bsc],
  connectors: [
    ...(projectId ? [walletConnect({ projectId, showQrModal: true, metadata: {
      name: "Boli Swap",
      description: "Community-powered DeFi on BNB Smart Chain",
      url: typeof window !== "undefined" ? window.location.origin : "https://boli-swap.vercel.app",
      icons: [],
    } })] : []),
    injected({ shimDisconnect: true }),
  ],
  transports: {
    [bsc.id]: fallback([
      ...(typeof window !== "undefined" && (window as Window & { ethereum?: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum
        ? [custom((window as Window & { ethereum: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum)]
        : []),
      http("https://bsc-dataseed.binance.org", { timeout: 8000 }),
      http("https://bsc-rpc.publicnode.com", { timeout: 8000 }),
      http("https://1rpc.io/bnb", { timeout: 8000 }),
    ]),
  },
});
