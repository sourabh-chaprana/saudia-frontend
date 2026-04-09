# PassengerManager Frontend

A modern React application for managing passengers, built with Vite, React, Redux Toolkit, and Tailwind CSS.

## Features

- View all passengers in a responsive table
- Create, edit, and delete passengers
- Generate shareable edit links (15-minute expiry)
- Token-based editing via secure links
- Responsive design with Tailwind CSS
- Redux Toolkit for state management

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running (see backend README)

## Installation

1. Navigate to the frontend directory:
```bash
cd saudiaAionos
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional, for custom API URL):
```env
VITE_API_URL=http://localhost:5000/api
```

If not set, the frontend defaults to `http://localhost:5000/api`.

## Running the Application

### Development Mode
```bash
npm run dev
```

The application will start on `http://localhost:5173` (default Vite port).

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Project Structure

```
src/
├── pages/
│   ├── PassengerList.js      # Main list view with CRUD actions
│   └── PassengerView.js      # View/Edit form (combined)
├── store/
│   └── store.js              # Redux store configuration
├── thunk/
│   └── passenger/
│       ├── passenger.slice.js  # Redux slice (state + actions)
│       └── passenger.thunk.js  # API call functions
├── utils/
│   └── api.js                # Axios instance configuration
├── App.jsx                   # Main app component with routing
├── main.jsx                  # Entry point
└── index.css                 # Global styles + Tailwind
```

## Routes

- `/` - Passenger list page
- `/add` - Create new passenger
- `/edit/:id` - Edit passenger directly (by ID)
- `/edit-token/:token` - Edit passenger via token link

## Usage

### Viewing Passengers

The main page displays all passengers in a responsive table with columns:
- Name
- Email
- Phone
- Seat Number
- Actions (Edit, Generate Link, Delete)

### Creating a Passenger

1. Click "Add New Passenger" button
2. Fill in the required fields (name, email, phone, seat number)
3. Optionally add notes
4. Click "Create Passenger"

### Editing a Passenger

**Direct Edit:**
1. Click "Edit" button on a passenger row
2. Modify the fields
3. Click "Save Changes"

**Token-Based Edit:**
1. Click "Generate Link" button
2. Copy the generated link (expires in 15 minutes)
3. Share the link with others
4. Link automatically opens in edit mode
5. If link expires, user is redirected with "Link expired" message

### Deleting a Passenger

1. Click "Delete" button on a passenger row
2. Confirm deletion in the dialog

## State Management

The application uses Redux Toolkit for state management:

- **passengers**: Array of all passengers
- **currentPassenger**: Currently viewed/edited passenger
- **loading**: Loading state for async operations
- **error**: Error messages
- **generatedLinks**: Store of generated edit links
- **linkValidation**: Token validation state

## API Integration

The frontend communicates with the backend API using Axios. All API calls are defined in `passenger.thunk.js` and dispatched through Redux async thunks.

### API Base URL

Default: `http://localhost:5000/api`

Can be configured via environment variable:
```env
VITE_API_URL=http://your-api-url/api
```

## Styling

The application uses Tailwind CSS for styling. All components are fully responsive and follow modern UI/UX practices.

### Color Scheme

- Primary: Blue (#2563EB)
- Success: Green
- Danger: Red
- Background: Gray-50

## Error Handling

- Network errors are caught and displayed in the UI
- Token expiry is handled gracefully with redirect and message
- Form validation errors are shown inline
- User-friendly error messages throughout

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development Notes

### Adding New Features

1. Update Redux slice in `passenger.slice.js`
2. Add API calls in `passenger.thunk.js`
3. Update components as needed
4. Follow existing patterns for consistency

### Environment Variables

Create a `.env` file in the root of `saudiaAionos/`:

```env
VITE_API_URL=http://localhost:5000/api
```

Variables must be prefixed with `VITE_` to be accessible in the browser.

## Troubleshooting

### API Connection Issues

1. Ensure backend is running on the configured port
2. Check CORS settings in backend
3. Verify API URL in `.env` file
4. Check browser console for error messages

### Build Issues

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

### Port Already in Use

Vite will automatically try the next available port, or specify a different port:

```bash
npm run dev -- --port 3000
```

## Testing

### Manual Testing Checklist

1. ✅ Create a new passenger
2. ✅ View passenger list
3. ✅ Edit a passenger (direct)
4. ✅ Edit a passenger (via token link)
5. ✅ Generate edit link and copy
6. ✅ Delete a passenger
7. ✅ Verify token expiry (wait 15 minutes or modify token)
8. ✅ Test responsive design on mobile

## License

ISC
