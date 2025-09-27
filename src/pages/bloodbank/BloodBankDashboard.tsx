import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import { Plus, Edit2, Trash2, Droplets, Package, TrendingUp, AlertCircle } from 'lucide-react';

interface BloodInventory {
  id: string;
  blood_type: string;
  units_available: number;
  expiry_date: string;
  donation_date: string;
}

interface DonationSession {
  id: string;
  donor_name: string;
  blood_type: string;
  units_collected: number;
  donation_date: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export const BloodBankDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [inventory, setInventory] = useState<BloodInventory[]>([]);
  const [donations, setDonations] = useState<DonationSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [inventoryForm, setInventoryForm] = useState({
    bloodType: '',
    unitsAvailable: '',
    expiryDate: '',
    donationDate: '',
  });

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      // Mock data for blood bank inventory
      const mockInventory: BloodInventory[] = [
        { id: '1', blood_type: 'O+', units_available: 45, expiry_date: '2025-02-15', donation_date: '2024-12-15' },
        { id: '2', blood_type: 'O-', units_available: 12, expiry_date: '2025-01-20', donation_date: '2024-11-20' },
        { id: '3', blood_type: 'A+', units_available: 32, expiry_date: '2025-03-10', donation_date: '2025-01-10' },
        { id: '4', blood_type: 'A-', units_available: 8, expiry_date: '2025-02-25', donation_date: '2024-12-25' },
        { id: '5', blood_type: 'B+', units_available: 21, expiry_date: '2025-01-30', donation_date: '2024-11-30' },
        { id: '6', blood_type: 'B-', units_available: 5, expiry_date: '2025-02-05', donation_date: '2024-12-05' },
        { id: '7', blood_type: 'AB+', units_available: 15, expiry_date: '2025-03-01', donation_date: '2025-01-01' },
        { id: '8', blood_type: 'AB-', units_available: 3, expiry_date: '2025-02-18', donation_date: '2024-12-18' },
      ];
      setInventory(mockInventory);

      // Mock data for donation sessions
      const mockDonations: DonationSession[] = [
        { id: '1', donor_name: 'John Smith', blood_type: 'O+', units_collected: 1, donation_date: '2025-01-15', status: 'scheduled' },
        { id: '2', donor_name: 'Sarah Johnson', blood_type: 'A-', units_collected: 1, donation_date: '2025-01-14', status: 'completed' },
        { id: '3', donor_name: 'Mike Brown', blood_type: 'B+', units_collected: 1, donation_date: '2025-01-16', status: 'scheduled' },
        { id: '4', donor_name: 'Emily Davis', blood_type: 'AB+', units_collected: 1, donation_date: '2025-01-13', status: 'completed' },
        { id: '5', donor_name: 'James Wilson', blood_type: 'O-', units_collected: 1, donation_date: '2025-01-17', status: 'scheduled' },
      ];
      setDonations(mockDonations);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      showToast('Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const addInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newItem: BloodInventory = {
      id: Date.now().toString(),
      blood_type: inventoryForm.bloodType,
      units_available: parseInt(inventoryForm.unitsAvailable),
      expiry_date: inventoryForm.expiryDate,
      donation_date: inventoryForm.donationDate,
    };

    setInventory(prev => [...prev, newItem]);
    showToast('Inventory updated successfully!', 'success');
    setShowInventoryForm(false);
    setInventoryForm({ bloodType: '', unitsAvailable: '', expiryDate: '', donationDate: '' });
  };

  const deleteInventory = (id: string) => {
    setInventory(prev => prev.filter(item => item.id !== id));
    showToast('Inventory item removed', 'success');
  };

  const getExpiryStatus = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    if (daysUntilExpiry <= 7) return 'critical';
    if (daysUntilExpiry <= 14) return 'warning';
    return 'good';
  };

  const getExpiryColor = (status: string) => {
    switch (status) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'warning': return 'text-orange-600 bg-orange-50';
      default: return 'text-green-600 bg-green-50';
    }
  };

  const totalUnits = inventory.reduce((sum, item) => sum + item.units_available, 0);
  const expiringItems = inventory.filter(item => getExpiryStatus(item.expiry_date) === 'critical').length;
  const scheduledDonations = donations.filter(d => d.status === 'scheduled').length;
  const todaysDonations = donations.filter(d => 
    new Date(d.donation_date).toDateString() === new Date().toDateString()
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blood Bank Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage blood inventory and donation sessions</p>
        </div>
        <button
          onClick={() => setShowInventoryForm(true)}
          className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Add Inventory</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Package className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Total Units</h3>
              <p className="text-2xl font-bold text-blue-600">{totalUnits}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <AlertCircle className="h-8 w-8 text-red-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Expiring Soon</h3>
              <p className="text-2xl font-bold text-red-600">{expiringItems}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Scheduled</h3>
              <p className="text-2xl font-bold text-green-600">{scheduledDonations}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Droplets className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Today's Donations</h3>
              <p className="text-2xl font-bold text-purple-600">{todaysDonations}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Blood Inventory */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Blood Inventory</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Blood Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Units Available</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Donation Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {inventory.map((item) => {
                const expiryStatus = getExpiryStatus(item.expiry_date);
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-semibold text-red-600">{item.blood_type}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{item.units_available}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{new Date(item.donation_date).toLocaleDateString()}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{new Date(item.expiry_date).toLocaleDateString()}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getExpiryColor(expiryStatus)}`}>
                        {expiryStatus === 'critical' ? 'Expires Soon' :
                         expiryStatus === 'warning' ? 'Expires in 2 weeks' : 'Good'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-900">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => deleteInventory(item.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Donation Sessions */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Recent Donation Sessions</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {donations.map((donation) => (
              <div key={donation.id} className="flex justify-between items-center border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <Droplets className="h-5 w-5 text-red-600" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{donation.donor_name}</h3>
                    <p className="text-sm text-gray-600">
                      {donation.blood_type} • {donation.units_collected} unit • {new Date(donation.donation_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  donation.status === 'completed' ? 'bg-green-100 text-green-800' :
                  donation.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {donation.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Inventory Modal */}
      {showInventoryForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Add Blood Inventory</h3>
            <form onSubmit={addInventory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blood Type</label>
                <select
                  value={inventoryForm.bloodType}
                  onChange={(e) => setInventoryForm(prev => ({ ...prev, bloodType: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                >
                  <option value="">Select blood type</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Units Available</label>
                <input
                  type="number"
                  value={inventoryForm.unitsAvailable}
                  onChange={(e) => setInventoryForm(prev => ({ ...prev, unitsAvailable: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Enter number of units"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Donation Date</label>
                <input
                  type="date"
                  value={inventoryForm.donationDate}
                  onChange={(e) => setInventoryForm(prev => ({ ...prev, donationDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                <input
                  type="date"
                  value={inventoryForm.expiryDate}
                  onChange={(e) => setInventoryForm(prev => ({ ...prev, expiryDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowInventoryForm(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Add Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};