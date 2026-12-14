import { useState } from "react";
import { Link } from "react-router";

export function Brand() {
    return (
        <Link to="/" aria-label="Assessly home" className="flex items-center gap-2 text-xl font-black tracking-tight text-heading">
            <svg aria-hidden="true" viewBox="0 0 36 36" className="size-9 rounded-xl bg-indigo-600 text-white">
                <path d="M8 26 17 9h2l9 17M14 22l4 4 10-12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            <span className="hidden sm:inline">Assessly</span>
        </Link>
    );
}

export function ThemeToggle() {
    const root = document.documentElement;
    const [light, setLight] = useState(() => root.dataset.theme === "light");
    const label = light ? "Switch to dark mode" : "Switch to light mode";

    function toggle() {
        const theme = light ? "dark" : "light";
        root.dataset.theme = theme;
        setLight(!light);
        try {
            localStorage.setItem("assessly-theme", theme);
        } catch {
            // Keep the current tab usable when storage is blocked.
        }
    }

    return (
        <button type="button" onClick={toggle} aria-label={label} title={label}
            className="grid size-10 place-items-center rounded-full border border-slate-200 bg-panel text-accent hover:bg-indigo-50">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                {light ? <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" /> :
                    <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>}
            </svg>
        </button>
    );
}
