import React from 'react';
import { NavLink } from 'react-router-dom';
import { Users, Activity, ChevronLeft, ChevronRight, BarChart3, Megaphone, TrendingUp } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  toggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggle }) => {
  const navItems = [
    { name: 'Buyer List', path: '/leads', icon: Users },
    { name: 'Buyer Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Campaign Builder', path: '/campaigns', icon: Megaphone },
    { name: 'Campaign Results', path: '/campaign-results', icon: TrendingUp },
  ];

  return (
    <div 
      className={`h-screen bg-white text-gray-600 flex flex-col fixed left-0 top-0 border-r border-gray-200 shadow-sm z-20 transition-all duration-300 ease-in-out ${isOpen ? 'w-64' : 'w-20'}`}
    >
      <div className="p-4 flex items-center justify-between relative">
        <div className={`flex items-center gap-2 transition-all duration-300 ${!isOpen && 'justify-center w-full'}`}>
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/30 flex-shrink-0">
                <Activity className="text-white w-5 h-5" />
            </div>
            <span className={`text-xl font-bold text-gray-900 tracking-tight whitespace-nowrap transition-all duration-300 ${isOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden'}`}>
              Sales Pulse
            </span>
        </div>
        <button 
          onClick={toggle} 
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-all duration-200 hover:scale-110 active:scale-95 flex-shrink-0"
          aria-label={isOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          {isOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
        </button>
      </div>
      
      <div className="px-3 py-2 flex-1">
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              title={!isOpen ? item.name : ''}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 group relative ${
                  isActive 
                    ? 'bg-primary-50 text-primary-700 border border-primary-100 shadow-sm' 
                    : 'hover:bg-gray-50 hover:text-gray-900 text-gray-600'
                } ${!isOpen ? 'justify-center' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={`w-5 h-5 flex-shrink-0 transition-colors duration-200 ${isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                  <span className={`whitespace-nowrap transition-all duration-300 ${isOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden'}`}>
                    {item.name}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;