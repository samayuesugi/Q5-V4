import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Scale, Users, CheckCircle2, XCircle, Clock, TrendingUp, Coins,
  ShieldCheck, Wallet, FlaskConical, Plus, AlertTriangle,
} from "lucide-react";
import { useWalletState, useDemoWallet } from "@/lib/demoWallet";
import { toast } from "sonner";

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
        Connect your wallet to participate in Q5 governance — vote on proposals and help shape the protocol's future.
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

type ProposalStatus = "ACTIVE" | "PASSED" | "FAILED";

interface Proposal {
  id: string;
  title: string;
  desc: string;
  forVotes: number;
  againstVotes: number;
  endsIn: string;
  status: ProposalStatus;
  category: string;
}

const initialProposals: Proposal[] = [
  {
    id: "Q5IP-14",
    title: "Adjust Performance Fee to 12%",
    desc: "Proposal to reduce the baseline performance fee from 15% to 12% for all Stage 1 users to increase competitiveness against newer protocols while maintaining protocol sustainability.",
    forVotes: 2400000,
    againstVotes: 450000,
    endsIn: "2 days, 4 hours",
    status: "ACTIVE",
    category: "Economics",
  },
  {
    id: "Q5IP-15",
    title: "Add cbBTC as Supported Asset",
    desc: "Integrating Coinbase Wrapped BTC (cbBTC) as a primary deposit asset for the Correlation & Decoupling strategy, opening up native BTC liquidity on Base.",
    forVotes: 4100000,
    againstVotes: 12000,
    endsIn: "4 days, 12 hours",
    status: "ACTIVE",
    category: "Protocol",
  },
  {
    id: "Q5IP-13",
    title: "Guardian Term Extended to 9 Months",
    desc: "Extend the guardian election cycle from 6 months to 9 months to improve operational continuity and reduce governance overhead.",
    forVotes: 1800000,
    againstVotes: 900000,
    endsIn: "Ended",
    status: "PASSED",
    category: "Governance",
  },
];

const guardians = [
  { addr: "0x7F...3B92", label: "G1", votes: "1.2M" },
  { addr: "0x1A...8C44", label: "G2", votes: "980K" },
  { addr: "0x9D...2F11", label: "G3", votes: "840K" },
  { addr: "0x4C...E7A8", label: "G4", votes: "770K" },
  { addr: "0x22...5D6F", label: "G5", votes: "620K" },
];

function VoteBar({ forVotes, againstVotes }: { forVotes: number; againstVotes: number }) {
  const total = forVotes + againstVotes;
  const forPct = total === 0 ? 50 : Math.round((forVotes / total) * 100);
  const againstPct = 100 - forPct;
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-semibold">
        <span className="flex items-center gap-1.5 text-emerald-500">
          <CheckCircle2 size={12} /> For — {(forVotes / 1e6).toFixed(1)}M Q5 ({forPct}%)
        </span>
        <span className="flex items-center gap-1.5 text-rose-500">
          {againstPct}% — {(againstVotes / 1e3).toFixed(0)}K Q5 <XCircle size={12} />
        </span>
      </div>
      <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-muted">
        <div
          className="h-full rounded-l-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-700"
          style={{ width: `${forPct}%` }}
        />
        <div
          className="h-full rounded-r-full bg-gradient-to-r from-rose-400 to-rose-500 transition-all duration-700"
          style={{ width: `${againstPct}%` }}
        />
      </div>
    </div>
  );
}

function CategoryBadge({ cat }: { cat: string }) {
  const styles: Record<string, string> = {
    Economics: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    Protocol: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    Governance: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    Risk: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    Strategy: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  };
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${styles[cat] ?? "bg-muted text-muted-foreground border-border"}`}>
      {cat}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "ACTIVE") return (
    <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" /> ACTIVE
    </span>
  );
  if (status === "PASSED") return (
    <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
      <ShieldCheck size={11} /> PASSED
    </span>
  );
  return (
    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-muted text-muted-foreground border border-border">
      {status}
    </span>
  );
}

const CATEGORIES = ["Economics", "Protocol", "Governance", "Risk", "Strategy"];
const VOTING_PERIODS = ["3 days", "5 days", "7 days", "14 days"];

function CreateProposalModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (proposal: Proposal) => void;
}) {
  const { isDemoMode } = useDemoWallet();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Protocol");
  const [votingPeriod, setVotingPeriod] = useState("7 days");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSubmitting(false);
    const newProposal: Proposal = {
      id: `Q5IP-${16 + Math.floor(Math.random() * 10)}`,
      title: title.trim(),
      desc: description.trim(),
      forVotes: 0,
      againstVotes: 0,
      endsIn: votingPeriod,
      status: "ACTIVE",
      category,
    };
    onSubmit(newProposal);
    toast.success("Proposal submitted!", {
      description: `${newProposal.id}: "${newProposal.title}" is now live for voting.`,
    });
    setTitle("");
    setDescription("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg glass-card border-primary/20">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <Plus size={18} className="text-primary" /> Create Proposal
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            Submit a new governance proposal for Q5 token holders to vote on.
          </DialogDescription>
        </DialogHeader>

        {isDemoMode && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/8 border border-amber-500/20 text-xs text-amber-500">
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <span>You are in Demo Mode. Proposals are simulated — no on-chain transaction will be made.</span>
          </div>
        )}

        <div className="space-y-4 mt-1">
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Proposal Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Reduce Stage 1 fee to 12%"
              className="border-primary/30 focus:border-primary/60 h-11"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your proposal in detail. Include motivation, technical specification, and expected impact..."
              rows={4}
              className="w-full px-3 py-2.5 rounded-lg border border-primary/30 focus:border-primary/60 bg-background text-foreground text-sm resize-none outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Category</label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${
                      category === c
                        ? "bg-primary text-white border-primary"
                        : "border-primary/30 text-muted-foreground hover:border-primary/60 hover:text-foreground"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Voting Period</label>
              <div className="flex flex-col gap-1.5">
                {VOTING_PERIODS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setVotingPeriod(p)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition-colors text-left ${
                      votingPeriod === p
                        ? "bg-primary text-white border-primary"
                        : "border-primary/30 text-muted-foreground hover:border-primary/60 hover:text-foreground"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-muted/40 border border-border/40 text-xs text-muted-foreground">
            Requires minimum <span className="font-semibold text-foreground">100 Q5</span> tokens to submit a proposal.
            Quorum threshold is <span className="font-semibold text-foreground">4%</span> of circulating supply.
          </div>

          <div className="flex gap-3 pt-1">
            <Button variant="outline" onClick={onClose} className="flex-1 border-primary/30 text-muted-foreground">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-primary text-white glow-primary"
            >
              {submitting ? "Submitting..." : "Submit Proposal"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Governance() {
  const { isConnected } = useWalletState();
  const [voted, setVoted] = useState<Record<string, "for" | "against">>({});
  const [proposals, setProposals] = useState<Proposal[]>(initialProposals);
  const [createOpen, setCreateOpen] = useState(false);

  if (!isConnected) return <NotConnected />;

  const handleVote = (id: string, direction: "for" | "against") => {
    if (voted[id]) return;
    setVoted((v) => ({ ...v, [id]: direction }));
    const proposal = proposals.find((p) => p.id === id);
    toast.success(`Vote cast ${direction === "for" ? "For" : "Against"}`, {
      description: `Your vote on "${proposal?.title}" has been recorded on-chain.`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto pt-10 pb-20 px-4 md:px-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-gradient mb-1">Governance</h1>
          <p className="text-muted-foreground">Shape the future of Q5 Protocol. Your voice matters.</p>
        </div>
        <Button
          className="bg-primary text-white hover:bg-primary/90 glow-primary h-11 px-6 rounded-xl self-start md:self-auto gap-2"
          onClick={() => setCreateOpen(true)}
        >
          <Plus size={16} /> Create Proposal
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Total Proposals", value: String(proposals.length + 14), icon: <Scale size={16} className="text-primary" /> },
          { label: "Proposals Passed", value: "11", icon: <ShieldCheck size={16} className="text-emerald-500" /> },
          { label: "Active Voters", value: "2,840", icon: <Users size={16} className="text-secondary" /> },
          { label: "Quorum Threshold", value: "4%", icon: <TrendingUp size={16} className="text-amber-500" /> },
        ].map((s) => (
          <div key={s.label} className="glass-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">{s.icon}{s.label}</div>
            <div className="text-2xl font-black text-foreground">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Proposals */}
        <div className="lg:col-span-2 space-y-5">
          <h2 className="text-xl font-bold flex items-center gap-2 text-foreground">
            <Scale className="text-primary h-5 w-5" /> Active Proposals
          </h2>

          {proposals.map((p) => {
            const myVote = voted[p.id];
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card overflow-hidden"
              >
                <div className={`h-1 w-full ${p.status === "ACTIVE" ? "bg-gradient-to-r from-primary to-secondary" : "bg-gradient-to-r from-primary/40 to-secondary/40"}`} />
                <div className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-primary">{p.id}</span>
                      <CategoryBadge cat={p.category} />
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{p.title}</h3>
                  <p className="text-muted-foreground text-sm mb-5 leading-relaxed line-clamp-2">{p.desc}</p>
                  <VoteBar forVotes={p.forVotes} againstVotes={p.againstVotes} />
                  {p.status === "ACTIVE" && (
                    <div className="flex flex-col sm:flex-row gap-3 mt-5">
                      <Button
                        onClick={() => handleVote(p.id, "for")}
                        disabled={!!myVote}
                        className={`flex-1 h-11 rounded-xl font-semibold transition-all ${
                          myVote === "for"
                            ? "bg-emerald-500 text-white border-emerald-500 shadow-[0_0_16px_rgba(16,185,129,0.35)]"
                            : "bg-emerald-500/8 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20"
                        }`}
                      >
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        {myVote === "for" ? "✓ Voted For" : "Vote For"}
                      </Button>
                      <Button
                        onClick={() => handleVote(p.id, "against")}
                        disabled={!!myVote}
                        className={`flex-1 h-11 rounded-xl font-semibold transition-all ${
                          myVote === "against"
                            ? "bg-rose-500 text-white border-rose-500 shadow-[0_0_16px_rgba(239,68,68,0.35)]"
                            : "bg-rose-500/8 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/20"
                        }`}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        {myVote === "against" ? "✓ Voted Against" : "Vote Against"}
                      </Button>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-4">
                    <Clock size={11} />
                    {p.status === "ACTIVE" ? `Ends in ${p.endsIn}` : p.endsIn}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Guardians */}
          <div className="glass-card p-6">
            <h3 className="text-base font-bold mb-5 flex items-center gap-2 text-foreground">
              <Users className="text-secondary h-4 w-4" /> Current Guardians
            </h3>
            <div className="flex items-center gap-4 mb-5 p-4 rounded-xl bg-secondary/5 border border-secondary/15">
              <div className="relative w-16 h-16 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="5" />
                  <circle cx="32" cy="32" r="28" fill="none" stroke="#6B7A3A" strokeWidth="5"
                    strokeDasharray="176" strokeDashoffset="44" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-black text-foreground leading-none">45</span>
                  <span className="text-[9px] text-muted-foreground leading-none mt-0.5">days</span>
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">Term Remaining</div>
                <div className="text-xs text-muted-foreground">Current term: 6 months</div>
                <div className="text-xs text-secondary font-medium mt-1">75% complete</div>
              </div>
            </div>
            <div className="space-y-2">
              {guardians.map((g, i) => (
                <div key={i} className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary/30 to-primary/30 flex items-center justify-center text-xs font-black text-secondary border border-secondary/30">
                      {g.label}
                    </div>
                    <span className="font-mono text-sm text-foreground">{g.addr}</span>
                  </div>
                  <span className="text-xs text-muted-foreground font-medium">{g.votes}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Token Stats */}
          <div className="glass-card p-6">
            <h3 className="text-base font-bold mb-5 flex items-center gap-2 text-foreground">
              <Coins className="text-primary h-4 w-4" /> Q5 Token Stats
            </h3>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-primary/8 dark:bg-primary/10 border border-primary/20">
                <div className="text-xs text-primary font-semibold mb-1">Your Voting Power</div>
                <div className="text-2xl font-black text-foreground">
                  0 <span className="text-sm font-normal text-muted-foreground">votes</span>
                </div>
              </div>
              {[
                { label: "Total Supply", value: "100M Q5", pct: 100, color: "bg-primary" },
                { label: "Circulating", value: "25M Q5", pct: 25, color: "bg-secondary" },
                { label: "Staked", value: "8.4M Q5", pct: 8.4, color: "bg-emerald-500" },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-semibold text-foreground">{row.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full ${row.color} transition-all duration-700`} style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <CreateProposalModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={(p) => setProposals((prev) => [p, ...prev])}
      />
    </motion.div>
  );
}
