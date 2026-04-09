import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addPassenger, clearError } from '../thunk/passenger/passenger.slice.js';

const PassengerAdd = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.passengers);

  // Flight Information (shared for all travelers)
  const [flightInfo, setFlightInfo] = useState({
    airline: '',
    flightNumber: '',
    departureCity: '',
    departureAirportCode: '',
    departureAirportName: '',
    departureTerminal: '',
    departureDate: '',
    departureTime: '',
    arrivalCity: '',
    arrivalAirportCode: '',
    arrivalAirportName: '',
    arrivalTerminal: '',
    arrivalDate: '',
    arrivalTime: '',
    flightDuration: '',
    fareType: 'Economy',
    fareCategory: '',
    checkInBaggage: '',
    carryOnBaggage: ''
  });

  // Travelers array
  const [travelers, setTravelers] = useState([
    {
      name: '',
      gender: 'Male',
      ageType: 'Adult',
      email: '',
      phone: '',
      seatNumber: '',
      pnrNumber: '',
      ticketNumber: '',
      mealPreference: '',
      excessBaggage: '',
      notes: ''
    }
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFlightChange = (e) => {
    const { name, value } = e.target;
    setFlightInfo((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTravelerChange = (index, e) => {
    const { name, value } = e.target;
    const updatedTravelers = [...travelers];
    updatedTravelers[index] = {
      ...updatedTravelers[index],
      [name]: value
    };
    setTravelers(updatedTravelers);
  };

  const addTraveler = () => {
    setTravelers([
      ...travelers,
      {
        name: '',
        gender: 'Male',
        ageType: 'Adult',
        email: '',
        phone: '',
        seatNumber: '',
        pnrNumber: '',
        ticketNumber: '',
        mealPreference: '',
        excessBaggage: '',
        notes: ''
      }
    ]);
  };

  const removeTraveler = (index) => {
    if (travelers.length > 1) {
      const updatedTravelers = travelers.filter((_, i) => i !== index);
      setTravelers(updatedTravelers);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Combine departure date and time
      const departureDateTime = flightInfo.departureDate && flightInfo.departureTime
        ? new Date(`${flightInfo.departureDate}T${flightInfo.departureTime}`)
        : new Date();

      // Combine arrival date and time
      const arrivalDateTime = flightInfo.arrivalDate && flightInfo.arrivalTime
        ? new Date(`${flightInfo.arrivalDate}T${flightInfo.arrivalTime}`)
        : new Date();

      // Create single passenger record with all travelers and shared flight info
      const passengerData = {
        travelersDetails: travelers, // Array of all travelers
        ...flightInfo,
        departureDate: departureDateTime.toISOString(),
        arrivalDate: arrivalDateTime.toISOString()
      };

      await dispatch(addPassenger(passengerData));
      navigate('/', { state: { message: `Passenger booking with ${travelers.length} traveler(s) created successfully!` } });
    } catch (error) {
      console.error('Error creating passengers:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Passenger</h1>
          <p className="text-gray-600">Enter flight information and passenger details</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between shadow-sm">
            <p className="font-medium">{error}</p>
            <button
              onClick={() => dispatch(clearError())}
              className="text-red-500 hover:text-red-700 font-bold text-lg"
            >
              ×
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Flight Information Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 border-b-2 border-gray-200 pb-4">
              Flight Information (Shared for All Travelers)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Airline <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="airline"
                  value={flightInfo.airline}
                  onChange={handleFlightChange}
                  required
                  className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., AIR INDIA"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Flight Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="flightNumber"
                  value={flightInfo.flightNumber}
                  onChange={handleFlightChange}
                  required
                  className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., AI-2409"
                />
              </div>
            </div>

            {/* Departure */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Departure Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="departureCity"
                    value={flightInfo.departureCity}
                    onChange={handleFlightChange}
                    required
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Delhi"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Airport Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="departureAirportCode"
                    value={flightInfo.departureAirportCode}
                    onChange={handleFlightChange}
                    required
                    maxLength={3}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase"
                    placeholder="e.g., DEL"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Airport Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="departureAirportName"
                    value={flightInfo.departureAirportName}
                    onChange={handleFlightChange}
                    required
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Indira Gandhi International Airport"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Terminal</label>
                  <input
                    type="text"
                    name="departureTerminal"
                    value={flightInfo.departureTerminal}
                    onChange={handleFlightChange}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Terminal 3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Departure Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="departureDate"
                    value={flightInfo.departureDate}
                    onChange={handleFlightChange}
                    required
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Departure Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    name="departureTime"
                    value={flightInfo.departureTime}
                    onChange={handleFlightChange}
                    required
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Arrival */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Arrival Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="arrivalCity"
                    value={flightInfo.arrivalCity}
                    onChange={handleFlightChange}
                    required
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Bangalore"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Airport Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="arrivalAirportCode"
                    value={flightInfo.arrivalAirportCode}
                    onChange={handleFlightChange}
                    required
                    maxLength={3}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase"
                    placeholder="e.g., BLR"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Airport Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="arrivalAirportName"
                    value={flightInfo.arrivalAirportName}
                    onChange={handleFlightChange}
                    required
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Bengaluru International Airport"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Terminal</label>
                  <input
                    type="text"
                    name="arrivalTerminal"
                    value={flightInfo.arrivalTerminal}
                    onChange={handleFlightChange}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Terminal 2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Arrival Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="arrivalDate"
                    value={flightInfo.arrivalDate}
                    onChange={handleFlightChange}
                    required
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Arrival Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    name="arrivalTime"
                    value={flightInfo.arrivalTime}
                    onChange={handleFlightChange}
                    required
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Flight Duration</label>
                  <input
                    type="text"
                    name="flightDuration"
                    value={flightInfo.flightDuration}
                    onChange={handleFlightChange}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 2h 55m"
                  />
                </div>
              </div>
            </div>

            {/* Fare Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Fare & Baggage Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Fare Type</label>
                  <select
                    name="fareType"
                    value={flightInfo.fareType}
                    onChange={handleFlightChange}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Economy">Economy</option>
                    <option value="Business">Business</option>
                    <option value="First Class">First Class</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Fare Category</label>
                  <input
                    type="text"
                    name="fareCategory"
                    value={flightInfo.fareCategory}
                    onChange={handleFlightChange}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Eco Value"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Check-in Baggage</label>
                  <input
                    type="text"
                    name="checkInBaggage"
                    value={flightInfo.checkInBaggage}
                    onChange={handleFlightChange}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 15 Kgs per adult"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Carry-on Baggage</label>
                  <input
                    type="text"
                    name="carryOnBaggage"
                    value={flightInfo.carryOnBaggage}
                    onChange={handleFlightChange}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 7 Kgs per adult"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Travelers Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6 border-b-2 border-gray-200 pb-4">
              <h2 className="text-xl font-bold text-gray-900">Traveler Information</h2>
              <button
                type="button"
                onClick={addTraveler}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Traveler
              </button>
            </div>

            {travelers.map((traveler, index) => (
              <div
                key={index}
                className={`mb-6 p-6 border-2 border-gray-200 rounded-lg bg-gray-50 ${
                  travelers.length > 1 ? 'border-blue-300' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Traveler {index + 1}
                  </h3>
                  {travelers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTraveler(index)}
                      className="text-red-600 hover:text-red-700 font-semibold flex items-center gap-1"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={traveler.name}
                      onChange={(e) => handleTravelerChange(index, e)}
                      required
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter traveler name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="gender"
                      value={traveler.gender}
                      onChange={(e) => handleTravelerChange(index, e)}
                      required
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Age Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="ageType"
                      value={traveler.ageType}
                      onChange={(e) => handleTravelerChange(index, e)}
                      required
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="Adult">Adult</option>
                      <option value="Child">Child</option>
                      <option value="Infant">Infant</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={traveler.email}
                      onChange={(e) => handleTravelerChange(index, e)}
                      required
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter email address"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={traveler.phone}
                      onChange={(e) => handleTravelerChange(index, e)}
                      required
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Seat Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="seatNumber"
                      value={traveler.seatNumber}
                      onChange={(e) => handleTravelerChange(index, e)}
                      required
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., 28D"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">PNR Number</label>
                    <input
                      type="text"
                      name="pnrNumber"
                      value={traveler.pnrNumber}
                      onChange={(e) => handleTravelerChange(index, e)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., FVCH2F"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Ticket Number</label>
                    <input
                      type="text"
                      name="ticketNumber"
                      value={traveler.ticketNumber}
                      onChange={(e) => handleTravelerChange(index, e)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter ticket number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Meal Preference</label>
                    <input
                      type="text"
                      name="mealPreference"
                      value={traveler.mealPreference}
                      onChange={(e) => handleTravelerChange(index, e)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter meal preference"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Excess Baggage</label>
                    <input
                      type="text"
                      name="excessBaggage"
                      value={traveler.excessBaggage}
                      onChange={(e) => handleTravelerChange(index, e)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter excess baggage"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Notes</label>
                    <textarea
                      name="notes"
                      value={traveler.notes}
                      onChange={(e) => handleTravelerChange(index, e)}
                      rows={2}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                      placeholder="Enter any additional notes"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-end pt-6">
            <button
              type="button"
              onClick={() => navigate('/')}
              disabled={isSubmitting}
              className="px-6 py-2.5 border-2 border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-semibold transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-saudia disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : `Create ${travelers.length} Passenger(s)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PassengerAdd;
