import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as passengerThunks from './passenger.thunk.js';

// Async thunks
export const getPassengers = createAsyncThunk(
  'passengers/getAll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await passengerThunks.fetchPassengers();
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch passengers');
    }
  }
);

export const getPassengerById = createAsyncThunk(
  'passengers/getById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await passengerThunks.fetchPassengerById(id);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch passenger');
    }
  }
);

export const getPassengersByFlight = createAsyncThunk(
  'passengers/getByFlight',
  async ({ flightNumber, departureDate, departureCity, arrivalCity }, { rejectWithValue }) => {
    try {
      const data = await passengerThunks.fetchPassengersByFlight(
        flightNumber,
        departureDate,
        departureCity,
        arrivalCity
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch passengers by flight');
    }
  }
);

export const addPassenger = createAsyncThunk(
  'passengers/create',
  async (passengerData, { rejectWithValue }) => {
    try {
      const data = await passengerThunks.createPassenger(passengerData);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create passenger');
    }
  }
);

export const editPassenger = createAsyncThunk(
  'passengers/update',
  async ({ id, passengerData }, { rejectWithValue }) => {
    try {
      const data = await passengerThunks.updatePassenger({ id, passengerData });
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update passenger');
    }
  }
);

export const removePassenger = createAsyncThunk(
  'passengers/delete',
  async (id, { rejectWithValue }) => {
    try {
      const data = await passengerThunks.deletePassenger(id);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete passenger');
    }
  }
);

export const generateLink = createAsyncThunk(
  'passengers/generateLink',
  async (id, { rejectWithValue }) => {
    try {
      const data = await passengerThunks.generateEditLink(id);
      return { id, ...data };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to generate link');
    }
  }
);

export const validateLink = createAsyncThunk(
  'passengers/validateLink',
  async (token, { rejectWithValue }) => {
    try {
      const data = await passengerThunks.validateEditLink(token);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Link expired or invalid');
    }
  }
);

export const confirmPassenger = createAsyncThunk(
  'passengers/confirm',
  async ({ id, isConfirmed }, { rejectWithValue }) => {
    try {
      const data = await passengerThunks.confirmPassenger(id, isConfirmed);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to confirm passenger');
    }
  }
);

const initialState = {
  passengers: [],
  currentPassenger: null,
  flightTravelers: [], // All travelers on the same flight
  loading: false,
  error: null,
  generatedLinks: {}, // Store generated links by passenger ID
  linkValidation: {
    isValid: null,
    passengerId: null,
    error: null
  }
};

const passengerSlice = createSlice({
  name: 'passengers',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentPassenger: (state) => {
      state.currentPassenger = null;
      state.flightTravelers = [];
    },
    clearGeneratedLink: (state, action) => {
      const id = action.payload;
      if (state.generatedLinks[id]) {
        delete state.generatedLinks[id];
      }
    },
    clearLinkValidation: (state) => {
      state.linkValidation = {
        isValid: null,
        passengerId: null,
        error: null
      };
    }
  },
  extraReducers: (builder) => {
    // Get all passengers
    builder
      .addCase(getPassengers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPassengers.fulfilled, (state, action) => {
        state.loading = false;
        state.passengers = action.payload.data || [];
      })
      .addCase(getPassengers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Get passenger by ID
    builder
      .addCase(getPassengerById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPassengerById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPassenger = action.payload.data;
      })
      .addCase(getPassengerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Get passengers by flight
    builder
      .addCase(getPassengersByFlight.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPassengersByFlight.fulfilled, (state, action) => {
        state.loading = false;
        state.flightTravelers = action.payload.data || [];
      })
      .addCase(getPassengersByFlight.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Create passenger
    builder
      .addCase(addPassenger.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addPassenger.fulfilled, (state, action) => {
        state.loading = false;
        state.passengers.unshift(action.payload.data);
      })
      .addCase(addPassenger.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Update passenger
    builder
      .addCase(editPassenger.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editPassenger.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.passengers.findIndex(
          (p) => p._id === action.payload.data._id
        );
        if (index !== -1) {
          state.passengers[index] = action.payload.data;
        }
        if (state.currentPassenger?._id === action.payload.data._id) {
          state.currentPassenger = action.payload.data;
        }
        // Update in flight travelers too
        const flightIndex = state.flightTravelers.findIndex(
          (p) => p._id === action.payload.data._id
        );
        if (flightIndex !== -1) {
          state.flightTravelers[flightIndex] = action.payload.data;
        }
      })
      .addCase(editPassenger.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Delete passenger
    builder
      .addCase(removePassenger.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removePassenger.fulfilled, (state, action) => {
        state.loading = false;
        state.passengers = state.passengers.filter(
          (p) => p._id !== action.meta.arg
        );
        state.flightTravelers = state.flightTravelers.filter(
          (p) => p._id !== action.meta.arg
        );
        if (state.currentPassenger?._id === action.meta.arg) {
          state.currentPassenger = null;
        }
      })
      .addCase(removePassenger.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Generate link
    builder
      .addCase(generateLink.pending, (state) => {
        state.error = null;
      })
      .addCase(generateLink.fulfilled, (state, action) => {
        state.generatedLinks[action.payload.id] = {
          token: action.payload.token,
          expiresIn: action.payload.expiresIn
        };
      })
      .addCase(generateLink.rejected, (state, action) => {
        state.error = action.payload;
      });

    // Validate link
    builder
      .addCase(validateLink.pending, (state) => {
        state.linkValidation.isValid = null;
        state.linkValidation.error = null;
      })
      .addCase(validateLink.fulfilled, (state, action) => {
        state.linkValidation.isValid = true;
        state.linkValidation.passengerId = action.payload.passengerId;
        state.currentPassenger = action.payload.data;
      })
      .addCase(validateLink.rejected, (state, action) => {
        state.linkValidation.isValid = false;
        state.linkValidation.error = action.payload;
      });

    // Confirm passenger
    builder
      .addCase(confirmPassenger.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(confirmPassenger.fulfilled, (state, action) => {
        state.loading = false;
        const updatedPassenger = action.payload.data;
        
        // Update in passengers list
        const index = state.passengers.findIndex(
          (p) => p._id === updatedPassenger._id
        );
        if (index !== -1) {
          state.passengers[index] = updatedPassenger;
        }
        
        // Update current passenger if it's the same
        if (state.currentPassenger?._id === updatedPassenger._id) {
          state.currentPassenger = updatedPassenger;
        }
        
        // Update in flight travelers
        const flightIndex = state.flightTravelers.findIndex(
          (p) => p._id === updatedPassenger._id
        );
        if (flightIndex !== -1) {
          state.flightTravelers[flightIndex] = updatedPassenger;
        }
      })
      .addCase(confirmPassenger.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const {
  clearError,
  clearCurrentPassenger,
  clearGeneratedLink,
  clearLinkValidation
} = passengerSlice.actions;

export default passengerSlice.reducer;
