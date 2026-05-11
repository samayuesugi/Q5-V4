import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDemoWallet, useWalletState } from "@/lib/demoWallet";
import { Button } from "@/components/ui/button";
import { CHAINS, type ChainDef } from "@/lib/chains";
import {
  ArrowLeftRight, ChevronDown, Wallet, FlaskConical,
  Clock, Zap, Star, Shield, AlertCircle, Check,
  Loader2, ArrowRight, Info, ExternalLink,
} from "lucide-react";

// ── Tokens available for bridging ──────────────────────────────────────
const BRIDGE_TOKENS = [
  { symbol: "ETH",  name: "Ethereum",  logo: "https://assets.coingecko.com/coins/images/279/small/ethereum.png",  color: "#627EEA" },
  { symbol: "USDC", name: "USD Coin",  logo: "https://assets.coingecko.com/coins/images/6319/small/usdc.png",     color: "#2775CA" },
  { symbol: "USDT", name: "Tether",    logo: "https://assets.coingecko.com/coins/images/325/small/Tether.png",    color: "#26A17B" },
  { symbol: "WBTC", name: "Wrapped BTC", logo: "https://assets.coingecko.com/coins/images/7598/small/wrapped_bitcoin_wbtc.png", color: "#F7931A" },
  { symbol: "BNB",  name: "BNB",       logo: "https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png", color: "#F3BA2F" },
  { symbol: "SOL",  name: "Solana",    logo: "https://assets.coingecko.com/coins/images/4128/small/solana.png",   color: "#9945FF" },
  { symbol: "AVAX", name: "Avalanche", logo: "https://assets.coingecko.com/coins/images/12559/small/Avalanche_Circle_RedWhite_Trans.png", color: "#E84142" },
  { symbol: "POL",  name: "Polygon",   logo: "https://assets.coingecko.com/coins/images/4713/small/polygon.png",  color: "#8247E5" },
];

// ── Bridge route definitions ────────────────────────────────────────────
type BridgeRoute = {
  protocol: string;
  logo: string;
  logoColor: string;
  outputAmount: string;
  estimatedTime: string;
  fee: string;
  feeUsd: string;
  gasUsd: string;
  tag?: "best" | "fast" | "cheapest";
  note?: string;
  steps: string[];
};

function buildRoutes(fromChain: ChainDef, toChain: ChainDef, token: string, amount: string): BridgeRoute[] {
  const amt = parseFloat(amount) || 1;
  const isEVMtoEVM = fromChain.isEVM && toChain.isEVM;
  const routes: BridgeRoute[] = [];

  if (isEVMtoEVM) {
    routes.push({
      protocol: "LI.FI",
      logo: "https://assets.coingecko.com/coins/images/26550/small/lifi.png",
      logoColor: "#BF5AF2",
      outputAmount: (amt * 0.9987).toFixed(4),
      estimatedTime: "~2 min",
      fee: "0.13%",
      feeUsd: `$${(amt * 0.0013 * 3350).toFixed(2)}`,
      gasUsd: "$1.80",
      tag: "best",
      steps: [`Lock ${token} on ${fromChain.name}`, `Bridge via LI.FI aggregator`, `Receive ${token} on ${toChain.name}`],
    });
    routes.push({
      protocol: "Stargate",
      logo: "https://assets.coingecko.com/coins/images/24413/small/STG_LOGO.png",
      logoColor: "#999BEE",
      outputAmount: (amt * 0.9983).toFixed(4),
      estimatedTime: "~5 min",
      fee: "0.17%",
      feeUsd: `$${(amt * 0.0017 * 3350).toFixed(2)}`,
      gasUsd: "$2.40",
      tag: "fast",
      steps: [`Pool ${token} on ${fromChain.name}`, `LayerZero message`, `Mint ${token} on ${toChain.name}`],
    });
    routes.push({
      protocol: "Across Protocol",
      logo: "https://assets.coingecko.com/coins/images/28084/small/across.png",
      logoColor: "#6CF9D8",
      outputAmount: (amt * 0.9996).toFixed(4),
      estimatedTime: "~10 min",
      fee: "0.04%",
      feeUsd: `$${(amt * 0.0004 * 3350).toFixed(2)}`,
      gasUsd: "$0.90",
      tag: "cheapest",
      note: "Lowest fees, relayer-based",
      steps: [`Deposit ${token} on ${fromChain.name}`, `Relayer fills order`, `Receive ${token} on ${toChain.name}`],
    });
    routes.push({
      protocol: "Hop Protocol",
      logo: "https://assets.coingecko.com/coins/images/25445/small/hop.png",
      logoColor: "#D04BEF",
      outputAmount: (amt * 0.9991).toFixed(4),
      estimatedTime: "~8 min",
      fee: "0.09%",
      feeUsd: `$${(amt * 0.0009 * 3350).toFixed(2)}`,
      gasUsd: "$1.20",
      steps: [`hBridge on ${fromChain.name}`, `AMM swap`, `Receive on ${toChain.name}`],
    });
  } else {
    routes.push({
      protocol: "deBridge",
      logo: "https://assets.coingecko.com/coins/images/28231/small/debridge.png",
      logoColor: "#FF7A00",
      outputAmount: (amt * 0.9970).toFixed(4),
      estimatedTime: "~3 min",
      fee: "0.30%",
      feeUsd: `$${(amt * 0.003 * 3350).toFixed(2)}`,
      gasUsd: "$3.50",
      tag: "best",
      steps: [`Lock ${token} on ${fromChain.name}`, `Cross-chain proof`, `Mint on ${toChain.name}`],
    });
    routes.push({
      protocol: "Wormhole",
      logo: "https://assets.coingecko.com/coins/images/29635/small/wormhole-token-logo.png",
      logoColor: "#9B59B6",
      outputAmount: (amt * 0.9960).toFixed(4),
      estimatedTime: "~15 min",
      fee: "0.40%",
      feeUsd: `$${(amt * 0.004 * 3350).toFixed(2)}`,
      gasUsd: "$4.20",
      tag: "fast",
      steps: [`Lock on ${fromChain.name}`, `Guardian attestation (19/19)`, `Mint on ${toChain.name}`],
    });
  }

  return routes;
}

// ── Sub-components ──────────────────────────────────────────────────────
function ChainLogo({ chain, size = 28 }: { chain: ChainDef; size?: number }) {
  const [err, setErr] = useState(false);
  if (err) return (
    <div className="rounded-full flex items-center justify-center text-white font-bold shrink-0"
      style={{ width: size, height: size, background: chain.color, fontSize: size * 0.35 }}>
      {chain.nativeSymbol.slice(0, 2)}
    </div>
  );
  return (
    <img src={chain.logoUrl} alt={chain.name} width={size} height={size}
      className="rounded-full object-contain shrink-0" style={{ width: size, height: size }}
      onError={() => setErr(true)} />
  );
}

function TokenLogo({ src, symbol, size = 24 }: { src: string; symbol: string; size?: number }) {
  const [err, setErr] = useState(false);
  if (err) return (
    <div className="rounded-full bg-muted flex items-center justify-center text-foreground font-bold shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.35 }}>
      {symbol.slice(0, 2)}
    </div>
  );
  return (
    <img src={src} alt={symbol} width={size} height={size}
      className="rounded-full object-contain shrink-0" style={{ width: size, height: size }}
      onError={() => setErr(true)} />
  );
}

function ProtocolLogo({ url, name, color, size = 24 }: { url: string; name: string; color: string; size?: number }) {
  const [err, setErr] = useState(false);
  if (err) return (
    <div className="rounded-full flex items-center justify-center text-white font-bold text-[10px] shrink-0"
      style={{ width: size, height: size, background: color }}>
      {name.slice(0, 2)}
    </div>
  );
  return (
    <img src={url} alt={name} width={size} height={size}
      className="rounded-full object-contain shrink-0" style={{ width: size, height: size }}
      onError={() => setErr(true)} />
  );
}

type ChainPickerProps = {
  label: string;
  selected: ChainDef;
  onSelect: (c: ChainDef) => void;
  exclude?: string;
};

function ChainPicker({ label, selected, onSelect, exclude }: ChainPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const options = CHAINS.filter((c) => c.id !== exclude && (
    search === "" || c.name.toLowerCase().includes(search.toLowerCase()) || c.nativeSymbol.toLowerCase().includes(search.toLowerCase())
  ));

  return (
    <div className="relative">
      <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">{label}</p>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 p-3 rounded-xl border border-primary/20 bg-muted/30 hover:border-primary/50 hover:bg-primary/5 transition-all"
      >
        <div className="w-8 h-8 rounded-xl flex items-center justify-center p-0.5"
          style={{ background: `${selected.color}20`, border: `1.5px solid ${selected.color}40` }}>
          <ChainLogo chain={selected} size={24} />
        </div>
        <div className="flex-1 text-left">
          <div className="font-bold text-sm text-foreground">{selected.name}</div>
          <div className="text-xs text-muted-foreground">{selected.nativeSymbol} · {selected.isEVM ? "EVM" : "Non-EVM"}</div>
        </div>
        <ChevronDown size={15} className={`text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 top-full mt-1.5 w-full glass-card border border-primary/20 shadow-2xl rounded-xl overflow-hidden"
          >
            <div className="p-2 border-b border-border/30">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chain…"
                className="w-full px-3 py-1.5 rounded-lg bg-muted/50 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                autoFocus
              />
            </div>
            <div className="max-h-56 overflow-y-auto py-1">
              {["L1", "L2"].map((layer) => {
                const layerChains = options.filter((c) => c.layer === layer);
                if (layerChains.length === 0) return null;
                return (
                  <div key={layer}>
                    <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest px-3 pt-2 pb-1">{layer === "L1" ? "Layer 1" : "Layer 2"}</p>
                    {layerChains.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => { onSelect(c); setOpen(false); setSearch(""); }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 hover:bg-primary/10 transition-colors text-left ${c.id === selected.id ? "bg-primary/10" : ""}`}
                      >
                        <ChainLogo chain={c} size={22} />
                        <div className="flex-1 min-w-0">
                          <span className="text-sm text-foreground font-medium">{c.name}</span>
                          <span className="text-xs text-muted-foreground ml-1.5">{c.nativeSymbol}</span>
                        </div>
                        {!c.isEVM && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground border border-border/40">Non-EVM</span>}
                        {c.id === selected.id && <Check size={12} className="text-primary shrink-0" />}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {open && <div className="fixed inset-0 z-40" onClick={() => { setOpen(false); setSearch(""); }} />}
    </div>
  );
}

function TokenPicker({ selected, onSelect }: { selected: typeof BRIDGE_TOKENS[0]; onSelect: (t: typeof BRIDGE_TOKENS[0]) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl border border-primary/20 bg-muted/30 hover:border-primary/50 hover:bg-primary/5 transition-all shrink-0"
      >
        <TokenLogo src={selected.logo} symbol={selected.symbol} size={20} />
        <span className="font-bold text-sm text-foreground">{selected.symbol}</span>
        <ChevronDown size={13} className={`text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="absolute z-50 top-full mt-1.5 left-0 w-44 glass-card border border-primary/20 shadow-xl rounded-xl overflow-hidden py-1"
          >
            {BRIDGE_TOKENS.map((t) => (
              <button
                key={t.symbol}
                onClick={() => { onSelect(t); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 hover:bg-primary/10 transition-colors ${t.symbol === selected.symbol ? "bg-primary/10" : ""}`}
              >
                <TokenLogo src={t.logo} symbol={t.symbol} size={18} />
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium text-foreground">{t.symbol}</div>
                  <div className="text-[10px] text-muted-foreground">{t.name}</div>
                </div>
                {t.symbol === selected.symbol && <Check size={11} className="text-primary" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      {open && <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />}
    </div>
  );
}

const TAG_STYLES: Record<string, string> = {
  best:     "bg-primary/10 text-primary border-primary/30",
  fast:     "bg-blue-500/10 text-blue-400 border-blue-500/30",
  cheapest: "bg-green-500/10 text-green-500 border-green-500/30",
};
const TAG_ICONS: Record<string, React.ReactNode> = {
  best:     <Star size={9} />,
  fast:     <Zap size={9} />,
  cheapest: <Shield size={9} />,
};

function RouteCard({
  route, token, selected, onSelect,
}: {
  route: BridgeRoute;
  token: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const [stepsOpen, setStepsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onSelect}
      className={`glass-card p-4 cursor-pointer transition-all duration-200 ${
        selected ? "border-primary/50 shadow-lg shadow-primary/10" : "hover:border-primary/25"
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Protocol logo */}
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 p-1"
          style={{ background: `${route.logoColor}20`, border: `1.5px solid ${route.logoColor}40` }}>
          <ProtocolLogo url={route.logo} name={route.protocol} color={route.logoColor} size={26} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-bold text-sm text-foreground">{route.protocol}</span>
            {route.tag && (
              <span className={`flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${TAG_STYLES[route.tag]}`}>
                {TAG_ICONS[route.tag]}
                {route.tag === "best" ? "Best" : route.tag === "fast" ? "Fastest" : "Cheapest"}
              </span>
            )}
            {route.note && (
              <span className="text-[9px] text-muted-foreground italic">{route.note}</span>
            )}
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock size={10} className="text-primary/70" />
              {route.estimatedTime}
            </span>
            <span className="flex items-center gap-1">
              <Info size={10} className="text-primary/70" />
              {route.fee} fee ({route.feeUsd})
            </span>
            <span className="text-muted-foreground/60">Gas ~{route.gasUsd}</span>
          </div>
        </div>

        {/* Output */}
        <div className="text-right shrink-0">
          <div className="font-bold text-sm text-green-400">{route.outputAmount}</div>
          <div className="text-[10px] text-muted-foreground">{token}</div>
        </div>
      </div>

      {/* Steps toggle */}
      <div className="mt-3 pt-2.5 border-t border-border/25">
        <button
          onClick={(e) => { e.stopPropagation(); setStepsOpen(!stepsOpen); }}
          className="text-[10px] text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
        >
          <ArrowRight size={9} className={`transition-transform ${stepsOpen ? "rotate-90" : ""}`} />
          {stepsOpen ? "Hide" : "Show"} route steps
        </button>
        <AnimatePresence>
          {stepsOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              <div className="mt-2 space-y-1.5">
                {route.steps.map((step, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="w-4 h-4 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center text-[9px] font-bold text-primary shrink-0">
                      {i + 1}
                    </div>
                    {step}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {selected && (
        <div className="mt-2 flex justify-end">
          <span className="text-[10px] text-primary font-semibold flex items-center gap-1">
            <Check size={10} /> Selected
          </span>
        </div>
      )}
    </motion.div>
  );
}

// ── Not connected ───────────────────────────────────────────────────────
function NotConnected() {
  const { enableDemo } = useDemoWallet();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6"
    >
      <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-8 glow-primary">
        <ArrowLeftRight className="w-12 h-12 text-primary" />
      </div>
      <h2 className="text-3xl font-bold mb-3">Cross-Chain Bridge</h2>
      <p className="text-muted-foreground text-lg max-w-md mb-8">
        Move any token across 20 chains instantly. Connect your wallet or try demo mode to explore best routes.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <Button onClick={() => window.dispatchEvent(new CustomEvent("q5:openWalletModal"))}
          className="bg-primary text-white hover:bg-primary/90 glow-primary h-11 px-8 rounded-xl">
          Connect Wallet
        </Button>
        <Button onClick={enableDemo} variant="outline"
          className="flex items-center gap-2 border-amber-400/40 text-amber-500 hover:bg-amber-400/10 h-11 px-6 rounded-xl">
          <FlaskConical size={15} /> Try Demo
        </Button>
      </div>
    </motion.div>
  );
}

// ── Main Bridge page ────────────────────────────────────────────────────
export default function BridgePage() {
  const { isConnected } = useWalletState();
  const { isDemoMode } = useDemoWallet();

  const [fromChain, setFromChain] = useState<ChainDef>(CHAINS.find((c) => c.id === "ethereum")!);
  const [toChain,   setToChain]   = useState<ChainDef>(CHAINS.find((c) => c.id === "base")!);
  const [token,     setToken]     = useState(BRIDGE_TOKENS[0]);
  const [amount,    setAmount]    = useState("1.0");
  const [routes,    setRoutes]    = useState<BridgeRoute[]>([]);
  const [loading,   setLoading]   = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<number | null>(null);
  const [bridging,  setBridging]  = useState(false);
  const [done,      setDone]      = useState(false);

  if (!isConnected) return <NotConnected />;

  function swapChains() {
    const tmp = fromChain;
    setFromChain(toChain);
    setToChain(tmp);
    setRoutes([]);
    setSelectedRoute(null);
    setDone(false);
  }

  function findRoutes() {
    if (!amount || parseFloat(amount) <= 0) return;
    setLoading(true);
    setRoutes([]);
    setSelectedRoute(null);
    setDone(false);
    setTimeout(() => {
      const r = buildRoutes(fromChain, toChain, token.symbol, amount);
      setRoutes(r);
      setSelectedRoute(0);
      setLoading(false);
    }, 1400);
  }

  function executeBridge() {
    setBridging(true);
    setTimeout(() => {
      setBridging(false);
      setDone(true);
    }, 2200);
  }

  const sameChain = fromChain.id === toChain.id;
  const hasAmount = amount && parseFloat(amount) > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto pt-10 pb-20 px-6"
    >
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-gradient mb-1">Bridge</h1>
          <p className="text-muted-foreground text-sm">Best routes across 20 chains — aggregated in real time</p>
        </div>
        {isDemoMode && (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 border border-amber-400/30 rounded-full px-3 py-1.5 bg-amber-400/5 w-fit">
            <FlaskConical size={12} /> Demo Mode
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: bridge form */}
        <div className="lg:col-span-3 space-y-4">
          {/* Chain selectors */}
          <div className="glass-card p-5">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
              <ChainPicker label="From" selected={fromChain} onSelect={(c) => { setFromChain(c); setRoutes([]); setSelectedRoute(null); setDone(false); }} exclude={toChain.id} />

              <div className="flex justify-center sm:pb-0 pb-2">
                <button
                  onClick={swapChains}
                  className="w-10 h-10 rounded-xl border border-primary/20 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/10 transition-all hover:rotate-180 duration-300"
                  title="Swap chains"
                >
                  <ArrowLeftRight size={16} />
                </button>
              </div>

              <ChainPicker label="To" selected={toChain} onSelect={(c) => { setToChain(c); setRoutes([]); setSelectedRoute(null); setDone(false); }} exclude={fromChain.id} />
            </div>

            {sameChain && (
              <div className="flex items-center gap-2 mt-3 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20 text-xs text-amber-500">
                <AlertCircle size={12} /> Source and destination chains must be different.
              </div>
            )}
          </div>

          {/* Token + amount */}
          <div className="glass-card p-5">
            <p className="text-xs text-muted-foreground font-semibold mb-3 uppercase tracking-wider">You send</p>
            <div className="flex gap-3 items-center">
              <TokenPicker selected={token} onSelect={(t) => { setToken(t); setRoutes([]); setSelectedRoute(null); setDone(false); }} />
              <div className="flex-1 relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => { setAmount(e.target.value); setRoutes([]); setSelectedRoute(null); setDone(false); }}
                  placeholder="0.00"
                  min="0"
                  className="w-full px-4 py-3 rounded-xl border border-primary/20 bg-muted/30 text-xl font-bold text-foreground focus:outline-none focus:border-primary/60 transition-colors"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                  {["0.1", "0.5", "1.0"].map((v) => (
                    <button key={v} onClick={() => { setAmount(v); setRoutes([]); }} className="text-[10px] px-1.5 py-0.5 rounded border border-primary/20 text-primary hover:bg-primary/10 transition-colors">
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Receiving estimate */}
            {routes.length > 0 && selectedRoute !== null && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 p-3 rounded-xl bg-green-500/5 border border-green-500/15"
              >
                <p className="text-xs text-muted-foreground mb-1">You receive (estimated)</p>
                <p className="text-xl font-black text-green-400">
                  {routes[selectedRoute]?.outputAmount} {token.symbol}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">on {toChain.name}</p>
              </motion.div>
            )}
          </div>

          {/* Find routes / bridge button */}
          {!done ? (
            routes.length === 0 ? (
              <Button
                onClick={findRoutes}
                disabled={loading || sameChain || !hasAmount}
                className="w-full h-13 text-base font-bold bg-primary text-white hover:bg-primary/90 glow-primary rounded-xl disabled:opacity-50"
                size="lg"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" /> Finding best routes…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Zap size={16} /> Find Best Routes
                  </span>
                )}
              </Button>
            ) : (
              <Button
                onClick={executeBridge}
                disabled={bridging || selectedRoute === null}
                className="w-full h-13 text-base font-bold bg-primary text-white hover:bg-primary/90 glow-primary rounded-xl"
                size="lg"
              >
                {bridging ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" /> Bridging…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <ArrowLeftRight size={16} /> Bridge via {routes[selectedRoute!]?.protocol}
                  </span>
                )}
              </Button>
            )
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-5 border-green-500/30 bg-green-500/5 flex flex-col items-center text-center gap-2"
            >
              <div className="w-12 h-12 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center">
                <Check size={22} className="text-green-500" />
              </div>
              <p className="font-bold text-foreground">Bridge Initiated!</p>
              <p className="text-sm text-muted-foreground">
                {amount} {token.symbol} is being transferred from {fromChain.name} → {toChain.name}.<br />
                Estimated arrival: {routes[selectedRoute ?? 0]?.estimatedTime}.
              </p>
              {isDemoMode && (
                <p className="text-xs text-amber-500/70">Demo mode — no real transaction submitted.</p>
              )}
              <a href="https://sepolia.basescan.org" target="_blank" rel="noopener noreferrer"
                className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
                <ExternalLink size={11} /> Track on explorer
              </a>
              <Button size="sm" variant="outline" onClick={() => { setRoutes([]); setSelectedRoute(null); setDone(false); }}
                className="mt-2 border-primary/20 text-muted-foreground hover:text-primary text-xs">
                New Bridge
              </Button>
            </motion.div>
          )}

          {/* Routes list */}
          {routes.length > 0 && !done && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
                {routes.length} routes found — select one
              </p>
              {routes.map((route, i) => (
                <RouteCard
                  key={route.protocol}
                  route={route}
                  token={token.symbol}
                  selected={selectedRoute === i}
                  onSelect={() => setSelectedRoute(i)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div className="lg:col-span-2 space-y-4">
          {/* Bridge summary */}
          <div className="glass-card p-5">
            <h3 className="font-bold text-sm text-foreground mb-4">Transfer Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/30">
                <ChainLogo chain={fromChain} size={24} />
                <div className="flex-1">
                  <div className="text-xs text-muted-foreground">From</div>
                  <div className="text-sm font-bold text-foreground">{fromChain.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono text-foreground">{hasAmount ? amount : "—"} {token.symbol}</div>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-0.5 h-3 bg-primary/30 rounded-full" />
                  <ArrowLeftRight size={12} className="text-primary/60 rotate-90" />
                  <div className="w-0.5 h-3 bg-primary/30 rounded-full" />
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/30">
                <ChainLogo chain={toChain} size={24} />
                <div className="flex-1">
                  <div className="text-xs text-muted-foreground">To</div>
                  <div className="text-sm font-bold text-foreground">{toChain.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono text-green-400">
                    {routes.length > 0 && selectedRoute !== null ? routes[selectedRoute].outputAmount : "—"} {token.symbol}
                  </div>
                </div>
              </div>

              {routes.length > 0 && selectedRoute !== null && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 pt-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Protocol</span>
                    <span className="font-semibold text-foreground">{routes[selectedRoute].protocol}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Bridge fee</span>
                    <span className="font-semibold text-foreground">{routes[selectedRoute].fee} ({routes[selectedRoute].feeUsd})</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Gas cost</span>
                    <span className="font-semibold text-foreground">{routes[selectedRoute].gasUsd}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Time</span>
                    <span className="font-semibold text-foreground">{routes[selectedRoute].estimatedTime}</span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Protocol info */}
          <div className="glass-card p-4">
            <h3 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
              <Wallet size={13} className="text-primary" /> Supported Protocols
            </h3>
            <div className="space-y-2 text-xs text-muted-foreground">
              {[
                { name: "LI.FI", desc: "Multi-chain aggregator" },
                { name: "Stargate", desc: "Unified liquidity" },
                { name: "Across Protocol", desc: "Intent-based, ultra-cheap" },
                { name: "Hop Protocol", desc: "EVM-to-EVM specialist" },
                { name: "deBridge", desc: "Cross-chain for non-EVM" },
                { name: "Wormhole", desc: "Guardian attestation" },
              ].map((p) => (
                <div key={p.name} className="flex justify-between">
                  <span className="font-medium text-foreground">{p.name}</span>
                  <span className="text-muted-foreground/70">{p.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/15 flex items-start gap-2">
            <AlertCircle size={12} className="text-amber-500 mt-0.5 shrink-0" />
            <p className="text-[10px] text-amber-500/80 leading-relaxed">
              Bridge is in demo mode. Routes shown are simulated. Always verify on-chain before executing real transactions.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
