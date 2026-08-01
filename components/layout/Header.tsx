'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiMenu, FiX, FiShoppingCart, FiSearch } from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/context/CartContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();
  const { itemCount, openCart } = useCart();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  return (
    <header 
      className={`fixed w-full z-50 transition-all duration-300 ${
        isScrolled || isMenuOpen || pathname !== '/' 
          ? 'bg-white text-primary shadow-md py-3' 
          : 'bg-transparent text-white py-5'
      }`}
    >
      <div className="container-custom flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="font-serif text-2xl font-bold">
          Brushes and Palettes
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden lg:flex items-center gap-8">
          <Link 
            href="/gallery" 
            className={`hover:text-accent transition-colors font-medium ${pathname === '/gallery' ? 'text-accent' : ''}`}
          >
            ORIGINALS
          </Link>
          <Link 
            href="/collections" 
            className={`hover:text-accent transition-colors font-medium ${pathname === '/collections' ? 'text-accent' : ''}`}
          >
            COLLECTIONS
          </Link>
          <Link 
            href="/about" 
            className={`hover:text-accent transition-colors ${pathname === '/about' ? 'text-accent' : ''}`}
          >
            About
          </Link>
          <Link 
            href="/visualize-art" 
            className={`hover:text-accent transition-colors ${pathname === '/visualize-art' ? 'text-accent' : ''}`}
          >
            Visualize Art
          </Link>
          <Link 
            href="/custom" 
            className={`hover:text-accent transition-colors ${pathname === '/custom' ? 'text-accent' : ''}`}
          >
            Custom Orders
          </Link>
          <Link 
            href="/contact" 
            className={`hover:text-accent transition-colors ${pathname === '/contact' ? 'text-accent' : ''}`}
          >
            Contact
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          <button 
            aria-label="Search" 
            className="p-2 hover:text-accent transition-colors"
          >
            <FiSearch size={20} />
          </button>
          
          <button 
            onClick={openCart}
            className="p-2 hover:text-accent transition-colors relative"
            aria-label="Open Cart"
          >
            <FiShoppingCart size={20} />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] md:text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </button>

          {/* Desktop User Account Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4 ml-2">
                {isAdmin && (
                  <Link 
                    href="/admin" 
                    className="text-xs font-bold text-accent hover:text-primary transition-colors uppercase tracking-wider"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link 
                  href="/profile" 
                  className="text-xs text-primary hover:text-accent font-medium truncate max-w-[120px] transition-colors"
                  title="Go to profile"
                >
                  {user.email}
                </Link>
                <button 
                  onClick={() => logout()}
                  className="bg-primary text-white text-xs px-3 py-1.5 rounded hover:bg-accent transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link 
                href="/auth" 
                className="bg-accent text-white text-xs px-4 py-1.5 rounded hover:bg-primary transition-colors ml-2 font-medium"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile/Tablet Menu Button */}
          <button 
            className="lg:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white shadow-md">
          <nav className="container-custom py-6 flex flex-col space-y-4">
            <Link 
              href="/gallery" 
              className={`hover:text-accent transition-colors ${pathname === '/gallery' ? 'text-accent' : ''}`}
            >
              Gallery
            </Link>
            <Link 
              href="/collections" 
              className={`hover:text-accent transition-colors ${pathname === '/collections' ? 'text-accent' : ''}`}
            >
              Collections
            </Link>
            <Link 
              href="/about" 
              className={`hover:text-accent transition-colors ${pathname === '/about' ? 'text-accent' : ''}`}
            >
              About
            </Link>
            <Link 
              href="/visualize-art" 
              className={`hover:text-accent transition-colors ${pathname === '/visualize-art' ? 'text-accent' : ''}`}
            >
              Visualize Art
            </Link>
            <Link 
              href="/custom" 
              className={`hover:text-accent transition-colors ${pathname === '/custom' ? 'text-accent' : ''}`}
            >
              Custom Orders
            </Link>
            <Link 
              href="/contact" 
              className={`hover:text-accent transition-colors ${pathname === '/contact' ? 'text-accent' : ''}`}
            >
              Contact
            </Link>
            <div className="flex flex-col space-y-4 pt-4 border-t">
              {isAdmin && (
                <Link 
                  href="/admin" 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-sm font-bold text-accent hover:text-primary transition-colors uppercase tracking-wider block text-center"
                >
                  Admin Panel
                </Link>
              )}
              {user && (
                <Link 
                  href="/profile" 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-sm font-semibold text-primary hover:text-accent transition-colors block text-center"
                >
                  My Profile ({user.email})
                </Link>
              )}
              <div className="flex items-center space-x-4 justify-between">
                <div className="flex items-center space-x-4">
                  <button 
                    aria-label="Search" 
                    className="p-2 hover:text-accent transition-colors"
                  >
                    <FiSearch size={20} />
                  </button>
                  <button 
                    onClick={() => {
                      setIsMenuOpen(false);
                      openCart();
                    }}
                    className="p-2 hover:text-accent transition-colors relative"
                    aria-label="Open Cart"
                  >
                    <FiShoppingCart size={20} />
                    {itemCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-accent text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                        {itemCount}
                      </span>
                    )}
                  </button>
                </div>
                {user ? (
                  <button 
                    onClick={() => {
                      setIsMenuOpen(false);
                      logout();
                    }}
                    className="bg-primary text-white text-xs px-3 py-1.5 rounded hover:bg-accent transition-colors"
                  >
                    Logout
                  </button>
                ) : (
                  <Link 
                    href="/auth" 
                    onClick={() => setIsMenuOpen(false)}
                    className="bg-accent text-white text-xs px-4 py-1.5 rounded hover:bg-primary transition-colors font-medium"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
