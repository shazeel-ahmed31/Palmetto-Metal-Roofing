import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowRight, Award, BadgeCheck, Building2, Check, ChevronLeft, ChevronRight,
  Clock, Facebook, Home as HomeIcon, Instagram, MapPin, Menu, Phone, Play,
  ShieldCheck, Star, X,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

/* ── Owner-replaceable brand facts (placeholders — NOT the reference company's data) ── */
const BRAND = "Palmetto Metal Roofing";
const PHONE = "(954) 555-0147";
const PHONE_HREF = "tel:+19545550147";
const LICENSE_LINE = "Licensed & insured • FL License CCC0000000";
const RATING = "4.9";
const REVIEW_COUNT = "312";

const IMG = {
  hero: "/images/hero-aerial.webp",
  metal: "/images/roof-metal-aerial.jpg",
  tile: "/images/roof-tile.jpg",
  tileResort: "/images/roof-tile-resort.jpg",
  tileEstate: "/images/roof-tile-estate.jpg",
  metalGreen: "/images/roof-metal-green.jpg",
  install: "/images/roof-install.jpg",
  modern: "/images/roof-modern.jpg",
  shingle: "/images/roof-shingle.webp",
  flat: "/images/roof-flat.jpg",
  crew: "/images/roof-crew.jpg",
  old: "/images/roof-old.jpg",
  tileAerial: "/images/roof-tile-resort.jpg",
};

const RED = "#E32726";
const INK = "#0D0E11";
const PAPER = "#F6F5F2";

function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" role="img" aria-label={`${BRAND} logo`} className="shrink-0">
      <rect x="16" y="16" width="480" height="480" rx="96" fill="#15171B" stroke={RED} strokeWidth="10" />
      <polygon points="96,250 256,120 416,250 416,292 256,168 96,292" fill={RED} />
      <polygon points="96,320 256,200 416,320 416,356 256,242 96,356" fill="#F6F5F2" />
      <rect x="150" y="392" width="212" height="28" rx="14" fill={RED} />
    </svg>
  );
}

function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark />
      <span className="leading-none">
        <span className={`block font-display text-[1.45rem] font-bold uppercase tracking-wide ${light ? "text-white" : "text-white"}`}>
          Palmetto <span style={{ color: RED }}>Metal</span>
        </span>
        <span className={`mt-1 block text-[10px] font-bold tracking-[0.32em] uppercase ${light ? "text-[#A7ABB3]" : "text-[#A7ABB3]"}`}>
          Roofing Co. • South Florida
        </span>
      </span>
    </span>
  );
}

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: Math.min(delay * 0.07, 0.28), ease: [0.22, 0.9, 0.28, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Kicker({ children, center = false, light = true }: { children: React.ReactNode; center?: boolean; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 font-display text-sm sm:text-base font-semibold uppercase tracking-[0.22em] ${center ? "justify-center" : ""}`} style={{ color: RED }}>
      <span className="inline-block h-[2px] w-8 shrink-0" style={{ background: RED }} />
      <span className={light ? "" : "text-[#181A1E]"}>{children}</span>
      {center && <span className="inline-block h-[2px] w-8 shrink-0" style={{ background: RED }} />}
    </p>
  );
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setVal(to); return; }
    const start = performance.now();
    const dur = 1500;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, reduce]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

function Stars({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${RATING} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${className} fill-[#FBBC05] text-[#FBBC05]`} />
      ))}
    </span>
  );
}

/* ───────────────── Multi-step estimate form ───────────────── */
const NEEDS = [
  "Residential Roof Replacement",
  "Residential Roof Repair",
  "Commercial Roof Replacement",
  "Commercial Roof Repair",
];
const ROOF_TYPES = ["Metal", "Tile", "Shingle", "Flat / Other"];

function EstimateForm({ id, dark = true }: { id: string; dark?: boolean }) {
  const [step, setStep] = useState(0);
  const [need, setNeed] = useState("");
  const [roofType, setRoofType] = useState("");
  const [address, setAddress] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const createBooking = trpc.bookings.create.useMutation({
    onSuccess: () => { setDone(true); toast.success("Request received — we'll reach out shortly!"); },
    onError: (e) => toast.error(e.message || "Something went wrong. Please call us."),
  });

  const pickNeed = (v: string) => { setNeed(v); setStep(1); };
  const pickRoof = (v: string) => { setRoofType(v); setStep(2); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    createBooking.mutate({
      name,
      phone,
      email: email || undefined,
      city: address || undefined,
      propertyType: roofType || undefined,
      service: `${need} — ${roofType}`,
      schedule: "Free estimate request",
      details: `Property address: ${address || "(not provided)"}. Roof type: ${roofType}.`,
    });
  };

  const steps = ["Service", "Roof type", "Contact"];
  const card = dark ? "bg-[#15171B] border-[#2B2F36] text-[#E8E9EB]" : "bg-white border-[#DCDEE2] text-[#181A1E]";
  const optBase = dark
    ? "border-[#2B2F36] bg-[#1D2025] text-[#E8E9EB] hover:border-[#E32726]"
    : "border-[#DCDEE2] bg-white text-[#181A1E] hover:border-[#E32726]";
  const inputCls = `mt-1.5 w-full min-h-12 rounded-xl border px-4 py-3 text-base outline-none focus:border-[#E32726] ${
    dark ? "border-[#2B2F36] bg-[#1D2025] text-white placeholder:text-[#70757D]" : "border-[#DCDEE2] bg-white text-[#181A1E] placeholder:text-[#9AA0A8]"
  }`;
  const labelCls = dark ? "text-[#A7ABB3]" : "text-[#5D646E]";

  if (done) {
    return (
      <div className={`rounded-3xl border p-7 sm:p-8 shadow-2xl ${card}`} role="status">
        <span className="grid h-14 w-14 place-items-center rounded-full text-white" style={{ background: RED }}>
          <Check className="h-7 w-7" />
        </span>
        <h3 className="mt-5 font-display text-3xl font-bold uppercase">Request received!</h3>
        <p className={`mt-2 ${dark ? "text-[#A7ABB3]" : "text-[#5D646E]"}`}>
          Thanks, {name.split(" ")[0] || "neighbor"} — a licensed {BRAND} roofer will review your {roofType.toLowerCase()} roof request personally and reach out shortly.
        </p>
        <a href={PHONE_HREF} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold text-white active:scale-[0.98] transition-transform" style={{ background: RED }}>
          <Phone className="h-4 w-4" /> Need us sooner? Call {PHONE}
        </a>
      </div>
    );
  }

  return (
    <div className={`rounded-3xl border p-6 sm:p-8 shadow-2xl ${card}`} id={id}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase leading-none">Get your free estimate</h3>
          <p className={`mt-1.5 text-sm ${dark ? "text-[#A7ABB3]" : "text-[#5D646E]"}`}>30 seconds • No pressure • No obligation</p>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white shrink-0" style={{ background: RED }}>
          <Clock className="h-3.5 w-3.5" /> ~30 sec
        </span>
      </div>

      {/* Step tabs */}
      <ol className="mt-6 flex gap-2" aria-label="Estimate progress">
        {steps.map((s, i) => (
          <li key={s} className="flex-1">
            <button
              type="button"
              onClick={() => i < step && setStep(i)}
              aria-current={i === step ? "step" : undefined}
              className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-2 text-sm font-bold transition-colors ${
                i === step
                  ? "border-transparent text-white"
                  : dark
                    ? "border-[#2B2F36] text-[#A7ABB3]"
                    : "border-[#DCDEE2] text-[#5D646E]"
              }`}
              style={i === step ? { background: RED } : undefined}
            >
              <span className="hidden sm:inline">{i + 1}. </span>{s}
            </button>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <fieldset className="mt-6">
          <legend className={`text-sm font-bold ${labelCls}`}>What do you need?</legend>
          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            {NEEDS.map((n) => (
              <button
                key={n} type="button" onClick={() => pickNeed(n)}
                className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left font-semibold active:scale-[0.98] transition-all ${optBase} ${need === n ? "ring-2 ring-[#E32726]" : ""}`}
              >
                {n}
                <ArrowRight className="h-4 w-4 shrink-0" style={{ color: RED }} />
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 1 && (
        <fieldset className="mt-6">
          <legend className={`text-sm font-bold ${labelCls}`}>What type of roof do you have?</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {ROOF_TYPES.map((t) => (
              <button
                key={t} type="button" onClick={() => pickRoof(t)}
                className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left font-semibold active:scale-[0.98] transition-all ${optBase} ${roofType === t ? "ring-2 ring-[#E32726]" : ""}`}
              >
                {t}
                <ArrowRight className="h-4 w-4 shrink-0" style={{ color: RED }} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(0)} className={`mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold ${dark ? "text-[#A7ABB3]" : "text-[#5D646E]"}`}>
            <ChevronLeft className="h-4 w-4" /> Back
          </button>
        </fieldset>
      )}

      {step === 2 && (
        <form onSubmit={submit} className="mt-6">
          <p className={`text-sm font-bold ${labelCls}`}>Your information</p>
          <div className="mt-3 space-y-4">
            <div>
              <label htmlFor={`${id}-address`} className={`text-sm font-semibold ${labelCls}`}>Property address</label>
              <input id={`${id}-address`} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Palm Ave, Boca Raton, FL" className={inputCls} autoComplete="street-address" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`${id}-name`} className={`text-sm font-semibold ${labelCls}`}>Full name *</label>
                <input id={`${id}-name`} required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Smith" className={inputCls} autoComplete="name" />
              </div>
              <div>
                <label htmlFor={`${id}-phone`} className={`text-sm font-semibold ${labelCls}`}>Phone *</label>
                <input id={`${id}-phone`} required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(954) 555-0100" className={inputCls} autoComplete="tel" />
              </div>
            </div>
            <div>
              <label htmlFor={`${id}-email`} className={`text-sm font-semibold ${labelCls}`}>Email</label>
              <input id={`${id}-email`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className={inputCls} autoComplete="email" />
            </div>
          </div>
          <p className={`mt-3 text-xs ${dark ? "text-[#70757D]" : "text-[#9AA0A8]"}`}>
            {need} • {roofType} roof — a licensed roofer reviews every request personally before we call.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit" disabled={createBooking.isPending}
              className="inline-flex min-h-13 items-center gap-2 rounded-full px-7 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white disabled:opacity-60 active:scale-[0.98] transition-transform"
              style={{ background: RED }}
            >
              {createBooking.isPending ? "Sending…" : "Get My Free Estimate"}
              <ArrowRight className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => setStep(1)} className={`inline-flex min-h-11 items-center gap-1.5 text-sm font-bold ${dark ? "text-[#A7ABB3]" : "text-[#5D646E]"}`}>
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
          </div>
        </form>
      )}

      <p className={`mt-5 flex items-center gap-1.5 text-xs ${dark ? "text-[#70757D]" : "text-[#9AA0A8]"}`}>
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" /> Your info stays private. No spam, ever — just your estimate.
      </p>
    </div>
  );
}

/* ───────────────── Roof visualizer ───────────────── */
const VIZ_COLORS = [
  { name: "Charcoal", hex: "#3A3F46" },
  { name: "Coastal White", hex: "#EDEAE2" },
  { name: "Slate Grey", hex: "#7C8894" },
  { name: "Colonial Red", hex: "#8E3B32" },
  { name: "Caribbean Blue", hex: "#3E6B8C" },
  { name: "Terracotta", hex: "#B0653F" },
  { name: "Estate Brown", hex: "#6B5540" },
  { name: "Forest Green", hex: "#33523F" },
];

function Visualizer() {
  const [address, setAddress] = useState("");
  const [current, setCurrent] = useState("Shingle");
  const [style, setStyle] = useState("Standing Seam Metal");
  const [color, setColor] = useState(VIZ_COLORS[0]);
  const [shown, setShown] = useState(false);

  const chip = (active: boolean) =>
    `min-h-11 rounded-full border px-4 py-2 text-sm font-bold transition-colors active:scale-[0.97] ${
      active ? "border-transparent text-white" : "border-[#2B2F36] bg-[#1D2025] text-[#A7ABB3] hover:text-white"
    }`;

  return (
    <section id="visualizer" className="relative overflow-hidden py-20 sm:py-28 scroll-mt-20" style={{ background: `linear-gradient(180deg, ${INK}, #121419 60%, ${INK})` }}>
      <div className="container relative">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-14 items-center">
          <div>
            <Reveal>
              <Kicker>Roof Visualizer</Kicker>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-white">
                See your home with a new roof
              </h2>
              <p className="mt-4 text-[#A7ABB3] leading-relaxed max-w-lg">
                Type your address, pick your style and color, and picture the transform — before we ever climb a ladder. Free, no signup, any South Florida address.
              </p>
            </Reveal>
            <Reveal delay={1}>
              <ol className="mt-8 space-y-6">
                <li>
                  <p className="font-display text-lg font-bold uppercase text-white"><span style={{ color: RED }}>01</span> &nbsp;Your address</p>
                  <input
                    value={address} onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. 742 Mizner Blvd, Boca Raton"
                    aria-label="Your home address"
                    className="mt-2 w-full min-h-12 rounded-xl border border-[#2B2F36] bg-[#1D2025] px-4 py-3 text-white placeholder:text-[#70757D] outline-none focus:border-[#E32726]"
                  />
                </li>
                <li>
                  <p className="font-display text-lg font-bold uppercase text-white"><span style={{ color: RED }}>02</span> &nbsp;What roof do you have now?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {["Shingle", "Tile", "Metal", "Flat / Low-slope"].map((c) => (
                      <button key={c} type="button" onClick={() => setCurrent(c)} className={chip(current === c)} style={current === c ? { background: RED } : undefined}>{c}</button>
                    ))}
                  </div>
                </li>
                <li>
                  <p className="font-display text-lg font-bold uppercase text-white"><span style={{ color: RED }}>03</span> &nbsp;New roof style</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {["Standing Seam Metal", "Stone-Coated Metal", "Clay & Concrete Tile", "Architectural Shingle"].map((s) => (
                      <button key={s} type="button" onClick={() => setStyle(s)} className={chip(style === s)} style={style === s ? { background: RED } : undefined}>{s}</button>
                    ))}
                  </div>
                </li>
                <li>
                  <p className="font-display text-lg font-bold uppercase text-white"><span style={{ color: RED }}>04</span> &nbsp;Color</p>
                  <div className="mt-2 flex flex-wrap gap-2.5">
                    {VIZ_COLORS.map((c) => (
                      <button
                        key={c.name} type="button" onClick={() => setColor(c)} aria-label={c.name} aria-pressed={color.name === c.name}
                        className="h-11 w-11 rounded-full border-2 transition-transform active:scale-90"
                        style={{ background: c.hex, borderColor: color.name === c.name ? RED : "#2B2F36", transform: color.name === c.name ? "scale(1.12)" : undefined }}
                      />
                    ))}
                    <span className="ml-1 self-center font-bold text-white">{color.name}</span>
                  </div>
                </li>
              </ol>
              <button
                type="button" onClick={() => setShown(true)}
                className="mt-8 inline-flex min-h-13 items-center gap-2 rounded-full px-8 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white active:scale-[0.98] transition-transform"
                style={{ background: RED }}
              >
                Show My New Roof <ArrowRight className="h-5 w-5" />
              </button>
            </Reveal>
          </div>

          <Reveal delay={2}>
            <div className="relative overflow-hidden rounded-3xl border border-[#2B2F36] shadow-2xl">
              <img src={IMG.modern} alt="Florida home with a metal roof — visualizer preview" className="aspect-[4/3] w-full object-cover" loading="lazy" />
              {/* Roof tint overlay (upper roof zone) */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[52%] transition-all duration-700 pointer-events-none"
                style={{
                  background: color.hex,
                  opacity: shown ? 0.42 : 0,
                  clipPath: "polygon(4% 78%, 26% 34%, 50% 12%, 74% 34%, 96% 78%, 82% 82%, 62% 52%, 50% 40%, 38% 52%, 18% 82%)",
                  mixBlendMode: "multiply",
                }}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5 pt-14">
                {address.trim() && <p className="flex items-center gap-1.5 text-sm font-semibold text-white/90"><MapPin className="h-4 w-4 shrink-0" style={{ color: RED }} /> {address}</p>}
                <p className="mt-1 font-display text-2xl font-bold uppercase text-white">
                  {shown ? `${style} — ${color.name}` : "Your new roof, visualized"}
                </p>
                <p className="text-sm text-[#C9CDD3]">
                  {shown
                    ? `Upgrading from ${current.toLowerCase()} to ${style.toLowerCase()} in ${color.name.toLowerCase()}.`
                    : "Pick a style and color, then hit “Show My New Roof.”"}
                </p>
              </div>
              <span className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
                {shown ? "PREVIEW" : "AERIAL PREVIEW"}
              </span>
            </div>
            <p className="mt-3 text-center text-sm text-[#70757D]">Free • No signup • Any South Florida address</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────────── Before / After ───────────────── */
function BeforeAfter() {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const dragging = useRef(false);

  const update = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.min(96, Math.max(4, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div
      ref={ref}
      className="relative select-none overflow-hidden rounded-3xl border border-[#2B2F36] shadow-2xl touch-none cursor-ew-resize"
      onPointerDown={(e) => { dragging.current = true; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); update(e.clientX); }}
      onPointerMove={(e) => dragging.current && update(e.clientX)}
      onPointerUp={() => { dragging.current = false; }}
      onPointerCancel={() => { dragging.current = false; }}
      role="slider"
      aria-label="Before and after roof comparison slider"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPos((p) => Math.max(4, p - 4));
        if (e.key === "ArrowRight") setPos((p) => Math.min(96, p + 4));
      }}
    >
      {/* After (base) */}
      <img src={IMG.metal} alt="Home after Palmetto Metal Roofing replacement — new standing seam metal roof" className="aspect-[16/10] w-full object-cover" draggable={false} />
      {/* Before (clipped) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={IMG.old} alt="Home before replacement — old worn shingle roof" className="h-full w-full object-cover" draggable={false} />
      </div>
      <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">Before — borrowed time</span>
      <span className="absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white" style={{ background: RED }}>After — done right</span>
      <div className="absolute inset-y-0 w-1 bg-white shadow-[0_0_12px_rgba(0,0,0,0.5)]" style={{ left: `calc(${pos}% - 2px)` }} aria-hidden="true">
        <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#181A1E] shadow-xl">
          <span className="flex items-center"><ChevronLeft className="h-5 w-5 -mr-2.5" /><ChevronRight className="h-5 w-5 -ml-2.5" /></span>
        </span>
      </div>
    </div>
  );
}

/* ───────────────── Page ───────────────── */
const NAV = [
  ["Roof Systems", "#systems"],
  ["Visualizer", "#visualizer"],
  ["Projects", "#projects"],
  ["Gallery", "#gallery"],
  ["Reviews", "#reviews"],
  ["Service Area", "#areas"],
] as const;

const SYSTEMS = [
  {
    img: IMG.metal, tag: "Our specialty",
    title: "Metal Roofing",
    points: ["Standing seam & stone-coated steel", "Aluminum, steel & copper options", "Up to 50-yr warranty • hurricane rated"],
    roof: "Metal",
  },
  {
    img: IMG.tile, tag: "Classic Florida",
    title: "Tile Roofing",
    points: ["Clay & concrete tile systems", "Certified tile installers", "The look Florida homes were built for"],
    roof: "Tile",
  },
  {
    img: IMG.shingle, tag: "Best value",
    title: "Shingle Roofing",
    points: ["Architectural & designer shingles", "GAF, CertainTeed, Owens Corning & TAMKO", "Select ShingleMaster-level install"],
    roof: "Shingle",
  },
  {
    img: IMG.flat, tag: "Commercial",
    title: "Flat & Commercial",
    points: ["TPO, EPDM & modified bitumen", "FiberTite & Mule-Hide systems", "GAF authorized commercial contractor"],
    roof: "Flat / Other",
  },
];

const PROJECTS = [
  {
    n: "01", img: IMG.metal, kick: "Waterfront Estate — Standing Seam", title: "Built for salt & storms",
    desc: "Coastal-white aluminum standing seam on an Intracoastal home — concealed fasteners, hurricane clips and a finish made for salt air.",
    tags: ["Standing Seam", "Aluminum", "Coastal Rated"],
  },
  {
    n: "02", img: IMG.tileResort, kick: "Resort Community — Tile & Metal", title: "Resort-scale, on schedule",
    desc: "Dozens of buildings re-roofed in phases around guests — tile and metal scopes coordinated with property management, zero guest disruption.",
    tags: ["Commercial", "Tile & Metal", "Multi-Building"],
  },
  {
    n: "03", img: IMG.modern, kick: "Modern Residence — Standing Seam", title: "Sharp lines, hurricane-grade",
    desc: "Charcoal standing seam with crisp shadow lines and wind-rated fastening patterns engineered for South Florida storm seasons.",
    tags: ["Standing Seam", "Concealed Fastener", "Wind Rated"],
  },
];

const GALLERY = [
  { img: IMG.metal, label: "Standing Seam — Coastal White", sub: "Waterfront estate, Intracoastal" },
  { img: IMG.tileAerial, label: "Clay Tile — Terracotta", sub: "Pool villa with screened lanai" },
  { img: IMG.modern, label: "Standing Seam — Slate Grey", sub: "Modern two-story residence" },
  { img: IMG.tile, label: "Tile — Terracotta", sub: "Classic Florida Mediterranean" },
  { img: IMG.tileEstate, label: "Tile — Estate", sub: "Palm-lined courtyard home" },
  { img: IMG.metalGreen, label: "Metal — Forest Green", sub: "Cottage residence, mature trees" },
  { img: IMG.install, label: "Install Day — Standing Seam", sub: "Panels set to manufacturer spec" },
  { img: IMG.hero, label: "Standing Seam — Galvalume", sub: "Aerial finish, final-inspected" },
];

const DETAILS = [
  ["Every measurement", "checked twice before a single panel is cut — no guessing on your roofline."],
  ["Every flashing", "formed, fitted and sealed at valleys, walls and edges where leaks are born."],
  ["Every seal", "at penetrations, fasteners and seams, protected to manufacturer spec."],
  ["Every ventilation point", "so your attic runs cooler and your energy bill runs lower."],
  ["Every panel placed right", "fastened to spec and inspected line by line before we call it done."],
] as const;

const REVIEWS = [
  {
    name: "Anthony M.", place: "Boca Raton — Metal Replacement", stars: 5,
    text: "The crew treated our roof like it was their own home. Every flashing, every seam — inspected before they packed up. Our new metal roof survived the last storm season without a single issue, and the estimate was exactly what we paid. No surprises.",
  },
  {
    name: "Terry L.", place: "Fort Lauderdale — Tile Repair", stars: 5,
    text: "After two other companies told us we needed a full replacement, Palmetto found the real leak source — a failed flashing — and fixed it for a fraction. Honest people. That kind of integrity is rare in roofing.",
  },
  {
    name: "David R.", place: "Palm Beach Gardens — Standing Seam", stars: 5,
    text: "From the detailed written estimate to the final walkthrough, everything was documented. They photographed each stage so I could see the underlayment and fastening patterns. This is how roofing should be done.",
  },
  {
    name: "Will P.", place: "Stuart — Shingle Replacement", stars: 5,
    text: "Crew showed up on time every day, kept the yard spotless, and finished a day ahead of schedule. The architectural shingles look incredible and our attic is noticeably cooler already.",
  },
  {
    name: "Chris T.", place: "Davie — Commercial Flat Roof", stars: 5,
    text: "We manage three warehouses and Palmetto handled the TPO replacement with zero disruption to tenants. Phased schedule, daily updates, clean site. They've earned every one of our buildings going forward.",
  },
];

const CERTS = ["GAF Certified", "CertainTeed ShingleMaster", "Owens Corning", "TAMKO Pro", "Polyglass", "VELUX", "Eagle Roofing", "FiberTite", "Johns Manville", "Mule-Hide"];

const CITIES = [
  "Boca Raton", "Delray Beach", "Fort Lauderdale", "Palm Beach", "West Palm Beach", "Miami", "Coral Gables",
  "Hollywood", "Pompano Beach", "Plantation", "Davie", "Boynton Beach", "Lake Worth", "Jupiter", "Stuart", "Port St. Lucie",
];

export default function Home() {
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [tIndex, setTIndex] = useState(0);
  const [estPreset, setEstPreset] = useState<string | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const galleryDrag = useRef<{ down: boolean; startX: number; startScroll: number }>({ down: false, startX: 0, startScroll: 0 });

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setTIndex((i) => (i + 1) % REVIEWS.length), 6500);
    return () => clearInterval(id);
  }, [reduceMotion]);

  const scrollGallery = (dir: number) => {
    galleryRef.current?.scrollBy({ left: dir * 360, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const t = REVIEWS[tIndex];

  return (
    <div className="min-h-screen overflow-x-clip font-sans antialiased" style={{ background: PAPER, color: "#181A1E" }}>
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-[#2B2F36]" style={{ background: `${INK}F2`, backdropFilter: "blur(10px)" }}>
        <div className="container flex items-center justify-between gap-3 py-3">
          <a href="#top" aria-label={`${BRAND} — home`} className="min-h-11 flex items-center">
            <Wordmark />
          </a>
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-[#C9CDD3]" aria-label="Primary">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="inline-flex min-h-11 items-center hover:text-white transition-colors">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href={PHONE_HREF} className="hidden md:inline-flex min-h-11 items-center gap-2 rounded-full border border-[#2B2F36] px-4 font-bold text-white hover:border-[#E32726] transition-colors">
              <Phone className="h-4 w-4" style={{ color: RED }} /> {PHONE}
            </a>
            <a href="#estimate" className="hidden sm:inline-flex min-h-11 items-center rounded-full px-5 font-display text-base font-bold uppercase tracking-wide text-white active:scale-[0.97] transition-transform" style={{ background: RED }}>
              Free Estimate
            </a>
            <button
              type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden grid h-11 w-11 place-items-center rounded-full border border-[#2B2F36] text-white active:scale-95 transition-transform"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="lg:hidden border-t border-[#2B2F36] px-5 py-3 flex flex-col" aria-label="Mobile">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} className="flex min-h-12 items-center border-b border-[#1D2025] font-semibold text-[#E8E9EB] active:bg-[#1D2025] rounded-lg px-2">{label}</a>
            ))}
            <a href={PHONE_HREF} className="flex min-h-12 items-center gap-2 font-bold text-white px-2"><Phone className="h-4 w-4" style={{ color: RED }} /> Call {PHONE}</a>
            <a href="#estimate" onClick={() => setMenuOpen(false)} className="my-2 flex min-h-12 items-center justify-center rounded-full font-display text-lg font-bold uppercase text-white" style={{ background: RED }}>Get My Free Estimate</a>
          </nav>
        )}
      </header>

      {/* ── Hero ── */}
      <section id="top" className="relative overflow-hidden" style={{ background: INK }}>
        {/* Background: roofing crew video (poster = aerial roof photo until video loads / reduced motion) */}
        {!reduceMotion && (
          <video
            className="hero-video absolute inset-0 h-full w-full object-cover"
            autoPlay muted loop playsInline preload="metadata"
            poster={IMG.hero}
            aria-hidden="true"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          >
            <source src="/videos/hero-roofing.mp4" type="video/mp4" />
          </video>
        )}
        <img src={IMG.hero} alt="Aerial view of a completed standing seam metal roof in South Florida" className={`absolute inset-0 h-full w-full object-cover ${reduceMotion ? "" : "opacity-0"}`} aria-hidden={!reduceMotion} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(13,14,17,0.90) 0%, rgba(13,14,17,0.62) 48%, rgba(13,14,17,0.22) 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #0D0E11 0%, rgba(13,14,17,0.10) 45%, rgba(13,14,17,0.30) 100%)" }} />
        <div className="container relative py-16 sm:py-24 lg:py-28">
          <div className="max-w-3xl [text-shadow:0_2px_16px_rgba(0,0,0,0.85)]">
            <motion.div initial={{ opacity: 1, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.22, 0.9, 0.28, 1] }}>
              <Kicker>South Florida Roof Replacement & Repair</Kicker>
            </motion.div>
            <motion.h1
              initial={{ opacity: 1, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 0.9, 0.28, 1] }}
              className="mt-5 font-display text-[2.9rem] leading-[0.98] sm:text-6xl lg:text-7xl font-bold uppercase text-white"
            >
              South Florida's<br />Roof <span style={{ color: RED }}>Experts</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 1, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 0.9, 0.28, 1] }}
              className="mt-5 max-w-xl text-lg leading-relaxed text-mist"
            >
              20+ years installing metal, tile, shingle and flat roofs across Palm Beach, Broward and
              Miami-Dade — installed to spec, final-inspected, and backed by up to 50-year product warranties.
            </motion.p>
            <motion.div
              initial={{ opacity: 1, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 0.9, 0.28, 1] }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <a href="#estimate" className="inline-flex min-h-13 items-center gap-2 rounded-full px-7 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white active:scale-[0.98] transition-transform" style={{ background: RED }}>
                Get My Free Estimate <ArrowRight className="h-5 w-5" />
              </a>
              <a href="#crew" className="inline-flex min-h-13 items-center gap-2.5 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 font-bold text-white backdrop-blur active:scale-[0.98] transition-transform hover:bg-white/20">
                <span className="grid h-8 w-8 place-items-center rounded-full text-white" style={{ background: RED }}><Play className="h-4 w-4 fill-white" /></span>
                Watch our story — 3 min
              </a>
            </motion.div>
            <motion.ul
              initial={{ opacity: 1 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.2 }}
              className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-txt"
            >
              <li className="inline-flex items-center gap-1.5"><Check className="h-4 w-4" style={{ color: RED }} /> Free, detailed written estimates</li>
              <li className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" style={{ color: RED }} /> {LICENSE_LINE}</li>
              <li className="inline-flex items-center gap-1.5"><Check className="h-4 w-4" style={{ color: RED }} /> No-money-down financing options</li>
            </motion.ul>
          </div>

          <motion.div
            initial={{ opacity: 1, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 0.9, 0.28, 1] }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <div className="flex items-center gap-3 rounded-2xl border border-white/25 bg-[#0D0E11]/85 px-5 py-3.5">
              <span className="font-display text-4xl font-bold leading-none text-white"><Counter to={20} suffix="+" /></span>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#C9CDD3]">Years<br />Experience</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/25 bg-[#0D0E11]/85 px-5 py-3.5">
              <Stars className="h-5 w-5" />
              <span className="font-bold text-white">{RATING}</span>
              <span className="text-sm text-[#C9CDD3]">{REVIEW_COUNT} Google reviews</span>
            </div>
            <p className="text-sm text-[#C9CDD3]">Our crews at work across South Florida — <a href="#projects" className="inline-flex min-h-11 items-center font-bold text-white underline underline-offset-4">see the proof</a></p>
          </motion.div>
        </div>
      </section>

      {/* ── Estimate form ── */}
      <section id="estimate" className="relative scroll-mt-20" style={{ background: `linear-gradient(180deg, ${INK}, #121419)` }}>
        <div className="container pb-20 pt-4 sm:pb-24">
          <div className="grid lg:grid-cols-[1fr_1.05fr] gap-10 items-start">
            <Reveal>
              <div className="lg:pt-6">
                <Kicker>Free Estimate</Kicker>
                <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-white">
                  Let's look at your roof — so you never have to worry about it
                </h2>
                <p className="mt-4 max-w-lg text-[#A7ABB3] leading-relaxed">
                  Answer three quick questions and a licensed Palmetto roofer will review your request
                  personally — then call with a detailed, written estimate. No pressure, no obligation.
                </p>
                <ul className="mt-6 space-y-3">
                  {[
                    "Detailed written estimate — line by line, no vague allowances",
                    "Up to 50-year product warranty + 10-year workmanship guarantee",
                    "No-money-down financing through trusted national lenders",
                    "Final inspection on every job, documented with photos",
                  ].map((b) => (
                    <li key={b} className="flex items-start gap-2.5 font-medium text-[#E8E9EB]">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: `${RED}26` }}>
                        <Check className="h-3.5 w-3.5" style={{ color: RED }} />
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
                {estPreset && (
                  <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#E32726]/50 bg-[#E32726]/10 px-4 py-2 text-sm font-bold text-white">
                    <BadgeCheck className="h-4 w-4" style={{ color: RED }} /> You picked: {estPreset} — finish the 30-second form →
                  </p>
                )}
              </div>
            </Reveal>
            <Reveal delay={1}>
              <EstimateForm id="hero-estimate" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Trust / certifications ── */}
      <section className="border-y border-[#2B2F36] py-10" style={{ background: INK }} aria-label="Certifications and affiliations">
        <div className="container">
          <Reveal>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center">
              <span className="inline-flex items-center gap-2 font-bold text-white">
                <Stars /> {RATING} <span className="font-medium text-[#A7ABB3]">• {REVIEW_COUNT} Google reviews</span>
              </span>
              <span className="hidden sm:inline text-[#2B2F36]">|</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#C9CDD3]"><Award className="h-4 w-4" style={{ color: RED }} /> 20+ years • Licensed & insured</span>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <p className="mt-6 text-center text-[11px] font-bold uppercase tracking-[0.28em] text-[#70757D]">Certified • Trusted • Affiliated</p>
            <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
              {CERTS.map((c) => (
                <li key={c} className="font-display text-lg font-semibold uppercase tracking-wide text-[#9AA0A8] hover:text-white transition-colors">{c}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ── Roof systems ── */}
      <section id="systems" className="py-20 sm:py-28 scroll-mt-20" style={{ background: PAPER }}>
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <Kicker light={false}>Roof Systems We Install</Kicker>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-[#181A1E]">
                Every roof type.<br />One standard: <span style={{ color: RED }}>done right.</span>
              </h2>
            </Reveal>
            <Reveal delay={1}>
              <p className="max-w-md text-[#5D646E] leading-relaxed">
                Metal is our specialty — but we install and service every major system found on South
                Florida homes and commercial buildings, all to manufacturer spec.
              </p>
            </Reveal>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {SYSTEMS.map((s, i) => (
              <Reveal key={s.title} delay={i}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-[#E4E2DB] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                  <div className="relative h-52 overflow-hidden">
                    <img src={s.img} alt={`${s.title} — completed South Florida project`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white" style={{ background: RED }}>{s.tag}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-3xl font-bold uppercase leading-none text-[#181A1E]">{s.title}</h3>
                    <ul className="mt-4 flex-1 space-y-2.5">
                      {s.points.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-sm font-medium text-[#5D646E]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: RED }} /> {p}
                        </li>
                      ))}
                    </ul>
                    <a
                      href="#estimate"
                      onClick={() => setEstPreset(s.title)}
                      className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 font-display text-base font-bold uppercase tracking-wide transition-colors active:scale-[0.98]"
                      style={{ borderColor: RED, color: RED }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = RED; e.currentTarget.style.color = "#fff"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = RED; }}
                    >
                      Get Estimate <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Visualizer ── */}
      <Visualizer />

      {/* ── Difference in the details ── */}
      <section className="py-20 sm:py-28" style={{ background: PAPER }}>
        <div className="container">
          <div className="grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-16 items-start">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <Kicker light={false}>The Difference Is In The Details</Kicker>
                <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-[#181A1E]">
                  Quality you'll never see from the street
                </h2>
                <p className="mt-4 max-w-md text-[#5D646E] leading-relaxed">
                  Anyone can make a roof look good from the curb. We sweat the hidden work — because in
                  South Florida, the next storm finds every shortcut. Nothing gets past us.
                </p>
                <div className="relative mt-8 overflow-hidden rounded-3xl shadow-xl">
                  <img src={IMG.install} alt="Palmetto crew installing standing seam panels to spec" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <span className="absolute bottom-4 left-4 rounded-full bg-black/65 px-3.5 py-2 text-sm font-bold text-white backdrop-blur">
                    Panels fastened to spec — inspected line by line
                  </span>
                </div>
              </div>
            </Reveal>
            <ol className="divide-y divide-[#E4E2DB]">
              {DETAILS.map(([title, desc], i) => (
                <Reveal key={title} delay={i}>
                  <li className="group flex gap-5 py-6 sm:py-7">
                    <span className="font-display text-4xl sm:text-5xl font-bold leading-none text-[#D8D5CD] transition-colors group-hover:text-[#E32726]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-display text-2xl sm:text-[1.7rem] font-bold uppercase leading-tight text-[#181A1E]">{title}</h3>
                      <p className="mt-1.5 max-w-lg leading-relaxed text-[#5D646E]">{desc}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Featured projects ── */}
      <section id="projects" className="py-20 sm:py-28 scroll-mt-20" style={{ background: INK }}>
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <Kicker>Featured Projects</Kicker>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-white">
                Work we're proud<br />to fly a drone over
              </h2>
            </Reveal>
            <Reveal delay={1}>
              <a href="#gallery" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#2B2F36] px-6 font-bold text-white hover:border-[#E32726] transition-colors">
                View the aerial gallery <ArrowRight className="h-4 w-4" style={{ color: RED }} />
              </a>
            </Reveal>
          </div>

          <div className="mt-12 grid md:grid-cols-3 gap-5">
            {PROJECTS.map((p, i) => (
              <Reveal key={p.n} delay={i}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-[#15171B] ring-1 ring-[#2B2F36] transition-all duration-300 hover:-translate-y-1.5 hover:ring-[#E32726]/60">
                  <div className="relative h-60 overflow-hidden">
                    <img src={p.img} alt={`${p.kick} — ${p.title}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute left-4 top-4 font-display text-lg font-bold text-white/95" style={{ textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>{p.n}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.18em]" style={{ color: RED }}>{p.kick}</p>
                    <h3 className="mt-2 font-display text-3xl font-bold uppercase leading-tight text-white">{p.title}</h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#A7ABB3]">{p.desc}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {p.tags.map((tg) => (
                        <li key={tg} className="rounded-full border border-[#2B2F36] px-3 py-1.5 text-xs font-bold text-[#C9CDD3]">{tg}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Aerial gallery ── */}
      <section id="gallery" className="overflow-hidden py-20 sm:py-24 scroll-mt-20" style={{ background: PAPER }}>
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <Kicker light={false}>Our Work, From Above</Kicker>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-[#181A1E]">
                Built to face<br />Florida weather
              </h2>
            </Reveal>
            <Reveal delay={1}>
              <div className="flex items-center gap-2">
                <span className="mr-1 hidden text-sm font-semibold text-[#5D646E] sm:inline">Drag to explore</span>
                <button type="button" aria-label="Scroll gallery back" onClick={() => scrollGallery(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-[#DCDEE2] bg-white text-[#181A1E] active:scale-90 transition-transform hover:border-[#E32726]">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" aria-label="Scroll gallery forward" onClick={() => scrollGallery(1)} className="grid h-11 w-11 place-items-center rounded-full text-white active:scale-90 transition-transform" style={{ background: RED }}>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
        <Reveal delay={1}>
          <div
            ref={galleryRef}
            className="mt-10 flex gap-4 overflow-x-auto px-4 sm:px-[max(1.5rem,calc((100vw-1280px)/2+1.5rem))] pb-4 cursor-grab active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onPointerDown={(e) => {
              const el = galleryRef.current;
              if (!el) return;
              galleryDrag.current = { down: true, startX: e.clientX, startScroll: el.scrollLeft };
            }}
            onPointerMove={(e) => {
              const el = galleryRef.current;
              if (!el || !galleryDrag.current.down) return;
              el.scrollLeft = galleryDrag.current.startScroll - (e.clientX - galleryDrag.current.startX);
            }}
            onPointerUp={() => { galleryDrag.current.down = false; }}
            onPointerLeave={() => { galleryDrag.current.down = false; }}
          >
            {GALLERY.map((g) => (
              <figure key={g.label} className="group relative w-[78vw] max-w-[420px] shrink-0 overflow-hidden rounded-3xl shadow-lg sm:w-[420px]">
                <img src={g.img} alt={`${g.label} — ${g.sub}`} loading="lazy" draggable={false} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-5 pt-12">
                  <span className="block font-display text-xl font-bold uppercase text-white">{g.label}</span>
                  <span className="text-sm text-[#C9CDD3]">{g.sub}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── Before / After + counters ── */}
      <section className="relative overflow-hidden py-20 sm:py-28" style={{ background: `linear-gradient(180deg, ${INK}, #121419 55%, ${INK})` }}>
        <div className="container relative">
          <Reveal className="mx-auto max-w-2xl text-center">
            <Kicker center>Before We Finish, Scroll The Story</Kicker>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-white">
              Old roof: borrowed time.<br />New roof: <span style={{ color: RED }}>decades of calm.</span>
            </h2>
            <p className="mt-4 text-[#A7ABB3]">Drag the handle to watch the transformation — faded, patched and one storm away becomes finished, warrantied and final-inspected.</p>
          </Reveal>
          <Reveal delay={1} className="mx-auto mt-10 max-w-4xl">
            <BeforeAfter />
            <p className="mt-3 text-center text-sm text-[#70757D]">Drag, or use ← → keys when focused</p>
          </Reveal>

          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { v: 20, s: "+", label: "Years in business" },
              { v: 50, s: "-yr", label: "Product warranty" },
              { v: 10, s: "-yr", label: "Workmanship guarantee" },
              { v: 24, s: " hrs", label: "To your free estimate" },
            ].map((st, i) => (
              <Reveal key={st.label} delay={i}>
                <div className="rounded-3xl border border-[#2B2F36] bg-[#15171B] p-6 text-center">
                  <p className="font-display text-4xl sm:text-5xl font-bold text-white">
                    <Counter to={st.v} /><span style={{ color: RED }}>{st.s}</span>
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#A7ABB3]">{st.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      <section id="reviews" className="py-20 sm:py-28 scroll-mt-20" style={{ background: PAPER }}>
        <div className="container">
          <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-10 items-center">
            <Reveal>
              <Kicker light={false}>Customer Reviews</Kicker>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-[#181A1E]">
                Homeowners notice<br />the difference
              </h2>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Stars className="h-5 w-5" />
                <span className="text-lg font-bold text-[#181A1E]">{RATING} average</span>
                <span className="text-[#5D646E]">• {REVIEW_COUNT} verified Google reviews</span>
              </div>
              <p className="mt-4 max-w-md leading-relaxed text-[#5D646E]">
                Hear it from your neighbors — from Boca Raton tile repairs to warehouse re-roofs in Davie,
                the standard is the same everywhere we work.
              </p>
              <div className="mt-7 flex gap-2">
                <button type="button" aria-label="Previous review" onClick={() => setTIndex((tIndex - 1 + REVIEWS.length) % REVIEWS.length)} className="review-nav review-nav-prev grid h-11 w-11 place-items-center rounded-full border border-[#DCDEE2] bg-white text-[#181A1E]">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" aria-label="Next review" onClick={() => setTIndex((tIndex + 1) % REVIEWS.length)} className="review-nav review-nav-next grid h-11 w-11 place-items-center rounded-full text-white" style={{ background: RED }}>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </Reveal>
            <Reveal delay={1}>
              <div className="relative rounded-3xl bg-white p-7 sm:p-10 shadow-xl ring-1 ring-[#E4E2DB] min-h-[320px] flex flex-col">
                <span className="absolute right-7 top-5 font-display text-6xl font-bold leading-none text-[#F0EFE9] select-none" aria-hidden="true">”</span>
                <Stars className="h-5 w-5" />
                <motion.blockquote
                  key={tIndex}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 0.9, 0.28, 1] }}
                  className="relative mt-5 flex-1 text-lg sm:text-xl leading-relaxed text-[#2A2E34]"
                >
                  “{t.text}”
                </motion.blockquote>
                <p className="mt-6 font-bold text-[#181A1E]">
                  {t.name}
                  <span className="block text-sm font-semibold" style={{ color: RED }}>{t.place}</span>
                </p>
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {REVIEWS.map((r, i) => (
                    <button
                      key={r.name} type="button" aria-label={`Go to review from ${r.name}`} aria-current={i === tIndex}
                      onClick={() => setTIndex(i)}
                      className="review-dot grid h-11 w-11 place-items-center -mx-1.5"
                    >
                      <span className={`review-dot-bar block h-2 rounded-full ${i === tIndex ? "w-9" : "w-2 bg-[#DCDEE2]"}`} style={i === tIndex ? { background: RED } : undefined} />
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Crew story ── */}
      <section id="crew" className="py-20 sm:py-28 scroll-mt-20" style={{ background: INK }}>
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <Reveal>
              <div className="relative">
                <img src={IMG.crew} alt="Palmetto Metal Roofing crew installing a metal roof in South Florida" loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl" />
                <div className="absolute -bottom-5 left-5 rounded-2xl px-5 py-4 shadow-xl" style={{ background: RED }}>
                  <span className="font-display text-2xl font-bold uppercase text-white">One team. 20+ years.</span>
                  <span className="block text-sm font-semibold text-white/85">Zero shortcuts.</span>
                </div>
              </div>
            </Reveal>
            <div>
              <Reveal>
                <Kicker>The Crew Behind Every Detail</Kicker>
                <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-white">
                  One team. 20+ years.<br />Zero shortcuts.
                </h2>
                <p className="mt-4 leading-relaxed text-[#A7ABB3]">
                  We're locally owned and operated — the same trucks, the same crews, the same standards
                  from Oakland Park to Stuart. When you call Palmetto, the people who inspect your roof
                  are the people who stand behind it.
                </p>
              </Reveal>
              <div className="mt-7 space-y-4">
                {[
                  ["Locally owned, locally crewed", "No traveling sales teams — your roof is installed by the people who estimated it."],
                  ["Documented at every stage", "Photos of underlayment, flashings and fastening patterns sent to you as we go."],
                  ["Final-inspected, every job", "A supervisor walkthrough and photo record before we hand you the warranty paperwork."],
                ].map(([h, d], i) => (
                  <Reveal key={h} delay={i}>
                    <div className="flex gap-3.5">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full" style={{ background: `${RED}26` }}>
                        <Check className="h-4 w-4" style={{ color: RED }} />
                      </span>
                      <p className="leading-relaxed text-[#A7ABB3]"><span className="font-bold text-white">{h}.</span> {d}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
              <Reveal delay={3}>
                <div className="mt-9 flex flex-wrap gap-3">
                  <a href="#final-estimate" className="inline-flex min-h-13 items-center gap-2 rounded-full px-7 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white active:scale-[0.98] transition-transform" style={{ background: RED }}>
                    Meet Us At Your Roof <ArrowRight className="h-5 w-5" />
                  </a>
                  <a href={PHONE_HREF} className="inline-flex min-h-13 items-center gap-2 rounded-full border border-[#2B2F36] px-6 py-3.5 font-bold text-white hover:border-[#E32726] transition-colors">
                    <Phone className="h-4 w-4" style={{ color: RED }} /> {PHONE}
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── Final CTA + estimate ── */}
      <section id="final-estimate" className="relative overflow-hidden py-20 sm:py-28 scroll-mt-20" style={{ background: `linear-gradient(180deg, ${INK}, #121419)` }}>
        <img src={IMG.tileAerial} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-15" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D0E11] via-[#0D0E11]/70 to-[#0D0E11]" />
        <div className="container relative">
          <div className="grid lg:grid-cols-[1fr_1.05fr] gap-10 items-start">
            <Reveal>
              <div className="lg:pt-4">
                <Kicker>Free, Detailed Estimates</Kicker>
                <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-white">
                  Let's look at your roof — so you never have to
                </h2>
                <p className="mt-4 max-w-lg leading-relaxed text-[#A7ABB3]">
                  Tell us about your home and we'll prepare a free, detailed estimate. No-money-down
                  financing available through GreenSky & Fortifi for qualified homeowners.
                </p>
                <ul className="mt-7 space-y-3.5">
                  {[
                    "Free detailed written estimate",
                    "Up to 50-year product warranty + 10-year workmanship guarantee",
                    "No money down — GreenSky & Fortifi financing options",
                    `${LICENSE_LINE} • CCC0000000 placeholder — owner to confirm`,
                  ].map((b) => (
                    <li key={b} className="flex items-start gap-2.5 font-medium text-[#E8E9EB]">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: `${RED}26` }}>
                        <Check className="h-3.5 w-3.5" style={{ color: RED }} />
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
                <p className="mt-7 flex items-center gap-2 text-sm text-[#A7ABB3]">
                  <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: RED }} />
                  A real expert reviews every request — and every roof gets a final inspection.
                </p>
              </div>
            </Reveal>
            <Reveal delay={1}>
              <EstimateForm id="final-estimate-form" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Service area ── */}
      <section id="areas" className="py-20 sm:py-24 scroll-mt-20" style={{ background: PAPER }}>
        <div className="container">
          <Reveal className="mx-auto max-w-2xl text-center">
            <Kicker center light={false}>Serving South Florida</Kicker>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold uppercase leading-[1.02] text-[#181A1E]">
              Miami-Dade • Broward • Palm Beach<br />Martin • St. Lucie
            </h2>
            <p className="mt-4 text-[#5D646E] leading-relaxed">
              Locally owned and operated with crews staged across the coast — so a free estimate is
              never more than a day away, anywhere in our service area.
            </p>
          </Reveal>
          <Reveal delay={1}>
            <ul className="mx-auto mt-9 flex max-w-3xl flex-wrap justify-center gap-2.5">
              {CITIES.map((c) => (
                <li key={c} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#2A2E34] ring-1 ring-[#E4E2DB] hover:ring-[#E32726] transition-shadow">
                  <MapPin className="h-3.5 w-3.5" style={{ color: RED }} /> {c}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={2}>
            <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center justify-between gap-4 rounded-3xl bg-[#15171B] px-7 py-6 text-center sm:flex-row sm:text-left">
              <div className="flex items-center gap-3.5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl" style={{ background: `${RED}26` }}>
                  <HomeIcon className="h-6 w-6" style={{ color: RED }} />
                </span>
                <p className="font-bold text-white">
                  {BRAND} — South Florida
                  <span className="block text-sm font-medium text-[#A7ABB3]">Serving Palm Beach, Broward, Miami-Dade, Martin & St. Lucie</span>
                </p>
              </div>
              <a href={PHONE_HREF} className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold text-white active:scale-[0.98] transition-transform" style={{ background: RED }}>
                <Phone className="h-4 w-4" /> {PHONE}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[#2B2F36] pt-14 pb-8" style={{ background: INK }}>
        <div className="container">
          <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <div>
              <Wordmark light />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#A7ABB3]">
                Metal, tile, shingle and flat roofing installed to spec and final-inspected — across
                Miami-Dade, Broward, Palm Beach, Martin & St. Lucie.
              </p>
              <div className="mt-5 flex items-center gap-2">
                <Stars className="h-4 w-4" />
                <span className="text-sm font-bold text-white">{RATING}</span>
                <span className="text-sm text-[#A7ABB3]">({REVIEW_COUNT} Google reviews)</span>
              </div>
            </div>
            <nav aria-label="Roofing services">
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white">Roof Systems</h3>
              <ul className="mt-4 space-y-1 text-sm font-medium text-[#A7ABB3]">
                {SYSTEMS.map((s) => (
                  <li key={s.title}><a href="#systems" className="inline-flex min-h-11 items-center hover:text-white transition-colors">{s.title}</a></li>
                ))}
                <li><a href="#visualizer" className="inline-flex min-h-11 items-center hover:text-white transition-colors">Roof Visualizer</a></li>
              </ul>
            </nav>
            <nav aria-label="Company">
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white">Company</h3>
              <ul className="mt-4 space-y-1 text-sm font-medium text-[#A7ABB3]">
                <li><a href="#projects" className="inline-flex min-h-11 items-center hover:text-white transition-colors">Featured Projects</a></li>
                <li><a href="#gallery" className="inline-flex min-h-11 items-center hover:text-white transition-colors">Aerial Gallery</a></li>
                <li><a href="#reviews" className="inline-flex min-h-11 items-center hover:text-white transition-colors">Reviews</a></li>
                <li><a href="#areas" className="inline-flex min-h-11 items-center hover:text-white transition-colors">Service Area</a></li>
                <li><a href="#estimate" className="inline-flex min-h-11 items-center hover:text-white transition-colors">Free Estimate</a></li>
              </ul>
            </nav>
            <div>
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white">Contact</h3>
              <ul className="mt-4 space-y-3 text-sm font-medium text-[#A7ABB3]">
                <li>
                  <a href={PHONE_HREF} className="inline-flex min-h-11 items-center gap-2 font-bold text-white hover:text-[#FF8A88] transition-colors">
                    <Phone className="h-4 w-4" style={{ color: RED }} /> {PHONE}
                  </a>
                </li>
                <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: RED }} /> Serving South Florida — Oakland Park & Stuart crews</li>
                <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" style={{ color: RED }} /> {LICENSE_LINE}</li>
                <li className="flex items-start gap-2"><Building2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: RED }} /> Residential & commercial • Replacement & repair</li>
              </ul>
              <div className="mt-5 flex gap-2">
                <a href="#top" aria-label="Palmetto Metal Roofing on Facebook" className="grid h-11 w-11 place-items-center rounded-full border border-[#2B2F36] text-[#C9CDD3] hover:border-[#E32726] hover:text-white transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#top" aria-label="Palmetto Metal Roofing on Instagram" className="grid h-11 w-11 place-items-center rounded-full border border-[#2B2F36] text-[#C9CDD3] hover:border-[#E32726] hover:text-white transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#2B2F36] pt-6 text-center text-sm text-[#70757D] sm:flex-row sm:text-left">
            <p>© {new Date().getFullYear()} {BRAND}. All rights reserved.</p>
            <p>Licensed & insured in Florida • Placeholder license/phone — owner to confirm before launch</p>
          </div>
        </div>
      </footer>

      {/* Mobile sticky call bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#2B2F36] px-3 py-2.5 sm:hidden" style={{ background: `${INK}F5`, backdropFilter: "blur(10px)" }}>
        <div className="flex gap-2">
          <a href={PHONE_HREF} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-[#2B2F36] font-bold text-white active:scale-[0.98] transition-transform">
            <Phone className="h-4 w-4" style={{ color: RED }} /> Call {PHONE}
          </a>
          <a href="#estimate" className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full font-display text-base font-bold uppercase text-white active:scale-[0.98] transition-transform" style={{ background: RED }}>
            Free Estimate <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
      {/* spacer so footer isn't hidden behind mobile bar */}
      <div className="h-[68px] sm:hidden" style={{ background: INK }} aria-hidden="true" />
    </div>
  );
}
