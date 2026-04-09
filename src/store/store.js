import { configureStore } from '@reduxjs/toolkit';
import passengerReducer from '../thunk/passenger/passenger.slice.js';

export const store = configureStore({
  reducer: {
    passengers: passengerReducer
  }
});

export default store;

