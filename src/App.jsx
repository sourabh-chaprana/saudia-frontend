import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import PassengerList from './pages/PassengerList.jsx';
import PassengerView from './pages/PassengerView.jsx';
import PassengerAdd from './pages/PassengerAdd.jsx';
import PaymentPage from './pages/PaymentPage.jsx';
import PaymentSuccess from './pages/PaymentSuccess.jsx';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Routes>
          <Route path="/" element={<PassengerList />} />
          <Route path="/add" element={<PassengerAdd />} />
          <Route path="/view-token/:token" element={<PassengerView />} />
          <Route path="/view/:id" element={<PassengerView />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
