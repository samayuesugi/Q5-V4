import { useAccount } from "wagmi";
import { useDemoWallet } from "@/lib/demoWallet";
import ConnectPage from "@/pages/ConnectPage";
import { ReactNode } from "react";

interface WalletGateProps {
  children: ReactNode;
}

export function WalletGate({ children }: WalletGateProps) {
  const { isConnected } = useAccount();
  const { isDemoMode } = useDemoWallet();

  if (!isConnected && !isDemoMode) {
    return <ConnectPage />;
  }

  return <>{children}</>;
}
