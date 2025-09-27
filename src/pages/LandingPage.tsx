import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Users, Guitar as Hospital, Droplets, ArrowRight, Shield, Clock, MapPin } from 'lucide-react';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Heart className="h-8 w-8 text-red-600" />
              <h1 className="text-2xl font-bold text-gray-900">BloodBridge</h1>
            </div>
            <div className="space-x-4">
              <Link 
                to="/login"
                className="text-gray-700 hover:text-red-600 transition-colors"
              >
                Sign In
              </Link>
              <Link 
                to="/register"
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Connecting
              <span className="text-red-600"> Blood Donors </span>
              with Those in Need
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              A comprehensive blood banking system that manages donor registrations, 
              tracks blood inventory, and facilitates emergency blood requests to save lives.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/register"
                className="bg-red-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
              >
                <span>Start Saving Lives</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link 
                to="/login"
                className="bg-white text-red-600 px-8 py-3 rounded-lg text-lg font-medium border-2 border-red-600 hover:bg-red-50 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How BloodBridge Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-xl bg-red-50 border border-red-100">
              <Users className="h-12 w-12 text-red-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Donor Management</h3>
              <p className="text-gray-600">
                Complete donor registration with health screening, blood type verification, 
                and eligibility tracking for safe donations.
              </p>
            </div>
            <div className="text-center p-6 rounded-xl bg-blue-50 border border-blue-100">
              <Droplets className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Inventory Tracking</h3>
              <p className="text-gray-600">
                Real-time blood inventory management with automated alerts for low stock 
                levels and expiration dates.
              </p>
            </div>
            <div className="text-center p-6 rounded-xl bg-green-50 border border-green-100">
              <Hospital className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Emergency Requests</h3>
              <p className="text-gray-600">
                Instant emergency blood requests with priority handling and automated 
                matching to available donors and inventory.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-red-400 mb-2">1M+</div>
              <div className="text-gray-300">Lives Saved</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-red-400 mb-2">50K+</div>
              <div className="text-gray-300">Active Donors</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-red-400 mb-2">500+</div>
              <div className="text-gray-300">Hospitals Connected</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-red-400 mb-2">24/7</div>
              <div className="text-gray-300">Emergency Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* User Types */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Join the BloodBridge Community
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
              <Heart className="h-10 w-10 text-red-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Blood Donors</h3>
              <p className="text-gray-600 text-sm">
                Register as a donor, schedule donations, and help save lives in your community.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
              <Hospital className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Hospitals</h3>
              <p className="text-gray-600 text-sm">
                Request blood for patients, manage inventory, and access emergency supplies.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
              <Droplets className="h-10 w-10 text-green-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Blood Banks</h3>
              <p className="text-gray-600 text-sm">
                Manage blood collection, processing, and distribution to healthcare facilities.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
              <Shield className="h-10 w-10 text-purple-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Administrators</h3>
              <p className="text-gray-600 text-sm">
                Oversee system operations, manage users, and ensure platform security.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-red-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-red-100 mb-8">
            Join thousands of donors and healthcare providers using BloodBridge to save lives.
          </p>
          <Link 
            to="/register"
            className="bg-white text-red-600 px-8 py-3 rounded-lg text-lg font-medium hover:bg-gray-100 transition-colors inline-flex items-center space-x-2"
          >
            <span>Get Started Today</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Heart className="h-6 w-6 text-red-500" />
            <span className="text-xl font-bold">BloodBridge</span>
          </div>
          <p className="text-gray-400">
            Connecting lives through the gift of blood donation.
          </p>
        </div>
      </footer>
    </div>
  );
};