'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, logout, user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'backdrop-blur-md bg-cream/80 border-b border-beige/40 py-3.5 shadow-sm'
          : 'bg-transparent py-5'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo with serif typeface and elegant letter-spacing */}
          <Link
            href="/"
            className="group flex items-center gap-1.5 text-2xl tracking-wide font-serif text-darkbrown transition-all duration-300"
          >
            <span>AuraCatalog</span>
            <span className="h-1.5 w-1.5 rounded-full bg-rosegold group-hover:animate-ping"></span>
          </Link>

          {/* Navigation Links */}
          <div className="flex gap-6 items-center">
            <Link
              href="/"
              className={`relative text-xs font-bold uppercase tracking-wider transition-colors duration-300 py-1 font-sans ${
                pathname === '/'
                  ? 'text-rosegold'
                  : 'text-darkbrown/65 hover:text-darkbrown'
              }`}
            >
              Catalog
              {pathname === '/' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rosegold rounded-full" />
              )}
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  href="/admin"
                  className={`relative text-xs font-bold uppercase tracking-wider transition-colors duration-300 py-1 font-sans ${
                    pathname.startsWith('/admin') && pathname !== '/admin/login'
                      ? 'text-rosegold'
                      : 'text-darkbrown/65 hover:text-darkbrown'
                  }`}
                >
                  Dashboard
                  {pathname.startsWith('/admin') && pathname !== '/admin/login' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rosegold rounded-full" />
                  )}
                </Link>

                <div className="flex items-center gap-4 pl-3 border-l border-beige">
                  <span className="hidden md:inline text-[10px] uppercase font-bold tracking-widest font-mono text-darkbrown/50">
                    Admin: <span className="text-darkbrown/85 font-sans lowercase font-normal">{user?.email}</span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="relative overflow-hidden px-4 py-1.5 rounded-full border border-rosegold/35 bg-rosegold/5 text-[10px] font-bold uppercase tracking-widest text-rosegold transition-all duration-300 hover:bg-rosegold hover:text-white cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <Link
                href="/admin/login"
                className="relative overflow-hidden px-5 py-2 rounded-full border border-rosegold/35 bg-rosegold/5 text-xs font-bold uppercase tracking-widest text-rosegold transition-all duration-300 hover:bg-rosegold hover:text-white shadow-sm"
              >
                Admin Login
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
