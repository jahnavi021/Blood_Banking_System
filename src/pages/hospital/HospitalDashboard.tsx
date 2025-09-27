import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import { Plus, Search, Filter, Droplets, Clock, Users, AlertTriangle } from 'lucide-react';

interface BloodInventory {
  blood_type: string;
  units_available: number;
  expiring_soon: number;
}

interface BloodRequest {
  id: string;
  blood_type: string;
  units_needed: number;
  urgency_level: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'fulfilled' | 'cancelled';
  created_at: string;
  responses_count: number;
}

export const HospitalDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [inventory, setInventory] = useState<BloodInventory[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({
    bloodType: '',
    unitsNeeded: '',
    urgencyLevel: 'medium',
    notes: '',
  });

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      // Fetch hospital's blood requests
      const { data: requestsData, error: requestsError } = await supabase
        .from('blood_requests')
        .select(`
          *,
          (SELECT COUNT(*) FROM donation_responses WHERE request_id = blood_requests.id) as responses_count
        `)
        .eq('hospital_id', user.id)
        .order('created_at', { ascending: false });

      if (requestsError) throw requestsError;
      setRequests(requestsData || []);

      // Fetch blood inventory (mock data for now)
      const mockInventory: BloodInventory[] = [
        { blood_type: 'O+', units_available: 45, expiring_soon: 3 },
        { blood_type: 'O-', units_available: 12, expiring_soon: 1 },
        { blood_type: 'A+', units_available: 32, expiring_soon: 2 },
        { blood_type: 'A-', units_available: 8, expiring_soon: 0 },
        { blood_type: 'B+', units_available: 21, expiring_soon: 1 },
        { blood_type: 'B-', units_available: 5, expiring_soon: 0 },
        { blood_type: 'AB+', units_available: 15, expiring_soon: 1 },
        { blood_type: 'AB-', units_available: 3, expiring_soon: 0 },
      ];
      setInventory(mockInventory);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      showToast('Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const submitBloodRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const { error } = await supabase
        .from('blood_requests')
        .insert([{
          hospital_id: user.id,
          blood_type: requestForm.bloodType,
          units_needed: parseInt(requestForm.unitsNeeded),
          urgency_level: requestForm.urgencyLevel,
          notes: requestForm.notes,
          status: 'active',
        }]);

      if (error) throw error;

      showToast('Blood request submitted successfully!', 'success');
      setShowRequestForm(false);
      setRequestForm({ bloodType: '', unitsNeeded: '', urgencyLevel: 'medium', notes: '' });
      fetchDashboardData();
    } catch (error) {
      console.error('Error submitting blood request:', error);
      showToast('Error submitting request', 'error');
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'fulfilled': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const totalUnits = inventory.reduce((sum, item) => sum + item.units_available, 0);
  const expiringUnits = inventory.reduce((sum, item) => sum + item.expiring_soon, 0);
  const activeRequests = requests.filter(r => r.status === 'active').length;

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
          <h1 className="text-3xl font-bold text-gray-900">Hospital Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your blood inventory and requests</p>
        </div>
        <button
          onClick={() => setShowRequestForm(true)}
          className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>New Blood Request</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Droplets className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Total Units</h3>
              <p className="text-2xl font-bold text-blue-600">{totalUnits}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-orange-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Expiring Soon</h3>
              <p className="text-2xl font-bold text-orange-600">{expiringUnits}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Active Requests</h3>
              <p className="text-2xl font-bold text-green-600">{activeRequests}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Total Requests</h3>
              <p className="text-2xl font-bold text-purple-600">{requests.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Blood Inventory */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Blood Inventory</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {inventory.map((item) => (
              <div key={item.blood_type} className="text-center p-4 border border-gray-200 rounded-lg">
                <div className="text-2xl font-bold text-red-600 mb-1">{item.blood_type}</div>
                <div className="text-lg font-semibold text-gray-900">{item.units_available}</div>
                <div className="text-sm text-gray-600">units</div>
                {item.expiring_soon > 0 && (
                  <div className="text-xs text-orange-600 mt-1">
                    {item.expiring_soon} expiring
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Blood Requests */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Blood Requests</h2>
        </div>
        <div className="p-6">
          {requests.length === 0 ? (
            <div className="text-center py-8">
              <Droplets className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Blood Requests</h3>
              <p className="text-gray-600">You haven't made any blood requests yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="flex items-center space-x-3">
                        <span className="text-lg font-semibold text-red-600">{request.blood_type}</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getUrgencyColor(request.urgency_level)}`}>
                          {request.urgency_level.toUpperCase()}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                          {request.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mt-1">
                        {request.units_needed} units needed • Created {new Date(request.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {request.responses_count} responses
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New Request Modal */}
      {showRequestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">New Blood Request</h3>
            <form onSubmit={submitBloodRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blood Type</label>
                <select
                  value={requestForm.bloodType}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, bloodType: e.target.value }))}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Units Needed</label>
                <input
                  type="number"
                  value={requestForm.unitsNeeded}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, unitsNeeded: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Enter number of units"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Urgency Level</label>
                <select
                  value={requestForm.urgencyLevel}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, urgencyLevel: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                <textarea
                  value={requestForm.notes}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                  rows={3}
                  placeholder="Additional information..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRequestForm(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};