import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Bell,
  Bot,
  Box,
  ChevronRight,
  Cpu,
  Download,
  Gamepad2,
  Gauge,
  Gem,
  Globe2,
  HardDrive,
  Headphones,
  Home,
  Layers3,
  Library,
  MemoryStick,
  MessageSquare,
  MonitorCog,
  MousePointer2,
  Music2,
  Palette,
  Play,
  Plus,
  Radio,
  Rocket,
  Search,
  Settings,
  Shield,
  Sparkles,
  Star,
  SunMoon,
  Terminal,
  Timer,
  ToggleRight,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import logo from "@/assets/logo.png";
import {
  createMinecraftLaunchPlan,
  detectJavaInstallations,
  launchMinecraft,
  type JavaInstallation,
  type LaunchOverlayState,
  type LauncherProfile,
  type LoaderType,
} from "@/lib/launcher";

type PageId =
  | "dashboard"
  | "play"
  | "profiles"
  | "mods"
  | "performance"
  | "cosmetics"
  | "settings"
  | "news"
  | "drp"
  | "assistant";

type NavItem = { id: PageId; label: string; icon: typeof Home; accent: string };
type TrailPoint = { id: number; x: number; y: number };
type ModCard = {
  name: string;
  category: string;
  loader: LoaderType;
  version: string;
  downloads: string;
  description: string;
  enabled: boolean;
  progress: number;
};
type Cosmetic = { name: string; type: string; rarity: string };
type NewsItem = { title: string; date: string; tag: string; body: string };

const navigation: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home, accent: "from-violet-500 to-blue-500" },
  { id: "play", label: "Play", icon: Play, accent: "from-fuchsia-500 to-violet-500" },
  { id: "profiles", label: "Profiles", icon: Library, accent: "from-blue-500 to-cyan-400" },
  { id: "mods", label: "Mods", icon: Box, accent: "from-purple-500 to-pink-500" },
  { id: "performance", label: "Performance", icon: Gauge, accent: "from-cyan-400 to-blue-500" },
  { id: "cosmetics", label: "Cosmetics", icon: Gem, accent: "from-pink-500 to-purple-500" },
  { id: "settings", label: "Settings", icon: Settings, accent: "from-slate-400 to-violet-500" },
  { id: "news", label: "News", icon: Globe2, accent: "from-blue-400 to-indigo-500" },
  { id: "drp", label: "DRP", icon: Radio, accent: "from-indigo-500 to-violet-500" },
  { id: "assistant", label: "AI Assistant", icon: Bot, accent: "from-violet-400 to-sky-400" },
];

const startupStatuses = ["Loading assets...", "Initializing launcher...", "Checking Java...", "Connecting services...", "Ready."];
const versions = ["1.21.4", "1.21.1", "1.20.6", "1.20.4", "1.19.4", "1.8.9"];
const loaderTypes: LoaderType[] = ["Vanilla", "Fabric", "Forge"];

const profiles: LauncherProfile[] = [
  {
    id: "eclipse-pvp",
    name: "Eclipse PvP",
    version: "1.8.9",
    loader: "Forge",
    description: "Low latency competitive profile with PvP visual tuning.",
    favorite: true,
    icon: "☾",
    ramGb: 4,
    jvmArgs: "-XX:+UseG1GC -XX:+UnlockExperimentalVMOptions",
  },
  {
    id: "fabric-modern",
    name: "Fabric Modern",
    version: "1.21.4",
    loader: "Fabric",
    description: "Modern Fabric setup with Sodium, Iris and quality-of-life mods.",
    favorite: true,
    icon: "✦",
    ramGb: 6,
    jvmArgs: "-XX:+UseZGC",
  },
  {
    id: "vanilla-survival",
    name: "Vanilla Survival",
    version: "1.20.6",
    loader: "Vanilla",
    description: "Clean vanilla experience for realms and survival servers.",
    favorite: false,
    icon: "◆",
    ramGb: 3,
    jvmArgs: "-XX:+UseG1GC",
  },
];

const mods: ModCard[] = [
  { name: "Sodium", category: "Optimization", loader: "Fabric", version: "1.21.4", downloads: "41.2M", description: "Modern rendering engine with huge FPS gains.", enabled: true, progress: 100 },
  { name: "Iris Shaders", category: "Visuals", loader: "Fabric", version: "1.21.4", downloads: "28.8M", description: "Shader pipeline with smooth compatibility checks.", enabled: true, progress: 100 },
  { name: "Keystrokes", category: "PvP HUD", loader: "Forge", version: "1.8.9", downloads: "9.7M", description: "Animated input overlay tuned for competitive clips.", enabled: false, progress: 62 },
  { name: "Replay Mod", category: "Recording", loader: "Fabric", version: "1.20.6", downloads: "17.4M", description: "Cinematic match review tools with timeline capture.", enabled: true, progress: 100 },
];

const cosmetics: Cosmetic[] = [
  { name: "Umbra Wings", type: "Wings", rarity: "Mythic" },
  { name: "Event Horizon Cape", type: "Animated Cape", rarity: "Legendary" },
  { name: "Void Particles", type: "Particles", rarity: "Epic" },
  { name: "Chroma Slash", type: "Emote", rarity: "Rare" },
];

const news: NewsItem[] = [
  { title: "Eclipse Client visual overhaul", date: "Today", tag: "Update", body: "New animated dashboard, profile library, premium launch flow and glowing PvP-first theme." },
  { title: "Fabric and Forge compatibility lanes", date: "This week", tag: "Launcher", body: "Profiles now track loader type, Minecraft version, JVM presets and launch arguments together." },
  { title: "Discord Rich Presence states", date: "Soon", tag: "DRP", body: "Dynamic timestamps, version display, server details and profile-aware activity are now modeled." },
];

const performanceStats = [
  { label: "FPS", value: 287, max: 360, icon: Gauge },
  { label: "RAM", value: 4.2, max: 8, icon: MemoryStick },
  { label: "CPU", value: 31, max: 100, icon: Cpu },
  { label: "Disk IO", value: 18, max: 100, icon: HardDrive },
];

const achievements = ["First Launch", "PvP Warmup", "Shader Ready", "Mod Curator", "Night Owl Theme", "Optimization Pro"];
const statusPanels = [
  { label: "Current profile", value: "Eclipse PvP", icon: Gamepad2, detail: "Forge 1.8.9" },
  { label: "DRP state", value: "In Launcher", icon: Radio, detail: "Dynamic timestamp active" },
  { label: "Optimization", value: "PvP+", icon: Zap, detail: "G1GC + low latency" },
  { label: "Session", value: "02h 14m", icon: Timer, detail: "Tracked locally" },
];
const cn = (...classes: Array<string | false | undefined>) => classes.filter(Boolean).join(" ");

const EclipseClient = () => {
  const [activePage, setActivePage] = useState<PageId>("dashboard");
  const [startupComplete, setStartupComplete] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(profiles[0]);
  const [selectedVersion, setSelectedVersion] = useState(selectedProfile.version);
  const [selectedLoader, setSelectedLoader] = useState<LoaderType>(selectedProfile.loader);
  const [ramGb, setRamGb] = useState(selectedProfile.ramGb);
  const [customArgs, setCustomArgs] = useState(selectedProfile.jvmArgs);
  const [javaInstallations, setJavaInstallations] = useState<JavaInstallation[]>([]);
  const [launchState, setLaunchState] = useState<LaunchOverlayState | null>(null);

  useEffect(() => {
    detectJavaInstallations().then(setJavaInstallations).catch(() => setJavaInstallations([]));
  }, []);

  useEffect(() => {
    setSelectedVersion(selectedProfile.version);
    setSelectedLoader(selectedProfile.loader);
    setRamGb(selectedProfile.ramGb);
    setCustomArgs(selectedProfile.jvmArgs);
  }, [selectedProfile]);

  const launchPlan = useMemo(
    () => createMinecraftLaunchPlan({ profile: selectedProfile, minecraftVersion: selectedVersion, loader: selectedLoader, ramGb, customJvmArgs: customArgs, javaPath: javaInstallations[0]?.path }),
    [customArgs, javaInstallations, ramGb, selectedLoader, selectedProfile, selectedVersion],
  );

  const onLaunch = async () => {
    setActivePage("play");
    setLaunchState({ status: "Preparing Eclipse runtime", progress: 12, logs: ["Profile locked"] });
    const steps = ["Resolving Minecraft version manifest", "Checking Java runtime", "Applying Fabric/Forge compatibility", "Mounting mods and cosmetics", "Composing JVM launch command", "Starting Minecraft"];
    for (const [index, step] of steps.entries()) {
      await new Promise((resolve) => window.setTimeout(resolve, 380));
      setLaunchState((current) => ({ status: step, progress: 18 + index * 13, logs: [...(current?.logs ?? []), step] }));
    }
    const result = await launchMinecraft(launchPlan);
    setLaunchState((current) => ({ status: result.launched ? "Minecraft launch handed to runtime" : "Launch plan ready", progress: 100, logs: [...(current?.logs ?? []), result.message, launchPlan.commandPreview] }));
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05050b] text-slate-100">
      <AuroraBackground />
      <MouseTrail />
      <ClickRipples />
      <AnimatePresence>{!startupComplete && <StartupSequence onComplete={() => setStartupComplete(true)} />}</AnimatePresence>
      <div className="relative z-10 flex min-h-screen">
        <Sidebar activePage={activePage} onNavigate={setActivePage} />
        <main className="flex-1 overflow-hidden">
          <TopBar activePage={activePage} selectedProfile={selectedProfile.name} onLaunch={onLaunch} />
          <div className="h-[calc(100vh-88px)] overflow-y-auto px-5 pb-8 pr-4 lg:px-8 smooth-scroll">
            <AnimatePresence mode="wait">
              <motion.div key={activePage} initial={{ opacity: 0, y: 18, filter: "blur(12px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -18, filter: "blur(12px)" }} transition={{ duration: 0.35, ease: "easeOut" }}>
                {activePage === "dashboard" && <DashboardPage selectedProfile={selectedProfile} onNavigate={setActivePage} onLaunch={onLaunch} />}
                {activePage === "play" && <PlayPage selectedProfile={selectedProfile} selectedVersion={selectedVersion} selectedLoader={selectedLoader} ramGb={ramGb} customArgs={customArgs} javaInstallations={javaInstallations} launchState={launchState} launchPlanPreview={launchPlan.commandPreview} onVersionChange={setSelectedVersion} onLoaderChange={setSelectedLoader} onRamChange={setRamGb} onArgsChange={setCustomArgs} onLaunch={onLaunch} onCloseOverlay={() => setLaunchState(null)} />}
                {activePage === "profiles" && <ProfilesPage selectedProfile={selectedProfile} onSelectProfile={setSelectedProfile} />}
                {activePage === "mods" && <ModsPage />}
                {activePage === "performance" && <PerformancePage ramGb={ramGb} onRamChange={setRamGb} />}
                {activePage === "cosmetics" && <CosmeticsPage />}
                {activePage === "settings" && <SettingsPage />}
                {activePage === "news" && <NewsPage />}
                {activePage === "drp" && <DiscordPage selectedProfile={selectedProfile} selectedVersion={selectedVersion} />}
                {activePage === "assistant" && <AssistantPage />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};

const StartupSequence = ({ onComplete }: { onComplete: () => void }) => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const interval = window.setInterval(() => {
      setStep((current) => {
        if (current >= startupStatuses.length - 1) {
          window.clearInterval(interval);
          window.setTimeout(onComplete, 650);
          return current;
        }
        return current + 1;
      });
    }, 760);
    return () => window.clearInterval(interval);
  }, [onComplete]);
  const progress = ((step + 1) / startupStatuses.length) * 100;
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#03030a]" exit={{ opacity: 0, scale: 1.04, filter: "blur(18px)" }} transition={{ duration: 0.8 }}>
      <AuroraBackground dense />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.18),transparent_38%)]" />
      <motion.div initial={{ opacity: 0, y: 30, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="relative z-10 w-[min(90vw,560px)] rounded-[2rem] border border-white/10 bg-white/[0.04] p-10 text-center shadow-[0_0_120px_rgba(99,102,241,0.22)] backdrop-blur-2xl">
        <motion.div className="mx-auto mb-8 grid h-36 w-36 place-items-center rounded-full border border-violet-300/20 bg-gradient-to-br from-violet-500/20 via-blue-500/10 to-transparent shadow-[0_0_80px_rgba(124,58,237,0.45)]" animate={{ rotate: 360, scale: [1, 1.04, 1] }} transition={{ rotate: { duration: 14, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity } }}>
          <img src={logo} alt="Eclipse Client" className="h-28 w-28 rounded-full object-contain eclipse-logo" />
        </motion.div>
        <p className="font-display text-xs uppercase tracking-[0.65em] text-violet-200/70">Eclipse Client</p>
        <h1 className="mt-3 font-display text-4xl font-black text-white text-glow-purple">Initializing</h1>
        <div className="mt-9 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-blue-400 shadow-[0_0_25px_rgba(147,51,234,0.9)]" animate={{ width: `${progress}%` }} transition={{ duration: 0.55, ease: "easeOut" }} /></div>
        <AnimatePresence mode="wait"><motion.p key={startupStatuses[step]} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-5 text-sm text-blue-100/80">{startupStatuses[step]}</motion.p></AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

const AuroraBackground = ({ dense = false }: { dense?: boolean }) => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(88,28,135,0.38),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(37,99,235,0.28),transparent_30%),linear-gradient(135deg,#03030a,#090916_45%,#050510)]" />
    <div className="absolute -left-32 top-20 h-80 w-80 animate-orbit rounded-full bg-violet-600/25 blur-3xl" />
    <div className="absolute right-0 top-1/3 h-96 w-96 animate-orbit-reverse rounded-full bg-blue-600/20 blur-3xl" />
    <div className="absolute bottom-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-fuchsia-500/15 blur-3xl" />
    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:64px_64px] opacity-45" />
    {Array.from({ length: dense ? 80 : 42 }).map((_, index) => <span key={index} className="absolute h-1 w-1 rounded-full bg-blue-100/40 particle" style={{ left: `${(index * 37) % 100}%`, top: `${(index * 53) % 100}%`, animationDelay: `${(index % 9) * 0.45}s`, animationDuration: `${6 + (index % 7)}s` }} />)}
  </div>
);

const MouseTrail = () => {
  const [points, setPoints] = useState<TrailPoint[]>([]);
  useEffect(() => {
    const onMove = (event: MouseEvent) => setPoints((current) => [{ id: Date.now(), x: event.clientX, y: event.clientY }, ...current].slice(0, 18));
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return <div className="pointer-events-none fixed inset-0 z-40">{points.map((point, index) => <motion.span key={point.id + index} className="absolute h-3 w-3 rounded-full bg-violet-300/55 blur-[1px]" style={{ left: point.x, top: point.y }} initial={{ opacity: 0.55, scale: 1 }} animate={{ opacity: 0, scale: 0 }} transition={{ duration: 0.75 }} />)}</div>;
};

const ClickRipples = () => {
  const [ripples, setRipples] = useState<TrailPoint[]>([]);
  useEffect(() => {
    const onClick = (event: MouseEvent) => setRipples((current) => [...current, { id: Date.now(), x: event.clientX, y: event.clientY }].slice(-8));
    window.addEventListener("pointerdown", onClick);
    return () => window.removeEventListener("pointerdown", onClick);
  }, []);
  return <div className="pointer-events-none fixed inset-0 z-40">{ripples.map((ripple) => <motion.span key={ripple.id} className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-300/70" style={{ left: ripple.x, top: ripple.y }} initial={{ opacity: 0.8, scale: 0.3 }} animate={{ opacity: 0, scale: 7 }} transition={{ duration: 0.7, ease: "easeOut" }} />)}</div>;
};

const Sidebar = ({ activePage, onNavigate }: { activePage: PageId; onNavigate: (page: PageId) => void }) => (
  <aside className="relative z-20 hidden w-[280px] shrink-0 border-r border-white/10 bg-black/25 p-4 backdrop-blur-2xl lg:block">
    <div className="mb-8 flex items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.04] p-3 shadow-[0_0_60px_rgba(79,70,229,0.12)]">
      <img src={logo} alt="Eclipse Client logo" className="h-12 w-12 rounded-2xl object-cover shadow-[0_0_30px_rgba(147,51,234,0.45)]" />
      <div><p className="font-display text-lg font-black tracking-wide text-white">Eclipse</p><p className="text-xs uppercase tracking-[0.3em] text-violet-200/55">Client</p></div>
    </div>
    <nav className="space-y-2">
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = activePage === item.id;
        return <button key={item.id} onClick={() => onNavigate(item.id)} className={cn("group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all duration-300", active ? "border-violet-300/35 bg-white/10 text-white shadow-[0_0_35px_rgba(124,58,237,0.26)]" : "border-transparent text-slate-400 hover:border-white/10 hover:bg-white/[0.06] hover:text-white")}>
          <span className={cn("absolute inset-y-1 left-1 w-1 rounded-full bg-gradient-to-b opacity-0 transition-opacity", item.accent, active && "opacity-100")} />
          <span className={cn("grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br transition-all group-hover:scale-110", item.accent)}><Icon className="h-4 w-4 text-white" /></span>
          {item.label}
          {active && <motion.span layoutId="navGlow" className="absolute inset-0 -z-10 bg-violet-500/10" />}
        </button>;
      })}
    </nav>
    <div className="absolute bottom-4 left-4 right-4 rounded-3xl border border-white/10 bg-white/[0.04] p-4"><p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-violet-200/60"><Shield className="h-3.5 w-3.5" /> Secure runtime</p><p className="text-sm text-slate-300">Tauri-ready launcher shell with native Java detection hooks.</p></div>
  </aside>
);

const TopBar = ({ activePage, selectedProfile, onLaunch }: { activePage: PageId; selectedProfile: string; onLaunch: () => void }) => (
  <header className="relative z-20 flex h-[88px] items-center justify-between border-b border-white/10 bg-black/15 px-5 backdrop-blur-2xl lg:px-8">
    <div><p className="text-xs uppercase tracking-[0.32em] text-violet-200/50">Eclipse Client</p><h2 className="mt-1 font-display text-2xl font-black capitalize text-white">{navigation.find((item) => item.id === activePage)?.label}</h2></div>
    <div className="flex items-center gap-3"><div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-slate-300 md:flex"><MousePointer2 className="h-4 w-4 text-violet-300" />{selectedProfile}</div><button className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-violet-300/50 hover:text-white"><Bell className="h-4 w-4" /></button><button onClick={onLaunch} className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-blue-500 px-5 py-3 text-sm font-black text-white shadow-[0_0_35px_rgba(124,58,237,0.42)] transition hover:scale-105"><span className="absolute inset-0 translate-x-[-120%] bg-white/25 transition duration-700 group-hover:translate-x-[120%]" /><span className="relative flex items-center gap-2"><Rocket className="h-4 w-4" /> Launch</span></button></div>
  </header>
);

const PageHeader = ({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) => <div className="mb-7 pt-8"><p className="mb-3 text-xs font-bold uppercase tracking-[0.34em] text-violet-200/50">{eyebrow}</p><h1 className="font-display text-4xl font-black text-white text-glow-purple md:text-6xl">{title}</h1><p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">{body}</p></div>;
const GlassCard = ({ children, className }: { children: React.ReactNode; className?: string }) => <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }} className={cn("relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.055] p-5 shadow-[0_20px_80px_rgba(0,0,0,0.28)] backdrop-blur-2xl", className)}><div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-violet-500/10 opacity-70" /><div className="relative z-10">{children}</div></motion.div>;

const DashboardPage = ({ selectedProfile, onNavigate, onLaunch }: { selectedProfile: LauncherProfile; onNavigate: (page: PageId) => void; onLaunch: () => void }) => (
  <><PageHeader eyebrow="Premium PvP launcher" title="Welcome to Eclipse" body="A futuristic Minecraft client dashboard with animated backgrounds, profile-aware launch flows, performance telemetry, cosmetics and Discord activity states." />
  <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]"><GlassCard className="min-h-[420px] p-7"><div className="flex h-full flex-col justify-between gap-8"><div><p className="mb-4 inline-flex rounded-full border border-violet-300/20 bg-violet-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-violet-100">PvP tuned • {selectedProfile.loader} {selectedProfile.version}</p><h2 className="font-display text-5xl font-black leading-tight text-white md:text-7xl">Own the night.<span className="block bg-gradient-to-r from-violet-300 via-fuchsia-300 to-blue-300 bg-clip-text text-transparent">Launch faster.</span></h2><p className="mt-5 max-w-2xl text-slate-300">Eclipse Client layers modern launcher UX over Minecraft version profiles, mod lanes, launch arguments, realtime stats, achievements and rich presence.</p></div><div className="flex flex-wrap gap-3"><button onClick={onLaunch} className="premium-button px-8 py-4"><Play className="h-5 w-5" /> Play Eclipse</button><button onClick={() => onNavigate("mods")} className="secondary-button px-6 py-4">Browse Mods <ChevronRight className="h-4 w-4" /></button></div></div></GlassCard><div className="grid gap-5">{statusPanels.map((panel) => { const Icon = panel.icon; return <GlassCard key={panel.label}><div className="flex items-center justify-between"><div><p className="text-xs uppercase tracking-[0.26em] text-slate-400">{panel.label}</p><p className="mt-2 text-2xl font-black text-white">{panel.value}</p><p className="mt-1 text-sm text-slate-400">{panel.detail}</p></div><div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-[0_0_30px_rgba(124,58,237,0.35)]"><Icon className="h-6 w-6 text-white" /></div></div></GlassCard>; })}</div></div>
  <div className="mt-5 grid gap-5 lg:grid-cols-3"><GlassCard className="lg:col-span-2"><SectionTitle icon={Activity} title="Realtime launcher telemetry" action="Live" /><div className="mt-6 grid gap-4 md:grid-cols-4">{performanceStats.map((stat) => <RadialStat key={stat.label} {...stat} />)}</div></GlassCard><GlassCard><SectionTitle icon={Star} title="Achievements" action="6 unlocked" /><div className="mt-5 grid grid-cols-2 gap-3">{achievements.map((achievement) => <div key={achievement} className="rounded-2xl border border-white/10 bg-black/20 p-3 text-sm text-slate-200"><Sparkles className="mb-2 h-4 w-4 text-violet-300" />{achievement}</div>)}</div></GlassCard></div></>
);

const PlayPage = ({ selectedProfile, selectedVersion, selectedLoader, ramGb, customArgs, javaInstallations, launchState, launchPlanPreview, onVersionChange, onLoaderChange, onRamChange, onArgsChange, onLaunch, onCloseOverlay }: { selectedProfile: LauncherProfile; selectedVersion: string; selectedLoader: LoaderType; ramGb: number; customArgs: string; javaInstallations: JavaInstallation[]; launchState: LaunchOverlayState | null; launchPlanPreview: string; onVersionChange: (version: string) => void; onLoaderChange: (loader: LoaderType) => void; onRamChange: (ram: number) => void; onArgsChange: (args: string) => void; onLaunch: () => void; onCloseOverlay: () => void }) => (
  <><PageHeader eyebrow="Launch chamber" title="Play Eclipse" body="Pick a profile, tune RAM and JVM arguments, verify Java, watch live launch progress and hand a structured command plan to the Tauri runtime." />
  <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]"><GlassCard className="relative min-h-[560px] p-7"><div className="absolute right-8 top-8 rounded-full border border-violet-300/20 bg-violet-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-violet-100">{selectedProfile.name}</div><div className="player-preview mx-auto mt-6 grid h-72 w-72 place-items-center rounded-[3rem] border border-white/10 bg-gradient-to-br from-violet-500/20 via-blue-500/10 to-black/20"><div className="minecraft-avatar"><div className="avatar-head" /><div className="avatar-body" /><div className="avatar-arm left" /><div className="avatar-arm right" /><div className="avatar-leg left" /><div className="avatar-leg right" /></div></div><button onClick={onLaunch} className="group mx-auto mt-10 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-blue-500 text-white shadow-[0_0_80px_rgba(124,58,237,0.7)] transition duration-300 hover:scale-110"><Play className="h-14 w-14 fill-current transition group-hover:scale-110" /></button><p className="mt-6 text-center font-display text-2xl font-black text-white">Ready to launch</p><div className="mt-6 grid gap-3 md:grid-cols-3"><MiniInfo label="RAM usage" value={`${ramGb}.0 GB / 8 GB`} icon={MemoryStick} /><MiniInfo label="FPS boost" value="PvP+ active" icon={Zap} /><MiniInfo label="Java" value={javaInstallations[0]?.version ?? "Bundled fallback"} icon={Terminal} /></div></GlassCard>
  <div className="grid gap-5"><GlassCard><SectionTitle icon={Layers3} title="Version management" action={`${selectedLoader} ${selectedVersion}`} /><div className="mt-5 grid gap-3 sm:grid-cols-2"><SelectPill label="Minecraft version" value={selectedVersion} options={versions} onChange={onVersionChange} /><SelectPill label="Loader" value={selectedLoader} options={loaderTypes} onChange={onLoaderChange} /></div><div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4"><p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-slate-400">Multi-instance lanes</p><div className="grid gap-2 sm:grid-cols-3">{["PvP", "Survival", "Testing"].map((lane) => <button key={lane} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-200 transition hover:border-violet-300/40 hover:bg-violet-500/10">{lane}</button>)}</div></div></GlassCard><GlassCard><SectionTitle icon={MonitorCog} title="Launch arguments" action="Instant apply" /><SliderControl label="RAM allocation" value={ramGb} min={2} max={12} suffix="GB" onChange={onRamChange} /><textarea value={customArgs} onChange={(event) => onArgsChange(event.target.value)} className="mt-4 h-28 w-full resize-none rounded-2xl border border-white/10 bg-black/30 p-4 font-mono text-sm text-slate-200 outline-none transition focus:border-violet-300/50" /><div className="mt-4 rounded-2xl border border-blue-300/10 bg-blue-500/5 p-4"><p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-blue-200/70"><Terminal className="h-3.5 w-3.5" /> Launch command preview</p><code className="block break-all text-xs text-slate-300">{launchPlanPreview}</code></div></GlassCard></div></div>
  <AnimatePresence>{launchState && <LaunchOverlay state={launchState} onClose={onCloseOverlay} />}</AnimatePresence></>
);

const ProfilesPage = ({ selectedProfile, onSelectProfile }: { selectedProfile: LauncherProfile; onSelectProfile: (profile: LauncherProfile) => void }) => (
  <><PageHeader eyebrow="Profile library" title="Game-ready profiles" body="Create, rename, favorite and customize Minecraft instances with version, loader, icon, description, RAM and JVM presets." /><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="relative min-w-[280px] flex-1"><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input placeholder="Search profiles..." className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-violet-300/40" /></div><button className="premium-button px-5 py-3"><Plus className="h-4 w-4" /> Create profile</button></div><div className="grid gap-5 lg:grid-cols-3">{profiles.map((profile) => <GlassCard key={profile.id} className={cn("cursor-pointer", selectedProfile.id === profile.id && "border-violet-300/40")}><button onClick={() => onSelectProfile(profile)} className="block w-full text-left"><div className="mb-8 flex items-start justify-between"><div className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-violet-500/35 to-blue-500/25 text-4xl">{profile.icon}</div>{profile.favorite && <Star className="h-5 w-5 fill-violet-300 text-violet-300" />}</div><h3 className="font-display text-2xl font-black text-white">{profile.name}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{profile.description}</p><div className="mt-5 flex flex-wrap gap-2">{[profile.version, profile.loader, `${profile.ramGb}GB RAM`].map((tag) => <span key={tag} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">{tag}</span>)}</div></button></GlassCard>)}</div></>
);

const ModsPage = () => (
  <><PageHeader eyebrow="Mod manager" title="Install, tune, update" body="Search featured mods, select Minecraft version and loader compatibility, drag files into the install lane and monitor glowing progress states." /><div className="mb-5 grid gap-3 md:grid-cols-[1fr_auto_auto]"><div className="relative"><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input placeholder="Search Sodium, Iris, PvP HUDs..." className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-violet-300/40" /></div><button className="secondary-button px-5 py-3"><Download className="h-4 w-4" /> Drag & drop install</button><button className="premium-button px-5 py-3">Check updates</button></div><div className="grid gap-5 xl:grid-cols-4">{mods.map((mod) => <GlassCard key={mod.name}><div className="mb-4 flex items-start justify-between"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500/35 to-blue-500/25"><Box className="h-6 w-6 text-violet-100" /></div><span className={cn("rounded-full px-3 py-1 text-xs font-bold", mod.enabled ? "bg-emerald-500/15 text-emerald-200" : "bg-slate-500/15 text-slate-300")}>{mod.enabled ? "Enabled" : "Disabled"}</span></div><h3 className="text-xl font-black text-white">{mod.name}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{mod.description}</p><div className="mt-4 flex flex-wrap gap-2">{[mod.loader, mod.version, mod.category].map((tag) => <span key={tag} className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs text-slate-300">{tag}</span>)}</div><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400" initial={{ width: 0 }} animate={{ width: `${mod.progress}%` }} /></div><p className="mt-3 text-xs text-slate-500">{mod.downloads} downloads • hover preview ready</p></GlassCard>)}</div></>
);

const PerformancePage = ({ ramGb, onRamChange }: { ramGb: number; onRamChange: (ram: number) => void }) => (
  <><PageHeader eyebrow="Performance suite" title="FPS dominance" body="Optimization presets, memory cleaner, process priority, JVM presets, shader recommendations and realtime stat cards in one control room." /><div className="grid gap-5 xl:grid-cols-[1fr_1fr]"><GlassCard><SectionTitle icon={Gauge} title="Realtime graphs" action="Adaptive" /><div className="mt-6 h-64 rounded-3xl border border-white/10 bg-black/25 p-4"><div className="graph-lines flex h-full items-end gap-2">{Array.from({ length: 42 }).map((_, index) => <motion.div key={index} className="flex-1 rounded-t bg-gradient-to-t from-violet-600 to-blue-300" initial={{ height: "12%" }} animate={{ height: `${26 + ((index * 17) % 70)}%` }} transition={{ duration: 1.2, repeat: Infinity, repeatType: "mirror", delay: index * 0.035 }} />)}</div></div></GlassCard><GlassCard><SectionTitle icon={Cpu} title="Optimization presets" action="PvP+" /><div className="mt-5 grid gap-3">{["Balanced", "PvP+", "Streamer", "Shader Ultra"].map((preset, index) => <button key={preset} className={cn("rounded-2xl border p-4 text-left transition", index === 1 ? "border-violet-300/40 bg-violet-500/10" : "border-white/10 bg-white/[0.035] hover:border-violet-300/30")}><p className="font-bold text-white">{preset}</p><p className="mt-1 text-sm text-slate-400">Process priority, JVM flags and renderer recommendations tuned automatically.</p></button>)}</div><SliderControl label="Memory cleaner threshold" value={ramGb} min={2} max={12} suffix="GB" onChange={onRamChange} /></GlassCard></div></>
);

const CosmeticsPage = () => <><PageHeader eyebrow="Cosmetics vault" title="Identity in motion" body="Capes, animated capes, wings, particles, emotes and chroma effects with premium animated previews." /><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{cosmetics.map((item) => <GlassCard key={item.name}><div className="cosmetic-preview mb-5 grid h-48 place-items-center rounded-3xl border border-white/10 bg-gradient-to-br from-violet-500/15 via-blue-500/10 to-black/30"><Sparkles className="h-16 w-16 text-violet-200" /></div><p className="text-xs uppercase tracking-[0.24em] text-violet-200/60">{item.type}</p><h3 className="mt-2 text-xl font-black text-white">{item.name}</h3><p className="mt-2 text-sm text-slate-400">{item.rarity} • animated preview</p></GlassCard>)}</div></>;
const SettingsPage = () => <><PageHeader eyebrow="Settings" title="Instant control" body="Search settings, switch categories, drag sliders and apply launcher behavior, sounds, keyboard navigation and theme changes instantly." /><div className="grid gap-5 xl:grid-cols-[320px_1fr]"><GlassCard><div className="space-y-2">{["General", "Launcher", "Minecraft", "Audio", "Themes", "Accessibility"].map((item, index) => <button key={item} className={cn("w-full rounded-2xl px-4 py-3 text-left text-sm font-bold transition", index === 0 ? "bg-violet-500/15 text-white" : "text-slate-400 hover:bg-white/[0.05] hover:text-white")}>{item}</button>)}</div></GlassCard><GlassCard><SectionTitle icon={Settings} title="Launcher preferences" action="Saved locally" /><div className="mt-6 grid gap-4"><ToggleRow icon={SunMoon} title="Dynamic time-based theme" body="Shift purple/blue ambience based on local time." enabled /><ToggleRow icon={Music2} title="Ambient launcher sounds" body="Subtle startup and click sounds with volume control." enabled /><ToggleRow icon={Headphones} title="Music integration" body="Display current track metadata in the launcher shell." enabled={false} /><ToggleRow icon={Palette} title="Custom accent colors" body="Let players tune neon purple, blue and chroma accents." enabled /><ToggleRow icon={MousePointer2} title="Cursor glow and particles" body="Animated trail, subtle particles and ripple clicks." enabled /></div></GlassCard></div></>;
const NewsPage = () => <><PageHeader eyebrow="News hub" title="Eclipse updates" body="AAA-style update cards for launcher releases, mod compatibility notices, server events and client improvements." /><div className="grid gap-5 lg:grid-cols-3">{news.map((item) => <GlassCard key={item.title}><p className="mb-5 inline-flex rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-blue-200">{item.tag}</p><h3 className="text-2xl font-black text-white">{item.title}</h3><p className="mt-3 text-sm leading-6 text-slate-300">{item.body}</p><p className="mt-6 text-xs uppercase tracking-[0.24em] text-slate-500">{item.date}</p></GlassCard>)}</div></>;
const DiscordPage = ({ selectedProfile, selectedVersion }: { selectedProfile: LauncherProfile; selectedVersion: string }) => <><PageHeader eyebrow="Discord Rich Presence" title="Always visible" body="Complete DRP modeling for launcher, profile editing, mod browsing, launch state, survival, multiplayer, idle and dynamic playtime timestamps." /><div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]"><GlassCard><div className="rounded-3xl border border-[#5865F2]/30 bg-[#5865F2]/10 p-5"><div className="flex items-center gap-4"><img src={logo} alt="Eclipse logo" className="h-20 w-20 rounded-3xl object-cover" /><div><p className="text-sm font-bold text-[#cfd5ff]">Playing Eclipse Client</p><p className="mt-1 text-2xl font-black text-white">In Launcher</p><p className="mt-1 text-sm text-slate-300">{selectedProfile.name} • {selectedVersion}</p><p className="mt-1 text-xs text-slate-400">Elapsed: 02:14:31</p></div></div></div></GlassCard><GlassCard><SectionTitle icon={Radio} title="Dynamic activity states" action="8 states" /><div className="mt-5 grid gap-3 md:grid-cols-2">{["In Launcher", "Browsing Mods", "Editing Profile", "Launching Minecraft", "Playing Survival", "Playing Multiplayer", "Idle", "Server: hypixel.net"].map((state) => <div key={state} className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-slate-200"><MessageSquare className="mb-2 h-4 w-4 text-[#5865F2]" />{state}</div>)}</div></GlassCard></div></>;
const AssistantPage = () => <><PageHeader eyebrow="AI assistant" title="Ask Eclipse" body="A launcher-native assistant concept for mod recommendations, JVM presets, shader compatibility, server notes and troubleshooting." /><GlassCard><div className="grid gap-5 lg:grid-cols-[1fr_360px]"><div className="rounded-3xl border border-white/10 bg-black/25 p-5">{["Optimize my FPS for Bedwars", "Recommended: PvP+ preset, Sodium, lower particles, 4GB RAM.", "Find Fabric minimap mods for 1.21.4", "Searching compatible featured mods..."].map((message, index) => <div key={message} className={cn("mb-3 max-w-xl rounded-2xl p-4 text-sm", index % 2 ? "bg-violet-500/15 text-violet-100" : "bg-white/[0.05] text-slate-300")}>{message}</div>)}</div><div className="space-y-3">{["Suggest mods", "Tune JVM args", "Explain crash log", "Pick shader preset"].map((prompt) => <button key={prompt} className="secondary-button w-full justify-between px-4 py-3">{prompt} <Bot className="h-4 w-4" /></button>)}</div></div></GlassCard></>;

const LaunchOverlay = ({ state, onClose }: { state: LaunchOverlayState; onClose: () => void }) => <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-5 backdrop-blur-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.div className="w-[min(92vw,760px)] overflow-hidden rounded-[2rem] border border-violet-300/20 bg-[#080812]/95 p-7 shadow-[0_0_120px_rgba(124,58,237,0.35)]" initial={{ y: 50, scale: 0.94, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 30, scale: 0.96, opacity: 0 }}><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.28em] text-violet-200/60">Fullscreen launch transition</p><h3 className="mt-2 font-display text-3xl font-black text-white">{state.status}</h3></div><button onClick={onClose} className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/10">Close</button></div><div className="mt-8 h-3 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-blue-400" animate={{ width: `${state.progress}%` }} /></div><div className="mt-6 max-h-64 overflow-y-auto rounded-3xl border border-white/10 bg-black/30 p-4 font-mono text-xs text-blue-100/80">{state.logs.map((log, index) => <p key={`${log}-${index}`} className="mb-2">[{String(index + 1).padStart(2, "0")}] {log}</p>)}</div></motion.div></motion.div>;
const SectionTitle = ({ icon: Icon, title, action }: { icon: typeof Home; title: string; action: string }) => <div className="flex items-center justify-between gap-4"><h3 className="flex items-center gap-3 text-lg font-black text-white"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-500/15 text-violet-200"><Icon className="h-5 w-5" /></span>{title}</h3><span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{action}</span></div>;
const RadialStat = ({ label, value, max, icon: Icon }: { label: string; value: number; max: number; icon: typeof Home }) => { const percent = Math.min(100, (value / max) * 100); return <div className="rounded-3xl border border-white/10 bg-black/20 p-4"><div className="mb-4 flex items-center justify-between"><Icon className="h-5 w-5 text-violet-300" /><span className="text-xs text-slate-500">{Math.round(percent)}%</span></div><p className="text-3xl font-black text-white">{value}</p><p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">{label}</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400" initial={{ width: 0 }} animate={{ width: `${percent}%` }} /></div></div>; };
const MiniInfo = ({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Home }) => <div className="rounded-2xl border border-white/10 bg-black/25 p-4"><Icon className="mb-3 h-5 w-5 text-violet-300" /><p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p><p className="mt-1 font-bold text-white">{value}</p></div>;
const SelectPill = <T extends string>({ label, value, options, onChange }: { label: string; value: T; options: T[]; onChange: (value: T) => void }) => <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-[0.22em] text-slate-500">{label}</span><select value={value} onChange={(event) => onChange(event.target.value as T)} className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-violet-300/40">{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
const SliderControl = ({ label, value, min, max, suffix, onChange }: { label: string; value: number; min: number; max: number; suffix: string; onChange: (value: number) => void }) => <label className="mt-5 block"><div className="mb-3 flex items-center justify-between text-sm"><span className="font-bold text-white">{label}</span><span className="text-violet-200">{value}{suffix}</span></div><input type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} className="eclipse-range w-full" /></label>;
const ToggleRow = ({ icon: Icon, title, body, enabled }: { icon: typeof Home; title: string; body: string; enabled: boolean }) => <div className="flex items-center justify-between gap-5 rounded-3xl border border-white/10 bg-black/20 p-4"><div className="flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-500/15 text-violet-200"><Icon className="h-5 w-5" /></div><div><p className="font-bold text-white">{title}</p><p className="mt-1 text-sm text-slate-400">{body}</p></div></div><ToggleRight className={cn("h-8 w-8", enabled ? "text-violet-300" : "rotate-180 text-slate-600")} /></div>;

export default EclipseClient;
