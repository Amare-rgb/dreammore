// frontend/src/components/DashboardNav.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { Menu, X, LogOut, User, Home, Calendar, Users, Award, MessageSquare, Activity } from 'lucide-react';
import { useState } from 'react';

interface NavLink {
  href: string;
  label: string;
  icon?: React.ReactNode;
}

interface DashboardNavProps {
  links: NavLink[];
}

const iconMap: Record<string, React.ReactNode> = {
  Overview: <Home className="h-4 w-4" />,
  Events: <Calendar className="h-4 w-4" />,
  'Attendance Monitor': <Activity className="h-4 w-4" />,
  Users: <Users className="h-4 w-4" />,
  Certificates: <Award className="h-4 w-4" />,
  Comments: <MessageSquare className="h-4 w-4" />,
};

export default function DashboardNav({ links }: DashboardNavProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const enhancedLinks = links.map(link => ({
    ...link,
    icon: iconMap[link.label] || <Home className="h-4 w-4" />,
  }));

  return (
    <nav className="bg-white border-b border-navy-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/admin" className="flex items-center gap-2">
              <span className="text-xl font-display font-bold text-amber-600">DreamMore</span>
              <span className="text-sm text-navy-500 hidden sm:inline">Admin</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-1">
            {enhancedLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? 'bg-amber-50 text-amber-600'
                    : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900'
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
            
            <div className="ml-4 flex items-center gap-3 border-l border-navy-200 pl-4">
              <span className="text-sm text-navy-600">
                {session?.user?.name || 'Admin'}
              </span>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-navy-600 hover:text-navy-900 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-navy-100 px-4 py-2 space-y-1">
          {enhancedLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium ${
                pathname === link.href
                  ? 'bg-amber-50 text-amber-600'
                  : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900'
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
          <div className="border-t border-navy-100 pt-2 mt-2">
            <div className="flex items-center gap-3 px-3 py-2 text-sm text-navy-600">
              <User className="h-4 w-4" />
              {session?.user?.name || 'Admin'}
            </div>
            <button
              onClick={() => {
                signOut();
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}