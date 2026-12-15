import React from 'react';
import { Link } from 'react-router-dom';
import {
  Globe,
  ArrowRight,
  Sparkles,
  Zap,
  BarChart3,
  Lock,
  CheckCircle2,
  Clock,
  Calendar,
  TrendingUp,
  Layers,
  ShieldCheck
} from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 font-sans selection:bg-blue-600 selection:text-white relative overflow-x-hidden">
      
      {/* Subtle Background Grid & Soft Radial Glow */}
      <div
        className="absolute inset-0 pointer-events-none opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-gradient-to-b from-blue-100/60 via-indigo-50/40 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="p-2 bg-blue-600 rounded-xl text-white shadow-sm shadow-blue-600/20 group-hover:bg-blue-700 transition">
              <Globe className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              PnH Task Manager
            </span>
          </Link>

          {/* Center Nav Links */}
          <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition">
              Features
            </a>
            <a href="#workflow" className="hover:text-blue-600 transition">
              Workflow Sprints
            </a>
            <a href="#access" className="hover:text-blue-600 transition">
              Role-Based Access
            </a>
            <a href="#preview" className="hover:text-blue-600 transition">
              Workspace Preview
            </a>
          </div>

          {/* Auth Action Buttons */}
          <div className="flex items-center space-x-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-100/80 transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20 transition flex items-center space-x-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-14 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Center Hero Copy */}
          <div className="max-w-3xl mx-auto text-center relative z-10">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-xs text-slate-600 text-xs font-medium mb-6">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              <span>Built for PnH IT Solution • Enterprise Intern Workspace</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-5">
              Streamline Intern Workflows. <br />
              <span className="text-blue-600">Empower Engineering Teams.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-8">
              An enterprise-grade, role-based workspace management platform built with the MERN Stack. Assign tasks, track real-time sprint progress, and monitor intern performance seamlessly.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-6">
              <Link
                to="/login"
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition flex items-center justify-center space-x-2"
              >
                <span>Launch Task Manager</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm shadow-xs transition flex items-center justify-center"
              >
                Create Intern Account
              </Link>
            </div>

            {/* Tech Stack Strip */}
            <p className="text-xs font-medium text-slate-400 tracking-wide">
              React • Node.js • Express • MongoDB Atlas • Tailwind CSS • Vercel
            </p>
          </div>

          {/* Interactive Workspace Showcase with Floating Side Cards (fills empty sides cleanly) */}
          <div id="preview" className="relative max-w-6xl mx-auto mt-14">
            
            {/* Left Floating Card 1: Core Capabilities */}
            <div className="hidden xl:block absolute -left-6 top-6 w-64 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 p-4 shadow-lg shadow-slate-200/50 z-20">
              <div className="space-y-3 text-xs font-medium text-slate-700">
                <div className="flex items-start space-x-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 mt-0.5">
                    <Zap className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Role-Based Workspaces</p>
                    <p className="text-[11px] text-slate-500">Admin & Intern isolation</p>
                  </div>
                </div>
                <div className="flex items-start space-x-2.5">
                  <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 mt-0.5">
                    <BarChart3 className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Sprint Performance Metrics</p>
                    <p className="text-[11px] text-slate-500">Live progress tracking</p>
                  </div>
                </div>
                <div className="flex items-start space-x-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 mt-0.5">
                    <Lock className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">JWT & Role Authentication</p>
                    <p className="text-[11px] text-slate-500">Protected API endpoints</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Left Floating Card 2: Live Intern Activity Feed */}
            <div className="hidden xl:block absolute -left-2 bottom-4 w-64 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 p-4 shadow-lg shadow-slate-200/50 z-20">
              <p className="text-xs font-bold text-slate-800 mb-3">Intern Activity Feed</p>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-start space-x-2">
                  <span className="h-2 w-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <p className="text-slate-600 leading-snug">
                    <span className="font-semibold text-slate-900">Sohan Rahman</span> updated{' '}
                    <span className="text-blue-600 font-medium">"Dashboard UI"</span>
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <p className="text-slate-600 leading-snug">
                    <span className="font-semibold text-slate-900">Anika Tahsin</span> completed{' '}
                    <span className="text-emerald-600 font-medium">"API Routes"</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Center Dashboard Preview Frame */}
            <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200/90 shadow-xl shadow-slate-200/60 overflow-hidden relative z-10">
              {/* Mock Browser Header */}
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-3 text-xs font-semibold text-slate-700">
                    PnH Task Manager — Admin Overview
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-blue-600 text-white text-[11px] font-semibold">
                  + Assign Task
                </span>
              </div>

              {/* Mini KPI Row */}
              <div className="p-5 bg-slate-50/50">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
                    <p className="text-[11px] font-medium text-slate-500">Total Tasks</p>
                    <p className="text-xl font-bold text-slate-900 mt-0.5">48</p>
                    <p className="text-[10px] text-emerald-600 font-medium mt-1">+4 this week</p>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
                    <p className="text-[11px] font-medium text-slate-500">In Progress</p>
                    <p className="text-xl font-bold text-amber-600 mt-0.5">14</p>
                    <p className="text-[10px] text-slate-400 mt-1">Active sprint</p>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
                    <p className="text-[11px] font-medium text-slate-500">Pending Review</p>
                    <p className="text-xl font-bold text-indigo-600 mt-0.5">8</p>
                    <p className="text-[10px] text-slate-400 mt-1">Awaiting sign-off</p>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
                    <p className="text-[11px] font-medium text-slate-500">Completed</p>
                    <p className="text-xl font-bold text-emerald-600 mt-0.5">26</p>
                    <p className="text-[10px] text-emerald-600 font-medium mt-1">82% rate</p>
                  </div>
                </div>

                {/* Mini Task Table */}
                <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Recent Assigned Tasks</span>
                    <span className="text-[11px] text-slate-400">Live Status</span>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="px-4 py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-800">Role-Based Dashboard UI</p>
                        <p className="text-[11px] text-slate-400">Frontend • React & Tailwind</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                        In Progress
                      </span>
                    </div>
                    <div className="px-4 py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-800">RESTful API & JWT Middleware</p>
                        <p className="text-[11px] text-slate-400">Backend • Express & Node.js</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Completed
                      </span>
                    </div>
                    <div className="px-4 py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-800">MongoDB Atlas Schema Indexing</p>
                        <p className="text-[11px] text-slate-400">Database • Cloud Cluster</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        Pending
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Floating Card 1: Workload Summary */}
            <div className="hidden xl:block absolute -right-6 top-6 w-64 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 p-4 shadow-lg shadow-slate-200/50 z-20">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-slate-800">Workload Summary</p>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex mb-3">
                <div className="bg-emerald-500 w-[54%]" />
                <div className="bg-amber-400 w-[29%]" />
                <div className="bg-slate-300 w-[17%]" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-50 rounded-lg p-2">
                  <p className="text-sm font-bold text-slate-900">48</p>
                  <p className="text-[10px] text-slate-500">Total</p>
                </div>
                <div className="bg-amber-50/70 rounded-lg p-2">
                  <p className="text-sm font-bold text-amber-700">14</p>
                  <p className="text-[10px] text-slate-500">Active</p>
                </div>
                <div className="bg-emerald-50/70 rounded-lg p-2">
                  <p className="text-sm font-bold text-emerald-700">26</p>
                  <p className="text-[10px] text-slate-500">Done</p>
                </div>
              </div>
            </div>

            {/* Right Floating Card 2: Sprint Deadline */}
            <div className="hidden xl:block absolute -right-2 bottom-4 w-64 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 p-4 shadow-lg shadow-slate-200/50 z-20">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">Active Sprint Milestone</p>
                  <p className="text-sm font-bold text-slate-900">Final Evaluation Ready</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section id="features" className="py-20 bg-white border-t border-slate-200/80 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-3">
              Engineered for Structured Team Collaboration
            </h2>
            <p className="text-sm sm:text-base text-slate-500">
              Everything supervisors and interns need to coordinate deliverables without spreadsheet clutter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div id="workflow" className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-blue-300 transition">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl w-fit mb-4">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Centralized Task Assignment
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Assign tasks with clear priority levels, module tags, and deadlines while monitoring workload balance across interns.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-emerald-300 transition">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl w-fit mb-4">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Real-Time Progress & Logs
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Interns update task statuses from Pending to Completed and submit daily sprint notes for instant supervisor review.
              </p>
            </div>

            <div id="access" className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-indigo-300 transition">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl w-fit mb-4">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Role-Based Access Control
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                JWT-secured authentication separates Administrative controls from Intern workspaces to keep data clean and secure.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="bg-slate-50 border-t border-slate-200/80 py-8 px-6 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} PnH IT Solution • Internal Workspace Management System</p>
      </footer>
    </div>
  );
};

export default Landing;