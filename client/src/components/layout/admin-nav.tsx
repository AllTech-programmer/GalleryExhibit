import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Building2, Palette, Megaphone, LayoutDashboard, Tag } from 'lucide-react';

const navItems = [
  {
    href: '/admin/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    href: '/admin/museums',
    label: 'Museums',
    icon: Building2,
  },
  {
    href: '/admin/exhibits',
    label: 'Exhibits',
    icon: Palette,
  },
  {
    href: '/admin/categories',
    label: 'Categories',
    icon: Tag,
  },
  {
    href: '/admin/announcements',
    label: 'Announcements',
    icon: Megaphone,
  },
];

export function AdminNav() {
  const [location] = useLocation();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/admin/dashboard">
            <div className="flex items-center space-x-2">
              <Building2 className="h-8 w-8 text-museum-gold" />
              <span className="font-bold text-xl text-gray-800">Gallery Exhibit Admin</span>
            </div>
          </Link>
          
          <div className="flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              
              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`
                      flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-museum-gold text-white shadow-md' 
                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                      }
                    `}
                    data-testid={`nav-${item.label.toLowerCase()}`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}