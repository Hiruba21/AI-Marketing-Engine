import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Zap, Settings, BarChart3, Share2, MessageSquare, Calendar, RefreshCw } from 'lucide-react';

export const Navigation: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Zap },
    { path: '/brand', label: 'Brand', icon: Settings },
    { path: '/content', label: 'Content', icon: BarChart3 },
    { path: '/ads', label: 'Ads', icon: Share2 },
    { path: '/sentiment', label: 'Sentiment', icon: MessageSquare },
    { path: '/calendar', label: 'Calendar', icon: Calendar },
    { path: '/repurpose', label: 'Repurpose', icon: RefreshCw },
  ];

  return (
    <nav className="bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <Zap className="w-6 h-6 text-blue-400" />
            Marketing Engine
          </Link>
          <div className="flex gap-8">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                  isActive(path)
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};
