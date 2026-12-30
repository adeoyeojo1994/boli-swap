import { useState } from "react";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { bsc } from "wagmi/chains";
import { ArrowDownUp, ArrowUpRight, BarChart3, ChevronDown, Flame, Menu, Plus, Wallet, X, LogOut } from "lucide-react";

const navItems = ["Swap", "Liquidity", "Boli Grill", "Boli Farms", "Boli Pad"];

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
      </div>
    );
  }

  const connector = connectors[0];
  return (
    <div className={compact ? "wallet-control compact" : "wallet-control"}>
      <button className="wallet-btn" disabled={!connector || isPending} onClick={() => connector && connect({ connector })}>
        <Wallet size={16} /> {isPending ? "Connecting…" : "Connect Wallet"}
      </button>
      {error && <span className="wallet-error">{error.message}</span>}
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("Swap");
  const [menuOpen, setMenuOpen] = useState(false);
  const [fromAmount, setFromAmount] = useState("0.0");
  const [toAmount, setToAmount] = useState("0.0");
  const { isConnected, chainId } = useAccount();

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
        <div className="section-heading"><div><span className="eyebrow">TRADE SIMPLY</span><h2>{active === "Swap" ? "Swap tokens" : active}</h2><p>Trade across the BNB Chain ecosystem.</p></div><span className="live-pill"><i/> BNB SMART CHAIN</span></div>
        <div className="swap-layout"><div className="swap-card"><div className="card-top"><strong>{active === "Swap" ? "Exchange" : active + " preview"}</strong><span className="settings">Slippage: 0.5%</span></div><div className="token-box"><div className="token-label">You pay</div><div className="token-row"><input value={fromAmount} onChange={e => setFromAmount(e.target.value)} inputMode="decimal"/><button className="token-select" type="button"><span className="token-icon">BNB</span> BNB <ChevronDown size={16}/></button></div><small>Balance: {isConnected && chainId === bsc.id ? "Live balance integration pending" : "Connect wallet"}</small></div><button className="switch-btn" onClick={() => {setFromAmount(toAmount);setToAmount(fromAmount)}}><ArrowDownUp size={17}/></button><div className="token-box"><div className="token-label">You receive</div><div className="token-row"><input value={toAmount} onChange={e => setToAmount(e.target.value)} inputMode="decimal"/><button className="token-select" type="button"><span className="token-icon boli">B</span> Select token <ChevronDown size={16}/></button></div><small>Choose from the supported token list once connected.</small></div><div className="swap-connect"><WalletControl/></div><p className="notice">Wallet connection uses your browser wallet on BNB Chain. Token discovery, quotes and live swap routing are not enabled yet. No transaction will be submitted.</p></div>
        <aside className="side-panel"><div className="side-title"><span className="side-icon"><BarChart3 size={18}/></span><div><strong>Boli ecosystem</strong><small>One culture. Many opportunities.</small></div></div>{[{name:"Boli Liquidity",desc:"Provide liquidity and support markets",icon:"◈"},{name:"Boli Grill",desc:"Explore future staking utilities",icon:"♨"},{name:"Boli Farms",desc:"Discover ecosystem opportunities",icon:"✳"},{name:"Boli Pad",desc:"Explore community launches",icon:"↗"}].map(item=><button className="ecosystem-row" key={item.name} onClick={()=>setActive(item.name)}><span className="eco-symbol">{item.icon}</span><span><strong>{item.name}</strong><small>{item.desc}</small></span><ArrowUpRight size={16}/></button>)}<div className="coming-soon"><span><Plus size={14}/> MORE IN DEVELOPMENT</span><p>Quests, Street Grillers and Boli Heat Map are on the roadmap.</p></div></aside></div>
      </section>
      <footer><span>© 2026 BOLI SWAP</span><span>BUILT ON BNB CHAIN · COMMUNITY POWERED</span><span>EARLY PREVIEW</span></footer>
    </main>
  );
}
