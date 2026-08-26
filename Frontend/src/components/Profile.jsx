import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchProfileData } from '../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { User, Building2, Mail, Phone, MapPin, Shield, ArrowLeft, RefreshCw } from 'lucide-react';
import profileAvatar from '../images/user.png';
import formbg from '../images/Formbg.png';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, profileData, companyData, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && user.userID) {
      dispatch(fetchProfileData(user.userID));
    }
  }, [user, dispatch]);

  return (
    <div
      className="min-h-screen p-4 sm:p-6 lg:p-8 bg-slate-950/95 flex flex-col items-center justify-start relative"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.94), rgba(15, 23, 42, 0.98)), url(${formbg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="w-full max-w-4xl space-y-6">
        
        {/* Back and Title */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/form')}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>

          <button
            onClick={() => user?.userID && dispatch(fetchProfileData(user.userID))}
            disabled={loading}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Profile Card */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-10 space-y-8">
          
          {/* User Header Section */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-8 border-b border-slate-800">
            <div className="relative">
              <img
                src={profileAvatar}
                alt="Profile Avatar"
                className="w-24 h-24 rounded-3xl object-cover ring-4 ring-blue-500/30 shadow-xl"
              />
              <div className="absolute -bottom-2 -right-2 p-1.5 bg-blue-600 rounded-xl text-white shadow-md">
                <Shield className="w-4 h-4" />
              </div>
            </div>

            <div className="text-center sm:text-left space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {profileData?.userName || user?.username || 'Operator Account'}
              </h1>
              <p className="text-sm text-slate-400 font-medium">Invoicing System Administrator</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
                <span className="px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-semibold">
                  User ID: #{user?.userID || profileData?.userID || 'N/A'}
                </span>
                <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs font-semibold">
                  Company ID: #{user?.companyID || profileData?.companyID || 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Operator Account Details */}
            <div className="bg-slate-800/50 border border-slate-700/60 p-6 rounded-2xl space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>Account Credentials</span>
              </h2>

              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-slate-400 block">Account Username</span>
                  <span className="font-semibold text-white">{profileData?.userName || user?.username || '-'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Registered Email</span>
                  <span className="font-semibold text-white flex items-center gap-1.5 mt-0.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{profileData?.userEmail || `${user?.username || 'user'}@InvoDesk.com`}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Company Organization Details */}
            <div className="bg-slate-800/50 border border-slate-700/60 p-6 rounded-2xl space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                <span>Company Organization</span>
              </h2>

              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-slate-400 block">Company Name</span>
                  <span className="font-semibold text-white">
                    {companyData?.companyName || 'InvoDesk'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Official Contact</span>
                  <span className="font-semibold text-white flex items-center gap-1.5 mt-0.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{companyData?.companyContactNumber || '011-2345678'}</span>
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Registered Address</span>
                  <span className="font-semibold text-white flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{companyData?.companyAddress || 'No 457/ Galle Road, Colombo'}</span>
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Notification / Info note */}
          <div className="p-4 bg-slate-800/30 border border-slate-700/40 rounded-2xl text-xs text-slate-400 flex items-center gap-3">
            <Shield className="w-5 h-5 text-blue-400 shrink-0" />
            <span>
              All transactions, split payment adjustments, and invoice generations are securely logged under your Operator ID.
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};

export default ProfilePage;
