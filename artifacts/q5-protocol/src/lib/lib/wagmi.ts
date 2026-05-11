import { createConfig, http } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { coinbaseWallet, injected } from "wagmi/connectors";

export const config = createConfig({
  chains: [baseSepolia],
  connectors: [
    injected({ target: "metaMask" }),
    coinbaseWallet({ appName: "Q5 Protocol" }),
    injected(),
  ],
  transports: {
    [baseSepolia.id]: http(),
  },
});
