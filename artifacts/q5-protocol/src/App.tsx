import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { Navbar } from "@/components/Navbar";
import Landing from "@/pages/Landing";
import Vault from "@/pages/Vault";
import Portfolio from "@/pages/Portfolio";
import Governance from "@/pages/Governance";
import WalletPage from "@/pages/Wallet";
import BridgePage from "@/pages/Bridge";
import { config } from "@/lib/wagmi";
import { ThemeProvider } from "@/lib/theme";
import { DemoWalletProvider } from "@/lib/demoWallet";

const queryClient = new QueryClient();

const pageVariants = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, y: -10, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } },
};

function Router() {
  const [location] = useLocation();
  return (
    <div className="min-h-screen pt-28">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={location} variants={pageVariants} initial="initial" animate="animate" exit="exit">
          <Switch>
            <Route path="/"           component={Landing} />
            <Route path="/vault"      component={Vault} />
            <Route path="/portfolio"  component={Portfolio} />
            <Route path="/governance" component={Governance} />
            <Route path="/wallet"     component={WalletPage} />
            <Route path="/bridge"     component={BridgePage} />
            <Route component={NotFound} />
          </Switch>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <DemoWalletProvider>
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                <AnimatedBackground />
                <Navbar />
                <Router />
              </WouterRouter>
              <Toaster />
              <SonnerToaster position="bottom-right" richColors />
            </TooltipProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </DemoWalletProvider>
    </ThemeProvider>
  );
}

export default App;
