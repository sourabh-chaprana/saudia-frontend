import { useNavigate } from 'react-router-dom';

const Header = () => {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center cursor-pointer"
            onClick={() => navigate('/')}
          >
            <div className="flex items-center gap-3">
              {/* Saudia Official Logo */}
              <img
                src="https://www.saudia.com/-/media/SaudiaWebApp/data/media/img/Logo/header/saudia_logo_light_header.ashx"
                alt="Saudia Airlines Logo"
                className="h-12 w-auto object-contain"
               
              />
            </div>
          </div>

          {/* Navigation */}
          {/* <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => navigate('/')}
              className="text-gray-700 hover:text-[#00803e] font-medium transition-colors"
            >
              Passengers
            </button>
            <button
              onClick={() => navigate('/add')}
              className="text-gray-700 hover:text-[#00803e] font-medium transition-colors"
            >
              Add Booking
            </button>
          </nav> */}
        </div>
      </div>
    </header>
  );
};

export default Header;

