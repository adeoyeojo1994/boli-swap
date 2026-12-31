import { useEffect, useMemo, useState } from "react";
import { useAccount, useBalance, useReadContract, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { bsc } from "wagmi/chains";
import { ArrowDownUp, ArrowUpRight, BarChart3, Check, ChevronDown, ExternalLink, Flame, Menu, Plus, Search, Wallet, X, LogOut } from "lucide-react";
import { formatUnits, parseUnits } from "viem";
import type { Address } from "viem";

type Token = {
  symbol: string;
  name: string;
  address?: Address;
  decimals: number;
  native?: boolean;
  description: string;
};

const tokens: Token[] = [
  { symbol: "BNB", name: "BNB", decimals: 18, native: true, description: "Native BNB Chain asset" },
  { symbol: "WBNB", name: "Wrapped BNB", address: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", decimals: 18, description: "Wrapped BNB" },
  { symbol: "USDT", name: "Tether USD (Binance-Peg)", address: "0x55d398326f99059fF775485246999027B3197955", decimals: 18, description: "Binance-Peg BSC-USD" },
  { symbol: "USDC", name: "USD Coin (Binance-Peg)", address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", decimals: 18, description: "Binance-Peg USDC" },
];

const navItems = ["Swap", "Liquidity", "Boli Grill", "Boli Farms", "Boli Pad"];

const erc20BalanceAbi = [{
  type: "function",
  name: "balanceOf",
  stateMutability: "view",
  inputs: [{ name: "account", type: "address" }],
  outputs: [{ name: "", type: "uint256" }],
}] as const;

function WalletControl({ compact = false }: { compact?: boolean }) {
  const { address, isConnected, chainId } = useAccount();
  const { connectors, connect, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();

  if (isConnected && address) {
    return (
      <div className={compact ? "wallet-control compact" : "wallet-control"}>
        {chainId !== bsc.id ? (
          <button className="wallet-btn" onClick={() => switchChain({ chainId: bsc.id })} disabled={isSwitching}>
            {isSwitching ? "Switching…" : "Switch to BNB Chain"}
          </button>
        ) : (
          <button className="wallet-btn connected-wallet" onClick={() => disconnect()}>
            <span className="wallet-dot" /> {address.slice(0, 6)}…{address.slice(-4)} <LogOut size={14} />
          </button>
        )}
        {chainId !== bsc.id && <span className="wallet-error">Switch networks to use Boli Swap.</span>}
      </div>
    );
  }

  const walletConnectConnector = connectors.find((connector) => connector.id === "walletConnect");
  const injectedConnector = connectors.find((connector) => connector.id.startsWith("injected"));
  return (
    <div className={compact ? "wallet-control compact" : "wallet-control"}>
      {walletConnectConnector && (
        <button className="wallet-btn" disabled={isPending} onClick={() => connect({ connector: walletConnectConnector })}>
          <Wallet size={16} /> {isPending ? "Connecting…" : "Connect Wallet"}
        </button>
      )}
      {injectedConnector && (
        <button className="wallet-btn wallet-secondary" disabled={isPending} onClick={() => connect({ connector: injectedConnector })}>
          Browser wallet
        </button>
      )}
      {!walletConnectConnector && !injectedConnector && <span className="wallet-error">Wallet connection is not configured.</span>}
      {error && <span className="wallet-error">{error.message}</span>}
    </div>
  );
}

function TokenBalance({ token }: { token: Token }) {
  const { address, chainId } = useAccount();
  const onBsc = chainId === bsc.id;
  const nativeBalance = useBalance({
    address,
    chainId: bsc.id,
    query: {
      enabled: Boolean(address) && onBsc && Boolean(token.native),
      retry: 2,
      retryDelay: 1500,
    },
  });
  const tokenBalance = useReadContract({
    address: token.address,
    abi: erc20BalanceAbi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address) && onBsc && !token.native },
  });

  if (!address) return <span className="token-balance">Connect wallet to view balance</span>;
  if (!onBsc) return <span className="token-balance">Switch to BNB Chain for balance</span>;
  const activeQuery = token.native ? nativeBalance : tokenBalance;
  if (activeQuery.isLoading) return <span className="token-balance">Fetching {token.symbol} balance…</span>;
  if (activeQuery.isError) {
    const message = activeQuery.error instanceof Error ? activeQuery.error.message : "The BNB Chain RPC did not respond.";
    return (
      <span className="token-balance balance-error">
        Balance unavailable: {message.slice(0, 110)}{" "}
        <button type="button" className="balance-retry" onClick={() => activeQuery.refetch()}>Retry</button>
      </span>
    );
  }
  const raw = token.native ? nativeBalance.data?.value : tokenBalance.data;
  const decimals = token.native ? nativeBalance.data?.decimals : token.decimals;
  const formatted = raw !== undefined && decimals !== undefined
    ? Number(formatUnits(raw, decimals)).toLocaleString(undefined, { maximumFractionDigits: 5 })
    : "—";
  return <span className="token-balance">Balance: {formatted} {token.symbol}</span>;
}

function TokenPicker({ selected, onSelect, onClose }: { selected: Token; onSelect: (token: Token) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => tokens.filter(token =>
    [token.symbol, token.name, token.address ?? ""].some(value => value.toLowerCase().includes(query.toLowerCase().trim()))
  ), [query]);

  return (
    <div className="picker-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="token-picker" role="dialog" aria-modal="true" aria-label="Choose a token">
        <div className="picker-heading"><div><strong>Select a token</strong><small>Curated assets on BNB Smart Chain</small></div><button className="picker-close" onClick={onClose} aria-label="Close token picker"><X size={19}/></button></div>
        <label className="token-search"><Search size={17}/><input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, symbol or contract"/></label>
        <div className="picker-network"><span className="network-dot"/> BNB Smart Chain · Chain ID 56</div>
        <div className="token-options">
          {filtered.map(token => <button className="token-option" key={token.symbol} onClick={() => {onSelect(token);onClose();}}>
            <span className={"token-avatar " + token.symbol.toLowerCase()}>{token.symbol === "BNB" ? "◆" : token.symbol.slice(0, 1)}</span>
            <span className="token-option-main"><strong>{token.symbol}</strong><small>{token.name}</small>{token.address && <small className="contract-address">{token.address}</small>}</span>
            {selected.symbol === token.symbol && <Check size={17} className="selected-check"/>}
          </button>)}
          {filtered.length === 0 && <div className="empty-tokens">No asset in the curated list matches that search.</div>}
        </div>
        <p className="picker-footnote">Only the assets listed here can be selected in this preview. A listing is not a guarantee of liquidity, price quality or safety. Always check the contract before trading.</p>
      </section>
    </div>
  );
}

function TokenField({ label, token, onChoose, amount, onAmountChange, readOnly = false }: {
  label: string; token: Token; onChoose: () => void; amount: string; onAmountChange?: (value: string) => void; readOnly?: boolean;
}) {
  return (
    <div className="token-box">
      <div className="token-label">{label}</div>
      <div className="token-row">
        <input value={amount} onChange={event => onAmountChange?.(event.target.value)} inputMode="decimal" placeholder="0.0" readOnly={readOnly} aria-label={label + " amount"}/>
        <button className="token-select" type="button" onClick={onChoose}><span className={"token-avatar small " + token.symbol.toLowerCase()}>{token.symbol === "BNB" ? "◆" : token.symbol.slice(0, 1)}</span>{token.symbol}<ChevronDown size={16}/></button>
      </div>
      <div className="token-meta"><TokenBalance token={token}/>{token.address && <a href={"https://bscscan.com/token/" + token.address} target="_blank" rel="noreferrer">Contract <ExternalLink size={11}/></a>}</div>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("Swap");
  const [menuOpen, setMenuOpen] = useState(false);
  const [fromAmount, setFromAmount] = useState("");
  const [fromToken, setFromToken] = useState(tokens[0]);
  const [toToken, setToToken] = useState(tokens[2]);
  const [picker, setPicker] = useState<"from" | "to" | null>(null);
  const [quote, setQuote] = useState<{ output: string; impact: string | null; route: string; fetchedAt: number } | null>(null);
  const [quoteStatus, setQuoteStatus] = useState<"idle" | "loading" | "ready" | "empty" | "error">("idle");
  const [quoteError, setQuoteError] = useState("");
  const { isConnected, chainId } = useAccount();
  const wrongNetwork = isConnected && chainId !== bsc.id;
  const validAmount = fromAmount.trim() !== "" && Number.isFinite(Number(fromAmount)) && Number(fromAmount) > 0;

  useEffect(() => {
    setQuote(null);
    setQuoteError("");
    if (!validAmount || fromToken.symbol === toToken.symbol || wrongNetwork) {
      setQuoteStatus("idle");
      return;
    }
    let cancelled = false;
    const controller = new AbortController();
    setQuoteStatus("loading");
    const timer = window.setTimeout(async () => {
      try {
        const amount = parseUnits(fromAmount, fromToken.decimals).toString();
        const params = new URLSearchParams({
          tokenInAddress: fromToken.native ? "BNB" : fromToken.address!,
          tokenInChainId: String(bsc.id),
          tokenOutAddress: toToken.native ? "BNB" : toToken.address!,
          tokenOutChainId: String(bsc.id),
          amount,
          type: "exactIn",
          maxHops: "3",
          maxSplits: "4",
        });
        const response = await fetch(`https://router.pancakeswap.finance/v0/quote?${params.toString()}`, { signal: controller.signal, headers: { accept: "application/json" } });
        if (!response.ok) throw new Error(`Quote service returned ${response.status}.`);
        const data = await response.json();
        const trade = data?.trade ?? data?.data?.trade ?? data;
        const rawOutput = trade?.outputAmount ?? trade?.amountOut ?? data?.outputAmount;
        if (!rawOutput) {
          if (!cancelled) { setQuoteStatus("empty"); setQuoteError("No route or available liquidity was found for this pair and amount."); }
          return;
        }
        const output = typeof rawOutput === "object" ? String(rawOutput.quotient ?? rawOutput.amount ?? "") : String(rawOutput);
        const outputFormatted = /^\d+$/.test(output) ? formatUnits(BigInt(output), toToken.decimals) : output;
        const impactValue = trade?.priceImpact ?? trade?.priceImpactPct ?? data?.priceImpact;
        const impact = impactValue === undefined || impactValue === null ? null : String(impactValue);
        const routeItems = trade?.routes ?? data?.routes ?? [];
        const route = Array.isArray(routeItems) && routeItems.length
          ? routeItems.map((item: any) => String(item?.type ?? item?.protocol ?? "Pool route")).join(" + ")
          : "PancakeSwap Smart Router";
        if (!cancelled) {
          setQuote({ output: Number(outputFormatted).toLocaleString(undefined, { maximumFractionDigits: 8 }), impact, route, fetchedAt: Date.now() });
          setQuoteStatus("ready");
        }
      } catch (error) {
        if (cancelled || (error instanceof Error && error.name === "AbortError")) return;
        setQuoteStatus("error");
        setQuoteError(error instanceof Error ? error.message : "Unable to retrieve a live quote.");
      }
    }, 650);
    return () => { cancelled = true; controller.abort(); window.clearTimeout(timer); };
  }, [fromAmount, fromToken, toToken, validAmount, wrongNetwork]);

  const selectToken = (token: Token) => {
    if (picker === "from") {
      if (token.symbol === toToken.symbol) setToToken(fromToken);
      setFromToken(token);
    } else if (picker === "to") {
      if (token.symbol === fromToken.symbol) setFromToken(toToken);
      setToToken(token);
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">B</span><span>BOLI<span className="brand-accent">SWAP</span><small>COMMUNITY-POWERED DEFI</small></span></a>
        <nav className="desktop-nav">{navItems.map(item => <button key={item} className={active === item ? "nav-link active" : "nav-link"} onClick={() => setActive(item)}>{item}</button>)}</nav>
        <div className="top-actions"><span className="network"><i /> BNB Chain</span><WalletControl/><button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>
      </header>
      {menuOpen && <div className="mobile-menu">{navItems.map(item => <button key={item} onClick={() => {setActive(item);setMenuOpen(false)}}>{item}</button>)}<WalletControl compact /></div>}
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span /> BUILT FOR THE CULTURE. POWERED BY COMMUNITY.</div><h1>Where raw tokens<br/>become <em>real value.</em></h1><p>A new way to swap, grow liquidity and participate in an ecosystem built around shared value.</p><div className="hero-actions"><button className="primary-btn" onClick={() => setActive("Swap")}>Explore Boli Swap <ArrowUpRight size={17}/></button><button className="text-btn" onClick={() => setActive("Boli Farms")}>Explore the ecosystem <ArrowUpRight size={16}/></button></div></div>
        <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="boli-visual"><div className="plantain">B</div><span className="heat heat-one"/><span className="heat heat-two"/><span className="heat heat-three"/></div><div className="art-label"><Flame size={14}/> THE BOLI MOVEMENT</div></div>
      </section>
      <section className="workspace">
        <div className="section-heading"><div><span className="eyebrow">TRADE SIMPLY</span><h2>{active === "Swap" ? "Swap tokens" : active}</h2><p>Choose assets on BNB Chain and review your wallet balances.</p></div><span className="live-pill"><i/> BNB SMART CHAIN</span></div>
        <div className="swap-layout"><div className="swap-card">
          <div className="card-top"><strong>{active === "Swap" ? "Exchange" : active + " preview"}</strong><span className="settings">Slippage: not configured</span></div>
          <TokenField label="You pay" token={fromToken} onChoose={() => setPicker("from")} amount={fromAmount} onAmountChange={setFromAmount}/>
          <button className="switch-btn" aria-label="Switch selected tokens" onClick={() => {setFromToken(toToken);setToToken(fromToken);}}><ArrowDownUp size={17}/></button>
          <TokenField label="You receive · estimated" token={toToken} onChoose={() => setPicker("to")} amount={quote?.output ?? ""} readOnly/>
          <div className="quote-panel" aria-live="polite">
            {quoteStatus === "idle" && <span>Enter an amount to request a live route quote.</span>}
            {quoteStatus === "loading" && <span className="quote-loading"><i/> Finding the best available route…</span>}
            {quoteStatus === "ready" && quote && <>
              <div className="quote-line"><span>Route</span><strong>{quote.route}</strong></div>
              <div className="quote-line"><span>Price impact</span><strong>{quote.impact === null ? "Not supplied by quote service" : `${quote.impact}%`}</strong></div>
              <div className="quote-line"><span>Network fee</span><strong>Calculated before transaction</strong></div>
              <div className="quote-line"><span>Quote status</span><strong className="quote-live">Live estimate</strong></div>
            </>}
            {(quoteStatus === "empty" || quoteStatus === "error") && <span className="quote-error">{quoteError}</span>}
          </div>
          <button className="connect-wide" disabled><Wallet size={17}/>{!isConnected ? "Connect wallet to continue" : wrongNetwork ? "Switch to BNB Chain" : "Swap execution not enabled"}</button>
          <p className="notice">Live indicative quotes are read-only. Output can change before execution. Network fees and minimum received are not yet verified. No approvals or transactions can be submitted from this preview.</p>
        </div>
        <aside className="side-panel"><div className="side-title"><span className="side-icon"><BarChart3 size={18}/></span><div><strong>Boli ecosystem</strong><small>One culture. Many opportunities.</small></div></div>{[{name:"Boli Liquidity",desc:"Provide liquidity and support markets",icon:"◈"},{name:"Boli Grill",desc:"Explore future staking utilities",icon:"♨"},{name:"Boli Farms",desc:"Discover ecosystem opportunities",icon:"✳"},{name:"Boli Pad",desc:"Explore community launches",icon:"↗"}].map(item=><button className="ecosystem-row" key={item.name} onClick={()=>setActive(item.name)}><span className="eco-symbol">{item.icon}</span><span><strong>{item.name}</strong><small>{item.desc}</small></span><ArrowUpRight size={16}/></button>)}<div className="coming-soon"><span><Plus size={14}/> MORE IN DEVELOPMENT</span><p>Quests, Street Grillers and Boli Heat Map are on the roadmap.</p></div></aside></div>
      </section>
      <footer><span>© 2026 BOLI SWAP</span><span>BUILT ON BNB CHAIN · COMMUNITY POWERED</span><span>EARLY PREVIEW</span></footer>
      {picker && <TokenPicker selected={picker === "from" ? fromToken : toToken} onSelect={selectToken} onClose={() => setPicker(null)}/>}
    </main>
  );
}
