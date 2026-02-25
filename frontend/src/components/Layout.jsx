import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import { GraduationCap, BarChart3, Database } from 'lucide-react';

export function Layout() {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Dashboard', icon: BarChart3 },
        { path: '/scraper', label: 'Extract', icon: Database },
        { path: '/results', label: 'Results', icon: GraduationCap },
    ];

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 select-none group">
                        <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
                            <GraduationCap className="h-6 w-6 text-primary" />
                        </div>
                        <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">OU Explorer</span>
                    </div>

                    <nav className="flex items-center gap-6">
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-2 text-sm font-medium transition-all duration-200 px-3 py-2 rounded-md ${location.pathname === item.path
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                    }`}
                            >
                                <item.icon size={18} />
                                {item.label}
                            </Link>
                        ))}
                        <div className="ml-2 pl-6 border-l border-border h-8 flex items-center">
                            <ThemeToggle />
                        </div>
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8 animate-in fade-in duration-500">
                <Outlet />
            </main>
        </div>
    );
}
