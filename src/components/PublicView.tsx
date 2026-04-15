import { useEffect, useState } from 'react';
import { ExternalLink, Settings } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Link } from '../types';

interface PublicViewProps {
  onAdminClick: () => void;
}

export default function PublicView({ onAdminClick }: PublicViewProps) {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLinks();
  }, []);

  async function loadLinks() {
    try {
      const { data, error } = await supabase
        .from('links')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) throw error;
      setLinks(data || []);
    } catch (error) {
      console.error('Error loading links:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-8 sm:py-12 px-4 sm:px-6">
      <button
        onClick={onAdminClick}
        className="fixed top-3 right-3 sm:top-4 sm:right-4 p-2 sm:p-3 text-white/60 hover:text-white active:text-white transition-colors bg-white/5 backdrop-blur-sm rounded-lg sm:bg-transparent"
        aria-label="Admin Settings"
      >
        <Settings size={20} className="sm:w-6 sm:h-6" />
      </button>

      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8 sm:mb-12 animate-fade-in">
          <div className="mb-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full mx-auto flex items-center justify-center text-3xl sm:text-4xl font-bold text-white shadow-2xl">
              GT
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2 sm:mb-3 px-4">
            GT International Inc
          </h1>
          <p className="text-blue-200 text-base sm:text-lg px-4">
            Your Gateway to Excellence
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {links.length === 0 ? (
            <div className="text-center text-white/60 py-12 px-4">
              No links available yet. Sign in to add your first link.
            </div>
          ) : (
            links.map((link, index) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-white/10 backdrop-blur-sm active:bg-white/25 sm:hover:bg-white/20 rounded-xl sm:rounded-2xl p-4 sm:p-6 transition-all duration-300 sm:hover:scale-105 active:scale-[0.98] sm:hover:shadow-2xl group border border-white/10"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: 'slideUp 0.5s ease-out forwards',
                }}
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="text-3xl sm:text-4xl flex-shrink-0">{link.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-1 flex items-center gap-2 break-words">
                      <span className="break-words">{link.title}</span>
                      <ExternalLink size={16} className="flex-shrink-0 opacity-0 sm:group-hover:opacity-100 transition-opacity sm:inline hidden" />
                    </h3>
                    {link.description && (
                      <p className="text-blue-200 text-sm break-words">{link.description}</p>
                    )}
                  </div>
                </div>
              </a>
            ))
          )}
        </div>

        <div className="mt-12 sm:mt-16 text-center text-white/40 text-xs sm:text-sm px-4">
          <p>© 2026 GT International Inc. All rights reserved.</p>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
      `}</style>
    </div>
  );
}
