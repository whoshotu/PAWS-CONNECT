import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Home, MapPin, Users, PawPrint, User, LogOut, Settings, Menu, X } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  const { profile, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const navItems = [
    { id: 'feed', label: 'Feed', icon: Home },
    { id: 'services', label: 'Services', icon: MapPin },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'pets', label: 'My Pets', icon: PawPrint },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm" role="banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => onTabChange('feed')} role="button" tabIndex={0} aria-label="Pawz-Connect Home" onKeyDown={(e) => e.key === 'Enter' && onTabChange('feed')}>
            <div className="p-2 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
              <PawPrint className="w-6 h-6 text-blue-600 group-hover:scale-110 transition-transform" aria-hidden="true" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">Pawz-Connect</h1>
          </div>

          <nav className="hidden md:flex items-center gap-2" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  aria-current={activeTab === item.id ? 'page' : undefined}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 active:scale-[0.98] ${
                    activeTab === item.id
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200/50'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span className="font-semibold">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="true"
                aria-label="User profile menu"
                className="flex items-center gap-3 p-1.5 sm:p-2 rounded-xl hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={`${profile.display_name}'s avatar`} className="w-9 h-9 rounded-full object-cover border border-gray-200" />
                ) : (
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center border border-blue-200" aria-hidden="true">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                )}
                <span className="hidden sm:inline text-sm font-bold text-gray-700">{profile?.display_name || 'My Profile'}</span>
              </button>

              {profileMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileMenuOpen(false)} aria-hidden="true" />
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-20 origin-top-right animate-in fade-in slide-in-from-top-2"
                    role="menu"
                  >
                    <button
                      role="menuitem"
                      onClick={() => {
                        onTabChange('profile');
                        setProfileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:bg-gray-50"
                    >
                      <User className="w-4 h-4 text-gray-500" aria-hidden="true" />
                      Profile Settings
                    </button>
                    <button
                      role="menuitem"
                      onClick={() => {
                        onTabChange('settings');
                        setProfileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:bg-gray-50"
                    >
                      <Settings className="w-4 h-4 text-gray-500" aria-hidden="true" />
                      App Settings
                    </button>
                    <hr className="my-2 border-gray-100" />
                    <button
                      role="menuitem"
                      onClick={signOut}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors focus:outline-none focus:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle mobile menu"
              className="md:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-gray-100 animate-in slide-in-from-top-4" aria-label="Mobile Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={activeTab === item.id ? 'page' : undefined}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl mb-1 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    activeTab === item.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span className="font-semibold">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
