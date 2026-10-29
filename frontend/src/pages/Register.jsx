import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, ShieldCheck, ArrowRight, CheckCircle2, LayoutDashboard } from 'lucide-react';
import NotificationModal from '../components/NotificationModal';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://pnh-task-manager.onrender.com';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Intern',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Custom Modal State
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: null
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const showModal = (type, title, message, onConfirm = null) => {
    setModalConfig({ isOpen: true, type, title, message, onConfirm });
  };

  const closeModal = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post(`${API_BASE_URL}/api/auth/register`, formData);
      
      // Modern Custom Modal Trigger
      showModal(
        'success', 
        'Registration Successful!', 
        'Your account has been created successfully. Please login to continue.',
        () => {
          closeModal();
          navigate('/login');
        }
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-row min-h-screen w-full bg-slate-900 font-sans min-w-[768px] lg:min-w-0 relative">
      
      {/* Custom Notification Modal */}
      <NotificationModal
        isOpen={modalConfig.isOpen}
        onClose={() => {
          closeModal();
          if (modalConfig.type === 'success') {
            navigate('/login');
          }
        }}
        onConfirm={modalConfig.onConfirm}
        type={modalConfig.type}
        title={modalConfig.title}
        message={modalConfig.message}
      />

      {/* Left Branding Banner */}
      <div className="w-1/2 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex items-center space-x-3 z-10">
          <div className="p-2.5 bg-blue-600/20 border border-blue-500/30 rounded-xl backdrop-blur-md">
            <LayoutDashboard className="h-7 w-7 text-blue-400" />
          </div>
          <span className="text-xl lg:text-2xl font-bold text-white tracking-wide">PnH Task Manager</span>
        </div>

        <div className="space-y-6 z-10 my-auto py-8">
          <h1 className="text-3xl lg:text-5xl font-extrabold text-white leading-tight">
            Join the Next-Gen <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              Workspace Platform
            </span>
          </h1>
          <p className="text-slate-300 text-sm lg:text-base max-w-md leading-relaxed">
            Create an account to streamline task assignments, track team status in real-time, and boost performance.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-center space-x-3 text-slate-200 text-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 flex-shrink-0" />
              <span>Real-time Task & Status Tracking</span>
            </div>
            <div className="flex items-center space-x-3 text-slate-200 text-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 flex-shrink-0" />
              <span>Supervisor & Intern Role Management</span>
            </div>
            <div className="flex items-center space-x-3 text-slate-200 text-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 flex-shrink-0" />
              <span>Clean, Fast & Secure Interface</span>
            </div>
          </div>
        </div>

        <div className="z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} PnH IT Solution. All rights reserved.
        </div>
      </div>

      {/* Right Form Container */}
      <div className="w-1/2 bg-white flex items-center justify-center p-8 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          
          <div className="text-left">
            <h2 className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">Create an Account</h2>
            <p className="text-sm text-slate-500 mt-1">Select your role and enter your details to get started</p>
          </div>

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-medium flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Tanvir Islam"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-slate-50/50"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  placeholder="name@pnh.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-slate-50/50"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-slate-50/50"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Register As</label>
              <div className="relative">
                <ShieldCheck className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-slate-50/50 text-slate-800 font-medium"
                >
                  <option value="Intern">Intern</option>
                  <option value="Supervisor">Supervisor</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-blue-500/25 transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-70 mt-2"
            >
              <span>{loading ? 'Creating Account...' : 'Register Account'}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 pt-2">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700 transition">
              Sign In
            </Link>
          </p>

        </div>
      </div>

    </div>
  );
};

export default Register;