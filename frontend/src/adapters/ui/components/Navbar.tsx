import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const linkClass = (path: string) => {
    const base = "px-4 py-2 rounded-md transition-all duration-200 font-medium";
    return isActive(path) 
      ? `${base} bg-white/20 text-white`
      : `${base} text-white/80 hover:bg-white/10 hover:text-white`;
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-cyan-600 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <span className="text-3xl group-hover:scale-110 transition-transform">🚢</span>
            <div>
              <h1 className="text-xl font-bold text-white">FuelEU Maritime</h1>
              <p className="text-xs text-white/70">Compliance Management</p>
            </div>
          </Link>
          
          {/* Navigation Links */}
          <div className="flex space-x-2">
            <Link to="/" className={linkClass('/')}>
              📊 Dashboard
            </Link>
            <Link to="/routes" className={linkClass('/routes')}>
              🗺️ Routes
            </Link>
            <Link to="/compare" className={linkClass('/compare')}>
              🔄 Compare
            </Link>
            <Link to="/banking" className={linkClass('/banking')}>
              🏦 Banking
            </Link>
            <Link to="/pooling" className={linkClass('/pooling')}>
              🤝 Pooling
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}