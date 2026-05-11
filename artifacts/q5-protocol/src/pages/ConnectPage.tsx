import { useState } from "react";
import { motion } from "framer-motion";
import { Q5Logo } from "@/components/Q5Logo";
import { WalletModal } from "@/components/WalletModal";
import { useDemoWallet } from "@/lib/demoWallet";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { FlaskConical, Wallet, Shield, Zap, TrendingUp } from "lucide-react";

const features = [
  { icon: Shield, label: "Non-Custodial", desc: "Your keys, your assets — always." },
  { icon: Zap,    label: "Base Chain",    desc: "Fast, low-cost transactions." },
  { icon: TrendingUp, label: "Yield Strategies", desc: "Automated compounding returns." },
];

export default function ConnectPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const { enableDemo } = useDemoWallet();

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
      <AnimatedBackground />

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center gap-3 mb-10"
      >
        <Q5Logo className="w-12 h-12" />
        <span className="text-3xl font-black text-gradient tracking-tight">Q5 Protocol</span>
      </motion.div>

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card w-full max-w-md p-8 flex flex-col items-center text-center gap-6 border border-primary/20"
      >
        {/* Glow orb */}
        <div className="relative w-20 h-20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse" />
          <div className="relative w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
            <Wallet size={28} className="text-primary" />
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Connect your wallet</h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Access vaults, portfolio tracking, and governance on Base Chain.
            Connect a wallet to get started.
          </p>
        </div>

        {/* Connect button */}
        <button
          onClick={() => setModalOpen(true)}
          className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-base hover:bg-primary/90 glow-primary transition-all duration-200 flex items-center justify-center gap-2"
          data-testid="button-connect-wallet-gate"
        >
          <Wallet size={18} />
          Connect Wallet
        </button>

        <div className="flex items-center gap-3 w-full">
          <div className="flex-1 h-px bg-border/50" />
          <span className="text-xs text-muted-foreground">or</span>
          <div className="flex-1 h-px bg-border/50" />
        </div>

        {/* Demo mode */}
        <button
          onClick={() => enableDemo()}
          className="w-full py-3 rounded-xl border border-amber-400/30 text-amber-500 hover:bg-amber-400/10 hover:border-amber-400/60 transition-all duration-200 text-sm font-medium flex items-center justify-center gap-2"
          data-testid="button-demo-mode-gate"
        >
          <FlaskConical size={16} />
          Try Demo Wallet (no extension needed)
        </button>

        <p className="text-xs text-muted-foreground/60">
          By connecting, you agree to Q5 Protocol's Terms of Service.
          Real funds are not at risk on testnet.
        </p>
      </motion.div>

      {/* Feature pills */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-wrap justify-center gap-3 mt-8"
      >
        {features.map(({ icon: Icon, label, desc }) => (
          <div
            key={label}
            className="flex items-center gap-2 glass-card px-4 py-2 rounded-full border border-primary/15 text-sm"
          >
            <Icon size={14} className="text-primary shrink-0" />
            <span className="font-medium text-foreground">{label}</span>
            <span className="text-muted-foreground hidden sm:inline">— {desc}</span>
          </div>
        ))}
      </motion.div>

      <WalletModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
