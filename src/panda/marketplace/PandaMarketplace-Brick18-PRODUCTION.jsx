import { PandaEmbeddedScreenContext } from "@/lib/panda-screen-context";
import { useState, createContext, useContext, lazy, Suspense } from "react";
import { findScreen } from "@/lib/panda-screens";

// ============================================================
// 🧱 BRICK 18 — FULL MARKETPLACE ASSEMBLY (PRODUCTION VERSION)
// 🏗️  Panda Finance — Module 2: Panda Marketplace
// ============================================================
// 📁 FILE STRUCTURE ASSUMED (matches filenames used throughout the build):
// /marketplace/
//   ├── PandaMarketplace-Brick18-FullAssembly.jsx        ← THIS FILE
//   ├── PandaMarketplace-Brick1-Homepage.jsx
//   ├── PandaMarketplace-Brick2-LiveSocial.jsx
//   ├── PandaMarketplace-Brick2B-SellerLiveBroadcaster.jsx
//   ├── PandaMarketplace-Brick3-ProductDetails.jsx
//   ├── PandaMarketplace-Brick4-SellerProfile.jsx
//   ├── PandaMarketplace-Brick4B-SellerProfileEditor.jsx
//   ├── PandaMarketplace-Brick5-SellerCommandCenter.jsx
//   ├── PandaMarketplace-Brick6-Chat.jsx
//   ├── PandaMarketplace-Brick7-BusinessVerification.jsx
//   ├── PandaMarketplace-Brick8-Logistics.jsx
//   ├── PandaMarketplace-Brick8B-SellerOrderManagement.jsx
//   ├── PandaMarketplace-Brick9-Restaurant.jsx
//   ├── PandaMarketplace-Brick9B-RestaurantOwner.jsx
//   ├── PandaMarketplace-Brick10-Hotels.jsx
//   ├── PandaMarketplace-Brick10B-HotelOwner.jsx
//   ├── PandaMarketplace-Brick11-B2B.jsx
//   ├── PandaMarketplace-Brick11B-B2BSupplier.jsx
//   ├── PandaMarketplace-Brick12-AISellerDashboard.jsx
//   ├── PandaMarketplace-Brick13-TrustScoreSystem.jsx
//   ├── PandaMarketplace-Brick14-EscrowSystem.jsx
//   ├── PandaMarketplace-Brick15-SocialCommerce.jsx
//   ├── PandaMarketplace-Brick16-WalletIntegration.jsx
//   └── PandaMarketplace-Brick17-MarketplaceHome.jsx
//
// ⚠️ Every brick file exports `export default function App(...)`.
// Default exports can be renamed freely on import — that's what
// happens below (e.g. `// Screens load only through the shared client-only registry.
const brick = (slug) => lazy(() => {
  const screen = findScreen(slug);
  if (!screen) throw new Error(`Missing marketplace screen: ${slug}`);
  return screen.load();
});
const Homepage = brick("PandaMarketplace-Brick1-Homepage");
const LiveSocialFeed = brick("PandaMarketplace-Brick2-LiveSocial");
const SellerLiveBroadcaster = brick("PandaMarketplace-Brick2B-SellerLiveBroadcaster");
const ProductDetails = brick("PandaMarketplace-Brick3-ProductDetails");
const SellerProfile = brick("PandaMarketplace-Brick4-SellerProfile");
const SellerProfileEditor = brick("PandaMarketplace-Brick4B-SellerProfileEditor");
const SellerCommandCenter = brick("PandaMarketplace-Brick5-SellerCommandCenter");
const MarketplaceChat = brick("PandaMarketplace-Brick6-Chat");
const BusinessVerification = brick("PandaMarketplace-Brick7-BusinessVerification");
const LogisticsTracking = brick("PandaMarketplace-Brick8-Logistics");
const SellerOrderManagement = brick("PandaMarketplace-Brick8B-SellerOrderManagement");
const RestaurantOrdering = brick("PandaMarketplace-Brick9-Restaurant");
const RestaurantOwner = brick("PandaMarketplace-Brick9B-RestaurantOwner");
const HotelReservations = brick("PandaMarketplace-Brick10-Hotels");
const HotelOwner = brick("PandaMarketplace-Brick10B-HotelOwner");
const B2BProcurement = brick("PandaMarketplace-Brick11-B2B");
const B2BSupplier = brick("PandaMarketplace-Brick11B-B2BSupplier");
const AISellerDashboard = brick("PandaMarketplace-Brick12-AISellerDashboard");
const TrustScoreSystem = brick("PandaMarketplace-Brick13-TrustScoreSystem");
const EscrowSystem = brick("PandaMarketplace-Brick14-EscrowSystem");
const SocialCommerce = brick("PandaMarketplace-Brick15-SocialCommerce");
const MarketplaceHome = brick("PandaMarketplace-Brick17-MarketplaceHome");

// ─── Design Tokens ────────────────────────────────────────────
const T = {
  navy: "#0B1F4B", navyMid: "#1A3A6E", navyLight: "#EEF2FF",
  gold: "#C9960A", goldMid: "#F5C842", white: "#FFFFFF",
  bg: "#F4F6FF", border: "#DDE3F5", textMain: "#0B1F4B",
  textMute: "#8A9BC0", green: "#0A7B4B", red: "#C0392B",
  purple: "#6D28D9", shadowLg: "0 20px 60px rgba(11,31,75,0.16)",
};

// ─── SVG Icons ─────────────────────────────────────────────────
const Icon = ({ name, size = 18, color = "currentColor" }) => {
  const s = { stroke: color, strokeWidth: "1.7", fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };
  const icons = {
    home:     <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" {...s}/><polyline points="9 22 9 12 15 12 15 22" {...s}/></>,
    compass:  <><circle cx="12" cy="12" r="10" {...s}/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill={color} stroke="none"/></>,
    plus:     <><line x1="12" y1="5" x2="12" y2="19" stroke={color} strokeWidth="2.2"/><line x1="5" y1="12" x2="19" y2="12" stroke={color} strokeWidth="2.2"/></>,
    message:  <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" {...s}/></>,
    wallet:   <><rect x="2" y="5" width="20" height="14" rx="2" {...s}/><path d="M16 12h.01" stroke={color} strokeWidth="2.5" strokeLinecap="round"/></>,
    user:     <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" {...s}/><circle cx="12" cy="7" r="4" {...s}/></>,
    x:        <><line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth="2"/><line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth="2"/></>,
    sparkle:  <><path d="M12 2L9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5L12 2z" fill={color} stroke="none"/></>,
    barChart: <><line x1="18" y1="20" x2="18" y2="10" {...s}/><line x1="12" y1="20" x2="12" y2="4" {...s}/><line x1="6" y1="20" x2="6" y2="14" {...s}/></>,
    package:  <><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" {...s}/><polyline points="3.27 6.96 12 12.01 20.73 6.96" {...s}/><line x1="12" y1="22.08" x2="12" y2="12" {...s}/></>,
    shield:   <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...s}/></>,
    settings: <><circle cx="12" cy="12" r="3" {...s}/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06-2.83 2.83-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21h-4v-.17a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06-2.83-2.83.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3v-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06L7.04 4.3l.06.06A1.65 1.65 0 0 0 8.92 4.7a1.65 1.65 0 0 0 1-1.51V3h4v.19a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06 2.83 2.83-.06.06A1.65 1.65 0 0 0 19.4 9c.12.36.46.63.85.72H21v4h-.75A1.65 1.65 0 0 0 19.4 15z" {...s}/></>,
    zap:      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill={color} stroke="none"/>,
    award:    <><circle cx="12" cy="8" r="6" {...s}/><path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.11" {...s}/></>,
    chevronRight: <polyline points="9 18 15 12 9 6" {...s}/>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink:0, display:"block" }}>{icons[name] || null}</svg>;
};

// ─── Bottom Nav ───────────────────────────────────────────────
function BottomNav({ activeTab, setActiveTab, msgCount = 0 }) {
  const items = [
    { id:"home",     icon:"home",    label:"Home"     },
    { id:"discover", icon:"compass", label:"Discover" },
    { id:"create",   icon:"plus",    label:""         },
    { id:"messages", icon:"message", label:"Messages", badge:msgCount },
    { id:"order-hub", icon:"package", label:"Orders & Escrow"   },
    { id:"profile",  icon:"user",    label:"Profile"  },
  ];
  return (
    <div className="panda-market-bottom-nav" style={{
      position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)",
      width:"100%", maxWidth:430, background:T.white,
      borderTop:`1px solid ${T.border}`,
      display:"flex", alignItems:"center", justifyContent:"space-around",
      padding:"8px 0 20px", zIndex:200,
      boxShadow:"0 -4px 24px rgba(11,31,75,0.08)",
    }}>
      {items.map(item => {
        const isCenter = item.id === "create";
        const isActive = item.id === activeTab;
        if (isCenter) return (
          <button aria-label="Sell or manage listings" key={item.id} onClick={() => setActiveTab("create")} style={{
            width:52, height:52, borderRadius:"50%",
            background:`linear-gradient(135deg,${T.navy},${T.navyMid})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            boxShadow:`0 6px 20px ${T.navy}55`, cursor:"pointer",
            marginTop:-20, border:`3px solid ${T.white}`,
          }}><Icon name="plus" size={22} color="#fff"/></button>
        );
        return (
          <button type="button" aria-label={item.label} aria-current={isActive ? "page" : undefined} key={item.id} onClick={() => setActiveTab(item.id)} style={{
            background:T.white,
            display:"flex", flexDirection:"column", alignItems:"center",
            gap:3, cursor:"pointer", minWidth:44, padding:"4px 0",
            position:"relative",
          }}>
            <Icon name={item.icon} size={20} color={isActive ? T.navy : T.textMute}/>
            <span style={{ fontSize:10, fontWeight:isActive?800:500,
              color:isActive?T.navy:T.textMute }}>{item.label}</span>
            {isActive && <div style={{ width:4, height:4, borderRadius:"50%", background:T.gold }}/>}
            {item.badge > 0 && (
              <div style={{ position:"absolute", top:0, right:4,
                minWidth:16, height:16, borderRadius:99, background:T.red,
                border:`2px solid ${T.white}`,
                display:"flex", alignItems:"center", justifyContent:"center",
                padding:"0 4px" }}>
                <span style={{ fontSize:8, fontWeight:900, color:"#fff" }}>{item.badge}</span>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
// 🌐 MARKETPLACE CONTEXT — shared state across all bricks
// ============================================================
const MarketplaceContext = createContext(null);
export const useMarketplace = () => useContext(MarketplaceContext);

// ============================================================
// 👤 AUTH SWAP POINT
// 🔌 BACKEND — replace with:
// const { data: { user } } = await supabase.auth.getUser();
// const { data: profile } = await supabase
//   .from('panda_profiles').select('*,sellers(*)').eq('user_id', user.id).single();
// ============================================================
// ============================================================
// 🔔 NOTIFICATIONS SWAP POINT
// 🔌 supabase.channel('notifications')... (Realtime, see Brick 18 notes)
// ============================================================
const MOCK_NOTIFICATIONS = [
  { id:1, type:"order",   title:"New Order!",      body:"Hassan ordered iPhone 15 Pro Max", time:"5m",  read:false },
  { id:2, type:"message", title:"New Message",     body:"Amina: Is this still available?",  time:"12m", read:false },
];

// ============================================================
// 👤 PROFILE & BUSINESS SWITCHER — uses the original assembly layout
// ============================================================
function ProfileScreen({ user, navigate, signedIn, onSignIn, onSignOut, onOpenSeller, profileError, onRetryProfile }) {
  const businesses = [
    { label:"Cloud Duka Command Center", screen:"command",       icon:"barChart", color:T.navy   },
    { label:"Restaurant Management",     screen:"rest-owner",    icon:"package",  color:T.red    },
    { label:"Hotel Management",          screen:"hotel-owner",   icon:"home",     color:T.green  },
    { label:"Wholesale Supplier Hub",    screen:"b2b-supplier",  icon:"wallet",   color:T.gold   },
  ];
  const tools = [
    { label:"AI Seller Dashboard",       screen:"ai-dashboard",  icon:"sparkle",  color:T.purple },
    { label:"Order Management",          screen:"orders",        icon:"package",  color:T.green  },
    { label:"Business Verification",     screen:"verify",        icon:"shield",   color:T.navyMid},
    { label:"Edit Store Profile",        screen:"profile-edit",  icon:"settings", color:T.gold   },
    { label:"Go Live",                   screen:"live-stream",   icon:"zap",      color:T.red    },
    { label:"Trust Score",               screen:"trust",         icon:"award",    color:T.gold   },
  ];
  const renderRow = (item, index, items) => (
    <button key={item.screen} onClick={() => navigate(item.screen)}
      style={{ display:"flex", alignItems:"center", gap:12, width:"100%", textAlign:"left",
        padding:"14px 18px", background:T.white,
        borderRadius:index===0?"18px 18px 0 0":index===items.length-1?"0 0 18px 18px":"0",
        border:`1px solid ${T.border}`, marginTop:index===0?0:-1 }}>
      <span style={{ width:38, height:38, borderRadius:11, flexShrink:0,
        background:`${item.color}14`, display:"flex", alignItems:"center", justifyContent:"center" }}>
        <Icon name={item.icon} size={17} color={item.color}/>
      </span>
      <span style={{ flex:1, fontSize:13, fontWeight:700, color:T.textMain }}>{item.label}</span>
      <Icon name="chevronRight" size={14} color={T.textMute}/>
    </button>
  );
  return (
    <div style={{ background:T.bg, minHeight:"100vh", paddingBottom:110,
      fontFamily:"'Inter','Plus Jakarta Sans','Segoe UI',sans-serif", maxWidth:430, margin:"0 auto" }}>
      <div style={{ background:`linear-gradient(135deg,${T.navy},${T.navyMid})`, padding:"52px 20px 28px" }}>
        <div style={{ display:"flex", gap:14, alignItems:"center" }}>
          <div style={{ width:64, height:64, borderRadius:18, flexShrink:0,
            background:`linear-gradient(135deg,${T.gold}44,${T.gold}88)`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:24, fontWeight:900, color:T.white }}>{user.initials}</div>
          <div>
            <div style={{ fontSize:18, fontWeight:900, color:T.white }}>{user.name}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.65)", marginTop:3 }}>{user.phone}</div>
            <div style={{ fontSize:11, color:T.goldMid, marginTop:8 }}>{signedIn ? (user.pandaId || "Loading your Panda ID…") : "Explore Panda. Sign in when you are ready."}</div>
          </div>
        </div>
      </div>
      <div style={{ padding:"16px 20px 0" }}>
        {profileError && <div role="alert" style={{ color:T.red, paddingBottom:12 }}>{profileError}<button onClick={onRetryProfile} style={{ background:T.white, color:T.navy, padding:8 }}>Retry profile</button></div>}
        <button onClick={signedIn ? onSignOut : onSignIn} style={{ width:"100%", padding:14, borderRadius:12, background:T.navy, color:T.white, fontWeight:800, marginBottom:12 }}>{signedIn ? "Sign out" : "Sign in / Create account"}</button>
        <button onClick={onOpenSeller} style={{ width:"100%", padding:14, borderRadius:12, background:T.white, color:T.navy, fontWeight:800, marginBottom:16 }}>My stores & listings</button>
        <p style={{ fontSize:11, color:T.textMute, lineHeight:1.6, marginBottom:16 }}>The screens below preview business tools with sample data. Orders, bookings, calls and forecasts are not live yet.</p>
        <div style={{ fontSize:11, fontWeight:800, color:T.textMute, textTransform:"uppercase",
          letterSpacing:0.8, margin:"0 0 10px 4px" }}>Switch business space</div>
        {businesses.map((item, index) => renderRow(item, index, businesses))}
        <div style={{ fontSize:11, fontWeight:800, color:T.textMute, textTransform:"uppercase",
          letterSpacing:0.8, margin:"22px 0 10px 4px" }}>Seller tools</div>
        {tools.map((item, index) => renderRow(item, index, tools))}
      </div>
    </div>
  );
}

// ============================================================
// 🧱 MAIN ASSEMBLY — PandaMarketplace
// ============================================================
export default function PandaMarketplace({ catalogData, catalogSearch, onCatalogSearch = () => {}, onOpenSeller = () => {}, currentUser = { name:"Guest", initials:"P", phone:"", sellerName:"Your business" }, signedIn = false, onSignIn = () => {}, onSignOut = () => {}, profileError = "", onRetryProfile = () => {} }) {
  const [notice, setNotice] = useState("");
  const [screen,        setScreen]        = useState({ to:"home", params:{} });
  const [screenHistory, setScreenHistory] = useState([{ to:"home", params:{} }]);
  const [activeTab,     setActiveTab]     = useState("home");
  const user = currentUser;
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [cart,          setCart]          = useState([]);
  const [activeProduct, setActiveProduct] = useState(null);
  const [activeSeller,  setActiveSeller]  = useState(null);
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [activeChatId,  setActiveChatId]  = useState(null);

  // 🧭 NAVIGATE — central navigation function, passed to every brick
  const destinations = ["home", "market-home", "product", "seller", "live", "chat", "track", "restaurant", "hotel", "b2b", "social", "escrow", "trust", "order-hub", "profile", "command", "ai-dashboard", "orders", "verify", "profile-edit", "live-stream", "rest-owner", "hotel-owner", "b2b-supplier"];
  const navigate = (target, params = {}) => {
    const aliases = { wallet:"order-hub", supplier:"b2b-supplier", "ai-coach":"ai-dashboard", search:"market-home" };
    const categoryViews = { restaurant:"restaurant", restaurants:"restaurant", food:"restaurant", hotel:"hotel", hotels:"hotel", b2b:"b2b", wholesale:"b2b" };
    const to = target === "search" ? "market-home" : aliases[target] || (target === "market-home" && categoryViews[params.category]) || target;
    if (!destinations.includes(to)) {
      setNotice("This service is not connected yet. No payment, call, or financial action has occurred.");
      return;
    }
    if (target === "search") onCatalogSearch({ q: params.q || "", category: "" });
    setNotice("");
    setScreenHistory(h => [...h, { to, params }]);
    setScreen({ to, params });
    if (params.product)  setActiveProduct(params.product);
    if (params.sellerId) setActiveSeller(params.sellerId);
    if (params.orderId)  setActiveOrderId(params.orderId);
    if (params.chatId)   setActiveChatId(params.chatId);

    const tabMap = {
      home:"home", "market-home":"discover", discover:"discover",
      live:"discover", social:"discover", restaurant:"discover", hotel:"discover", b2b:"discover",
      chat:"messages", messages:"messages",
      "order-hub":"order-hub", escrow:"order-hub",
      profile:"profile", "profile-edit":"profile", verify:"profile", trust:"profile",
      command:"profile", "ai-dashboard":"profile", orders:"profile",
      "rest-owner":"profile", "hotel-owner":"profile", "b2b-supplier":"profile",
    };
    if (tabMap[to]) setActiveTab(tabMap[to]);
  };

  const goBack = () => {
    const prev = screenHistory[screenHistory.length - 2] || { to:"home", params:{} };
    setScreenHistory(h => h.slice(0, -1));
    setScreen(prev);
    if (prev.params.product) setActiveProduct(prev.params.product);
    if (prev.params.sellerId) setActiveSeller(prev.params.sellerId);
  };

  const handleTabChange = (tab) => {
    if (tab === "create") { onOpenSeller(); return; }
    setActiveTab(tab);
    const tabScreens = {
      home:"home", discover:"market-home",
      messages:"chat", "order-hub":"order-hub",
      profile:"profile",
    };
    if (tabScreens[tab]) navigate(tabScreens[tab]);
  };

  const msgCount = notifications.filter(n => n.type === "message" && !n.read).length;

  const ctxValue = { user, notifications, setNotifications, cart, setCart, navigate, goBack };

  const { to } = screen;

  return (
    <MarketplaceContext.Provider value={ctxValue}>
      <div className="panda-market-shell" style={{ maxWidth:430, margin:"0 auto", minHeight:"100dvh", background:T.bg }}>
        <style>{`
          * { box-sizing:border-box; }
          ::-webkit-scrollbar { display:none; }
          button { font-family:inherit; cursor:pointer; border:none; }
          @media (max-width:767px) {
            .panda-market-shell,
            .panda-market-shell > div,
            .panda-market-bottom-nav { max-width:none !important; }
          }
        `}</style>
        <PandaEmbeddedScreenContext.Provider value={true}>
        <Suspense fallback={<p role="status">Loading marketplace screen…</p>}>

        {/* ══════════════════════════════════════════════════════
            🧭 SCREEN ROUTER — REAL BRICK RENDERING
            Every brick receives exactly the props it was built to
            accept. No brick's internal code needed to change.
        ══════════════════════════════════════════════════════ */}

        {/* ── BUYER SCREENS ── */}
        {!["home", "market-home", "profile", "order-hub"].includes(to) && <p style={{ padding:"10px 20px", background:T.white, color:T.textMute, fontSize:11 }}>Design preview · Sample data. Orders, payments, calls and forecasts are not active.</p>}
        {to === "profile" && <ProfileScreen user={user} navigate={navigate} signedIn={signedIn} onSignIn={onSignIn} onSignOut={onSignOut} onOpenSeller={onOpenSeller} profileError={profileError} onRetryProfile={onRetryProfile}/>}

        {to === "home" && (
          <><p style={{ padding:"10px 20px", background:T.white, color:T.textMute, fontSize:11 }}>Design preview · Sample highlights below. Discover shows published seller listings.</p><Homepage
            user={user}
            onProductPress={(p) => navigate("product", { product:p })}
            onSellerPress={(id) => navigate("seller", { sellerId:id })}
            onLivePress={() => navigate("live")}
            onCategoryPress={(cat) => navigate("market-home", { category:cat })}
            onSearchSubmit={(q) => navigate("search", { q })}
            onAIChat={() => navigate("ai-coach")}
            onSeeAllLive={() => navigate("live")}
            onSeeAllTrending={() => navigate("market-home")}
            onSeeAllSellers={() => navigate("market-home")}
            onNotifications={() => navigate("notifications")}
          /></>
        )}

        {to === "market-home" && (
          <MarketplaceHome
            catalogData={catalogData} catalogSearch={catalogSearch} onCatalogSearch={onCatalogSearch}
            currentUser={user}
            onProductPress={(p) => navigate("product", { product:p })}
            onSellerPress={(id) => navigate("seller", { sellerId:id })}
            onCategoryPress={(cat) => onCatalogSearch({ category:cat })}
            onSearch={() => navigate("search")}
            onNotifications={() => navigate("notifications")}
          />
        )}

        {to === "product" && (
          <ProductDetails
            product={activeProduct}
            onSellerPress={() => navigate("seller", { sellerId: activeSeller })}
            onChatSeller={() => navigate("chat")}
            onBack={goBack}
          />
        )}

        {to === "seller" && (
          <SellerProfile
            sellerId={activeSeller}
            onProductPress={(p) => navigate("product", { product:p })}
            onChatSeller={() => navigate("chat")}
            onBack={goBack}
          />
        )}

        {to === "live" && (
          <LiveSocialFeed
            currentUser={user}
            onProductPress={(p) => navigate("product", { product:p })}
            onSellerPress={(id) => navigate("seller", { sellerId:id })}
            onBack={goBack}
          />
        )}

        {to === "chat" && (
          <MarketplaceChat
            currentUser={user}
            chatId={activeChatId}
            onProductPress={(p) => navigate("product", { product:p })}
            onBack={goBack}
          />
        )}

        {to === "track" && (
          <LogisticsTracking
            orderId={activeOrderId}
            onChatSeller={() => navigate("chat")}
            onBack={goBack}
          />
        )}

        {to === "restaurant" && (
          <RestaurantOrdering
            currentUser={user}
            onTrackOrder={(id) => navigate("track", { orderId:id })}
            onBack={goBack}
          />
        )}

        {to === "hotel" && (
          <HotelReservations
            currentUser={user}
            onChatHotel={() => navigate("chat")}
            onBack={goBack}
          />
        )}

        {to === "b2b" && (
          <B2BProcurement
            currentUser={user}
            onSupplierPress={(id) => navigate("supplier", { sellerId:id })}
            onBack={goBack}
          />
        )}

        {to === "social" && (
          <SocialCommerce
            currentUser={user}
            onProductPress={(p) => navigate("product", { product:p })}
            onSellerPress={(id) => navigate("seller", { sellerId:id })}
            onComment={() => navigate("chat")}
            onBack={goBack}
          />
        )}

        {to === "escrow" && (
          <><p role="status" style={{ padding:12, color:T.navy, background:T.white }}>Escrow demonstration only. No funds are held or released.</p><EscrowSystem
            currentUser={user}
            onChatParty={() => navigate("chat")}
            onTrackOrder={(id) => navigate("track", { orderId:id })}
            onBack={goBack}
          /></>
        )}

        {to === "trust" && (
          <TrustScoreSystem

            onVerification={() => navigate("verify")}
            onShare={() => setNotice("Sharing is not connected yet.")}
            onBack={goBack}
          />
        )}

        {to === "order-hub" && (
          <div style={{ minHeight:"100dvh", padding:"52px 20px 120px", background:T.bg, color:T.navy }}>
            <h1 style={{ fontSize:24, fontWeight:900 }}>Orders & Escrow</h1>
            <p style={{ marginTop:18, fontSize:14, lineHeight:1.7 }}>Your purchases and protected trades will appear here when ordering is connected.</p>
            <p style={{ marginTop:12, fontSize:12, color:T.textMute }}>PandaBill escrow will be connected in the final development stage. Payments are not active. Panda does not provide a wallet balance here.</p>
            {!signedIn && <button onClick={onSignIn} style={{ marginTop:24, background:T.navy, color:T.white, padding:14, borderRadius:12 }}>Sign in / Create account</button>}
          </div>
        )}

        {/* ── SELLER SCREENS ── */}
        {to === "command" && (
          <SellerCommandCenter
            seller={{ id:user.sellerId, name:user.sellerName }}
            onAnalytics={() => navigate("ai-dashboard")}
            onAddProduct={onOpenSeller}
            onAllOrders={() => navigate("orders")}
            onOrderPress={(id) => navigate("track", { orderId:id })}
            onLiveStream={() => navigate("live-stream")}
            onAIAssistant={() => navigate("ai-dashboard")}
            onSettings={() => navigate("profile-edit")}
            onPromotions={() => navigate("social")}
            onCoupons={() => navigate("unavailable")}
            onCapital={() => navigate("unavailable")}
            onSavings={() => navigate("unavailable")}
            onLoans={() => navigate("unavailable")}
            onWithdraw={() => navigate("withdraw")}
            onSendMoney={() => navigate("unavailable")}
            onAddMoney={() => navigate("topup")}
            onBack={goBack}
          />
        )}

        {to === "ai-dashboard" && (
          <AISellerDashboard
            onProductPress={(p) => navigate("product", { product:p })}
            onGoLive={() => navigate("live-stream")}
            onCreatePost={() => navigate("social")}
            onViewOrders={() => navigate("orders")}
            onBack={goBack}
          />
        )}

        {to === "orders" && (
          <SellerOrderManagement
            onChatBuyer={(id) => navigate("chat", { chatId:id })}
            onCallBuyer={() => setNotice("Audio calling is not connected yet.")}
            onTrackOrder={(id) => navigate("track", { orderId:id })}
            onViewAnalytics={() => navigate("ai-dashboard")}
            onWithdraw={() => navigate("withdraw")}
            onBack={goBack}
          />
        )}

        {to === "verify" && (
          <BusinessVerification
            currentUser={user}
            onBack={goBack}
          />
        )}

        {to === "profile-edit" && (
          <SellerProfileEditor
            onPreview={() => navigate("seller", { sellerId:user.sellerId })}
            onBack={goBack}
          />
        )}

        {to === "live-stream" && (
          <SellerLiveBroadcaster
            seller={{ id:user.sellerId, name:user.sellerName }}
            onEndStream={() => navigate("ai-dashboard")}
            onBack={goBack}
          />
        )}

        {to === "rest-owner" && (
          <RestaurantOwner
            currentUser={user}
            onViewAnalytics={() => navigate("ai-dashboard")}
            onBack={goBack}
          />
        )}

        {to === "hotel-owner" && (
          <HotelOwner
            currentUser={user}
            onWithdraw={() => navigate("withdraw")}
            onBack={goBack}
          />
        )}

        {to === "b2b-supplier" && (
          <B2BSupplier
            currentUser={user}
            onChatBuyer={() => navigate("chat")}
            onBack={goBack}
          />
        )}

        </Suspense>
        </PandaEmbeddedScreenContext.Provider>
        {notice && (
          <button role="status" onClick={() => setNotice("")} style={{ position:"fixed", bottom:96,
            left:"50%", transform:"translateX(-50%)", width:"calc(100% - 32px)", maxWidth:398,
            zIndex:300, padding:"12px 16px", borderRadius:14, background:T.navy, color:T.white,
            boxShadow:T.shadowLg, fontSize:12, lineHeight:1.5, textAlign:"left" }}>{notice}</button>
        )}
        {/* ── BOTTOM NAV ── */}
        <BottomNav activeTab={activeTab} setActiveTab={handleTabChange} msgCount={msgCount}/>
      </div>
    </MarketplaceContext.Provider>
  );
}
