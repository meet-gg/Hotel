import { NavLink, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { useAuth } from '../../hooks/useAuth';

function navLinkClassName({ isActive }: { isActive: boolean }) {
  return isActive
    ? 'px-3.5 py-2 text-sm text-gold-200 bg-gold-400/[0.06] rounded-lg transition-colors duration-200'
    : 'px-3.5 py-2 text-sm text-sand-300 transition-colors duration-200 rounded-lg hover:text-sand-50 hover:bg-white/[0.04]';
}

export function Navbar() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const customerLinks = [
    { to: '/hotels', label: 'Hotels' },
    { to: '/bookings', label: 'My Bookings' },
  ];

  const ownerLinks = [
    { to: '/owner/hotels', label: 'My Hotels' },
    { to: '/owner/bookings', label: 'Guest Bookings' },
    { to: '/owner/hotels/new', label: 'Add Hotel' },
  ];

  const links = user?.role === 'owner' ? ownerLinks : customerLinks;

  return (
    <header className="sticky top-0 z-30 bg-obsidian/90 backdrop-blur-xl border-b border-white/[0.04]">
      <div className="relative mx-auto flex items-center justify-between gap-6 py-4 max-md:flex-col max-md:items-start max-md:gap-3 w-[calc(100%-1.5rem)] md:w-[calc(100%-3rem)] max-w-[1200px]">
        <NavLink
          className="inline-flex flex-col gap-px"
          to={user ? (user.role === 'owner' ? '/owner/hotels' : '/hotels') : '/'}
        >
          <span className="font-serif text-xl text-gold-100 uppercase tracking-[0.22em] font-medium">Veloura</span>
          <span className="text-sand-400 text-[0.6rem] tracking-[0.32em] uppercase font-medium">Hotel Management</span>
        </NavLink>

        <div className="flex items-center gap-3 max-md:w-full max-md:flex-col max-md:items-start max-md:gap-2">
          <nav className="flex items-center gap-1 max-md:flex-wrap" aria-label="Primary">
            {user
              ? links.map((link) => (
                  <NavLink key={link.to} className={navLinkClassName} to={link.to}>
                    {link.label}
                  </NavLink>
                ))
              : null}
          </nav>

          {user ? (
            <div className="flex items-center gap-3 pl-4 border-l border-white/[0.06] max-md:border-l-0 max-md:pl-0 max-md:w-full max-md:justify-between">
              <div>
                <div className="text-sm font-medium text-sand-50">{user.name}</div>
                <div className="text-sand-400 text-[0.6rem] tracking-[0.15em] uppercase">{user.role}</div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <NavLink className={navLinkClassName} to="/login">
                Login
              </NavLink>
              <Button size="sm" onClick={() => navigate('/signup')}>
                Sign Up
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
