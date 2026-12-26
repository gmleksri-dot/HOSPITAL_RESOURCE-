import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/common/ToastContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PatientsPage from './pages/PatientsPage.jsx';
import EmergencyPage from './pages/EmergencyPage.jsx';
import BedsPage from './pages/BedsPage.jsx';
import DoctorsPage from './pages/DoctorsPage.jsx';
import TheatresPage from './pages/TheatresPage.jsx';
import SurgeriesPage from './pages/SurgeriesPage.jsx';
import EquipmentPage from './pages/EquipmentPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/beds" element={<BedsPage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/theatres" element={<TheatresPage />} />
            <Route path="/surgeries" element={<SurgeriesPage />} />
            <Route path="/equipment" element={<EquipmentPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
