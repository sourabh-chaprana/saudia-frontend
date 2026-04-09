import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  getPassengers,
  removePassenger,
  generateLink,
  clearGeneratedLink,
  clearError
} from '../thunk/passenger/passenger.slice.js';
import { formatRemainingTime, getTokenRemainingTime } from '../utils/jwt.js';

const PassengerList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { passengers, loading, error, generatedLinks } = useSelector(
    (state) => state.passengers
  );

  const [copySuccess, setCopySuccess] = useState({});
  const [routeMessage, setRouteMessage] = useState(null);
  const [linkTimers, setLinkTimers] = useState({});

  // Process passengers - each passenger record is a flight booking with travelersDetails array
  const processedPassengers = useMemo(() => {
    return passengers.map((passenger) => {
      // Get traveler count from travelersDetails array
      const travelerCount = passenger.travelersDetails && Array.isArray(passenger.travelersDetails)
        ? passenger.travelersDetails.length
        : 0;
      
      return {
        ...passenger,
        travelerCount,
        route: passenger.departureCity && passenger.arrivalCity
          ? `${passenger.departureCity} → ${passenger.arrivalCity}`
          : 'No Route Information'
      };
    });
  }, [passengers]);

  useEffect(() => {
    dispatch(getPassengers());
    dispatch(clearError());
    
    // Check for route state message (e.g., "Link expired")
    if (location.state?.message) {
      setRouteMessage(location.state.message);
      // Clear the message from state
      window.history.replaceState({}, document.title);
      // Auto-dismiss after 5 seconds
      setTimeout(() => setRouteMessage(null), 5000);
    }
  }, [dispatch, location]);

  // Refresh passengers when page comes into focus (e.g., navigating back from view page)
  useEffect(() => {
    const handleFocus = () => {
      dispatch(getPassengers());
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [dispatch]);

  // Update timers for generated links
  useEffect(() => {
    const timers = {};
    Object.keys(generatedLinks).forEach((passengerId) => {
      const token = generatedLinks[passengerId].token;
      timers[passengerId] = setInterval(() => {
        const remaining = getTokenRemainingTime(token);
        if (remaining === null || remaining <= 0) {
          dispatch(clearGeneratedLink(passengerId));
          delete timers[passengerId];
        }
      }, 1000);
    });

    setLinkTimers(timers);

    return () => {
      Object.values(timers).forEach((timer) => clearInterval(timer));
    };
  }, [generatedLinks, dispatch]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this passenger booking?')) {
      await dispatch(removePassenger(id));
      dispatch(getPassengers()); // Refresh list
    }
  };

  const handleGenerateLink = async (passengerId) => {
    const result = await dispatch(generateLink(passengerId));
    
    // If link generation was successful, redirect to view page with token
    if (generateLink.fulfilled.match(result)) {
      const token = result.payload.token;
      if (token) {
        navigate(`/view-token/${token}`);
      }
    }
  };

  const handleCopyLink = (token, passengerId) => {
    const baseUrl = window.location.origin;
    const link = `${baseUrl}/view-token/${token}`;
    
    navigator.clipboard
      .writeText(link)
      .then(() => {
        setCopySuccess({ [passengerId]: true });
        setTimeout(() => {
          setCopySuccess({ [passengerId]: false });
        }, 3000);
      })
      .catch((err) => {
        console.error('Failed to copy:', err);
      });
  };

  const handleView = (id) => {
    navigate(`/view/${id}`);
  };

  if (loading && passengers.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-6 text-gray-600 text-lg font-medium">Loading passengers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Passenger Manager</h1>
            <p className="text-gray-600">Manage your passenger information efficiently</p>
          </div>
          <button
            onClick={() => navigate('/add')}
            className="btn-saudia flex items-center gap-2"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Passenger
          </button>
        </div>

        {/* Success Message */}
        {routeMessage && (
          <div className="mb-6 bg-green-50 border-2 border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <p className="font-medium">{routeMessage}</p>
            </div>
            <button
              onClick={() => setRouteMessage(null)}
              className="text-green-600 hover:text-green-800 font-bold text-lg"
            >
              ×
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="font-medium">{error}</p>
            </div>
            <button
              onClick={() => dispatch(clearError())}
              className="text-red-500 hover:text-red-700 font-bold text-lg"
            >
              ×
            </button>
          </div>
        )}

        {/* Passengers List */}
        {processedPassengers.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-gray-500 text-lg font-medium mb-2">No passengers found</p>
            <p className="text-gray-400 text-sm mb-6">Get started by adding your first passenger</p>
            <button
              onClick={() => navigate('/add')}
              className="btn-saudia"
            >
              Add Your First Passenger
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {processedPassengers.map((passenger) => {
              const linkInfo = generatedLinks[passenger._id];
              const remainingTime = linkInfo ? getTokenRemainingTime(linkInfo.token) : null;
              const isLinkExpiring = remainingTime !== null && remainingTime < 300000;
              const firstTraveler =
                passenger.travelersDetails && passenger.travelersDetails.length > 0
                  ? passenger.travelersDetails[0]
                  : null;
              const formattedDepartureDate = passenger.departureDate
                ? new Date(passenger.departureDate).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  })
                : '';

              return (
                <div
                  key={passenger._id}
                  className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden border border-gray-200"
                >
                  {/* Route Header */}
                  <div className="px-6 py-4" style={{ backgroundColor: '#00803e' }}>
                    <div className="flex items-center justify-between text-white">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h2 className="text-2xl font-bold">{passenger.route}</h2>
                          {passenger.isConfirmed && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-500 text-white">
                              <svg className="h-3 w-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              Confirmed
                            </span>
                          )}
                        </div>
                        {passenger.airline && passenger.flightNumber && (
                          <p className="text-sm mt-1" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                            {passenger.airline} {passenger.flightNumber}
                            {passenger.departureTime && passenger.arrivalTime && (
                              <span className="ml-3">
                                {passenger.departureTime} - {passenger.arrivalTime}
                                {passenger.flightDuration && ` (${passenger.flightDuration})`}
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                          {passenger.travelerCount} {passenger.travelerCount === 1 ? 'Traveler' : 'Travelers'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Compact details row */}
                  <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
                    <div className="flex flex-col sm:flex-row text-xs sm:text-sm text-gray-600 gap-y-2 sm:gap-y-0">
                      <div className="sm:w-1/3">
                        <p className="uppercase tracking-wide text-[10px] text-gray-500 mb-0.5">Departure</p>
                        <p className="font-medium">
                          {formattedDepartureDate || '—'}
                          {passenger.departureTime && ` · ${passenger.departureTime}`}
                        </p>
                      </div>
                      <div className="sm:w-1/3">
                        <p className="uppercase tracking-wide text-[10px] text-gray-500 mb-0.5">Lead Traveler</p>
                        <p className="font-medium">
                          {firstTraveler?.name || 'Not set'}
                          {firstTraveler?.ageType && ` · ${firstTraveler.ageType}`}
                        </p>
                      </div>
                      <div className="sm:w-1/3">
                        <p className="uppercase tracking-wide text-[10px] text-gray-500 mb-0.5">PNR / Booking</p>
                        <p className="font-mono text-xs font-semibold">
                          {firstTraveler?.pnrNumber || '—'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions - Only buttons, no traveler details */}
                  <div className="p-6">
                    <div className="flex flex-wrap gap-3 items-center">
                      {/* <button
                        onClick={() => handleView(passenger._id)}
                        className="btn-saudia inline-flex items-center gap-2"
                      >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View All Details
                      </button> */}
                      
                      {/* <button
                        onClick={() => navigate('/payment', { state: { booking: passenger } })}
                        className="btn-saudia inline-flex items-center gap-2"
                      >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                        Go to Payment
                      </button> */}
                      
                      <button
                        onClick={() => handleGenerateLink(passenger._id)}
                        className="btn-saudia inline-flex items-center gap-2"
                      >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                        Generate View Link
                      </button>

                      <button
                        onClick={() => handleDelete(passenger._id)}
                        className="inline-flex items-center gap-2 text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-6 py-3 rounded transition-colors font-medium shadow-sm hover:shadow-md"
                        style={{ fontFamily: 'var(--baseFontSaudia)', fontWeight: 600, border: '2px solid #ef4444', borderRadius: '0.125rem' }}
                      >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete Flight
                      </button>
                    </div>

                    {/* Generated Link Display */}
                    {linkInfo && (
                      <div className={`mt-4 p-4 rounded-lg border-2 ${
                        isLinkExpiring 
                          ? 'bg-yellow-50 border-yellow-300' 
                          : 'bg-green-50 border-[#00803e]'
                      }`}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <svg className={`h-5 w-5 ${isLinkExpiring ? 'text-yellow-600' : 'text-blue-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className={`text-sm font-semibold ${
                              isLinkExpiring ? 'text-yellow-700' : 'text-blue-700'
                            }`}>
                              View Link {remainingTime !== null && (
                                <span className="ml-1">
                                  ({formatRemainingTime(remainingTime)} remaining)
                                </span>
                              )}
                            </p>
                          </div>
                          <button
                            onClick={() => dispatch(clearGeneratedLink(passenger._id))}
                            className="text-gray-400 hover:text-gray-600 text-lg"
                          >
                            ×
                          </button>
                        </div>
                        <div className="flex gap-2 items-center">
                          <input
                            type="text"
                            readOnly
                            value={`${window.location.origin}/view-token/${linkInfo.token}`}
                            className="flex-1 text-sm px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-700 font-mono"
                          />
                          <button
                            onClick={() => handleCopyLink(linkInfo.token, passenger._id)}
                            className={`text-sm px-4 py-2 rounded transition-colors font-medium ${
                              copySuccess[passenger._id]
                                ? 'bg-green-500 text-white'
                                : 'btn-saudia'
                            }`}
                            style={{ fontFamily: 'var(--baseFontSaudia)', fontWeight: 600, borderRadius: '0.125rem' }}
                          >
                            {copySuccess[passenger._id] ? (
                              <span className="flex items-center gap-1">
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Copied!
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                Copy Link
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PassengerList;
