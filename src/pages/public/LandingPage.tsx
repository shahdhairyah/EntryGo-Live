import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { QrCode, ShieldCheck, Zap, Users, Smartphone, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-20 py-6">
      {/* Hero Section */}
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            EntryGo 2.0 · Atomic QR Admission Engine
          </div>
          <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            Free QR Entry Passes for{" "}
            <span className="text-sky-400">High-Velocity Events</span>
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Upload your registrations sheet, generate 192-bit random bearer QR passes in seconds,
            and turn any smartphone into a real-time gate scanner. Screenshots work once—every
            duplicate scan is blocked atomically in PostgreSQL.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to={user ? "/dashboard" : "/login"}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-600/25 hover:bg-sky-500"
            >
              {user ? "Open Organiser Dashboard" : "Get Started Free"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/gate"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-slate-100 hover:border-sky-500/40"
            >
              <QrCode className="h-4 w-4 text-sky-400" />
              Open Gate Scanner
            </Link>
          </div>
        </motion.div>

        {/* Authentic UI Preview Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl"
        >
          <div className="overflow-hidden rounded-2xl border border-slate-800">
            <img
              src="/art/crowd.jpg"
              alt="Live event crowd"
              className="h-52 w-full object-cover"
            />
          </div>
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Live Gate Verdict
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                FIRST ENTRY · OK
              </span>
            </div>
            <h2 className="font-display text-2xl text-white">Atomic Single-Scan Guarantee</h2>
            <p className="text-sm text-slate-400">
              Backed by PostgreSQL unique partial index{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-sky-300">
                gp_scans_first_once
              </code>
              . Even if two gates scan the same screenshot in the same millisecond, only one
              succeeds.
            </p>
          </div>
        </motion.div>
      </section>

      {/* Capabilities */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold text-white">
            Built for Organisers, Attendees &amp; Gate Staff
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Zero app installs required for attendees or volunteers.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Users,
              title: "1. Organiser Console",
              desc: "Import CSV or paste from Google Sheets, assign Standard/VIP/Backstage tiers, and distribute passes via WhatsApp or email."
            },
            {
              icon: Smartphone,
              title: "2. Attendee Pass",
              desc: "Attendees open their unique link (/p/#TOKEN) with zero login required, view their QR code, and save or share it."
            },
            {
              icon: Zap,
              title: "3. Multi-Gate Scanner",
              desc: "Volunteers enter the 8-character gate code at /gate, scan with rear/front camera or flashlight, and see instant verdicts."
            }
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
            >
              <item.icon className="mb-4 h-7 w-7 text-sky-400" />
              <h3 className="font-display text-xl font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Security & FAQ */}
      <section className="grid gap-8 rounded-3xl border border-slate-800 bg-slate-900/40 p-8 md:grid-cols-2">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
            Database-Enforced Security
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Why Screenshots Only Work Once
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>192-bit random bearer tokens generated via PostgreSQL pgcrypto.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Row Level Security isolates every organiser&apos;s events and attendees.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Public passes never expose attendee email or phone numbers.</span>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-xl font-semibold text-white">
            Frequently Asked Questions
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <p className="font-semibold text-slate-200">Do gate volunteers need an account?</p>
              <p className="text-slate-400">
                No. Volunteers only need the 8-character gate code from the organiser.
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-200">What happens if the internet drops?</p>
              <p className="text-slate-400">
                Gate admission fails closed when offline so duplicate entries can never slip
                through.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
