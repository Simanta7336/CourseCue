import React from 'react';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { getCurrentUser } from '@/lib/auth';

export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row text-slate-900 dark:text-slate-100">
      <Sidebar
        userDisplayName={user?.displayName || 'Student'}
        userEmail={user?.email || 'student@university.edu'}
      />
      <MobileNav />

      <main className="flex-1 overflow-y-auto pb-20 md:pb-12 pt-4 md:pt-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
