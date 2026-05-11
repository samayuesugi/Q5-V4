import { useEffect } from "react";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, LineChart, Line, Tooltip } from "recharts";
import {
  TrendingUp, Award, Vote, Wallet, FlaskConical,
  ArrowDownLeft, ArrowUpRight, Clock, CheckCircle2, XCircle, Loader2,
  Coins,
} from "lucide-react";
import { TokenLogo } from "@/components/TokenLogo";
import { useTheme } from "@/lib/theme";
import { useWalletState } from "@/lib/demoWallet";
import { useDemoWallet } from "@/lib/demoWallet";
import { useAccount, useBalance } from "wagmi";
import { USDC_ADDRESS } from "@/lib/contracts";

const chartData = [
  { day: 1, value: 1000 },
  { day: 2, value: 1020 },
  { day: 3, value: 1015 },
  { day: 4, value: 1040 },
  { day: 5, value: 1030 },
  { day: 6, value: 1080 },
  { day: 7, value: 1100 },
  { day: 8, value: 1090 },
  { day: 9, value: 1150 },
  { day: 10, value: 1180 },
];

type TxStatus = "confirmed" | "pending" | "failed";

const mockTransactions: {
  id: string;
  type: "Deposit" | "Withdrawal" | "Yield";
  asset: string;
  amount: string;
  usdValue: string;
  status: TxStatus;
  time: string;
  hash: string;
}[] = [
  {
    id: "1",
    type: "Deposit",
    asset: "USDC",
    amount: "5,000 USDC",
    usdValue: "$5,000.00",
    status: "confirmed",
    time: "2 hours ago",
    hash: "0xabc...1234",
  },
  {
    id: "2",
    type: "Deposit",
    asset: "WETH",
    amount: "1.5 WETH",
    usdValue: "$4,890.00",
    status: "confirmed",
    time: "1 day ago",
    hash: "0xdef...5678",
  },
  {
    id: "3",
    type: "Yield",
    asset: "USDC",
    amount: "+23.14 USDC",
    usdValue: "+$23.14",
    status: "confirmed",
    time: "1 day ago",
    hash: "0x111...aaaa",
  },
  {
    id: "4",
    type: "Withdrawal",
    asset: "USDC",
    amount: "500 USDC",
    usdValue: "$500.00",
    status: "pending",
    time: "3 min ago",
    hash: "0x222...bbbb",
  },
  {
    id: "5",
    type: "Deposit",
    asset: "cbBTC",
    amount: "0.05 cbBTC",
    usdValue: "$4,750.00",
    status: "failed",
    time: "3 days ago",
    hash: "0x333...cccc",
  },
];

function StatusBadge({ status }: { status: TxStatus }) {
  if (status === "confirmed")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 border border-green-500/20">
        <CheckCircle2 size={10} /> Confirmed
      </span>
    );
  if (status === "pending")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
        <Loader2 size={10} className="animate-spin" /> Pending
      </span>
    );
  return (
    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
      <XCircle size={10} /> Failed
    </span>
  );
}

function TxTypeIcon({ type }: { type: string }) {
  if (type === "Deposit")
    return (
      <div className="w-9 h-9 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center shrink-0">
        <ArrowDownLeft size={15} className="text-green-500" />
      </div>
    );
  if (type === "Withdrawal")
    return (
      <div className="w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
        <ArrowUpRight size={15} className="text-orange-500" />
      </div>
    );
  return (
    <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
      <TrendingUp size={15} className="text-primary" />
    </div>
  );
}

function ChartTooltip({ active, payload, label }: any) {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-4 py-3 text-sm shadow-xl">
        <p className="text-muted-foreground mb-1">Day {label}</p>
        <p className="font-bold text-foreground">${payload[0].value.toLocaleString()}</p>
      </div>
    );
  }
  return null;
}

function NotConnected() {
  const { enableDemo } = useDemoWallet();

  useEffect(() => {
    const t = setTimeout(() => {
      window.dispatchEvent(new CustomEvent("q5:openWalletModal"));
    }, 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6"
    >
      <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-8 glow-primary">
        <Wallet className="w-12 h-12 text-primary" />
      </div>
      <h2 className="text-3xl font-bold mb-3 text-foreground">Connect Your Wallet</h2>
      <p className="text-muted-foreground text-lg max-w-md mb-8">
        Connect your wallet to view your Q5 Portfolio — your on-chain positions, asset balances, loyalty tier, and Q5 token holdings.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <p className="text-sm text-muted-foreground/60">Use the Connect Wallet button in the top right</p>
        <span className="text-muted-foreground/40 hidden sm:inline">or</span>
        <Button
          onClick={enableDemo}
          variant="outline"
          className="flex items-center gap-2 border-amber-400/40 text-amber-500 hover:bg-amber-400/10 hover:border-amber-400/70 px-6 h-11 rounded-xl"
        >
          <FlaskConical size={16} />
          Try Demo Wallet
        </Button>
      </div>
      <p className="text-xs text-muted-foreground/40 mt-4">Demo mode is read-only — no real funds involved.</p>
    </motion.div>
  );
}

export default function Portfolio() {
  useTheme();
  const { isConnected } = useWalletState();
  const { isDemoMode, demoAddress } = useDemoWallet();
  const { address, isConnected: wagmiConnected } = useAccount();
  const effectiveAddress = isDemoMode ? demoAddress : address;

  const { data: ethBalanceData } = useBalance({
    address: wagmiConnected ? (effectiveAddress as `0x${string}`) : undefined,
  });
  const { data: usdcBalanceData } = useBalance({
    address: wagmiConnected ? (effectiveAddress as `0x${string}`) : undefined,
    token: USDC_ADDRESS,
  });

  if (!isConnected) return <NotConnected />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto pt-10 pb-20 px-6"
    >
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-gradient mb-2">Portfolio</h1>
        <p className="text-muted-foreground">Your on-chain positions, performance, and tier status.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Position Overview */}
          <div className="glass-card p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="text-primary h-6 w-6" /> Position Overview
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-muted/50 p-6 rounded-xl border border-primary/20">
                <div className="text-sm text-muted-foreground mb-2">Total Deposited</div>
                <div className="text-3xl font-bold text-foreground">$0.00</div>
              </div>
              <div className="bg-muted/50 p-6 rounded-xl border border-primary/20">
                <div className="text-sm text-muted-foreground mb-2">Current Value</div>
                <div className="text-3xl font-bold text-foreground">$0.00</div>
              </div>
              <div className="bg-muted/50 p-6 rounded-xl border border-primary/20">
                <div className="text-sm text-muted-foreground mb-2">All-Time Growth</div>
                <div className="text-3xl font-bold text-green-500">
                  +$0.00 <span className="text-lg">(0%)</span>
                </div>
              </div>
            </div>

            <div className="h-64 w-full mt-8 bg-muted/30 rounded-xl p-4 border border-border/30 relative">
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <span className="text-muted-foreground/50 text-sm font-medium">No deposits yet</span>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <Tooltip content={<ChartTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#7C6FA0"
                    strokeWidth={3}
                    dot={false}
                    strokeDasharray="4 4"
                    strokeOpacity={0.3}
                    activeDot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Wallet Balances */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-foreground">
              <Coins className="text-primary h-5 w-5" /> Wallet Balances
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 border border-primary/15">
                <div className="w-10 h-10 rounded-xl bg-[#627EEA]/15 border border-[#627EEA]/30 flex items-center justify-center shrink-0 p-1.5">
                  <TokenLogo symbol="ETH" size={28} />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">ETH</div>
                  <div className="font-bold text-foreground font-mono">
                    {isDemoMode
                      ? "2.4180"
                      : ethBalanceData
                      ? parseFloat(ethBalanceData.formatted).toFixed(4)
                      : "—"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 border border-primary/15">
                <div className="w-10 h-10 rounded-xl bg-[#2775CA]/15 border border-[#2775CA]/30 flex items-center justify-center shrink-0 p-1.5">
                  <TokenLogo symbol="USDC" size={28} />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">USDC</div>
                  <div className="font-bold text-foreground font-mono">
                    {isDemoMode
                      ? "4,500.00"
                      : usdcBalanceData
                      ? parseFloat(usdcBalanceData.formatted).toFixed(2)
                      : "—"}
                  </div>
                </div>
              </div>
            </div>
            {isDemoMode && (
              <p className="text-xs text-amber-500/70 mt-3 flex items-center gap-1">
                <FlaskConical size={11} /> Demo balances — not real funds
              </p>
            )}
            {!isDemoMode && !wagmiConnected && (
              <p className="text-xs text-muted-foreground/50 mt-3">Connect a real wallet to see live balances.</p>
            )}
          </div>

          {/* Transaction History */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold mb-5 flex items-center gap-2 text-foreground">
              <Clock className="text-primary h-5 w-5" /> Transaction History
            </h3>

            {isDemoMode ? (
              <div className="space-y-3">
                {mockTransactions.map((tx) => (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 border border-border/40 hover:border-primary/20 transition-colors"
                  >
                    <TxTypeIcon type={tx.type} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-foreground">{tx.type}</span>
                        <StatusBadge status={tx.status} />
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">{tx.time}</span>
                        <span className="text-xs text-muted-foreground/40">·</span>
                        <a
                          href={`https://sepolia.basescan.org/tx/${tx.hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-primary/70 hover:text-primary transition-colors"
                        >
                          {tx.hash}
                        </a>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-semibold text-sm text-foreground">{tx.amount}</div>
                      <div className="text-xs text-muted-foreground">{tx.usdValue}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-32 border border-dashed border-primary/20 rounded-xl text-muted-foreground gap-2">
                <Clock size={22} className="opacity-40" />
                <span className="text-sm">No transactions yet</span>
              </div>
            )}
          </div>

          {/* Fees + Active Strategies */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold mb-4 text-foreground">Performance Fee</h3>
              <div className="flex justify-between items-center p-4 bg-muted/50 rounded-xl mb-4 border border-primary/10">
                <span className="text-muted-foreground">Current Rate</span>
                <span className="font-bold text-green-500">15%</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-muted/50 rounded-xl border border-primary/10">
                <span className="text-muted-foreground">Est. Fee on Withdrawal</span>
                <span className="font-bold text-foreground">$0.00</span>
              </div>
              <p className="text-xs text-muted-foreground mt-4 text-center">
                Fees are only applied to profits above your high-water mark.
              </p>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-lg font-bold mb-4 text-foreground">Active Strategies</h3>
              <div className="flex flex-col items-center justify-center h-32 border border-dashed border-primary/20 rounded-xl text-muted-foreground">
                No active strategies.
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Loyalty Tier */}
          <div className="glass-card p-8 border-secondary/30 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-foreground">
              <Award className="text-secondary h-6 w-6" /> Loyalty Tier
            </h3>
            <div className="flex justify-between items-end mb-2">
              <div className="text-2xl font-bold text-foreground">Stage 1</div>
              <div className="text-sm font-medium text-secondary bg-secondary/20 px-3 py-1 rounded-full border border-secondary/30">
                New Member
              </div>
            </div>
            <Progress value={10} className="h-3 mb-6" />
            <div className="space-y-3">
              <div className="flex justify-between text-sm p-2 rounded-lg bg-primary/20 border border-primary/30">
                <span className="font-medium text-foreground">Stage 1 (0-6mo)</span>
                <span className="text-primary font-bold">15% Fee</span>
              </div>
              <div className="flex justify-between text-sm p-2 rounded-lg opacity-50">
                <span className="text-foreground">Stage 2 (6-12mo)</span>
                <span className="text-foreground">12% Fee</span>
              </div>
              <div className="flex justify-between text-sm p-2 rounded-lg opacity-50">
                <span className="text-foreground">Stage 3 (1-2yr)</span>
                <span className="text-foreground">10% Fee</span>
              </div>
              <div className="flex justify-between text-sm p-2 rounded-lg opacity-50">
                <span className="text-foreground">Stage 4 (2yr+)</span>
                <span className="text-foreground">8% Fee</span>
              </div>
            </div>
          </div>

          {/* Q5 Token */}
          <div className="glass-card p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-foreground">
              <Vote className="text-primary h-6 w-6" /> Q5 Token
            </h3>
            <div className="space-y-6">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Your Balance</div>
                <div className="text-3xl font-bold text-foreground">
                  0 <span className="text-lg text-primary">Q5</span>
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Voting Power</div>
                <div className="text-2xl font-bold text-foreground">
                  0 <span className="text-base font-normal text-muted-foreground">votes</span>
                </div>
              </div>
              <div className="pt-4 border-t border-border/30">
                <div className="text-sm text-muted-foreground mb-2">Governance Status</div>
                <div className="inline-block px-3 py-1 bg-muted/60 border border-primary/30 rounded-full text-sm font-medium text-foreground">
                  Active Voter
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
