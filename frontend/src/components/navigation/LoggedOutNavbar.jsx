import { Brand, ThemeToggle } from "./Brand.jsx";
import React from "react";
import { Link, NavLink } from "react-router";

function LoggedOutNavbar() {
    return (
        <nav className="sticky top-0 z-50 h-[var(--nav-height)] border-b border-slate-200/80 bg-canvas/85 backdrop-blur-xl">
            <div className="flex h-full items-center justify-between px-3 sm:px-5 lg:px-[6vw]">
                <Brand />

                <div className="flex items-center gap-2 sm:gap-5">
                    <ThemeToggle />
                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            `hidden rounded-full px-3 py-2 text-sm font-semibold transition sm:block ${
                                isActive ? "bg-panel text-heading shadow-sm" : "text-slate-500 hover:text-heading"
                            }`
                        }
                    >
                        Home
                    </NavLink>
                    <Link to="/login" className="rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-panel hover:text-heading">
                        Login
                    </Link>
                    <Link to="/signup" className="rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700">
                        Get started <span className="hidden sm:inline" className="ml-1">↗</span>
                    </Link>
                </div>
            </div>
        </nav>
    );
}

export default LoggedOutNavbar;
