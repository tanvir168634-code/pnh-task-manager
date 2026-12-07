import React from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles,
  Zap
} from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Navigation Bar */}
      <nav className="border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-600/20 border border-blue-500/30 rounded-xl">
              <LayoutDashboard className="h-6 w-6 text-blue-400" />
            </div>
            <span className="text-xl font-bold tracking-wide text-white">PnH Task Manager</span>
          </div>

          <div className="flex items-center space-x-4">
            <Link 
              to="/login" 
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition"
            >
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25 transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-8">
            <Sparkles className="h-4 w-4" />
            <span>Next-Gen Intern & Task Management Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-tight mb-8">
            Streamline Tasks & <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400">
              Supervise Team Progress
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10">
            Assign tasks effortlessly, track real-time intern activity, and accelerate team efficiency with our modern workspace management platform.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/register" 
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base shadow-xl shadow-blue-600/25 transition flex items-center justify-center space-x-2"
            >
              <span>Start Managing Now</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link 
              to="/login" 
              className="w-full sm:w-auto px-8 py-4 rounded-xl border border-slate-700 hover:border-slate-500 bg-slate-900/60 hover:bg-slate-800 text-slate-200 font-semibold text-base transition flex items-center justify-center"
            >
              Access Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-slate-900/60 border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Engineered for Modern Teams</h2>
            <p className="text-slate-400 text-sm sm:text-base">Powerful tools designed to keep supervisors informed and interns productive.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/40 transition group">
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl w-fit mb-6 text-blue-400 group-hover:scale-110 transition">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Real-time Intern Overview</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Monitor registered interns instantly. See active tasks, completed work, and availability status at a glance.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition group">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl w-fit mb-6 text-emerald-400 group-hover:scale-110 transition">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Instant Task Assignment</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Create, assign, and update tasks effortlessly with strict due dates and assignee tracking.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 transition group">
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl w-fit mb-6 text-indigo-400 group-hover:scale-110 transition">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Role-Based Access</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Dedicated interfaces for Supervisors and Interns to maintain security, focus, and productivity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} PnH IT Solution. All rights reserved.</p>
      </footer>

    </div>
  );
};

export default Landing;