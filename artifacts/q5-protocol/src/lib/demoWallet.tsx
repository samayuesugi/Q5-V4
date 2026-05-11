import { createContext, useContext, useState, ReactNode } from "react";
import { useAccount } from "wagmi";

const DEMO_ADDRESS = "0x7F3a4B9c2E1D8F0A3C5B6e4D7A2f9b0C3E5d8F1" as const;

interface DemoWalletCtx {
  isDemoMode: boolean;
  demoAddress: string;
  enableDemo: () => void;
  disableDemo: () => void;
}

const Ctx = createContext<DemoWalletCtx>({
  isDemoMode: false,
  demoAddress: DEMO_ADDRESS,
  enableDemo: () => {},
  disableDemo: () => {},
});

export function DemoWalletProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(false);

  return (
    <Ctx.Provider
      value={{
        isDemoMode,
        demoAddress: DEMO_ADDRESS,
        enableDemo: () => setIsDemoMode(true),
        disableDemo: () => setIsDemoMode(false),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useDemoWallet() {
  return useContext(Ctx);
}

/** Drop-in replacement for wagmi useAccount — covers real wallets + demo mode */
export function useWalletState() {
  const { isDemoMode, demoAddress } = useDemoWallet();
  const { isConnected: wagmiConnected, address: wagmiAddress } = useAccount();
  return {
    isConnected: isDemoMode || wagmiConnected,
    address: isDemoMode ? (demoAddress as `0x${string}`) : wagmiAddress,
    isDemo: isDemoMode,
  };
}
