import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const AuthenticatedDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: 'bg-purple-100 text-purple-800',
      doctor: 'bg-blue-100 text-blue-800',
      nurse: 'bg-green-100 text-green-800',
      asha_worker: 'bg-yellow-100 text-yellow-800',
      patient: 'bg-pink-100 text-pink-800',
      pharmacist: 'bg-orange-100 text-orange-800',
      lab_technician: 'bg-teal-100 text-teal-800',
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  const navigateToDashboard = () => {
    // Navigate to role-specific dashboard
    switch (user?.role) {
      case 'doctor':
        navigate('/doctor');
        break;
      case 'asha_worker':
        navigate('/asha');
        break;
      case 'admin':
        navigate('/admin');
        break;
      case 'patient':
        navigate('/patient');
        break;
      default:
        navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome, {user?.profile?.first_name || 'User'}!
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                {user?.email}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Info Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500">Full Name</label>
              <p className="mt-1 text-lg text-gray-900">
                {user?.profile?.first_name} {user?.profile?.last_name}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">Email</label>
              <p className="mt-1 text-lg text-gray-900">{user?.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">Role</label>
              <span className={`mt-1 inline-flex px-3 py-1 rounded-full text-sm font-medium ${getRoleBadgeColor(user?.role || '')}`}>
                {user?.role?.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">Account Status</label>
              <span className={`mt-1 inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                user?.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
              }`}>
                {user?.status?.toUpperCase()}
              </span>
            </div>

            {user?.profile?.phone && (
              <div>
                <label className="block text-sm font-medium text-gray-500">Phone</label>
                <p className="mt-1 text-lg text-gray-900">{user.profile.phone}</p>
              </div>
            )}

            {user?.profile?.city && (
              <div>
                <label className="block text-sm font-medium text-gray-500">City</label>
                <p className="mt-1 text-lg text-gray-900">{user.profile.city}</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={navigateToDashboard}
              className="p-4 border-2 border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors text-left"
            >
              <div className="text-indigo-600 text-2xl mb-2">📊</div>
              <h3 className="font-semibold text-gray-900">View Dashboard</h3>
              <p className="text-sm text-gray-600 mt-1">Access your role-specific dashboard</p>
            </button>

            <button className="p-4 border-2 border-green-200 rounded-lg hover:bg-green-50 transition-colors text-left">
              <div className="text-green-600 text-2xl mb-2">👤</div>
              <h3 className="font-semibold text-gray-900">Edit Profile</h3>
              <p className="text-sm text-gray-600 mt-1">Update your personal information</p>
            </button>

            <button className="p-4 border-2 border-purple-200 rounded-lg hover:bg-purple-50 transition-colors text-left">
              <div className="text-purple-600 text-2xl mb-2">🔒</div>
              <h3 className="font-semibold text-gray-900">Change Password</h3>
              <p className="text-sm text-gray-600 mt-1">Update your account password</p>
            </button>
          </div>
        </div>

        {/* Account Status Alert */}
        {user?.status === 'pending_verification' && (
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Account Verification Pending
                </h3>
                <p className="mt-1 text-sm text-yellow-700">
                  Your account is pending verification. Some features may be limited until your account is verified.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AuthenticatedDashboard;
