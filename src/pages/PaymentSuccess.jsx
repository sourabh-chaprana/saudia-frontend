import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { booking, paymentDetails } = location.state || {};

  useEffect(() => {
    // Redirect to home if no booking data
    if (!booking) {
      setTimeout(() => navigate('/'), 2000);
    }
  }, [booking, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-2xl w-full text-center">
        {/* Success Icon */}
        <div className="mb-6">
          <div className="mx-auto w-24 h-24 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        {/* Success Message */}
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Payment Successful!</h2>
        <p className="text-lg text-gray-600 mb-6">
          Your payment has been processed successfully.
        </p>

        {/* Booking Details */}
        {booking && (
          <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Booking Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Route:</span>
                <span className="font-semibold text-gray-900">
                  {booking.departureCity} → {booking.arrivalCity}
                </span>
              </div>
              {booking.flightNumber && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Flight Number:</span>
                  <span className="font-semibold text-gray-900">{booking.flightNumber}</span>
                </div>
              )}
              {paymentDetails && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount Paid:</span>
                  <span className="font-semibold text-gray-900">
                    INR {paymentDetails.amount?.toLocaleString() || 'N/A'}
                  </span>
                </div>
              )}
              {paymentDetails?.method && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Method:</span>
                  <span className="font-semibold text-gray-900 capitalize">
                    {paymentDetails.method.replace('-', '/')}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/')}
            className="btn-saudia px-8 py-3"
          >
            View All Bookings
          </button>
          {booking && (
            <button
              onClick={() => navigate(`/view/${booking._id}`)}
              className="px-8 py-3 border-2 rounded border-[#00803e] text-[#00803e] font-semibold hover:bg-green-50 transition-colors"
            >
              View Booking Details
            </button>
          )}
        </div>

        <p className="text-sm text-gray-500 mt-6">
          A confirmation email has been sent to your registered email address.
        </p>
      </div>
    </div>
  );
};

export default PaymentSuccess;
