import { createConfig, http } from "wagmi";
import {
  baseSepolia, mainnet, bsc, polygon, arbitrum, base,
  optimism, avalanche, blast, linea, mantle,
} from "wagmi/chains";
import { coinbaseWallet, injected, walletConnect } from "wagmi/connectors";

export const EVM_CHAINS = [
  mainnet, bsc, polygon, arbitrum, base, optimism, avalanche, blast, linea, mantle, baseSepolia,
] as const;

export const config = createConfig({
  chains: EVM_CHAINS,
  connectors: [
    injected({ target: "metaMask" }),
    coinbaseWallet({ appName: "Q5 Protocol" }),
    injected(),
  ],
  transports: {
    [mainnet.id]:     http(),
    [bsc.id]:         http(),
    [polygon.id]:     http(),
    [arbitrum.id]:    http(),
    [base.id]:        http(),
    [optimism.id]:    http(),
    [avalanche.id]:   http(),
    [blast.id]:       http(),
    [linea.id]:       http(),
    [mantle.id]:      http(),
    [baseSepolia.id]: http(),
  },
});
