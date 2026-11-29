'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Sparkles,
  CheckSquare,
  Calendar,
  GraduationCap,
  Settings,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';

export function MobileNav() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Deadlines', href: '/deadlines', icon: CheckSquare },
    { label: 'Capture', href: '/capture', icon: Sparkles, highlight: true },
    { label: 'Calendar', href: '/calendar', icon: Calendar },
    { label: 'Courses', href: '/courses', icon: GraduationCap },
    { label: 'Settings', href: '/settings', icon: Settings }
  ];

  return (
    <>
      {/* Top Mobile Bar */}
      <header className="md:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Clock className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
            CourseCue
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/capture"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Capture</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Bottom Sticky Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-slate-200 bg-white/95 px-2 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        {navItems.map(item => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;

          if (item.highlight) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center -mt-5"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md transition-transform active:scale-95">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  Capture
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center py-1 px-2 text-[10px] font-medium transition-colors',
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              <Icon className={cn('h-5 w-5 mb-0.5', isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400')} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
