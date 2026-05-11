import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Q5Logo } from "@/components/Q5Logo";
import {
  ArrowRight, Wallet, Activity, TrendingUp,
  BookOpen, ShieldCheck, Zap, HelpCircle, Code2, ExternalLink,
  ChevronDown, ChevronUp, Lock, Coins,
} from "lucide-react";
import { TiltCard } from "@/components/TiltCard";
import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { CONTRACTS, CHAIN_NAME } from "@/lib/contracts";

function Counter({ end, prefix = "", suffix = "" }: { end: number; prefix?: string; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [end]);

  return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
}

const faqs = [
  {
    q: "What is Q5 Protocol?",
    a: "Q5 Protocol is a decentralized asset management platform built on Base Chain. It allows users to deposit crypto assets and have them managed by algorithmic strategies that automatically rebalance and optimize for yield.",
  },
  {
    q: "How do I get started?",
    a: "Create or connect your wallet, navigate to the Dashboard, deposit USDC, WETH, or cbBTC, and select a Strategy Crate to activate. New to DeFi? Use Demo Mode to explore the interface risk-free first.",
  },
  {
    q: "What is a Strategy Crate?",
    a: "A Strategy Crate is a pre-built algorithmic trading strategy. Each crate has its own risk profile, historical APY, and fee structure. The Correlation & Decoupling strategy is currently live on Base Chain.",
  },
  {
    q: "How are fees calculated?",
    a: "Q5 uses a performance fee model — fees are only charged on profits above your high-water mark. The base fee is 15% for Stage 1 users, reducing as low as 8% for Stage 4 (2+ year) users.",
  },
  {
    q: "Is Q5 Protocol audited?",
    a: "A full smart contract audit by an independent security firm is underway. Audit reports will be published publicly before the next major upgrade. All contract code is open-source and verified on-chain.",
  },
  {
    q: "What is Demo Mode?",
    a: "Demo Mode lets you explore all Q5 Protocol features with a simulated wallet — no real funds or wallet connection required. It's a great way to understand the platform before depositing real assets.",
  },
  {
    q: "How does governance work?",
    a: "Q5 token holders vote on protocol proposals. Each Q5 = 1 vote. Proposals require 4% quorum to pass. A council of 5 Guardians are elected every 6–9 months to execute passed proposals.",
  },
  {
    q: "Can I withdraw at any time?",
    a: "Yes. No lock-up periods. You can withdraw at any time. A performance fee is applied only on profits at the time of withdrawal.",
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-primary/15 rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between p-4 text-left gap-4 hover:bg-primary/5 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className="font-medium text-foreground text-sm">{q}</span>
        {open
          ? <ChevronUp size={15} className="text-primary shrink-0" />
          : <ChevronDown size={15} className="text-muted-foreground shrink-0" />}
      </button>
      {open && (
        <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-primary/10 pt-3">
          {a}
        </div>
      )}
    </div>
  );
}

function DocsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<"overview" | "contracts" | "faq">("overview");

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto glass-card border-primary/20">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <BookOpen size={18} className="text-primary" /> Q5 Protocol — Docs & FAQ
          </DialogTitle>
        </DialogHeader>

        {/* Tab bar */}
        <div className="flex gap-1 p-1 rounded-lg border border-primary/20 bg-muted/40 mt-1">
          {([
            { key: "overview", label: "Overview", icon: <Zap size={13} /> },
            { key: "contracts", label: "Contracts", icon: <Code2 size={13} /> },
            { key: "faq", label: "FAQ", icon: <HelpCircle size={13} /> },
          ] as const).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-md transition-all ${
                tab === t.key
                  ? "bg-primary text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Overview tab */}
        {tab === "overview" && (
          <div className="space-y-5 mt-2">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Q5 Protocol is a non-custodial, decentralized asset management platform on <span className="text-foreground font-semibold">Base Chain</span>. Deposit assets, activate an algorithmic strategy, and earn optimized yield — fully on-chain and transparent.
            </p>

            {/* Getting started */}
            <div>
              <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Zap size={14} className="text-primary" /> Getting Started</h3>
              <div className="space-y-2">
                {[
                  "Connect your wallet via the Connect Wallet button",
                  "Navigate to Dashboard and click Deposit",
                  "Choose USDC, WETH, or cbBTC and enter an amount",
                  "Select a Strategy Crate and click Activate",
                  "Monitor your portfolio performance in real time",
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <span className="w-5 h-5 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    {step}
                  </div>
                ))}
              </div>
            </div>

            {/* Strategies */}
            <div>
              <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><TrendingUp size={14} className="text-green-500" /> Strategies</h3>
              <div className="space-y-2">
                {[
                  { label: "Correlation & Decoupling", risk: "Medium-High", apy: "~24.5%", status: "LIVE", color: "text-green-400" },
                  { label: "Stable Yield Optimizer", risk: "Low", apy: "~8.2%", status: "SOON", color: "text-muted-foreground" },
                  { label: "Momentum Capture", risk: "High", apy: "~45%", status: "SOON", color: "text-muted-foreground" },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border/40 text-sm">
                    <div>
                      <div className="font-semibold text-foreground">{s.label}</div>
                      <div className="text-xs text-muted-foreground">Risk: {s.risk}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-400">{s.apy} APY</div>
                      <div className={`text-xs font-semibold ${s.color}`}>{s.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Security */}
            <div>
              <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Lock size={14} className="text-amber-500" /> Security</h3>
              <div className="space-y-1.5 text-sm text-muted-foreground">
                {[
                  "Non-custodial — you always control your assets via smart contracts",
                  "Smart contract audit underway — report published publicly on completion",
                  "Emergency guardian mechanism for protocol protection",
                  "All contract code is open-sourced and verified on Base Chain",
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <ShieldCheck size={13} className="text-amber-500 shrink-0 mt-0.5" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Token */}
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/15">
              <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Coins size={14} className="text-primary" /> Q5 Token</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Total Supply", value: "100M Q5" },
                  { label: "Circulating", value: "25M Q5" },
                  { label: "Quorum Required", value: "4% of supply" },
                  { label: "Governance", value: "1 Q5 = 1 vote" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="text-xs text-muted-foreground">{item.label}</div>
                    <div className="text-sm font-semibold text-foreground">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Contracts tab */}
        {tab === "contracts" && (
          <div className="space-y-4 mt-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                {CHAIN_NAME}
              </span>
              <span className="text-xs text-muted-foreground">All contracts verified on-chain</span>
            </div>
            <div className="space-y-2">
              {Object.entries(CONTRACTS).map(([name, addr]) => (
                <div key={name} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-xl bg-muted/40 border border-border/40">
                  <div>
                    <div className="font-semibold text-sm text-foreground">{name}</div>
                    <div className="font-mono text-xs text-muted-foreground mt-0.5">{addr}</div>
                  </div>
                  <a
                    href={`https://sepolia.basescan.org/address/${addr}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-primary hover:underline shrink-0"
                  >
                    BaseScan <ExternalLink size={11} />
                  </a>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-emerald-500" />
              All contracts are verified and open-source on Base Chain.
            </p>
          </div>
        )}

        {/* FAQ tab */}
        {tab === "faq" && (
          <div className="space-y-2 mt-2">
            {faqs.map((faq, i) => (
              <FAQItem key={i} q={faq.q} a={faq.a} />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function Landing() {
  const [docsOpen, setDocsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-[calc(100vh-80px)] flex flex-col items-center pt-20 pb-10 px-6"
    >
      <div className="relative w-full max-w-5xl mx-auto flex flex-col items-center text-center mt-12 mb-32">
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-6xl md:text-8xl font-black mb-6 text-gradient tracking-tight"
        >
          Q5 Protocol
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-2xl md:text-3xl font-bold mb-4 text-foreground"
        >
          Decentralized Asset Management on Base Chain
        </motion.p>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-muted-foreground mb-12 max-w-2xl"
        >
          Your assets. Your strategy. Your control.
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 mb-20"
        >
          <Link href="/vault">
            <Button size="lg" className="bg-primary text-white hover:bg-primary/90 glow-primary h-14 px-8 text-lg rounded-xl" data-testid="button-launch-app">
              Launch App <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Button
            size="lg"
            variant="outline"
            className="h-14 px-8 text-lg rounded-xl border-primary/50 hover:bg-primary/10 text-primary"
            data-testid="button-read-docs"
            onClick={() => setDocsOpen(true)}
          >
            Read Docs
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl">
          <TiltCard>
            <div className="glass-card p-6 text-center">
              <div className="text-4xl font-bold text-primary mb-2">
                <Counter end={1420500} prefix="$" />
              </div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Total TVL</div>
            </div>
          </TiltCard>
          <TiltCard>
            <div className="glass-card p-6 text-center">
              <div className="text-4xl font-bold text-secondary mb-2">
                <Counter end={342} />
              </div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Active Users</div>
            </div>
          </TiltCard>
          <TiltCard>
            <div className="glass-card p-6 text-center">
              <div className="text-4xl font-bold text-foreground mb-2">
                <Counter end={1} />
              </div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Live Strategies</div>
            </div>
          </TiltCard>
        </div>
      </div>

      <div className="w-full max-w-5xl mx-auto mb-32">
        <h2 className="text-3xl font-bold mb-12 text-center">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <TiltCard>
            <div className="glass-card p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-6">
                <Wallet className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4">1. Deposit Assets</h3>
              <p className="text-muted-foreground">Deposit your USDC, ETH, or BTC into our secure, audited smart contracts.</p>
            </div>
          </TiltCard>
          <TiltCard>
            <div className="glass-card p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mb-6">
                <Activity className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-xl font-bold mb-4">2. Choose Strategy</h3>
              <p className="text-muted-foreground">Select a strategy that matches your risk tolerance and market outlook.</p>
            </div>
          </TiltCard>
          <TiltCard>
            <div className="glass-card p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
              <h3 className="text-xl font-bold mb-4">3. Earn and Grow</h3>
              <p className="text-muted-foreground">Watch your portfolio grow as our automated strategies compound your yields.</p>
            </div>
          </TiltCard>
        </div>
      </div>

      <footer className="w-full max-w-5xl mx-auto border-t border-primary/20 pt-10 pb-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <Q5Logo className="scale-75" />
          <span className="font-bold text-lg text-gradient">Q5 Protocol</span>
        </div>
        <p className="text-sm text-muted-foreground">© 2026 Q5 Protocol. All rights reserved.</p>
        <div className="flex gap-4">
          <Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Twitter</Link>
          <Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Discord</Link>
          <button onClick={() => setDocsOpen(true)} className="text-muted-foreground hover:text-primary transition-colors text-sm">Docs</button>
        </div>
      </footer>

      <DocsModal open={docsOpen} onClose={() => setDocsOpen(false)} />
    </motion.div>
  );
}
