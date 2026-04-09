import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getPassengerById,
  validateLink,
  confirmPassenger,
  clearError,
  clearCurrentPassenger,
  clearLinkValidation
} from '../thunk/passenger/passenger.slice.js';
import { getTokenRemainingTime, formatRemainingTime } from '../utils/jwt.js';

const PassengerView = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const id = params.id;
  const token = params.token;

  const { currentPassenger, loading, error, linkValidation } = useSelector(
    (state) => state.passengers
  );

  const [confirming, setConfirming] = useState(false);

  const [linkExpired, setLinkExpired] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [isTokenMode, setIsTokenMode] = useState(false);

  // Countdown timer for token expiry
  useEffect(() => {
    if (token && !linkExpired) {
      const updateTimer = () => {
        const remaining = getTokenRemainingTime(token);
        if (remaining !== null && remaining > 0) {
          setTimeRemaining(remaining);
        } else {
          setTimeRemaining(0);
          setLinkExpired(true);
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [token, linkExpired]);

  useEffect(() => {
    dispatch(clearError());
    dispatch(clearLinkValidation());

    if (token) {
      setIsTokenMode(true);
      dispatch(validateLink(token)).then((result) => {
        if (validateLink.fulfilled.match(result)) {
          const remaining = getTokenRemainingTime(token);
          if (remaining === null || remaining <= 0) {
            setLinkExpired(true);
          } else {
            setTimeRemaining(remaining);
          }
        } else {
          setLinkExpired(true);
          setTimeout(() => {
            navigate('/', { state: { message: 'Link expired. Please request a new view link.' } });
          }, 3000);
        }
      });
    } else if (id) {
      setIsTokenMode(false);
      dispatch(getPassengerById(id));
    }

    return () => {
      dispatch(clearCurrentPassenger());
      dispatch(clearLinkValidation());
    };
  }, [dispatch, id, token, navigate]);


  if (linkExpired) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="mb-4">
            <svg className="mx-auto h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-red-700 mb-3">Link Expired</h2>
          <p className="text-gray-600 mb-6">
            This view link has expired. The link is valid for 15 minutes only.
          </p>
          <button
            onClick={() => navigate('/')}
            className="btn-saudia"
          >
            Go to Passenger List
          </button>
        </div>
      </div>
    );
  }

  if (loading && !currentPassenger) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading passenger details...</p>
        </div>
      </div>
    );
  }

  const passenger = currentPassenger || linkValidation?.data;
  if (!passenger) return null;

  // Get all travelers from travelersDetails array
  const allTravelers = passenger.travelersDetails && Array.isArray(passenger.travelersDetails) 
    ? passenger.travelersDetails 
    : [];

  // Format dates - match the image format: "21 Nov, 2025"
  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    const day = d.getDate();
    const month = d.toLocaleDateString('en-US', { month: 'short' });
    const year = d.getFullYear();
    return `${day} ${month}, ${year}`;
  };

  const formatTime = (time) => {
    if (!time) return 'N/A';
    return time;
  };

  const route = passenger.departureCity && passenger.arrivalCity
    ? `${passenger.departureCity} → ${passenger.arrivalCity}`
    : 'No Route Information';

  // Handle confirmation - confirm the passenger booking (all travelers)
  const handleConfirm = async () => {
    if (window.confirm(`Confirm this booking with all ${allTravelers.length} traveler(s)?`)) {
      setConfirming(true);
      try {
        // Confirm the passenger booking (which confirms all travelers)
        await dispatch(confirmPassenger({ id: passenger._id, isConfirmed: true }));
        
        // Refresh current passenger to get updated status
        if (id) {
          await dispatch(getPassengerById(id));
        } else if (token) {
          await dispatch(validateLink(token));
        }
      } catch (error) {
        console.error('Error confirming passenger:', error);
      } finally {
        setConfirming(false);
      }
    }
  };

  // Check if passenger booking is confirmed
  const allConfirmed = passenger.isConfirmed === true;

  return (
    <div className="bg-gray-100 flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-7xl bg-white shadow-xl rounded-2xl p-4">
        {/* Token Expiry Warning */}
        {isTokenMode && timeRemaining !== null && (
          <div
                className={`mb-3 rounded-lg p-2 border-2 ${
                  timeRemaining < 60000
                    ? 'bg-red-50 border-red-300'
                    : timeRemaining < 300000
                    ? 'bg-yellow-50 border-yellow-300'
                    : 'bg-green-50 border-[#00803e]'
                }`}
          >
            <div className="flex items-center gap-2">
              <svg
                className={`h-5 w-5 ${
                  timeRemaining < 60000 ? 'text-red-600' : timeRemaining < 300000 ? 'text-yellow-600' : 'text-[#00803e]'
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className={`text-sm font-semibold ${
                timeRemaining < 60000 ? 'text-red-700' : timeRemaining < 300000 ? 'text-yellow-700' : 'text-[#00803e]'
              }`}>
                Time remaining: {formatRemainingTime(timeRemaining)}
              </p>
            </div>
          </div>
          )}

        {/* Error Message */}
        {error && (
          <div className="mb-3 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg">
            <p className="font-medium text-sm">{error}</p>
          </div>
        )}

        {/* Route Header - Saudia Green Banner */}
        <div className="text-white text-center py-3 rounded-t-xl mb-3 -mt-4 -mx-4 px-6" style={{ backgroundColor: '#00803e' }}>
          <div className="text-2xl font-bold">{route}</div>
        </div>

        {/* Airline and Flight Number */}
        {passenger.airline && (
          <div className="flex items-center gap-3 mb-3">
            <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            <div className="text-lg font-semibold">{passenger.airline}</div>
            {passenger.flightNumber && (
              <span className="text-gray-500">{passenger.flightNumber}</span>
            )}
          </div>
        )}

        {/* Flight Details - Single Row */}
        {(passenger.departureCity || passenger.arrivalCity) && (
          <div className="grid grid-cols-2 gap-8 border-y py-4">
            {/* Departure */}
              <div>
              <div className="text-xl font-semibold mb-1">
                {passenger.departureCity || 'N/A'} - {passenger.departureAirportCode || 'N/A'}
              </div>
              <div className="text-lg font-bold mb-1">
                {formatTime(passenger.departureTime)}, {formatDate(passenger.departureDate)}
              </div>
              <div className="text-gray-600 text-sm">
                {passenger.departureAirportName || 'N/A'}
                {passenger.departureTerminal && `, ${passenger.departureTerminal}`}
              </div>
              </div>

            {/* Arrival */}
              <div>
              <div className="text-xl font-semibold mb-1">
                {passenger.arrivalCity || 'N/A'} - {passenger.arrivalAirportCode || 'N/A'}
              </div>
              <div className="text-lg font-bold mb-1">
                {formatTime(passenger.arrivalTime)}, {formatDate(passenger.arrivalDate)}
              </div>
              <div className="text-gray-600 text-sm">
                {passenger.arrivalAirportName || 'N/A'}
                {passenger.arrivalTerminal && `, ${passenger.arrivalTerminal}`}
              </div>
            </div>
          </div>
        )}

        {/* Duration - Centered */}
        {passenger.flightDuration && (
          <div className="text-center py-2 text-gray-600">
            {passenger.flightDuration}
          </div>
        )}

        {/* Fare Details - 3 Column Grid */}
        {(passenger.fareType || passenger.checkInBaggage || passenger.carryOnBaggage) && (
          <div className="grid grid-cols-3 text-center border-y py-3">
            <div>
              <div className="font-semibold text-sm">Regular Fare</div>
              <div className="text-gray-600 text-sm">{passenger.fareType || '-'}</div>
            </div>
              <div>
              <div className="font-semibold text-sm">{passenger.fareCategory || 'Eco'}</div>
              {passenger.checkInBaggage && (
                <div className="text-gray-600 text-sm">Check-in: {passenger.checkInBaggage}</div>
                )}
              </div>
            <div>
              <div className="font-semibold text-sm">Carry On</div>
              <div className="text-gray-600 text-sm">{passenger.carryOnBaggage || '-'}</div>
            </div>
          </div>
        )}

        {/* Traveller Details Section */}
        <div className="mt-4">
          <div className="font-bold text-base mb-2">TRAVELLER</div>
          
          {/* Display all travelers in a clean grid */}
          {allTravelers.length > 0 ? (
            allTravelers.map((traveler, index) => (
              <div key={index} className="grid grid-cols-4 items-center bg-gray-50 p-3 rounded-xl mb-2">
                <div>
                  <div className="font-semibold">{traveler.name}</div>
                  <span className="text-sm text-gray-600">
                    {traveler.ageType || 'Adult'}, {traveler.gender || 'N/A'}
                  </span>
                </div>
              <div>
                  <div className="text-gray-600 text-sm">PNR / E-Ticket</div>
                  <div className="font-semibold">{traveler.pnrNumber || '-'}</div>
                  {traveler.ticketNumber && (
                    <div className="text-sm text-gray-500">{traveler.ticketNumber}</div>
                  )}
                </div>
                <div>
                  <div className="text-gray-600 text-sm">Seat</div>
                  <div className="font-semibold">{traveler.seatNumber || '-'}</div>
                </div>
                <div>
                  <div className="text-gray-600 text-sm">Meal</div>
                  <div className="font-semibold">{traveler.mealPreference || '-'}</div>
                </div>
              </div>
            ))
                ) : (
            <div className="bg-gray-50 p-4 rounded-xl text-center text-gray-500">
              No travelers found
            </div>
                )}
              </div>

        {/* Contact Information - Show email/phone from first traveler */}
        {allTravelers.length > 0 && (allTravelers[0].email || allTravelers[0].phone) && (
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm border-t pt-3">
            {allTravelers[0].email && (
              <div>
                <div className="text-gray-600 mb-1">Email</div>
                <div className="font-medium">{allTravelers[0].email}</div>
              </div>
            )}
            {allTravelers[0].phone && (
              <div>
                <div className="text-gray-600 mb-1">Phone</div>
                <div className="font-medium">{allTravelers[0].phone}</div>
              </div>
            )}
        </div>
        )}

        {/* Confirm Button, Payment Button and Back Button */}
        <div className="mt-4 pt-3 border-t flex justify-between items-center flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleConfirm}
              disabled={confirming || allConfirmed}
              className={`btn-saudia flex items-center gap-2 ${confirming || allConfirmed ? 'opacity-50 cursor-not-allowed' : ''}`}
              style={allConfirmed ? { backgroundColor: '#10b981', borderColor: '#10b981' } : {}}
            >
              {confirming ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Confirming...
                </>
              ) : allConfirmed ? (
                <>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  All Confirmed
                </>
              ) : (
                <>
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Confirm All Travelers
                </>
              )}
            </button>
            
            <button
              onClick={() => navigate('/payment', { state: { booking: passenger } })}
              className="btn-saudia flex items-center gap-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              Go to Payment
            </button>

            <button
              onClick={() => navigate('/payment', { state: { booking: passenger } })}
              className="btn-saudia flex items-center gap-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            Add PNR
            </button>
          </div>
          
          <button
            onClick={() => navigate('/')}
            className="text-[#00803e] hover:text-[#006a32] font-semibold flex items-center gap-2 transition-colors"
            style={{ fontFamily: 'var(--baseFontSaudia)' }}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to List
          </button>
        </div>
      </div>
    </div>
  );
};

export default PassengerView;
