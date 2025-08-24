import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Landmark, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isAdmin = user?.role === 'admin';
  const isStaff = user?.role === 'admin' || user?.role === 'staff';

  const publicNavItems = [
    { href: '/', label: 'Home' },
    { href: '/museums', label: 'Museums' },
    { href: '/exhibits', label: 'Exhibits' },
    { href: '/calendar', label: 'Events' },
  ];

  const adminNavItems = [
    { href: '/admin/dashboard', label: 'Dashboard' },
    { href: '/admin/museums', label: 'Museums' },
    { href: '/admin/exhibits', label: 'Exhibits' },
    { href: '/admin/announcements', label: 'Announcements' },
  ];

  const navItems = isAuthenticated && isStaff ? adminNavItems : publicNavItems;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={cn(
        'fixed top-0 w-full z-50 transition-all duration-300',
        isScrolled 
          ? 'bg-white shadow-lg' 
          : 'bg-white/80 backdrop-blur-md border-b border-gray-200/50'
      )}
      data-testid="navbar"
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2" data-testid="link-logo">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <Landmark className="text-museum-gold text-2xl" />
            </motion.div>
            <span className="text-xl font-bold text-deep-charcoal">Gallery System</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'transition-colors duration-300',
                  location === href
                    ? 'text-museum-gold font-medium'
                    : 'text-gray-700 hover:text-museum-gold'
                )}
                data-testid={`link-${label.toLowerCase()}`}
              >
                {label}
              </Link>
            ))}
            
            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">Welcome, {user?.username}</span>
                <Button 
                  onClick={logout}
                  variant="destructive"
                  size="sm"
                  data-testid="button-logout"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <Link href="/admin/login" data-testid="link-login">
                <Button 
                  className="bg-museum-gold text-white hover:bg-yellow-600 transition-all duration-300 hover-lift"
                  data-testid="button-admin-login"
                >
                  Admin Login
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </Button>
        </div>

        {/* Mobile Menu */}
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ 
            opacity: isMobileMenuOpen ? 1 : 0, 
            height: isMobileMenuOpen ? 'auto' : 0 
          }}
          className="md:hidden overflow-hidden"
        >
          <div className="py-4 space-y-4">
            {navItems.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'block transition-colors duration-300',
                  location === href
                    ? 'text-museum-gold font-medium'
                    : 'text-gray-700 hover:text-museum-gold'
                )}
                onClick={() => setIsMobileMenuOpen(false)}
                data-testid={`mobile-link-${label.toLowerCase()}`}
              >
                {label}
              </Link>
            ))}
            
            {isAuthenticated ? (
              <Button 
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                }}
                variant="destructive"
                size="sm"
                className="w-full"
                data-testid="mobile-button-logout"
              >
                Logout
              </Button>
            ) : (
              <Link href="/admin/login" className="block" data-testid="mobile-link-login">
                <Button 
                  className="bg-museum-gold text-white hover:bg-yellow-600 w-full"
                  onClick={() => setIsMobileMenuOpen(false)}
                  data-testid="mobile-button-admin-login"
                >
                  Admin Login
                </Button>
              </Link>
            )}
          </div>
        </motion.div>
      </div>
    </motion.nav>
  );
}
