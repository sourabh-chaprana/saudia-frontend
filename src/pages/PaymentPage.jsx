import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get booking data from location state or Redux
  const bookingData = location.state?.booking || useSelector((state) => state.passengers.currentPassenger);
  
  const [paymentOption, setPaymentOption] = useState('cash'); // 'cash' or 'cash-miles'
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card', 'upi', 'rupay'
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    month: '',
    year: '',
    cardholderName: '',
    cvv: ''
  });
  const [cardholderNotTraveling, setCardholderNotTraveling] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  
  // Amadeus SDK state
  const [sdkReady, setSdkReady] = useState(false);
  const [sdkError, setSdkError] = useState(null);
  const [checkoutInstance, setCheckoutInstance] = useState(null);
  
  // Collapsible sections state - all expanded by default
  const [expandedSections, setExpandedSections] = useState({
    flights: true,
    paymentMethod: true,
    passengers: true,
    paymentOptions: true
  });
  
  // Toggle section expand/collapse
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  
  // Mock fare calculation - in real app, this would come from backend
  const fareBreakdown = {
    fares: 38385,
    taxesAndFees: 22216,
    total: 60501
  };
  
  const travelersCount = bookingData?.travelersDetails?.length || 1;
  const primaryTraveler = bookingData?.travelersDetails?.[0];
  
  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };
  
  // Format time helper
  const formatTime = (timeString) => {
    if (!timeString) return '';
    return timeString;
  };
  
  // Calculate next day indicator
  const isNextDay = (depDate, arrDate) => {
    if (!depDate || !arrDate) return false;
    const dep = new Date(depDate);
    const arr = new Date(arrDate);
    return arr.getDate() !== dep.getDate();
  };
  
  // Handle card number formatting
  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\s/g, '');
    value = value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join('-') || value;
    setCardDetails({ ...cardDetails, cardNumber: formatted });
  };
  
  // Handle CVV formatting
  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 3) value = value.slice(0, 3);
    setCardDetails({ ...cardDetails, cvv: value });
  };
  
  // Initialize Amadeus SDK
  useEffect(() => {
    // Check if SDK failed to load
    if (window.AmadeusSDKLoadError) {
      setSdkError('Amadeus SDK failed to load. Please check the SDK URLs in index.html or contact support.');
      return;
    }

    // Only initialize if booking data exists and SDK is available
    if (!bookingData) {
      return;
    }

    // Wait for SDK to load (it might be loading asynchronously)
    if (!window.AmadeusCheckout) {
      // Poll for SDK availability (max 10 seconds)
      let attempts = 0;
      const maxAttempts = 20;
      const checkSDK = setInterval(() => {
        attempts++;
        if (window.AmadeusCheckout) {
          clearInterval(checkSDK);
          // Retry initialization after SDK loads
          return;
        }
        if (attempts >= maxAttempts) {
          clearInterval(checkSDK);
          setSdkError('Amadeus SDK did not load. Please refresh the page or check your internet connection.');
        }
      }, 500);

      return () => clearInterval(checkSDK);
    }

    const startCheckout = async () => {
      try {
        setSdkError(null);
        setIsProcessing(true);

        // 1. Call YOUR Backend to get the PPID
        const response = await fetch('/api/payment/initiate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            bookingId: bookingData._id || bookingData.id,
            // Amount should be in decimal format (e.g., "605.01" for EUR)
            // If your fareBreakdown.total is in smallest currency unit, divide by 100
            // If it's already in decimal format, use as is
            amount: (fareBreakdown.total / 100).toFixed(2), // Adjust based on your currency format
            currency: 'EUR' // Change to your preferred currency (EUR, USD, INR, etc.)
          })
        });

        if (!response.ok) {
          throw new Error('Failed to initiate payment');
        }

        const data = await response.json();
        const ppid = data.ppid;

        if (!ppid) {
          throw new Error('Payment Page ID not received from server');
        }

        // 2. Configure the SDK
        const sdkConfig = {
          container: 'payment-form-container', // Matches the DIV ID below
          ppid: ppid,                          // The ID from your backend
          environment: 'uat',                  // 'uat' for testing, 'prd' for live
          locale: 'en-GB',                     // Language
          options: {
            mopSelectionInSdk: true            // Let SDK show the list of payment methods
          }
        };

        // 3. Initialize and Start the SDK
        // 'AmadeusCheckout' comes from the script tag in index.html
        const checkout = new window.AmadeusCheckout(sdkConfig);

        // 4. Setup Callbacks (Listeners)
        checkout.onReady = (mops) => {
          console.log("SDK is ready!", mops);
          setSdkReady(true);
          setIsProcessing(false);
        };

        checkout.onSuccess = (mainMopId, successData) => {
          console.log("Payment Successful!", mainMopId, successData);
          setIsProcessing(false);
          
          // Call backend to confirm payment
          fetch('/api/payment/confirm', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              orderId: data.orderId,
              transactionId: successData.transactionId,
              ppid: ppid,
              bookingId: bookingData._id || bookingData.id
            })
          })
          .then(() => {
            // Navigate to success page
            navigate('/payment-success', {
              state: {
                booking: bookingData,
                paymentDetails: {
                  method: mainMopId,
                  amount: fareBreakdown.total,
                  transactionId: successData.transactionId
                }
              }
            });
          })
          .catch((err) => {
            console.error('Payment confirmation error:', err);
            alert('Payment successful but confirmation failed. Please contact support.');
          });
        };

        checkout.onError = (mopId, error) => {
          console.error("Payment Failed", mopId, error);
          setSdkError(error.message || 'Payment processing failed');
          setIsProcessing(false);
          setSdkReady(false);
        };

        // Store checkout instance
        setCheckoutInstance(checkout);

        // 5. Render the form inside the div
        checkout.start();

      } catch (error) {
        console.error("Amadeus SDK Initialization Error:", error);
        setSdkError(error.message || 'Failed to initialize payment');
        setIsProcessing(false);
      }
    };

    startCheckout();

    // Cleanup function
    return () => {
      // Cleanup will be handled by React
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingData]); // Re-run if booking data changes

  // Handle payment submission (fallback for non-SDK payment methods)
  const handlePayment = async () => {
    if (!termsAccepted) {
      alert('Please accept the terms and conditions to proceed.');
      return;
    }
    
    // If using Amadeus SDK, payment is handled by SDK callbacks
    if (sdkReady && checkoutInstance) {
      alert('Please use the payment form below to complete your payment.');
      return;
    }
    
    // Fallback for other payment methods
    if (paymentMethod === 'card') {
      if (!cardDetails.cardNumber || !cardDetails.month || !cardDetails.year || 
          !cardDetails.cardholderName || !cardDetails.cvv) {
        alert('Please fill in all card details.');
        return;
      }
    }
    
    setIsProcessing(true);
    setShowProcessingModal(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      setShowProcessingModal(false);
      // Navigate to success page or booking confirmation
      navigate('/payment-success', { 
        state: { 
          booking: bookingData,
          paymentDetails: { method: paymentMethod, amount: fareBreakdown.total }
        } 
      });
    }, 3000);
  };
  
  if (!bookingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">No Booking Found</h2>
          <p className="text-gray-600 mb-6">Please select a booking to proceed with payment.</p>
          <button
            onClick={() => navigate('/')}
            className="btn-saudia"
          >
            Go to Bookings
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {bookingData.departureCity} → {bookingData.arrivalCity}
          </h1>
          {bookingData.departureDate && (
            <p className="text-gray-600">
              {formatDate(bookingData.departureDate)}
              {bookingData.arrivalDate && ` to ${formatDate(bookingData.arrivalDate)}`}
            </p>
          )}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Payment Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Flights Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <button
                onClick={() => toggleSection('flights')}
                className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
              >
                <h2 className="text-2xl font-bold text-gray-900">Flights</h2>
                <svg
                  className={`h-6 w-6 text-gray-600 transition-transform duration-300 ${
                    expandedSections.flights ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedSections.flights && (
                <div className="px-6 pb-6 animate-fadeIn">
                  {/* Departing Flight */}
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">
                      Departing · {bookingData.departureDate && new Date(bookingData.departureDate).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'long' })}
                    </h3>
                    <div className="bg-white border-2 border-gray-100 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-2">
                            <div className="text-center">
                              <div className="text-lg font-bold text-gray-900">{bookingData.departureAirportCode || 'DEL'}</div>
                              <div className="text-sm text-gray-600">{formatTime(bookingData.departureTime)}</div>
                            </div>
                            <div className="flex-1 flex items-center">
                              <div className="flex-1 h-0.5 bg-gray-300 relative">
                                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-gray-400 rounded-full"></div>
                                <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-gray-400 rounded-full"></div>
                              </div>
                              <div className="mx-2 text-xs text-gray-500 whitespace-nowrap">
                                {bookingData.flightDuration || '12h 15m'}
                              </div>
                              <div className="flex-1 h-0.5 bg-gray-300"></div>
                            </div>
                            <div className="text-center">
                              <div className="text-lg font-bold text-gray-900">{bookingData.arrivalAirportCode || 'AUH'}</div>
                              <div className="text-sm text-gray-600 flex items-center gap-1">
                                {formatTime(bookingData.arrivalTime)}
                                {isNextDay(bookingData.departureDate, bookingData.arrivalDate) && (
                                  <span className="bg-yellow-400 text-yellow-900 text-xs px-2 py-0.5 rounded-full font-semibold">
                                    +1 day
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="ml-6 text-right">
                          <div className="text-sm text-gray-600 mb-1">{bookingData.fareType || 'Guest Basic'}</div>
                          <div className="text-sm text-gray-900 font-semibold">{bookingData.checkInBaggage || '1x 23kg'}</div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-end">
                        <a href="#" className="text-sm font-semibold" style={{ color: '#00803e' }}>
                          Flight details &gt;
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

             {/* Payment Method - Amadeus SDK Integration */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <button
                onClick={() => toggleSection('paymentMethod')}
                className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
              >
                <h2 className="text-2xl font-bold text-gray-900">Payment Method</h2>
                <svg
                  className={`h-6 w-6 text-gray-600 transition-transform duration-300 ${
                    expandedSections.paymentMethod ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedSections.paymentMethod && (
                <div className="px-6 pb-6 animate-fadeIn">
                  {/* Payment Method Tabs */}
                  <div className="flex border-b border-gray-200 mb-6">
                    {[
                      { id: 'card', label: 'Credit / Debit Card' },
                      { id: 'upi', label: 'UPI' },
                      { id: 'netbanking', label: 'Net Banking' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setPaymentMethod(tab.id)}
                        className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
                          paymentMethod === tab.id
                            ? 'border-[#00803e] text-[#00803e]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Card Form */}
                  {paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                        <input
                          type="text"
                          placeholder="1234-5678-9012-3456"
                          value={cardDetails.cardNumber}
                          onChange={handleCardNumberChange}
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#00803e]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
                        <input
                          type="text"
                          placeholder="Name as on card"
                          value={cardDetails.cardholderName}
                          onChange={(e) => setCardDetails({ ...cardDetails, cardholderName: e.target.value })}
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#00803e]"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                          <select
                            value={cardDetails.month}
                            onChange={(e) => setCardDetails({ ...cardDetails, month: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#00803e]"
                          >
                            <option value="">MM</option>
                            {Array.from({ length: 12 }, (_, i) => (
                              <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                                {String(i + 1).padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                          <select
                            value={cardDetails.year}
                            onChange={(e) => setCardDetails({ ...cardDetails, year: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#00803e]"
                          >
                            <option value="">YYYY</option>
                            {Array.from({ length: 10 }, (_, i) => (
                              <option key={i} value={2026 + i}>{2026 + i}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                          <input
                            type="password"
                            placeholder="•••"
                            value={cardDetails.cvv}
                            onChange={handleCvvChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#00803e]"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        {/* <img src="https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg" alt="Visa" className="h-6" /> */}
                        <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/3/30/American_Express_logo.svg" alt="Amex" className="h-6" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/d/d1/RuPay.svg" alt="RuPay" className="h-5" />
                      </div>
                    </div>
                  )}

                  {/* UPI Form */}
                  {paymentMethod === 'upi' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                        <input
                          type="text"
                          placeholder="yourname@upi"
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#00803e]"
                        />
                      </div>
                      <p className="text-xs text-gray-500">You will receive a payment request on your UPI app.</p>
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-gray-500 font-medium">Supported:</span>
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">GPay</span>
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">PhonePe</span>
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">Paytm</span>
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">BHIM</span>
                      </div>
                    </div>
                  )}

                  {/* Net Banking */}
                  {paymentMethod === 'netbanking' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Bank</label>
                        <select className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#00803e]">
                          <option value="">-- Choose your bank --</option>
                          <option>State Bank of India</option>
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                          <option>Kotak Mahindra Bank</option>
                          <option>Punjab National Bank</option>
                          <option>Bank of Baroda</option>
                          <option>Canara Bank</option>
                        </select>
                      </div>
                      <p className="text-xs text-gray-500">You will be redirected to your bank&apos;s website to complete the payment.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Passengers Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <button
                onClick={() => toggleSection('passengers')}
                className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="text-left">
                  <h2 className="text-2xl font-bold text-gray-900">Passengers</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {travelersCount} {travelersCount === 1 ? 'Adult' : 'Adults'}
                  </p>
                </div>
                <svg
                  className={`h-6 w-6 text-gray-600 transition-transform duration-300 ${
                    expandedSections.passengers ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedSections.passengers && (
                <div className="px-6 pb-6 animate-fadeIn">
              {/* Primary Contact */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Primary contact details:</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  {primaryTraveler?.phone && (
                    <div className="flex items-center gap-2">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span>+{primaryTraveler.phone}</span>
                    </div>
                  )}
                  {primaryTraveler?.email && (
                    <div className="flex items-center gap-2">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span>{primaryTraveler.email}</span>
                    </div>
                  )}
                </div>
                <button className="text-sm font-semibold mt-3" style={{ color: '#00803e' }}>
                  Edit
                </button>
              </div>
              
              {/* Passenger Cards */}
              <div className="space-y-4">
                {bookingData.travelersDetails?.map((traveler, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 mb-1">
                          {traveler.gender === 'Male' ? 'Mr.' : traveler.gender === 'Female' ? 'Ms.' : ''} {traveler.name}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {traveler.ageType} - Passport {traveler.pnrNumber ? `****${traveler.pnrNumber.slice(-4)}` : 'N/A'} 
                          {traveler.pnrNumber && ' - Expiry date: 13/12/2025'}
                        </p>
                      </div>
                      {/* <button className="text-sm font-semibold ml-4" style={{ color: '#00803e' }}>
                        Edit
                      </button> */}
                    </div>
                    <button className="text-sm font-semibold mt-2 flex items-center gap-1" style={{ color: '#00803e' }}>
                      View details
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
                </div>
              )}
            </div>
            
            {/* Payment Options */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <button
                onClick={() => toggleSection('paymentOptions')}
                className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
              >
                <h2 className="text-2xl font-bold text-gray-900">Payment options</h2>
                <svg
                  className={`h-6 w-6 text-gray-600 transition-transform duration-300 ${
                    expandedSections.paymentOptions ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedSections.paymentOptions && (
                <div className="px-6 pb-6 animate-fadeIn">
              <div className="space-y-4">
                {/* Pay in Cash */}
                <label className={`block cursor-pointer border-2 rounded-lg p-4 transition-all ${
                  paymentOption === 'cash' 
                    ? 'border-[#00803e] bg-green-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentOption"
                      value="cash"
                      checked={paymentOption === 'cash'}
                      onChange={(e) => setPaymentOption(e.target.value)}
                      className="mt-1"
                      style={{ accentColor: '#00803e' }}
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 mb-1">Pay in cash</div>
                      <div className="text-sm text-gray-600">Pay the full amount using your preferred payment method.</div>
                    </div>
                  </div>
                </label>
                
                {/* Cash + Miles - Info Banner */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
                  <svg className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm text-blue-800">
                    Please log in or sign up to use the Cash + Miles payment option.
                  </p>
                </div>
                
                {/* Cash + Miles Option */}
                <label className={`block cursor-pointer border-2 rounded-lg p-4 transition-all ${
                  paymentOption === 'cash-miles' 
                    ? 'border-[#00803e] bg-green-50' 
                    : 'border-gray-200 hover:border-gray-300 opacity-60'
                }`}>
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentOption"
                      value="cash-miles"
                      checked={paymentOption === 'cash-miles'}
                      onChange={(e) => setPaymentOption(e.target.value)}
                      className="mt-1"
                      style={{ accentColor: '#00803e' }}
                      disabled
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 mb-1">Cash + Miles</div>
                      <div className="text-sm text-gray-600">Use a combination of Reward Miles and cash to pay for your flights.</div>
                    </div>
                  </div>
                </label>
              </div>
                </div>
              )}
            </div>
            
           
          </div>
          
          {/* Right Column - Fare Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
              {/* Promo Code */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    id="hasPromoCode"
                    className="mt-1"
                    style={{ accentColor: '#00803e' }}
                  />
                  <label htmlFor="hasPromoCode" className="text-sm font-medium text-gray-700">
                    Have a promo code?
                  </label>
                </div>
                {promoCode !== '' && (
                  <div className="flex gap-2 mt-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Enter promo code"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#00803e] focus:border-[#00803e] outline-none text-sm"
                    />
                    <button
                      className="px-4 py-2 text-sm font-semibold rounded-md transition-colors"
                      style={{ color: '#00803e', border: '1px solid #00803e' }}
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>
              
              {/* Fare Breakdown */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-1">Total fare</h3>
                <p className="text-sm text-gray-600 mb-4">For {travelersCount} {travelersCount === 1 ? 'Passenger' : 'Passengers'}</p>
                
                <div className="space-y-3">
                  <div>
                    <div className="text-sm font-semibold text-gray-700 mb-2">Flights:</div>
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Fares</span>
                      <span>INR {fareBreakdown.fares.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Government tax and fees</span>
                      <span>INR {fareBreakdown.taxesAndFees.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-300 pt-3">
                    <div className="flex justify-between text-lg font-bold text-gray-900">
                      <span>Total:</span>
                      <span>INR {fareBreakdown.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  <a href="#" className="block text-sm font-semibold" style={{ color: '#00803e' }}>
                    Total cost breakdown &gt;
                  </a>
                  <a href="#" className="block text-sm font-semibold" style={{ color: '#00803e' }}>
                    Fares rules and regulations &gt;
                  </a>
                </div>
              </div>
              
              {/* Terms and Conditions */}
              <div className="mb-6">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1"
                    style={{ accentColor: '#00803e' }}
                  />
                  <span className="text-sm text-gray-700">
                    By submitting this information, I accept Saudia{' '}
                    <a href="#" className="font-semibold underline" style={{ color: '#00803e' }}>
                      terms and conditions
                    </a>
                    .
                  </span>
                </label>
              </div>
              
              {/* Pay Button */}
              <button
                onClick={handlePayment}
                disabled={isProcessing || !termsAccepted}
                className="w-full btn-saudia py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Pay INR {fareBreakdown.total.toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Payment Processing Modal */}
      {showProcessingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full text-center">
            <div className="mb-6">
              <div className="mx-auto w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-12 h-12 text-green-600 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Your payment is being processed</h3>
              <p className="text-gray-600">Please do not close or refresh the browser.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentPage;
