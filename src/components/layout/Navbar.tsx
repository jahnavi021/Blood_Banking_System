import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Heart, LogOut, User, Home } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';

export const Navbar = () => {
  const { user, signOut, userRole } = useAuth();
  const { showToast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOut();
      showToast('Signed out successfully', 'success');
    } catch (error) {
      showToast('Error signing out', 'error');
    }
  };

  const getRoleTitle = (role: string | null) => {
    switch (role) {
      case 'donor': return 'Donor Portal';
      case 'hospital': return 'Hospital Portal';
      case 'blood_bank': return 'Blood Bank Portal';
      case 'admin': return 'Admin Portal';
      default: return 'Dashboard';
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <Heart className="h-8 w-8 text-red-600" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">BloodBridge</h1>
              <p className="text-xs text-gray-600">{getRoleTitle(userRole)}</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-700">
              <User className="h-4 w-4" />
              <span>{user?.email}</span>
            </div>
            
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};