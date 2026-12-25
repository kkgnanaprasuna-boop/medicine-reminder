import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './AuthPage';
import Dashboard from './Dashboard';
import MedicineForm from './MedicineForm';
import './styles.css';

const Protected = ({ children }) => (localStorage.getItem('token') ? children : <Navigate to="/login" replace />);

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<AuthPage key="login" />} />
      <Route path="/register" element={<AuthPage key="register" isRegister />} />
      <Route path="/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/add" element={<Protected><MedicineForm key="add" /></Protected>} />
      <Route path="/edit/:id" element={<Protected><MedicineForm key="edit" /></Protected>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  </BrowserRouter>
);
