import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "framer-motion";
import { CalendarDays, Clock, MapPin, MessageCircle, Heart, Music, VolumeX, Sparkles, Languages } from "lucide-react";
import "./styles.css";

const CONFIG = {
  bride: "Shaik Farhana",
  groom: "Mohammad Ayub",
  weddingDateISO: "2026-06-07T11:30:00+05:30",
  venue: "Sri Chinni Krishna Function Hall",
  address: "LBS Nagar, Perala, Chirala, Bapatla District, Andhra Pradesh",
  mapsQuery: "Sri Chinni Krishna Function Hall LBS Nagar Perala Chirala Andhra Pradesh",
  rsvpPhone: "", // Optional: add country code, e.g. "919876543210"
  bedrockApiUrl: "", // Optional: paste Lambda Function URL here after AWS setup
};

function App() {
  const weddingDate = useMemo(() => new Date(CONFIG.weddingDateISO), []);
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(weddingDate));
  const [musicOn, setMusicOn] = useState(false);
  const [language, setLanguage] = useState("en");
  const [guestName, setGuestName] = useState("");
  const [aiGreeting, setAiGreeting] = useState("");
  const [loadingGreeting, setLoadingGreeting] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(getTimeLeft(weddingDate)), 1000);
    return () => clearInterval(timer);
  }, [weddingDate]);

  const text = language === "en" ? EN : URDU_ROMAN;
  const whatsappText = encodeURIComponent(`Assalamu Alaikum, I received the wedding invitation for ${CONFIG.bride} and ${CONFIG.groom}. InshaAllah, I will attend.`);
  const whatsappHref = CONFIG.rsvpPhone ? `https://wa.me/${CONFIG.rsvpPhone}?text=${whatsappText}` : `https://wa.me/?text=${whatsappText}`;

  async function generateGreeting() {
    if (!CONFIG.bedrockApiUrl) {
      setAiGreeting("Add your AWS Lambda Function URL in CONFIG.bedrockApiUrl to enable Bedrock AI greetings.");
      return;
    }
    setLoadingGreeting(true);
    try {
      const res = await fetch(CONFIG.bedrockApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName: guestName || "Guest", bride: CONFIG.bride, groom: CONFIG.groom }),
      });
      const data = await res.json();
      setAiGreeting(data.greeting || "Welcome to our wedding invitation.");
    } catch (error) {
      setAiGreeting("AI greeting is not available right now. Please check your Lambda URL and CORS settings.");
    } finally {
      setLoadingGreeting(false);
    }
  }

  return (
    <main className="site">
      <div className="backgroundGlow" />
      <FloatingOrnaments />

      <div className="topActions">
        <button onClick={() => setLanguage(language === "en" ? "ur" : "en")} className="roundBtn" aria-label="Toggle language"><Languages size={19} /></button>
        <button onClick={() => setMusicOn(!musicOn)} className="roundBtn" aria-label="Toggle music">{musicOn ? <Music size={19} /> : <VolumeX size={19} />}</button>
      </div>

      {musicOn && <div className="musicNote">Soft background music: add your own MP3 in /public and use an audio tag.</div>}

      <section className="hero">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="card heroCard">
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="overline">{text.bismillah}</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="name">{CONFIG.bride}</motion.h1>
          <div className="divider"><span /><Heart className="heart" /><span /></div>
          <motion.h2 initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="name">{CONFIG.groom}</motion.h2>
          <p className="intro">{text.intro}</p>
          <div className="countdown"><CountdownBox label={text.days} value={timeLeft.days} /><CountdownBox label={text.hours} value={timeLeft.hours} /><CountdownBox label={text.minutes} value={timeLeft.minutes} /><CountdownBox label={text.seconds} value={timeLeft.seconds} /></div>
          <div className="heroActions"><a href="#events" className="primaryBtn">{text.viewEvents}</a><a href={whatsappHref} target="_blank" rel="noreferrer" className="secondaryBtn"><MessageCircle size={18} /> {text.rsvp}</a></div>
        </motion.div>
      </section>

      <section id="events" className="section"><SectionTitle small={text.eventsSmall} title={text.eventsTitle} />
        <div className="eventGrid"><EventCard title="Haldi Ceremony" date="Saturday, 6th June 2026" time="At Our Residence" location="Residence" description="Join us for a joyful Haldi ceremony with family blessings, laughter, and celebration." /><EventCard title="Nikah Ceremony" date="Sunday, 7th June 2026" time="11:30 AM onwards, Lunch follows" location={`${CONFIG.venue}, ${CONFIG.address}`} description="Your presence and duas will make this blessed occasion even more special." /></div>
      </section>

      <section className="section pale"><SectionTitle small="Venue" title={CONFIG.venue} /><p className="centerText">{CONFIG.address}</p><a className="primaryBtn mapBtn" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.mapsQuery)}`} target="_blank" rel="noreferrer"><MapPin size={18} /> Open Google Maps</a></section>

      <section className="section"><div className="card aiCard"><SectionTitle small="Amazon Bedrock Optional" title="Personal AI Welcome" /><p className="centerText">Type a guest name and generate a warm welcome message using Amazon Bedrock through AWS Lambda.</p><div className="aiForm"><input value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Guest name, e.g. Faheem Bhai" /><button onClick={generateGreeting} className="primaryBtn" disabled={loadingGreeting}>{loadingGreeting ? "Generating..." : "Generate Greeting"}</button></div>{aiGreeting && <p className="aiOutput">{aiGreeting}</p>}</div></section>

      <section className="section"><div className="card blessing"><SectionTitle small={text.duaSmall} title={text.duaTitle} /><p>{text.dua}</p><p className="signature">With best compliments from near & dear</p></div></section>
      <footer>Made with love for {CONFIG.bride} & {CONFIG.groom}</footer>
    </main>
  );
}

const EN = { bismillah: "In the name of Allah, the Most Merciful", intro: "With the blessings of our families, we request your gracious presence on the auspicious occasion of our wedding ceremony.", days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", viewEvents: "View Events", rsvp: "RSVP on WhatsApp", eventsSmall: "Wedding Events", eventsTitle: "Celebrate With Us", duaSmall: "Dua & Blessings", duaTitle: "We Await Your Presence", dua: "May Allah bless this union with love, mercy, happiness, and togetherness. Please join us and bless the couple on their special day." };
const URDU_ROMAN = { bismillah: "Bismillah-ir-Rahman-ir-Rahim", intro: "Hum apki shirkat aur duaon ke talabgaar hain. Bara-e-karam is mubarak mauqe par tashreef laayen.", days: "Din", hours: "Ghante", minutes: "Minutes", seconds: "Seconds", viewEvents: "Events Dekhein", rsvp: "WhatsApp RSVP", eventsSmall: "Wedding Events", eventsTitle: "Hamare Saath Shamil Hon", duaSmall: "Dua aur Barkat", duaTitle: "Apki Aamad Ka Intezar Hai", dua: "Allah is rishte ko mohabbat, rehmat, khushi aur barkat se nawaze. Aapki dua aur shirkat hamare liye qeemti hai." };

function CountdownBox({ label, value }) { return <div className="countBox"><div>{String(value).padStart(2, "0")}</div><span>{label}</span></div>; }
function EventCard({ title, date, time, location, description }) { return <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="card eventCard"><h3>{title}</h3><Info icon={<CalendarDays size={18} />} text={date} /><Info icon={<Clock size={18} />} text={time} /><Info icon={<MapPin size={18} />} text={location} /><p>{description}</p></motion.div>; }
function Info({ icon, text }) { return <div className="info"><span>{icon}</span><p>{text}</p></div>; }
function SectionTitle({ small, title }) { return <div className="sectionTitle"><p>{small}</p><h2>{title}</h2></div>; }
function FloatingOrnaments() { return <div className="ornaments"><Sparkles className="sparkle s1" /><Sparkles className="sparkle s2" /><Sparkles className="sparkle s3" /></div>; }
function getTimeLeft(targetDate) { const diff = Math.max(targetDate.getTime() - Date.now(), 0); return { days: Math.floor(diff / 86400000), hours: Math.floor((diff / 3600000) % 24), minutes: Math.floor((diff / 60000) % 60), seconds: Math.floor((diff / 1000) % 60) }; }

createRoot(document.getElementById("root")).render(<App />);
