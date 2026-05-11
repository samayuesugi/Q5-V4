import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAccount, useDisconnect, useEnsName, useBalance } from "wagmi";
import { motion, AnimatePresence } from "framer-motion";
import { Q5Logo } from "./Q5Logo";
import { Button } from "@/components/ui/button";
import { WalletModal } from "./WalletModal";
import { LogOut, Wallet, ChevronDown, Sun, Moon, Menu, X, FlaskConical } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useDemoWallet, useWalletState } from "@/lib/demoWallet";
import { USDC_ADDRESS } from "@/lib/contracts";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function truncateAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function Navbar() {
  const [location] = useLocation();
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setModalOpen(true);
    window.addEventListener("q5:openWalletModal", handler);
    return () => window.removeEventListener("q5:openWalletModal", handler);
  }, []);

  const { address: wagmiAddress, isConnected: wagmiConnected, chain } = useAccount();
  const { disconnect } = useDisconnect();
  const { data: ensName } = useEnsName({ address: wagmiAddress });
  const { theme, toggleTheme } = useTheme();
  const { isDemoMode, demoAddress, disableDemo, setCreatedAddress } = useDemoWallet();
  const { isConnected: effectiveConnected, address: effectiveAddress, isCreated } = useWalletState();

  const { data: ethBalanceData } = useBalance({
    address: wagmiConnected ? wagmiAddress : undefined,
  });
  const { data: usdcBalanceData } = useBalance({
    address: wagmiConnected ? wagmiAddress : undefined,
    token: USDC_ADDRESS,
  });

  const handleDisconnect = () => {
    if (isDemoMode) disableDemo();
    else if (isCreated) setCreatedAddress(null);
    else disconnect();
  };

  const links = [
    { href: "/vault",      label: "Dashboard" },
    { href: "/wallet",     label: "Wallet" },
    { href: "/bridge",     label: "Bridge" },
    { href: "/portfolio",  label: "Portfolio" },
    { href: "/governance", label: "Governance" },
  ];

  const visibleLinks = links;

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card rounded-none border-t-0 border-l-0 border-r-0 border-b border-primary/20">
        <div className="flex items-center justify-between px-6 py-4 gap-4">
          <Link href="/" className="flex items-center gap-2 cursor-pointer shrink-0">
            <Q5Logo />
            <span className="text-xl font-bold text-gradient">Q5 Protocol</span>
          </Link>

          <div className="hidden md:flex items-center gap-5 flex-1 px-4">
            {visibleLinks.map((link) => (
              <Link key={link.href} href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${location === link.href ? "text-primary" : "text-muted-foreground"}`}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button onClick={toggleTheme} data-testid="button-toggle-theme" aria-label="Toggle theme"
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-primary/20 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/10 transition-all duration-200">
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {effectiveConnected && effectiveAddress ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="flex items-center gap-2 bg-primary/10 text-primary border border-primary/40 hover:bg-primary/20 glow-primary px-3 md:px-4" data-testid="button-wallet-connected">
                    {isDemoMode ? <FlaskConical size={14} className="text-amber-400" /> : <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />}
                    <Wallet size={14} />
                    <span className="font-mono text-sm hidden sm:inline">
                      {isDemoMode ? truncateAddress(demoAddress) : (ensName ?? truncateAddress(effectiveAddress))}
                    </span>
                    {isDemoMode && <span className="hidden lg:inline text-xs text-amber-400 border border-amber-400/30 rounded px-1 py-0.5">Demo</span>}
                    {!isDemoMode && chain && <span className="hidden lg:inline text-xs opacity-60 border border-primary/30 rounded px-1 py-0.5">{chain.name}</span>}
                    <ChevronDown size={14} className="opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 border border-primary/20">
                  <div className="px-3 py-2.5">
                    {isDemoMode && <p className="text-xs text-amber-400 font-semibold mb-1.5 flex items-center gap-1"><FlaskConical size={11} /> Demo Mode — simulated data</p>}
                    <p className="text-xs text-muted-foreground">Connected wallet</p>
                    <p className="font-mono text-sm mt-0.5 break-all">
                      {isDemoMode ? truncateAddress(demoAddress) : (ensName ?? truncateAddress(effectiveAddress!))}
                    </p>
                    {!isDemoMode && !isCreated && chain && <p className="text-xs text-primary mt-1">{chain.name}</p>}
                    {isCreated && <p className="text-xs text-primary mt-1">Base · Local Wallet</p>}
                  </div>
                  <DropdownMenuSeparator />
                  <div className="px-3 py-2">
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Token Balances</p>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">ETH</span>
                        <span className="text-xs font-mono font-semibold text-foreground">
                          {isDemoMode ? "2.418 ETH" : ethBalanceData ? `${parseFloat(ethBalanceData.formatted).toFixed(4)} ETH` : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">USDC</span>
                        <span className="text-xs font-mono font-semibold text-foreground">
                          {isDemoMode ? "4,500.00 USDC" : usdcBalanceData ? `${parseFloat(usdcBalanceData.formatted).toFixed(2)} USDC` : "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive hover:text-destructive cursor-pointer focus:text-destructive"
                    onClick={handleDisconnect}
                    data-testid="button-disconnect-wallet"
                  >
                    <LogOut size={14} className="mr-2" />
                    {isDemoMode ? "Exit Demo" : "Disconnect"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => setModalOpen(true)} className="bg-primary text-white hover:bg-primary/90 glow-primary hidden sm:flex" data-testid="button-connect-wallet">
                Connect Wallet
              </Button>
            )}

            <button
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-primary/20 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/10 transition-all duration-200"
              onClick={() => setMobileOpen(!mobileOpen)} data-testid="button-mobile-menu" aria-label="Toggle mobile menu"
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileOpen
                  ? <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X size={18} /></motion.span>
                  : <motion.span key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><Menu size={18} /></motion.span>}
              </AnimatePresence>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22, ease: "easeInOut" }}
              className="md:hidden overflow-hidden border-t border-primary/10">
              <div className="px-6 py-4 flex flex-col gap-1">
                {visibleLinks.map((link, i) => (
                  <motion.div key={link.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05, duration: 0.18 }}>
                    <Link href={link.href} onClick={() => setMobileOpen(false)}
                      className={`block text-sm font-medium py-2.5 px-3 rounded-lg transition-colors hover:bg-primary/10 hover:text-primary ${location === link.href ? "text-primary bg-primary/10" : "text-muted-foreground"}`}>
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: visibleLinks.length * 0.05 + 0.05, duration: 0.18 }} className="pt-2 border-t border-primary/10 mt-2">
                  {!effectiveConnected ? (
                    <Button
                      onClick={() => { setMobileOpen(false); setModalOpen(true); }}
                      className="w-full bg-primary text-white hover:bg-primary/90 glow-primary h-11 rounded-xl"
                    >
                      <Wallet size={15} className="mr-2" /> Connect Wallet
                    </Button>
                  ) : (
                    <Button
                      onClick={() => { setMobileOpen(false); handleDisconnect(); }}
                      variant="outline"
                      className="w-full border-destructive/40 text-destructive hover:bg-destructive/10 h-11 rounded-xl"
                    >
                      <LogOut size={15} className="mr-2" /> {isDemoMode ? "Exit Demo" : "Disconnect"}
                    </Button>
                  )}
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <WalletModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
