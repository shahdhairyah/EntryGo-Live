import { Link } from "react-router-dom";
import { Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-800/80 bg-[#070A12] py-10 text-sm text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <img src="/icons/logo.png" alt="EntryGo" className="h-8 w-8 rounded-lg" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-bold text-slate-100">EntryGo</span>
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                  2.0
                </span>
              </div>
              <p className="text-xs text-slate-400">
                High-Velocity QR Event Admission Engine · by shahdhairyah.in
              </p>
            </div>
          </div>

          <a
            href="mailto:entrygo@shahdhairyah.in"
            className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-4 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20"
          >
            <Mail className="h-3.5 w-3.5" />
            entrygo@shahdhairyah.in
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/70 pt-6 text-xs">
          <div className="flex flex-wrap gap-4">
            <Link to="/dashboard" className="hover:text-slate-200">
              Organiser Console
            </Link>
            <Link to="/gate" className="hover:text-slate-200">
              Gate Scanner
            </Link>
            <Link to="/p" className="hover:text-slate-200">
              Pass Viewer
            </Link>
            <Link to="/privacy" className="hover:text-slate-200">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-slate-200">
              Terms
            </Link>
          </div>
          <p>
            © {new Date().getFullYear()} EntryGo · Developed by{" "}
            <a
              href="https://www.shahdhairyah.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-sky-400 hover:underline"
            >
              shahdhairyah.in
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
