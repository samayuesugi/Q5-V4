import { useState } from "react";
import { useConnect, useAccount } from "wagmi";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, FlaskConical, X, Loader2, CheckCircle2, Wallet } from "lucide-react";
import { useDemoWallet } from "@/lib/demoWallet";
import { useTheme } from "@/lib/theme";
import { createPortal } from "react-dom";

interface WalletModalProps {
  open: boolean;
  onClose: () => void;
}

// ── Wallet logo SVGs ───────────────────────────────────────────────────────────
function MetaMaskLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 35 33" fill="none">
      <path d="M32.96 1L19.38 10.75l2.45-5.8L32.96 1z" fill="#E17726" stroke="#E17726" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2.04 1l13.46 9.84-2.33-5.89L2.04 1z" fill="#E27625" stroke="#E27625" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M28.23 23.53l-3.61 5.52 7.72 2.12 2.22-7.52-6.33-.12z" fill="#E27625" stroke="#E27625" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M1.46 23.65l2.2 7.52 7.71-2.12-3.6-5.52-6.31.12z" fill="#E27625" stroke="#E27625" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10.97 14.74l-2.15 3.25 7.67.35-.26-8.23-5.26 4.63z" fill="#E27625" stroke="#E27625" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M24.03 14.74l-5.34-4.72-.17 8.32 7.66-.35-2.15-3.25z" fill="#E27625" stroke="#E27625" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M11.37 29.05l4.6-2.23-3.97-3.1-.63 5.33z" fill="#E27625" stroke="#E27625" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M19.03 26.82l4.61 2.23-.64-5.33-3.97 3.1z" fill="#E27625" stroke="#E27625" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M23.64 29.05l-4.61-2.23.37 3.01-.04 1.27 4.28-2.05z" fill="#D5BFB2" stroke="#D5BFB2" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M11.37 29.05l4.29 2.05-.03-1.27.36-3.01-4.62 2.23z" fill="#D5BFB2" stroke="#D5BFB2" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M15.72 21.96l-3.82-1.12 2.7-1.24 1.12 2.36z" fill="#233447" stroke="#233447" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M19.28 21.96l1.12-2.36 2.71 1.24-3.83 1.12z" fill="#233447" stroke="#233447" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M11.37 29.05l.66-5.52-4.27.12 3.61 5.4z" fill="#CC6228" stroke="#CC6228" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M23 23.53l.65 5.52 3.61-5.4-4.26-.12z" fill="#CC6228" stroke="#CC6228" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M26.19 17.99l-7.66.35.71 3.62 1.12-2.36 2.71 1.24 3.12-2.85z" fill="#CC6228" stroke="#CC6228" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M11.9 20.84l2.71-1.24 1.11 2.36.72-3.62-7.67-.35 3.13 2.85z" fill="#CC6228" stroke="#CC6228" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8.82 17.99l3.22 6.28-.1-3.43-3.12-2.85z" fill="#E27525" stroke="#E27525" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M23.09 20.84l-.11 3.43 3.22-6.28-3.11 2.85z" fill="#E27525" stroke="#E27525" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M15.54 18.34l-.72 3.62.9 4.66.21-6.14-.39-2.14z" fill="#E27525" stroke="#E27525" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M19.46 18.34l-.38 2.13.2 6.15.9-4.66-.72-3.62z" fill="#E27525" stroke="#E27525" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M20.18 21.96l-.9 4.66.64.45 3.97-3.1.11-3.43-3.82 1.42z" fill="#F5841F" stroke="#F5841F" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M11.9 20.84l.1 3.43 3.97 3.1.64-.45-.9-4.66-3.81-1.42z" fill="#F5841F" stroke="#F5841F" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M20.23 31.1l.04-1.27-.34-.3h-4.86l-.32.3.03 1.27-4.29-2.05 1.5 1.23 3.04 2.1h5.22l3.05-2.1 1.49-1.23-4.56 2.05z" fill="#C0AC9D" stroke="#C0AC9D" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M19.97 26.82l-.64-.45h-3.66l-.64.45-.36 3.01.32-.3h4.86l.34.3-.22-3.01z" fill="#161616" stroke="#161616" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M33.52 11.3l1.15-5.55L32.96 1l-12.99 9.63 5 4.24 7.07 2.06 1.56-1.82-.68-.49 1.08-.99-.83-.64 1.08-.83-.73-.56z" fill="#763E1A" stroke="#763E1A" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M1.33 5.75l1.15 5.55-.73.56 1.08.83-.83.64 1.08.99-.68.49 1.56 1.82 7.06-2.06 5-4.24L2.04 1 1.33 5.75z" fill="#763E1A" stroke="#763E1A" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M32.04 16.93l-7.07-2.06 2.15 3.25-3.22 6.28 4.26-.12h6.33l-2.45-7.35z" fill="#F5841F" stroke="#F5841F" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10.97 14.87l-7.06 2.06-2.45 7.35h6.31l4.26.12-3.22-6.28 2.16-3.25z" fill="#F5841F" stroke="#F5841F" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M19.46 18.34l.45-7.71 2.05-5.54h-9.12l2.06 5.54.44 7.71.16 2.16.01 6.12h3.66l.02-6.12.27-2.16z" fill="#F5841F" stroke="#F5841F" strokeWidth=".25" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function CoinbaseLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="10" fill="#0052FF"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M16 6C10.477 6 6 10.477 6 16C6 21.523 10.477 26 16 26C21.523 26 26 21.523 26 16C26 10.477 21.523 6 16 6ZM13 13H19V19H13V13Z" fill="white"/>
    </svg>
  );
}

function WalletConnectLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="10" fill="#3B99FC"/>
      <path d="M10.35 13.15C13.47 10.09 18.53 10.09 21.65 13.15L22.03 13.52C22.18 13.67 22.18 13.91 22.03 14.06L20.65 15.42C20.57 15.5 20.45 15.5 20.37 15.42L19.84 14.9C17.72 12.83 14.28 12.83 12.16 14.9L11.59 15.46C11.51 15.54 11.39 15.54 11.31 15.46L9.93 14.1C9.78 13.95 9.78 13.71 9.93 13.56L10.35 13.15ZM24.24 15.69L25.47 16.9C25.62 17.05 25.62 17.29 25.47 17.44L19.65 23.15C19.5 23.3 19.26 23.3 19.11 23.15L15.01 19.14C14.97 19.1 14.91 19.1 14.87 19.14L10.77 23.15C10.62 23.3 10.38 23.3 10.23 23.15L4.41 17.44C4.26 17.29 4.26 17.05 4.41 16.9L5.64 15.69C5.79 15.54 6.03 15.54 6.18 15.69L10.28 19.7C10.32 19.74 10.38 19.74 10.42 19.7L14.52 15.69C14.67 15.54 14.91 15.54 15.06 15.69L19.16 19.7C19.2 19.74 19.26 19.74 19.3 19.7L23.4 15.69C23.55 15.54 23.79 15.54 23.94 15.69H24.24Z" fill="white"/>
    </svg>
  );
}

function RainbowLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="10" fill="#032463"/>
      <path d="M8 20C8 14.477 12.477 10 18 10H24V14H18C14.686 14 12 16.686 12 20H8Z" fill="url(#rainbow-a)"/>
      <path d="M12 20C12 16.686 14.686 14 18 14H24V18H18C16.895 18 16 18.895 16 20H12Z" fill="url(#rainbow-b)"/>
      <path d="M16 20C16 18.895 16.895 18 18 18H24V22H16V20Z" fill="url(#rainbow-c)"/>
      <defs>
        <linearGradient id="rainbow-a" x1="8" y1="15" x2="24" y2="15" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF4000"/><stop offset=".5" stopColor="#FF9901"/><stop offset="1" stopColor="#FFF700"/>
        </linearGradient>
        <linearGradient id="rainbow-b" x1="12" y1="16" x2="24" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="#01DA40"/><stop offset="1" stopColor="#00AAFF"/>
        </linearGradient>
        <linearGradient id="rainbow-c" x1="16" y1="20" x2="24" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9A4EFF"/><stop offset="1" stopColor="#FF0099"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function TrustLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="10" fill="#0500FF"/>
      <path d="M16 5L7 9V16.5C7 21.2 11 25.5 16 27C21 25.5 25 21.2 25 16.5V9L16 5Z" fill="url(#trust-g)"/>
      <path d="M13 15.5L15.5 18L20 13" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <defs>
        <linearGradient id="trust-g" x1="7" y1="5" x2="25" y2="27" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0500FF"/><stop offset="1" stopColor="#00B8FF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function RabbyLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="10" fill="#8697FF"/>
      <ellipse cx="16" cy="17" rx="8" ry="6" fill="#fff" fillOpacity=".9"/>
      <ellipse cx="13" cy="13" rx="2.5" ry="3" fill="#fff" fillOpacity=".9"/>
      <ellipse cx="19" cy="13" rx="2.5" ry="3" fill="#fff" fillOpacity=".9"/>
      <circle cx="13.5" cy="13.5" r="1.2" fill="#8697FF"/>
      <circle cx="18.5" cy="13.5" r="1.2" fill="#8697FF"/>
      <path d="M13 19.5Q16 21.5 19 19.5" stroke="#8697FF" strokeWidth="1" strokeLinecap="round"/>
    </svg>
  );
}

function PhantomLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="10" fill="#AB9FF2"/>
      <path d="M8 16C8 11.582 11.582 8 16 8C20.418 8 24 11.582 24 16C24 18.37 22.993 20.502 21.375 22H19.5C19.5 22 20.5 20.5 20.5 19C20.5 17.619 19.381 16.5 18 16.5H14C12.619 16.5 11.5 17.619 11.5 19C11.5 20.5 12.5 22 12.5 22H10.625C9.007 20.502 8 18.37 8 16Z" fill="white"/>
      <ellipse cx="13.5" cy="15" rx="1.5" ry="1.5" fill="#AB9FF2"/>
      <ellipse cx="18.5" cy="15" rx="1.5" ry="1.5" fill="#AB9FF2"/>
    </svg>
  );
}

// ── Wallet catalogue ──────────────────────────────────────────────────────────
const STATIC_WALLETS = [
  { id: "io.metamask",       name: "MetaMask",        desc: "Browser extension",    logo: <MetaMaskLogo />,      url: "https://metamask.io",         accent: "#E27625" },
  { id: "walletConnect",     name: "WalletConnect",   desc: "Scan with any wallet", logo: <WalletConnectLogo />, url: "https://walletconnect.com",   accent: "#3B99FC" },
  { id: "coinbaseWalletSDK", name: "Coinbase Wallet", desc: "Mobile & browser",     logo: <CoinbaseLogo />,      url: "https://coinbase.com/wallet", accent: "#0052FF" },
  { id: "rainbow",           name: "Rainbow",         desc: "Mobile & browser",     logo: <RainbowLogo />,       url: "https://rainbow.me",          accent: "#FF4000" },
  { id: "trust",             name: "Trust Wallet",    desc: "Mobile wallet",        logo: <TrustLogo />,         url: "https://trustwallet.com",     accent: "#0500FF" },
  { id: "rabby",             name: "Rabby Wallet",    desc: "Browser extension",    logo: <RabbyLogo />,         url: "https://rabby.io",            accent: "#8697FF" },
  { id: "phantom",           name: "Phantom",         desc: "Browser extension",    logo: <PhantomLogo />,       url: "https://phantom.app",         accent: "#AB9FF2" },
];

// ── Animated connecting overlay ───────────────────────────────────────────────
function ConnectingOverlay({ walletName }: { walletName: string }) {
  return (
    <motion.div
      key="connecting"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 flex flex-col items-center justify-center gap-5 backdrop-blur-md rounded-2xl z-10"
      style={{ background: "rgba(124, 111, 160, 0.18)" }}
    >
      <div className="relative flex items-center justify-center w-20 h-20">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-primary/30"
          animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute inset-2 rounded-full border-2 border-primary/50"
          animate={{ scale: [1, 1.2, 1], opacity: [0.8, 0, 0.8] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
        />
        <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
          <Loader2 size={24} className="text-primary animate-spin" />
        </div>
      </div>
      <div className="text-center">
        <p className="font-semibold text-foreground">Connecting to {walletName}</p>
        <p className="text-sm text-muted-foreground mt-1">Check your wallet for a prompt…</p>
      </div>
    </motion.div>
  );
}

// ── Main modal ─────────────────────────────────────────────────────────────────
export function WalletModal({ open, onClose }: WalletModalProps) {
  const { connect, connectors, isPending } = useConnect();
  const { isConnected } = useAccount();
  const { enableDemo } = useDemoWallet();
  const { theme } = useTheme();
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (isConnected) {
    onClose();
    return null;
  }

  const seen = new Set<string>();
  const wagmiConnectors = connectors.filter((c) => {
    if (seen.has(c.name)) return false;
    seen.add(c.name);
    return true;
  });

  const isAvailable = (id: string) =>
    wagmiConnectors.some(
      (c) => c.id === id || c.id.toLowerCase().includes(id.toLowerCase())
    );

  const handleConnect = (wallet: typeof STATIC_WALLETS[0]) => {
    if (!isAvailable(wallet.id)) {
      window.open(wallet.url, "_blank");
      return;
    }
    const wagmiConn = wagmiConnectors.find(
      (c) => c.id === wallet.id || c.id.toLowerCase().includes(wallet.id.toLowerCase())
    );
    if (!wagmiConn) return;
    setConnectingId(wallet.id);
    connect(
      { connector: wagmiConn },
      {
        onSuccess: () => { setConnectingId(null); onClose(); },
        onError: () => setConnectingId(null),
      }
    );
  };

  const hoveredWallet = STATIC_WALLETS.find((w) => w.id === hoveredId);

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Modal card */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.88, y: 32 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 24 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-[400px] rounded-2xl overflow-hidden pointer-events-auto"
              style={{
                background: theme === "dark"
                  ? "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)"
                  : "rgba(255, 255, 255, 0.88)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                border: theme === "dark"
                  ? undefined
                  : "1px solid rgba(0, 0, 0, 0.07)",
                boxShadow: hoveredWallet
                  ? `0 0 0 1px ${hoveredWallet.accent}44, 0 24px 80px ${hoveredWallet.accent}18, 0 8px 32px rgba(0,0,0,0.10)`
                  : theme === "dark"
                    ? "0 0 0 1px hsl(var(--primary)/0.2), 0 24px 80px rgba(0,0,0,0.5)"
                    : "0 8px 40px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.06)",
                transition: "box-shadow 0.35s ease, background 0.35s ease",
              }}
            >
              {/* Animated gradient top border */}
              <div
                className="absolute top-0 left-0 right-0 h-px"
                style={{
                  background: hoveredWallet
                    ? `linear-gradient(90deg, transparent, ${hoveredWallet.accent}99, transparent)`
                    : "linear-gradient(90deg, transparent, hsl(var(--primary)/0.6), transparent)",
                  transition: "background 0.35s ease",
                }}
              />

              {/* Glow orb behind header */}
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-500"
                style={{ background: hoveredWallet?.accent ?? "hsl(var(--primary))" }}
              />

              {/* Connecting overlay */}
              <AnimatePresence>
                {connectingId && (
                  <ConnectingOverlay
                    walletName={STATIC_WALLETS.find((w) => w.id === connectingId)?.name ?? "wallet"}
                  />
                )}
              </AnimatePresence>

              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="relative px-6 pt-6 pb-4 flex items-start justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <Wallet size={18} className="text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground leading-tight">Connect Wallet</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Q5 Protocol on Base Chain</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
                >
                  <X size={16} />
                </button>
              </motion.div>

              {/* Divider */}
              <div className="mx-6 h-px bg-border/40" />

              {/* Wallet list */}
              <div className="px-3 py-3 flex flex-col gap-1 max-h-[340px] overflow-y-auto scrollbar-thin">
                {STATIC_WALLETS.map((wallet, i) => {
                  const available = isAvailable(wallet.id);
                  const isHovered = hoveredId === wallet.id;
                  return (
                    <motion.button
                      key={wallet.id}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0, transition: { delay: 0.08 + i * 0.04, duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
                      onClick={() => handleConnect(wallet)}
                      onHoverStart={() => setHoveredId(wallet.id)}
                      onHoverEnd={() => setHoveredId(null)}
                      disabled={isPending}
                      whileHover={{ x: 3, transition: { type: "spring", stiffness: 400, damping: 28 } }}
                      whileTap={{ scale: 0.97, transition: { type: "spring", stiffness: 400, damping: 28 } }}
                      className="relative flex items-center gap-4 px-4 py-3 rounded-xl text-left w-full disabled:opacity-40 disabled:cursor-not-allowed overflow-hidden group"
                      style={{
                        background: isHovered ? `${wallet.accent}12` : "transparent",
                        border: isHovered ? `1px solid ${wallet.accent}44` : "1px solid transparent",
                        transition: "background 0.2s ease, border 0.2s ease",
                      }}
                    >
                      {/* Shimmer on hover */}
                      {isHovered && (
                        <motion.div
                          initial={{ x: "-100%" }}
                          animate={{ x: "200%" }}
                          transition={{ duration: 0.6, ease: "easeInOut" }}
                          className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none"
                        />
                      )}

                      {/* Logo */}
                      <motion.div
                        animate={isHovered ? { scale: 1.08, rotate: -4 } : { scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 350, damping: 22 }}
                        className="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl overflow-hidden"
                        style={{ boxShadow: isHovered ? `0 4px 16px ${wallet.accent}44` : "none" }}
                      >
                        {wallet.logo}
                      </motion.div>

                      {/* Labels */}
                      <div className="flex-1 min-w-0">
                        <div
                          className="font-semibold text-sm transition-colors duration-200"
                          style={{ color: isHovered ? wallet.accent : "hsl(var(--foreground))" }}
                        >
                          {wallet.name}
                        </div>
                        <div className="text-xs text-muted-foreground">{wallet.desc}</div>
                      </div>

                      {/* Badge / icon */}
                      <div className="shrink-0">
                        {available ? (
                          <motion.span
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="text-xs font-semibold text-green-400 bg-green-400/10 border border-green-400/25 px-2 py-0.5 rounded-full flex items-center gap-1"
                          >
                            <CheckCircle2 size={10} />
                            Detected
                          </motion.span>
                        ) : (
                          <ExternalLink
                            size={13}
                            className="transition-colors duration-200"
                            style={{ color: isHovered ? wallet.accent : "hsl(var(--muted-foreground)/0.4)" }}
                          />
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Footer */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.38, duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="px-5 pb-5 pt-3 flex flex-col gap-3 border-t border-border/40"
              >
                <motion.button
                  onClick={() => { enableDemo(); onClose(); }}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-amber-400/30 text-amber-400 hover:bg-amber-400/8 hover:border-amber-400/55 transition-all duration-200 text-sm font-medium relative overflow-hidden group"
                  data-testid="button-demo-mode"
                >
                  <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: "radial-gradient(ellipse at center, rgba(251,191,36,0.06) 0%, transparent 70%)" }} />
                  <FlaskConical size={15} />
                  Try Demo Wallet
                  <span className="text-xs text-amber-400/60 font-normal">(no extension needed)</span>
                </motion.button>

                <p className="text-[11px] text-muted-foreground/50 text-center">
                  By connecting you agree to Q5 Protocol's Terms of Service
                </p>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
