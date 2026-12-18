"use client";

import { useMemo, useState } from "react";
import { Activity, ArrowRight, CalendarDays, Check, ChevronDown, Clock3, Compass, Dumbbell, Heart, LayoutDashboard, MapPin, Menu, Search, Sparkles, Users, X } from "lucide-react";

type Session = { id: number; title: string; category: string; studio: string; area: string; instructor: string; day: string; time: string; duration: number; price: number; spots: number; tone: string; icon: string };
const initialSessions: Session[] = [
  { id: 1, title: "Morning Flow", category: "Yoga", studio: "The Still House", area: "Jumeirah, Dubai", instructor: "Maya Hassan", day: "Today", time: "9:00 AM", duration: 60, price: 85, spots: 4, tone: "sage", icon: "✺" },
  { id: 2, title: "Reformer Pilates", category: "Pilates", studio: "Form Studio", area: "Al Wasl, Dubai", instructor: "Nour Ali", day: "Today", time: "10:30 AM", duration: 50, price: 120, spots: 2, tone: "sand", icon: "◉" },
  { id: 3, title: "Slow Flow & Restore", category: "Yoga", studio: "The Still House", area: "Jumeirah, Dubai", instructor: "Maya Hassan", day: "Today", time: "6:00 PM", duration: 75, price: 95, spots: 7, tone: "clay", icon: "☼" },
  { id: 4, title: "Sound Meditation", category: "Meditation", studio: "Pause Wellness", area: "Business Bay, Dubai", instructor: "Sara Omar", day: "Tomorrow", time: "7:00 PM", duration: 45, price: 70, spots: 6, tone: "lavender", icon: "≈" },
  { id: 5, title: "Strength Pilates", category: "Pilates", studio: "Form Studio", area: "Al Wasl, Dubai", instructor: "Nour Ali", day: "Tomorrow", time: "8:30 AM", duration: 50, price: 110, spots: 3, tone: "sand", icon: "◉" },
  { id: 6, title: "Breathwork Reset", category: "Breathwork", studio: "Pause Wellness", area: "Business Bay, Dubai", instructor: "Sara Omar", day: "Friday", time: "5:30 PM", duration: 40, price: 65, spots: 9, tone: "sage", icon: "✧" },
];

const categories = ["All", "Yoga", "Pilates", "Meditation", "Breathwork"];
type View = "discover" | "bookings" | "business";
const money = (value: number) => new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED", maximumFractionDigits: 0 }).format(value);

export default function Home() {
  const [view, setView] = useState<View>("discover");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sessions, setSessions] = useState(initialSessions);
  const [bookings, setBookings] = useState<number[]>([]);
  const [selected, setSelected] = useState<Session | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("");
  const [businessMode, setBusinessMode] = useState(false);

  const filtered = useMemo(() => sessions.filter((s) =>
    (category === "All" || s.category === category) &&
    [s.title, s.studio, s.area, s.instructor, s.category].join(" ").toLowerCase().includes(query.toLowerCase())
  ), [sessions, category, query]);

  function reserve(id: number) {
    if (bookings.includes(id)) { setNotice("This class is already in your demo bookings."); return; }
    setBookings((current) => [...current, id]);
    setSelected(null);
    setNotice("Demo booking saved. Connect an account and booking backend before accepting real reservations.");
  }
  function addSession() {
    const next: Session = { id: Date.now(), title: "New studio class", category: "Yoga", studio: "Your studio", area: "Dubai, UAE", instructor: "Studio instructor", day: "Friday", time: "9:00 AM", duration: 60, price: 85, spots: 8, tone: "sage", icon: "✺" };
    setSessions((current) => [...current, next]);
    setNotice("Sample class added to this session only.");
  }

  return <main className="app-shell">
    <aside className={mobileNav ? "sidebar open" : "sidebar"}>
      <a className="wordmark" href="#" onClick={() => setView("discover")}>still<span>.</span><small>WELLNESS, IN YOUR RHYTHM</small></a>
      <div className="side-label">YOUR SPACE</div>
      <nav className="side-nav">
        <button className={view === "discover" ? "selected" : ""} onClick={() => {setView("discover");setMobileNav(false)}}><Compass size={18}/> Discover</button>
        <button className={view === "bookings" ? "selected" : ""} onClick={() => {setView("bookings");setMobileNav(false)}}><CalendarDays size={18}/> My bookings <span className="nav-count">{bookings.length}</span></button>
        <button onClick={() => {setView("discover");setCategory("All");setMobileNav(false)}}><Heart size={18}/> Saved studios</button>
      </nav>
      <div className="side-label partner-label">FOR BUSINESSES</div>
      <nav className="side-nav">
        <button className={view === "business" ? "selected" : ""} onClick={() => {setView("business");setMobileNav(false)}}><LayoutDashboard size={18}/> Studio dashboard</button>
      </nav>
      <div className="sidebar-bottom"><div className="side-orb">✳</div><strong>Your time. Your pace.</strong><p>A little room in the day to feel more like you.</p><span>MADE FOR THE UAE</span></div>
    </aside>

    <section className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation">{mobileNav ? <X/> : <Menu/>}</button>
        <div className="crumb">UAE <span>/</span> DUBAI</div>
        <div className="top-actions"><button className="locale">EN <ChevronDown size={13}/></button><div className="avatar">G</div></div>
      </header>

      {view === "discover" && <>
        <section className="welcome">
          <div className="welcome-copy"><span className="eyebrow"><Sparkles size={13}/> A MORE MINDFUL WAY TO MOVE</span><h1>Find your<br/><em>feel-good</em> place.</h1><p>Thoughtful movement, good people, and a little more space for yourself. Find your next class across Dubai.</p><button className="primary-button" onClick={() => document.getElementById("classes")?.scrollIntoView({behavior:"smooth"})}>Explore classes <ArrowRight size={16}/></button></div>
          <div className="welcome-art"><div className="art-sun"/><div className="art-shape shape-one"/><div className="art-shape shape-two"/><span className="art-caption">A softer kind of schedule.</span><span className="art-stamp">S<span>·</span></span></div>
        </section>
        <div className="section-heading"><div><span className="eyebrow">CURATED FOR YOUR EVERYDAY</span><h2>Make a little room.</h2><p>Find a class that meets you where you are.</p></div><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search classes, studios, areas"/></div></div>
        <div className="filters">{categories.map((item)=><button key={item} className={category===item?"filter active":"filter"} onClick={()=>setCategory(item)}>{item}</button>)}</div>
        <section className="session-grid" id="classes">{filtered.map((s)=><article className="session-card" key={s.id}><div className={"session-art "+s.tone}><span className="art-symbol">{s.icon}</span><span className="class-type">{s.category}</span><span className="spots-left">{s.spots} spots left</span></div><div className="session-content"><div className="studio-line"><MapPin size={12}/>{s.studio} · {s.area}</div><h3>{s.title}</h3><p className="instructor">with {s.instructor}</p><div className="session-meta"><span><CalendarDays size={13}/>{s.day}</span><span><Clock3 size={13}/>{s.time}</span></div><div className="card-bottom"><strong>{money(s.price)}</strong><button className="small-button" onClick={()=>setSelected(s)}>{bookings.includes(s.id)?"Booked":"View class"} <ArrowRight size={14}/></button></div></div></article>)}</section>
        <section className="business-banner"><div><span className="eyebrow">FOR STUDIO OWNERS</span><h2>Your studio, in good company.</h2><p>Bring your schedule, team and community together. Meet the platform built for wellness businesses.</p><button className="text-button" onClick={()=>setView("business")}>Explore the studio portal <ArrowRight size={15}/></button></div><div className="banner-icon"><Activity size={65}/><span>STILL PARTNER</span></div></section>
      </>}

      {view === "bookings" && <section className="content-view"><span className="eyebrow">YOUR WEEK, AT A GLANCE</span><h1>My <em>bookings.</em></h1><p className="view-intro">Your upcoming wellness moments, all in one place.</p>{bookings.length ? <div className="booking-list">{sessions.filter(s=>bookings.includes(s.id)).map(s=><article className="booking-row" key={s.id}><div className={"booking-date "+s.tone}>{s.day.slice(0,3)}</div><div className="booking-details"><strong>{s.title}</strong><span>{s.studio} · {s.day} at {s.time}</span></div><span className="booking-price">{money(s.price)}</span><span className="confirmed"><Check size={14}/> Demo saved</span></article>)}</div> : <div className="empty-state"><CalendarDays size={34}/><h3>Nothing on the calendar. Yet.</h3><p>Find a class that feels right and save a demo booking here.</p><button className="primary-button" onClick={()=>setView("discover")}>Explore classes <ArrowRight size={15}/></button></div>}</section>}

      {view === "business" && <section className="content-view"><span className="eyebrow">STILL PARTNER · BUSINESS PORTAL</span><h1>Your studio, <em>in rhythm.</em></h1><p className="view-intro">A first look at the tools to run your wellness business.</p><div className="business-stats"><div><span>UPCOMING DEMO BOOKINGS</span><strong>{bookings.length}</strong><small>Across this preview</small></div><div><span>LISTED CLASSES</span><strong>{sessions.length}</strong><small>Sample timetable</small></div><div><span>MONTHLY REVENUE</span><strong>—</strong><small>Connect payments to report revenue</small></div></div><div className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR TIMETABLE</span><h2>Upcoming classes</h2></div><button className="primary-button" onClick={addSession}>+ Add sample class</button></div><div className="business-table">{sessions.map(s=><div className="business-row" key={s.id}><div className={"mini-symbol "+s.tone}>{s.icon}</div><div className="business-class"><strong>{s.title}</strong><span>{s.studio} · {s.instructor}</span></div><div className="business-time">{s.day}<small>{s.time}</small></div><div className="business-price">{money(s.price)}</div><div className="business-capacity"><Users size={14}/>{s.spots} spaces</div></div>)}</div></div><div className="launch-note"><strong>Prototype note</strong><p>This portal is a front-end preview. Secure staff access, multiple locations, recurring schedules, customer CRM, attendance, packages, payment reconciliation and reporting are part of the backend implementation still to come.</p></div></section>}

      <footer className="footer"><a className="footer-logo" href="#">still.</a><span>Wellness, in your rhythm.</span><span>Dubai, UAE · AED</span></footer>
    </section>

    {selected && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}><section className="booking-modal"><button className="modal-close" onClick={()=>setSelected(null)} aria-label="Close"><X size={18}/></button><span className="eyebrow">CLASS DETAILS</span><h2>{selected.title}</h2><p>{selected.studio} · {selected.area}</p><div className="modal-facts"><span><CalendarDays size={15}/>{selected.day}, {selected.time}</span><span><Clock3 size={15}/>{selected.duration} minutes</span><span><MapPin size={15}/>{selected.instructor}</span></div><div className="modal-total"><span>Class price</span><strong>{money(selected.price)}</strong></div><button className="primary-button full-button" onClick={()=>reserve(selected.id)}>Save demo booking <ArrowRight size={15}/></button><small>Demo only — no payment is collected and no studio is notified.</small></section></div>}
    {notice && <div className="toast" role="status">{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss"><X size={14}/></button></div>}
  </main>;
}