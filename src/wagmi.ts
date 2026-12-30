import { createConfig, http } from "wagmi";
import { bsc } from "wagmi/chains";
import { injected, walletConnect } from "wagmi/connectors";

const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID;

if (!projectId) {
  console.error("WalletConnect is not configured: VITE_WALLETCONNECT_PROJECT_ID is missing.");
}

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
    [bsc.id]: http("https://bsc-dataseed.binance.org"),
  },
});
