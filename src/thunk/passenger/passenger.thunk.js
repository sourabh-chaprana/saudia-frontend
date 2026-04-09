import api from '../../utils/api.js';

// Fetch all passengers
export const fetchPassengers = async () => {
  try {
    const response = await api.get('/passengers');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch passengers' };
  }
};

// Fetch single passenger by ID
export const fetchPassengerById = async (id) => {
  try {
    const response = await api.get(`/passengers/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch passenger' };
  }
};

// Fetch passengers by flight details
export const fetchPassengersByFlight = async (flightNumber, departureDate, departureCity, arrivalCity) => {
  try {
    const params = new URLSearchParams({
      flightNumber,
      departureDate
    });
    if (departureCity) params.append('departureCity', departureCity);
    if (arrivalCity) params.append('arrivalCity', arrivalCity);
    
    const response = await api.get(`/passengers/by-flight?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch passengers by flight' };
  }
};

// Create new passenger
export const createPassenger = async (passengerData) => {
  try {
    const response = await api.post('/passengers', passengerData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to create passenger' };
  }
};

// Update passenger
export const updatePassenger = async ({ id, passengerData }) => {
  try {
    const response = await api.put(`/passengers/${id}`, passengerData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to update passenger' };
  }
};

// Delete passenger
export const deletePassenger = async (id) => {
  try {
    const response = await api.delete(`/passengers/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to delete passenger' };
  }
};

// Generate edit link token
export const generateEditLink = async (id) => {
  try {
    const response = await api.post(`/passengers/${id}/generate-link`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to generate edit link' };
  }
};

// Validate edit link token
export const validateEditLink = async (token) => {
  try {
    // Use the direct validate-link endpoint (not under passengers)
    const response = await api.get(`/validate-link/${token}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to validate link' };
  }
};

// Confirm passenger
export const confirmPassenger = async (id, isConfirmed = true) => {
  try {
    const response = await api.patch(`/passengers/${id}/confirm`, { isConfirmed });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to confirm passenger' };
  }
};

