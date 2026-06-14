import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutGrid, 
  Book, 
  Calendar, 
  Settings, 
  PenTool,
  Crown
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useEntries } from '@/hooks/useEntries';

interface DashboardSidebarProps {
  isFocused: boolean;
  activeTab?: string;
}

const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ isFocused, activeTab }) => {
  const location = useLocation();
  const { user } = useAuth();
  const { currentStreak } = useEntries();
  
  const userName = user?.user_metadata?.full_name || user?.user_metadata?.name || 'Your Journal';
  const avatarUrl = user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/notionists/svg?seed=${user?.email || 'default'}`;
  
  const menuItems = [
    { icon: <LayoutGrid size={20} />, label: 'Dashboard', path: '/home' },
    { icon: <Book size={20} />, label: 'Entries', path: '/entries' },
    { icon: <Calendar size={20} />, label: 'Timeline', path: '/timeline' },
    { icon: <PenTool size={20} />, label: 'Legacy Book', path: '/legacy-book' },
  ];

  const isActive = (item: typeof menuItems[0]) => {
    if (activeTab) return item.label === activeTab;
    return location.pathname === item.path;
  };

  return (
    <aside className={`fixed left-0 top-0 h-full w-64 p-6 hidden md:flex flex-col justify-between border-r border-foreground/5 bg-background z-40 zen-fade ${isFocused ? 'zen-mode-active' : 'opacity-100'}`}>
      <div>
        {/* Profile */}
        <div className="flex items-center gap-3 mb-12 p-2 hover:bg-card/40 rounded-xl transition-colors cursor-pointer group">
          <div className="w-10 h-10 rounded-full bg-stone-300 overflow-hidden border border-foreground/10 group-hover:border-human transition-colors">
            <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="font-serif text-lg leading-none text-foreground">{userName}'s Journal</div>
            <div className="font-mono text-[10px] text-foreground/50 uppercase tracking-wider mt-1">Premium Plan</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <Link 
              key={item.label}
              to={item.path}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-300 group ${isActive(item) ? 'bg-card shadow-sm text-foreground' : 'text-foreground/60 hover:bg-card/40 hover:text-foreground'}`}
            >
              <div className={`${isActive(item) ? 'text-human' : 'text-foreground/40 group-hover:text-foreground'}`}>
                {item.icon}
              </div>
              <span className={`text-sm font-medium ${isActive(item) ? 'font-semibold' : ''}`}>{item.label}</span>
              {isActive(item) && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-human"></div>}
            </Link>
          ))}
        </nav>
      </div>

      {/* Footer Stats */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-4 py-3 bg-human/5 rounded-lg border border-human/10">
          <span className="text-sm font-medium text-human">🔥 {currentStreak} {currentStreak === 1 ? 'Day' : 'Days'}</span>
          <span className="font-mono text-[10px] text-foreground/40 uppercase">Streak</span>
        </div>
        
        {/* Upgrade Button */}
        <Link 
          to="/upgrade"
          className="group relative w-full overflow-hidden rounded-xl border border-gold shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md block"
        >
          {/* Animated Background */}
          <div className="magic-btn-bg absolute inset-0 opacity-50 transition-opacity group-hover:opacity-80"></div>
          
          <div className="relative z-10 flex items-center justify-between px-3 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/10 text-gold">
                <Crown size={16} fill="currentColor" />
              </div>
              <div className="text-left">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-wide text-foreground">
                  Unlock Legacy
                </span>
              </div>
            </div>
            <span className="rounded-full bg-gold px-1.5 py-0.5 text-[9px] font-bold text-card shadow-sm">
              PRO
            </span>
          </div>
        </Link>

        <Link 
          to="/settings"
          className={`flex items-center gap-3 px-4 py-2 transition-colors w-full ${activeTab === 'Settings' ? 'text-human bg-human/5 rounded-lg border border-human/10' : 'text-foreground/40 hover:text-foreground'}`}
        >
          <Settings size={18} />
          <span className="text-sm">Settings</span>
        </Link>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
