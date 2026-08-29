import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Logo } from '@/components/Logo';

export function Footer() {
  const navigate  = useNavigate();
  const location  = useLocation();

  // Smooth-scroll to a section on the landing page
  const scrollTo = (sectionId: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname === '/') {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  };

  return (
    <footer className="border-t border-stone-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          {/* Brand */}
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm leading-relaxed text-stone-500">
              Share locally. Save money. Build community.
            </p>
            <p className="mt-1 text-sm text-stone-400">
              Borrow useful things from people nearby instead of buying them for one-time use.
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">

            {/* Platform */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">Platform</h4>
              <ul className="mt-3 space-y-2">
                <li><Link to="/explore" className="text-sm text-stone-500 hover:text-brand-700 transition-colors">Explore</Link></li>
                <li>
                  <a href="#how-it-works" onClick={scrollTo('how-it-works')}
                    className="text-sm text-stone-500 hover:text-brand-700 transition-colors cursor-pointer">
                    How It Works
                  </a>
                </li>
                <li><Link to="/lend" className="text-sm text-stone-500 hover:text-brand-700 transition-colors">Lend an Item</Link></li>
                <li><Link to="/need" className="text-sm text-stone-500 hover:text-brand-700 transition-colors">Post a Need</Link></li>
              </ul>
            </div>

            {/* Account */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">Account</h4>
              <ul className="mt-3 space-y-2">
                <li><Link to="/login"    className="text-sm text-stone-500 hover:text-brand-700 transition-colors">Log In</Link></li>
                <li><Link to="/signup"   className="text-sm text-stone-500 hover:text-brand-700 transition-colors">Join Neighbourly</Link></li>
                <li><Link to="/profile"  className="text-sm text-stone-500 hover:text-brand-700 transition-colors">My Profile</Link></li>
                <li><Link to="/requests" className="text-sm text-stone-500 hover:text-brand-700 transition-colors">My Requests</Link></li>
                <li><Link to="/conversations" className="text-sm text-stone-500 hover:text-brand-700 transition-colors">Messages</Link></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">Legal</h4>
              <ul className="mt-3 space-y-2">
                {/* These are placeholder pages — navigate to explore until real pages exist */}
                <li><Link to="/explore" className="text-sm text-stone-500 hover:text-brand-700 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/explore" className="text-sm text-stone-500 hover:text-brand-700 transition-colors">Terms of Service</Link></li>
                <li><Link to="/need"    className="text-sm text-stone-500 hover:text-brand-700 transition-colors">Contact Us</Link></li>
              </ul>
            </div>

          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-stone-400">
            © {new Date().getFullYear()} Neighbourly. Built for communities to share resources sustainably.
          </p>
          <p className="text-xs text-stone-300">Made with ♥ for local communities</p>
        </div>
      </div>
    </footer>
  );
}
