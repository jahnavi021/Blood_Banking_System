import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import { Users, Guitar as Hospital, Heart, Activity, TrendingUp, AlertTriangle, BarChart3, Shield } from 'lucide-react';

interface SystemStats {
  totalDonors: number;
  totalHospitals: number;
  totalBloodBanks: number;
  activeRequests: number;
  totalDonations: number;
  unitsAvailable: number;
}

interface RecentActivity {
  id: string;
  type: 'registration' | 'request' | 'donation' | 'alert';
  message: string;
  timestamp: string;
  severity?: 'low' | 'medium' | 'high';
}

export const AdminDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState<SystemStats>({
    totalDonors: 0,
    totalHospitals: 0,
    totalBloodBanks: 0,
    activeRequests: 0,
    totalDonations: 0,
    unitsAvailable: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      // Mock data for system statistics
      const mockStats: SystemStats = {
        totalDonors: 12547,
        totalHospitals: 89,
        totalBloodBanks: 23,
        activeRequests: 47,
        totalDonations: 8932,
        unitsAvailable: 1247,
      };
      setStats(mockStats);

      // Mock recent activity data
      const mockActivity: RecentActivity[] = [
        {
          id: '1',
          type: 'alert',
          message: 'Low inventory alert: O- blood type below critical threshold',
          timestamp: '2025-01-15T10:30:00Z',
          severity: 'high'
        },
        {
          id: '2',
          type: 'request',
          message: 'Emergency blood request from City General Hospital for AB+ blood',
          timestamp: '2025-01-15T09:15:00Z',
          severity: 'high'
        },
        {
          id: '3',
          type: 'donation',
          message: 'Blood donation completed: 5 units of O+ collected at Metro Blood Bank',
          timestamp: '2025-01-15T08:45:00Z',
          severity: 'low'
        },
        {
          id: '4',
          type: 'registration',
          message: 'New hospital registered: St. Mary\'s Medical Center',
          timestamp: '2025-01-15T07:20:00Z',
          severity: 'medium'
        },
        {
          id: '5',
          type: 'registration',
          message: '12 new donor registrations completed today',
          timestamp: '2025-01-15T06:00:00Z',
          severity: 'low'
        },
      ];
      setRecentActivity(mockActivity);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      showToast('Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'registration': return <Users className="h-5 w-5" />;
      case 'request': return <Hospital className="h-5 w-5" />;
      case 'donation': return <Heart className="h-5 w-5" />;
      case 'alert': return <AlertTriangle className="h-5 w-5" />;
      default: return <Activity className="h-5 w-5" />;
    }
  };

  const getActivityColor = (type: string, severity?: string) => {
    if (type === 'alert' || severity === 'high') return 'text-red-600 bg-red-100';
    if (type === 'request' || severity === 'medium') return 'text-orange-600 bg-orange-100';
    if (type === 'donation') return 'text-green-600 bg-green-100';
    return 'text-blue-600 bg-blue-100';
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
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">System overview and management controls</p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Heart className="h-8 w-8 text-red-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Total Donors</h3>
              <p className="text-2xl font-bold text-red-600">{stats.totalDonors.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Hospital className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Hospitals</h3>
              <p className="text-2xl font-bold text-blue-600">{stats.totalHospitals}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Blood Banks</h3>
              <p className="text-2xl font-bold text-green-600">{stats.totalBloodBanks}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Active Requests</h3>
              <p className="text-2xl font-bold text-purple-600">{stats.activeRequests}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Total Donations</h3>
            <TrendingUp className="h-6 w-6 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalDonations.toLocaleString()}</p>
          <p className="text-sm text-green-600">↑ 12.5% from last month</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Units Available</h3>
            <BarChart3 className="h-6 w-6 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{stats.unitsAvailable.toLocaleString()}</p>
          <p className="text-sm text-blue-600">Across all blood banks</p>
        </div>
      </div>

      {/* Blood Type Distribution */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Blood Type Distribution</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {[
              { type: 'O+', percentage: 38, units: 475 },
              { type: 'O-', percentage: 7, units: 87 },
              { type: 'A+', percentage: 34, units: 424 },
              { type: 'A-', percentage: 6, units: 75 },
              { type: 'B+', percentage: 9, units: 112 },
              { type: 'B-', percentage: 2, units: 25 },
              { type: 'AB+', percentage: 3, units: 37 },
              { type: 'AB-', percentage: 1, units: 12 },
            ].map((blood) => (
              <div key={blood.type} className="text-center p-4 border border-gray-200 rounded-lg">
                <div className="text-xl font-bold text-red-600 mb-1">{blood.type}</div>
                <div className="text-lg font-semibold text-gray-900">{blood.units}</div>
                <div className="text-sm text-gray-600">units</div>
                <div className="text-xs text-gray-500 mt-1">{blood.percentage}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Recent System Activity</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
                <div className={`flex-shrink-0 p-2 rounded-full ${getActivityColor(activity.type, activity.severity)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
                {activity.severity === 'high' && (
                  <div className="flex-shrink-0">
                    <span className="inline-block w-2 h-2 bg-red-500 rounded-full"></span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System Health Indicators */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">System Status</h3>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <p className="text-sm text-gray-600">All systems operational</p>
          <p className="text-xs text-gray-500 mt-2">Last checked: 2 minutes ago</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Database Health</h3>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <p className="text-sm text-gray-600">Database running smoothly</p>
          <p className="text-xs text-gray-500 mt-2">Query time: 45ms avg</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">API Performance</h3>
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          </div>
          <p className="text-sm text-gray-600">Slightly elevated response times</p>
          <p className="text-xs text-gray-500 mt-2">Response time: 120ms avg</p>
        </div>
      </div>
    </div>
  );
};