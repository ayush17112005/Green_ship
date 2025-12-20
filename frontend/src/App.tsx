import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './adapters/ui/components/Navbar';
import RoutesPage from './adapters/ui/pages/RoutePage';
import ComparePage from './adapters/ui/pages/ComparePage';
import BankingPage from './adapters/ui/pages/BankingPage';
import PoolingPage from './adapters/ui/pages/PoolingPage';
import Dashboard from './adapters/ui/pages/Dashboard';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/routes" element={<RoutesPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/banking" element={<BankingPage />} />
          <Route path="/pooling" element={<PoolingPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;