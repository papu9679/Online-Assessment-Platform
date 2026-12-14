import { Brand, ThemeToggle } from "./Brand.jsx";
import React, { useContext } from "react";
import { Link, NavLink } from "react-router";
import AuthContext from "../../context/AuthContext.js";
import ProfileDropdown from "./ProfileDropdown.jsx";

function LoggedInNavbar() {
    const { user, logout } = useContext(AuthContext);

    return (
			<nav className="sticky top-0 z-50 h-[var(--nav-height)] border-b border-slate-200/80 bg-canvas/85 backdrop-blur-xl">
				<div className="flex h-full items-center justify-between px-3 sm:px-5 lg:px-[6vw]">
					<Brand />

					<div className="flex items-center gap-2 sm:gap-4">
						<ThemeToggle />
                    <NavLink
							to="/"
							className={({ isActive }) =>
								`hidden rounded-full px-3 py-2 text-sm font-semibold transition sm:block ${isActive ? 'bg-panel text-heading shadow-sm' : 'text-slate-500 hover:text-heading'}`
							}
						>
							Home
						</NavLink>
						<NavLink
							to="/dashboard"
							className={({ isActive }) =>
								`hidden rounded-full px-3 py-2 text-sm font-semibold transition md:block ${isActive ? 'bg-panel text-accent shadow-sm' : 'text-slate-500 hover:text-heading'}`
							}
						>
							Dashboard
						</NavLink>
						{user?.role === 'ADMIN' && (
							<NavLink
								to="/admin"
								className={({ isActive }) =>
									`hidden rounded-full px-3 py-2 text-sm font-semibold transition lg:block ${isActive ? 'bg-orange-50 text-orange-ink shadow-sm' : 'text-slate-500 hover:text-heading'}`
								}
							>
								Admin
							</NavLink>
						)}
						<Link
							to="/create-quiz"
							className="rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700"
						>
							<span className="hidden sm:inline">Create </span>Quiz{' '}
							<span className="ml-1">+</span>
						</Link>
						<ProfileDropdown user={user} logout={logout} />
					</div>
				</div>
			</nav>
		);
}

export default LoggedInNavbar;
