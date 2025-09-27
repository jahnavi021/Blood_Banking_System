import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Heart, Calendar, Droplets, MapPin, Clock, Award } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';

interface DonorProfile {
  blood_type: string;
  date_of_birth: string;
  weight: number;
  medical_conditions: string;
  last_donation_date: string | null;
  is_eligible: boolean;
  total_donations: number;
}

interface BloodRequest {
  id: string;
  hospital_name: string;
  blood_type: string;
  units_needed: number;
  urgency_level: 'low' | 'medium' | 'high' | 'critical';
  location: string;
  created_at: string;
}

export const DonorDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [donorProfile, setDonorProfile] = useState<DonorProfile | null>(null);
  const [matchingRequests, setMatchingRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDonorData();
  }, [user]);

  const fetchDonorData = async () => {
    if (!user) return;

    try {
      // Fetch donor profile
      const { data: donor, error: donorError } = await supabase
        .from('donors')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (donorError) throw donorError;
      setDonorProfile(donor);

      // Fetch matching blood requests
      const { data: requests, error: requestsError } = await supabase
        .from('blood_requests')
        .select(`
          *,
          hospitals (name, address)
        `)
        .eq('blood_type', donor.blood_type)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(5);

      if (requestsError) throw requestsError;

      const formattedRequests = requests.map(req => ({
        id: req.id,
        hospital_name: req.hospitals?.name || 'Unknown Hospital',
        blood_type: req.blood_type,
        units_needed: req.units_needed,
        urgency_level: req.urgency_level,
        location: req.hospitals?.address || 'Location not available',
        created_at: req.created_at,
      }));

      setMatchingRequests(formattedRequests);
    } catch (error) {
      console.error('Error fetching donor data:', error);
      showToast('Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getNextEligibleDate = () => {
    if (!donorProfile?.last_donation_date) return 'Eligible now';
    
    const lastDonation = new Date(donorProfile.last_donation_date);
    const nextEligible = new Date(lastDonation);
    nextEligible.setDate(nextEligible.getDate() + 56); // 8 weeks minimum between donations
    
    const today = new Date();
    if (nextEligible <= today) return 'Eligible now';
    
    return nextEligible.toLocaleDateString();
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const respondToRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('donation_responses')
        .insert([{
          request_id: requestId,
          donor_id: user?.id,
          status: 'interested',
        }]);

      if (error) throw error;
      showToast('Response sent successfully! The hospital will contact you soon.', 'success');
    } catch (error) {
      console.error('Error responding to request:', error);
      showToast('Error sending response', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Donor Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back! Here's your donation overview and matching requests.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Droplets className="h-8 w-8 text-red-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Blood Type</h3>
              <p className="text-2xl font-bold text-red-600">{donorProfile?.blood_type}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Award className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Total Donations</h3>
              <p className="text-2xl font-bold text-green-600">{donorProfile?.total_donations || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Last Donation</h3>
              <p className="text-sm font-medium text-blue-600">
                {donorProfile?.last_donation_date 
                  ? new Date(donorProfile.last_donation_date).toLocaleDateString()
                  : 'Never donated'
                }
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Next Eligible</h3>
              <p className="text-sm font-medium text-purple-600">{getNextEligibleDate()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Eligibility Status */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Eligibility Status</h2>
        <div className="flex items-center">
          {donorProfile?.is_eligible ? (
            <div className="flex items-center text-green-600">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
              <span className="font-medium">Eligible to Donate</span>
            </div>
          ) : (
            <div className="flex items-center text-red-600">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
              <span className="font-medium">Currently Not Eligible</span>
            </div>
          )}
        </div>
        <p className="text-gray-600 text-sm mt-2">
          {donorProfile?.is_eligible
            ? 'You are eligible to donate blood. Thank you for your willingness to save lives!'
            : 'Please wait for the minimum interval between donations or consult with medical staff.'
          }
        </p>
      </div>

      {/* Matching Blood Requests */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Matching Blood Requests</h2>
          <p className="text-gray-600 text-sm mt-1">
            Blood requests that match your blood type ({donorProfile?.blood_type})
          </p>
        </div>
        
        <div className="p-6">
          {matchingRequests.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Matching Requests</h3>
              <p className="text-gray-600">There are currently no blood requests that match your blood type.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {matchingRequests.map((request) => (
                <div key={request.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{request.hospital_name}</h3>
                      <div className="flex items-center text-gray-600 text-sm mt-1">
                        <MapPin className="h-4 w-4 mr-1" />
                        {request.location}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(request.urgency_level)}`}>
                      {request.urgency_level.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center">
                        <Droplets className="h-4 w-4 mr-1 text-red-500" />
                        {request.blood_type}
                      </span>
                      <span>{request.units_needed} units needed</span>
                      <span>
                        {new Date(request.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <button
                      onClick={() => respondToRequest(request.id)}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                      Respond to Request
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};