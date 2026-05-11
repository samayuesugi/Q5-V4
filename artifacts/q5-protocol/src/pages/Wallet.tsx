import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAccount, useBalance } from "wagmi";
import { useDemoWallet, useWalletState } from "@/lib/demoWallet";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Copy, Check, ExternalLink, Wallet, FlaskConical,
  TrendingUp, TrendingDown, Minus, Layers, Globe,
  AlertCircle, ChevronDown, ChevronUp, Search, ArrowLeftRight,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { CHAINS, type ChainDef } from "@/lib/chains";

// ── ChainLogo ───────────────────────────────────────────────────────────
function ChainLogo({ chain, size = 36 }: { chain: ChainDef; size?: number }) {
  const [err, setErr] = useState(false);
  if (err || !chain.logoUrl) {
    return (
      <div className="rounded-full flex items-center justify-center text-white font-bold shrink-0"
        style={{ width: size, height: size, background: chain.color, fontSize: size * 0.35 }}>
        {chain.nativeSymbol.slice(0, 2)}
      </div>
    );
  }
  return (
    <img src={chain.logoUrl} alt={chain.name} width={size} height={size}
      className="rounded-full object-contain shrink-0" style={{ width: size, height: size }}
      onError={() => setErr(true)} />
  );
}

// ── EVM balance fetcher ─────────────────────────────────────────────────
function EVMBalance({ address, chainId, symbol, demo, demoBalance }: {
  address: `0x${string}`; chainId: number; symbol: string; demo: boolean; demoBalance: string;
}) {
  const { data, isLoading } = useBalance({ address, chainId });
  if (demo) return <span>{demoBalance} {symbol}</span>;
  if (isLoading) return <span className="animate-pulse text-muted-foreground text-xs">Loading…</span>;
  if (!data) return <span className="text-muted-foreground">—</span>;
  return <span>{parseFloat(data.formatted).toFixed(4)} {symbol}</span>;
}

// ── Change chip ─────────────────────────────────────────────────────────
function ChangeChip({ pct }: { pct: number }) {
  if (Math.abs(pct) < 0.05) return (
    <span className="flex items-center gap-0.5 text-[10px] font-semibold text-muted-foreground"><Minus size={9} /> 0.00%</span>
  );
  const up = pct > 0;
  return (
    <span className={`flex items-center gap-0.5 text-[10px] font-semibold ${up ? "text-green-500" : "text-red-500"}`}>
      {up ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
      {up ? "+" : ""}{pct.toFixed(2)}%
    </span>
  );
}

// ── ChainCard ───────────────────────────────────────────────────────────
function ChainCard({ chain, wagmiAddress, isDemoMode, isExpanded, onToggle }: {
  chain: ChainDef; wagmiAddress?: `0x${string}`; isDemoMode: boolean; isExpanded: boolean; onToggle: () => void;
}) {
  const showReal = !isDemoMode && !!wagmiAddress && chain.isEVM;

  return (
    <motion.div layout
      className={`glass-card p-4 cursor-pointer transition-all duration-200 hover:border-primary/30 ${isExpanded ? "border-primary/30 shadow-lg" : ""}`}
      onClick={onToggle}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 p-1"
          style={{ background: `${chain.color}20`, border: `1.5px solid ${chain.color}45` }}>
          <ChainLogo chain={chain} size={28} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-sm text-foreground truncate">{chain.name}</span>
            {chain.isEVM
              ? <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-green-500/10 text-green-500 border border-green-500/20 shrink-0">EVM</span>
              : <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground border border-border/40 shrink-0">Non-EVM</span>}
          </div>
          <ChangeChip pct={chain.change24h} />
        </div>
        <div className="text-right shrink-0 flex flex-col items-end gap-1">
          <div className="text-xs font-bold font-mono text-foreground">
            {showReal && wagmiAddress
              ? <EVMBalance address={wagmiAddress} chainId={chain.wagmiChainId!} symbol={chain.nativeSymbol} demo={isDemoMode} demoBalance={chain.demoBalance} />
              : <span>{chain.demoBalance} {chain.nativeSymbol}</span>}
          </div>
          {isDemoMode && <div className="text-[10px] text-muted-foreground">≈ ${chain.demoUsd.toLocaleString()}</div>}
          {isExpanded ? <ChevronUp size={12} className="text-muted-foreground mt-0.5" /> : <ChevronDown size={12} className="text-muted-foreground mt-0.5" />}
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="mt-3 pt-3 border-t border-border/30 space-y-2">
              {wagmiAddress && chain.isEVM && (
                <a href={`${chain.explorerBase}${wagmiAddress}`} target="_blank" rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-1.5 text-xs text-primary hover:underline">
                  <ExternalLink size={11} /> View on explorer
                </a>
              )}
              {!chain.isEVM && (
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/15">
                  <AlertCircle size={12} className="text-amber-500 mt-0.5 shrink-0" />
                  <p className="text-[10px] text-amber-500/80 leading-relaxed">Non-EVM chain — connect a dedicated wallet (Phantom, Xverse, etc.) for real balances.</p>
                </div>
              )}
              {isDemoMode && chain.extraTokens && chain.extraTokens.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Other tokens</p>
                  {chain.extraTokens.map((t) => (
                    <div key={t.symbol} className="flex items-center justify-between px-2">
                      <span className="text-xs text-muted-foreground">{t.symbol}</span>
                      <div className="text-right">
                        <span className="text-xs font-mono text-foreground">{t.balance}</span>
                        <span className="text-[10px] text-muted-foreground ml-1">≈ ${t.usd.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Not connected ───────────────────────────────────────────────────────
function NotConnected() {
  const { enableDemo } = useDemoWallet();
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
      <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-8 glow-primary">
        <Wallet className="w-12 h-12 text-primary" />
      </div>
      <h2 className="text-3xl font-bold mb-3">Multi-Chain Wallet</h2>
      <p className="text-muted-foreground text-lg max-w-md mb-8">
        Connect your wallet to view balances across 20 chains — L1s, L2s, EVM and non-EVM networks, all in one place.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <Button onClick={() => window.dispatchEvent(new CustomEvent("q5:openWalletModal"))}
          className="bg-primary text-white hover:bg-primary/90 glow-primary h-11 px-8 rounded-xl">
          Connect Wallet
        </Button>
        <Button onClick={enableDemo} variant="outline"
          className="flex items-center gap-2 border-amber-400/40 text-amber-500 hover:bg-amber-400/10 h-11 px-6 rounded-xl">
          <FlaskConical size={15} /> Try Demo (all 20 chains)
        </Button>
      </div>
    </motion.div>
  );
}

// ── Main Wallet Page ────────────────────────────────────────────────────
export default function WalletPage() {
  const { isConnected: wagmiConnected, address } = useAccount();
  const { isDemoMode, demoAddress } = useDemoWallet();
  const { isConnected } = useWalletState();
  const [layer, setLayer] = useState<"L1" | "L2">("L1");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);
  const [expandedChain, setExpandedChain] = useState<string | null>(null);

  const effectiveAddress = (isDemoMode ? demoAddress : address) as `0x${string}` | undefined;

  if (!isConnected) return <NotConnected />;

  const filtered = CHAINS.filter((c) =>
    c.layer === layer &&
    (search === "" || c.name.toLowerCase().includes(search.toLowerCase()) || c.nativeSymbol.toLowerCase().includes(search.toLowerCase()))
  );

  const totalDemoUsd = CHAINS.reduce((s, c) => s + c.demoUsd, 0);
  const pieData = CHAINS.filter((c) => c.demoUsd > 0).map((c) => ({ name: c.nativeSymbol, value: c.demoUsd, color: c.color }));
  const evmCount = CHAINS.filter((c) => c.isEVM).length;
  const nonEvmCount = CHAINS.filter((c) => !c.isEVM).length;

  function copyAddress() {
    if (!effectiveAddress) return;
    navigator.clipboard.writeText(effectiveAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto pt-10 pb-20 px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-gradient mb-1">Multi-Chain Wallet</h1>
          <p className="text-muted-foreground text-sm flex items-center gap-2">
            <Globe size={13} className="text-primary" />
            {CHAINS.length} chains · {evmCount} EVM · {nonEvmCount} Non-EVM
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isDemoMode && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 border border-amber-400/30 rounded-full px-3 py-1.5 bg-amber-400/5">
              <FlaskConical size={12} /> Demo Mode
            </span>
          )}
          <Link href="/bridge">
            <Button size="sm" className="bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 gap-1.5">
              <ArrowLeftRight size={13} /> Bridge
            </Button>
          </Link>
        </div>
      </div>

      {/* Address bar */}
      {effectiveAddress && (
        <div className="glass-card p-4 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
              <Wallet size={15} className="text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground font-medium mb-0.5">EVM address (same across all EVM chains)</p>
              <p className="font-mono text-sm text-foreground truncate">{effectiveAddress}</p>
            </div>
          </div>
          <button onClick={copyAddress}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-primary/20 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all shrink-0">
            {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: chain grid */}
        <div className="lg:col-span-2 space-y-4">
          {isDemoMode && (
            <div className="glass-card p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Total Value (All Chains)</p>
                <p className="text-4xl font-black text-gradient">${totalDemoUsd.toLocaleString(undefined, { minimumFractionDigits: 0 })}</p>
              </div>
              <Link href="/vault">
                <Button size="sm" className="bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 gap-1.5">
                  <TrendingUp size={13} /> Invest
                </Button>
              </Link>
            </div>
          )}

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex gap-1 p-1 rounded-xl border border-primary/20 bg-muted/30">
              {(["L1", "L2"] as const).map((l) => (
                <button key={l} onClick={() => { setLayer(l); setExpandedChain(null); }}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${layer === l ? "bg-primary text-white shadow" : "text-muted-foreground hover:text-foreground"}`}>
                  <Layers size={11} />
                  {l === "L1" ? "Layer 1" : "Layer 2"}
                  <span className="ml-0.5 opacity-70">({CHAINS.filter((c) => c.layer === l).length})</span>
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-[140px]">
              <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chain…"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-primary/20 bg-muted/30 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-muted-foreground text-sm">No chains match "{search}"</div>
            ) : (
              filtered.map((chain, i) => (
                <motion.div key={chain.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                  <ChainCard chain={chain} wagmiAddress={wagmiConnected ? effectiveAddress : undefined}
                    isDemoMode={isDemoMode} isExpanded={expandedChain === chain.id}
                    onToggle={() => setExpandedChain(expandedChain === chain.id ? null : chain.id)} />
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-5">
          {isDemoMode && (
            <div className="glass-card p-5">
              <h3 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
                <Globe size={13} className="text-primary" /> Value by Chain
              </h3>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData.slice(0, 8)} cx="50%" cy="50%" innerRadius={44} outerRadius={72} paddingAngle={2} dataKey="value">
                      {pieData.slice(0, 8).map((entry, idx) => (
                        <Cell key={entry.name} fill={entry.color} stroke="transparent" opacity={0.9} />
                      ))}
                    </Pie>
                    <RechartsTooltip content={({ active, payload }) => {
                      if (active && payload?.length) return (
                        <div className="glass-card px-2.5 py-1.5 text-xs shadow-xl border border-primary/20">
                          <p className="font-bold text-foreground">{payload[0].name}</p>
                          <p className="text-muted-foreground">${Number(payload[0].value).toLocaleString()}</p>
                        </div>
                      );
                      return null;
                    }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-1">
                {[...CHAINS].sort((a, b) => b.demoUsd - a.demoUsd).slice(0, 5).map((c) => (
                  <div key={c.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: c.color }} />
                      <span className="text-foreground font-medium">{c.nativeSymbol}</span>
                    </div>
                    <span className="text-muted-foreground font-mono">${c.demoUsd.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="glass-card p-4 space-y-3">
            <h3 className="font-bold text-sm text-foreground">Chain Support</h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-green-500/5 border border-green-500/15">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-0.5 shrink-0 animate-pulse" />
                <div>
                  <p className="font-semibold text-green-500 mb-0.5">EVM Chains ({evmCount})</p>
                  <p className="text-muted-foreground leading-relaxed">Connect once — real balances on all EVM chains.</p>
                </div>
              </div>
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/40 border border-border/40">
                <div className="w-2 h-2 rounded-full bg-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-muted-foreground mb-0.5">Non-EVM ({nonEvmCount})</p>
                  <p className="text-muted-foreground leading-relaxed">Requires dedicated wallet. Demo data shown.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-4 space-y-2">
            <h3 className="font-bold text-sm text-foreground mb-2">Quick Actions</h3>
            <Link href="/bridge">
              <Button className="w-full bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 justify-start gap-2 text-xs mb-1.5">
                <ArrowLeftRight size={13} /> Bridge Tokens
              </Button>
            </Link>
            <Link href="/vault">
              <Button className="w-full bg-muted/50 text-foreground border border-border/40 hover:bg-muted justify-start gap-2 text-xs mb-1.5" variant="outline">
                <TrendingUp size={13} /> Deposit to Strategy
              </Button>
            </Link>
            <Link href="/portfolio">
              <Button className="w-full bg-muted/50 text-foreground border border-border/40 hover:bg-muted justify-start gap-2 text-xs" variant="outline">
                <Layers size={13} /> View Portfolio
              </Button>
            </Link>
          </div>

          <div className="glass-card p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Protocol Network</p>
              <p className="text-sm font-bold text-foreground mt-0.5">Base Sepolia</p>
            </div>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 border border-amber-400/30 rounded-full px-2.5 py-1 bg-amber-400/5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              Testnet
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
