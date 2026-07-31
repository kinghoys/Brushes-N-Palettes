'use client';

import { useState, useEffect } from 'react';
import { FiChevronUp } from 'react-icons/fi';

export default function FloatingActions() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
      {/* WhatsApp Button */}
      <a
        href="https://wa.me/919177939246?text=Hi%20Brushes%20and%20Palettes,%20I'm%20interested%20in%20your%20paintings!"
        target="_blank"
        rel="noopener noreferrer"
        className="w-12 h-12 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-lg hover:scale-108 transition-all hover:bg-[#20ba5a]"
        aria-label="Contact on WhatsApp"
        title="Chat on WhatsApp"
      >
        <span className="text-xl">💬</span>
      </a>

      {/* Scroll to Top Button */}
      {isVisible && (
        <button
          onClick={scrollToTop}
          className="w-12 h-12 bg-white text-primary border border-gray-150 rounded-full flex items-center justify-center shadow-lg hover:scale-108 transition-all hover:bg-secondary"
          aria-label="Scroll to top"
          title="Scroll to top"
        >
          <FiChevronUp size={22} />
        </button>
      )}
    </div>
  );
}
