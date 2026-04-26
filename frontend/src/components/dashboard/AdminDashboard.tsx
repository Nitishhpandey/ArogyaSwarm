import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Dashboard from '../Dashboard';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleBack = async () => {
    navigate('/dashboard');
  };

  return <Dashboard onBack={handleBack} />;
};

export default AdminDashboard;
