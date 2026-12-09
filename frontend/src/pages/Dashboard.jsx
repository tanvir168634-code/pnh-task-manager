import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ListTodo, 
  LogOut, 
  Trash2, 
  Edit3, 
  PlusCircle,
  Users,
  Search,
  ChevronDown,
  Calendar,
  AlertTriangle,
  Camera,
  Settings,
  User,
  Lock,
  Eye,
  EyeOff,
  Save
} from 'lucide-react';
import NotificationModal from '../components/NotificationModal';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://pnh-task-manager.onrender.com';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'tasks', 'interns', 'settings'

  // Settings Form State
  const [profileName, setProfileName] = useState('');
  const [profileDepartment, setProfileDepartment] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Task Filter & Search State
  const [taskFilter, setTaskFilter] = useState('All'); // 'All', 'Pending', 'In Progress', 'Completed'
  const [taskSearch, setTaskSearch] = useState('');

  // Task Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');

  // Custom Dropdown State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState('');
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);
  
  // Editing State
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Custom Modal State
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: null
  });

  const navigate = useNavigate();

  const isSupervisor = user?.role === 'Supervisor' || user?.role === 'Admin' || user?.role === 'Manager';

  // Close custom dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (!storedUser || !storedUser.token) {
        navigate('/login');
      } else {
        setUser(storedUser);
        setProfileName(storedUser.name || (storedUser.email ? storedUser.email.split('@')[0] : ''));
        setProfileDepartment(storedUser.department || 'Software Development');

        const savedAvatar = localStorage.getItem(`avatar_${storedUser.email}`);
        if (savedAvatar) {
          setProfilePhoto(savedAvatar);
        }
        fetchTasks(storedUser.token);
        if (storedUser.role === 'Supervisor' || storedUser.role === 'Admin' || storedUser.role === 'Manager') {
          fetchInternsOverview(storedUser.token);
        }
      }
    } catch (err) {
      console.error('Error reading local storage:', err);
      navigate('/login');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showModal('error', 'File Too Large', 'Please select an image smaller than 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Image = reader.result;
      setProfilePhoto(base64Image);
      if (user?.email) {
        localStorage.setItem(`avatar_${user.email}`, base64Image);
      }
      showModal('success', 'Photo Updated!', 'Your profile picture has been updated successfully.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setProfilePhoto(null);
    if (user?.email) {
      localStorage.removeItem(`avatar_${user.email}`);
    }
    showModal('success', 'Photo Removed', 'Your profile picture has been removed.');
  };

  const handleUpdateProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileName.trim()) {
      showModal('error', 'Invalid Input', 'Name cannot be empty.');
      return;
    }

    setIsUpdatingProfile(true);
    try {
      const res = await axios.put(
        `${API_BASE_URL}/api/auth/update-profile`,
        { name: profileName, department: profileDepartment },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );

      const updatedUser = {
        ...user,
        name: res.data.user?.name || profileName,
        department: res.data.user?.department || profileDepartment
      };

      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showModal('success', 'Profile Updated!', 'Your name and profile details have been changed successfully.');
    } catch (err) {
      showModal('error', 'Update Failed', err.response?.data?.message || 'Could not update profile details.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showModal('error', 'Weak Password', 'New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showModal('error', 'Password Mismatch', 'New password and confirm password do not match.');
      return;
    }

    setIsChangingPassword(true);
    try {
      await axios.put(
        `${API_BASE_URL}/api/auth/change-password`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showModal('success', 'Password Changed!', 'Your account password has been updated successfully.');
    } catch (err) {
      showModal('error', 'Password Change Failed', err.response?.data?.message || 'Failed to update password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const showModal = (type, title, message, onConfirm = null) => {
    setModalConfig({ isOpen: true, type, title, message, onConfirm });
  };

  const closeModal = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
  };

  const fetchTasks = async (token) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/tasks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Fetch tasks error:', err);
    }
  };

  const fetchInternsOverview = async (token) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/auth/interns-overview`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInterns(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Fetch interns error:', err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!assignedTo) {
      showModal('error', 'Selection Required', 'Please select a registered intern to assign this task.');
      return;
    }
    try {
      await axios.post(
        `${API_BASE_URL}/api/tasks`,
        { title, description, assignedTo, dueDate },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      setTitle('');
      setDescription('');
      setAssignedTo('');
      setDueDate('');
      setDropdownSearch('');
      fetchTasks(user?.token);
      if (isSupervisor) {
        fetchInternsOverview(user?.token);
      }
      showModal('success', 'Task Created!', 'Task has been created and assigned successfully.');
    } catch (err) {
      showModal('error', 'Task Creation Failed', err.response?.data?.message || 'Failed to create task');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await axios.put(
        `${API_BASE_URL}/api/tasks/${taskId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      fetchTasks(user?.token);
      if (isSupervisor) {
        fetchInternsOverview(user?.token);
      }
    } catch (err) {
      showModal('error', 'Update Failed', 'Failed to update task status');
    }
  };

  const handleDeleteTask = (taskId) => {
    showModal(
      'confirm',
      'Delete Task?',
      'Are you sure you want to delete this task? This action cannot be undone.',
      async () => {
        try {
          await axios.delete(`${API_BASE_URL}/api/tasks/${taskId}`, {
            headers: { Authorization: `Bearer ${user?.token}` }
          });
          fetchTasks(user?.token);
          if (isSupervisor) {
            fetchInternsOverview(user?.token);
          }
          closeModal();
        } catch (err) {
          closeModal();
          showModal('error', 'Delete Failed', 'Failed to delete task');
        }
      }
    );
  };

  const startEdit = (task) => {
    setEditingTaskId(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description);
  };

  const handleUpdateTask = async (taskId) => {
    try {
      await axios.put(
        `${API_BASE_URL}/api/tasks/${taskId}`,
        { title: editTitle, description: editDescription },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      setEditingTaskId(null);
      fetchTasks(user?.token);
      showModal('success', 'Task Updated', 'Task details have been updated successfully.');
    } catch (err) {
      showModal('error', 'Update Failed', 'Failed to update task');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-sm font-semibold text-slate-600">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  // Stat Counters Calculation
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const pendingTasks = tasks.filter(t => t.status === 'Pending' || t.status === 'To-Do').length;

  // Overdue Check Helper
  const isOverdue = (dueDateStr, status) => {
    if (!dueDateStr || status === 'Completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  const overdueCount = tasks.filter(t => isOverdue(t.dueDate, t.status)).length;

  // Filtered Tasks for Dashboard & Tasks Tab
  const filteredTasks = tasks.filter(task => {
    const matchesStatus =
      taskFilter === 'All' ||
      (taskFilter === 'Pending' && (task.status === 'Pending' || task.status === 'To-Do')) ||
      task.status === taskFilter;

    const assigneeText = typeof task.assignedTo === 'object'
      ? `${task.assignedTo?.name || ''} ${task.assignedTo?.email || ''}`
      : (task.assignedTo || '');

    const matchesSearch =
      task.title?.toLowerCase().includes(taskSearch.toLowerCase()) ||
      task.description?.toLowerCase().includes(taskSearch.toLowerCase()) ||
      assigneeText.toLowerCase().includes(taskSearch.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  // Filtered Interns for Custom Dropdown
  const filteredDropdownInterns = interns.filter(intern =>
    intern.name?.toLowerCase().includes(dropdownSearch.toLowerCase()) ||
    intern.email?.toLowerCase().includes(dropdownSearch.toLowerCase())
  );

  const selectedIntern = interns.find(i => i.email === assignedTo);

  const displayName = user?.name || (user?.email ? user.email.split('@')[0] : 'User');
  const avatarLetter = displayName ? displayName.charAt(0).toUpperCase() : 'U';

  // Helper to get saved avatar or initials for any intern
  const getInternAvatar = (email) => {
    return localStorage.getItem(`avatar_${email}`) || null;
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans relative overflow-hidden">
      
      {/* Custom Notification Modal */}
      <NotificationModal
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        onConfirm={modalConfig.onConfirm}
        type={modalConfig.type}
        title={modalConfig.title}
        message={modalConfig.message}
      />

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between p-4 shadow-xl z-20 shrink-0">
        <div>
          <div className="flex items-center space-x-3 mb-8 px-2 mt-1">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-sm">
              <LayoutDashboard className="h-6 w-6" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight block leading-tight">PnH Task Manager</span>
              <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">Workspace</span>
            </div>
          </div>

          <nav className="space-y-1.5">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </button>

            <button 
              onClick={() => setActiveTab('tasks')}
              className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'tasks' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ListTodo className="h-4 w-4" />
              <span>Tasks</span>
            </button>

            {isSupervisor && (
              <button 
                onClick={() => setActiveTab('interns')}
                className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                  activeTab === 'interns' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Users className="h-4 w-4" />
                <span>Interns</span>
              </button>
            )}

            <button 
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'settings' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        <button 
          onClick={handleLogout} 
          className="flex items-center space-x-3 px-4 py-2.5 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition text-sm font-medium w-full"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8 relative z-10">
        
        {/* Top Bar with Profile Image Upload */}
        <div className="flex justify-between items-center mb-6 bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-200/80">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-800">Welcome, {displayName}</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                {(user?.role === 'Admin' || user?.role === 'Supervisor') ? 'Supervisor' : user?.role || 'Intern'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Manage tasks, monitor progress, and coordinate team workflow</p>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Click to upload profile photo"
              className="relative group w-10 h-10 rounded-full bg-blue-100 border border-blue-200 text-blue-600 flex items-center justify-center font-bold text-base overflow-hidden shadow-sm hover:ring-2 hover:ring-blue-400 transition"
            >
              {profilePhoto ? (
                <img src={profilePhoto} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <span>{avatarLetter}</span>
              )}
              <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                <Camera className="h-4 w-4 text-white" />
              </div>
            </button>
          </div>
        </div>

        {/* TAB 1: DASHBOARD VIEW */}
        {activeTab === 'dashboard' && (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500 border border-slate-200/60 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tasks</p>
                  <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{totalTasks}</h3>
                </div>
                <div className="p-2.5 bg-blue-50 rounded-lg text-blue-600">
                  <ListTodo className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-emerald-500 border border-slate-200/60 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed</p>
                  <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{completedTasks}</h3>
                </div>
                <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-amber-500 border border-slate-200/60 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">In Progress</p>
                  <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{inProgressTasks}</h3>
                </div>
                <div className="p-2.5 bg-amber-50 rounded-lg text-amber-600">
                  <Clock className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-rose-500 border border-slate-200/60 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending</p>
                    {overdueCount > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 border border-rose-200">
                        {overdueCount} Overdue
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{pendingTasks}</h3>
                </div>
                <div className="p-2.5 bg-rose-50 rounded-lg text-rose-600">
                  <AlertCircle className="h-6 w-6" />
                </div>
              </div>
            </div>

            {/* Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Supervisor Task Creation Form */}
              {isSupervisor && (
                <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
                  <div className="flex items-center space-x-2 mb-4 text-slate-800">
                    <PlusCircle className="h-5 w-5 text-blue-600" />
                    <h2 className="text-base font-bold">Create & Assign Task</h2>
                  </div>
                  <form onSubmit={handleCreateTask} className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Task Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Setup Frontend Route"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                      <textarea
                        placeholder="Provide detailed instructions..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        rows="3"
                        required
                      />
                    </div>

                    {/* Custom Searchable Assignee Intern Dropdown */}
                    <div className="relative" ref={dropdownRef}>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Assignee Intern</label>
                      <button
                        type="button"
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="w-full flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg text-sm text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      >
                        {selectedIntern ? (
                          <div className="flex items-center space-x-2 min-w-0">
                            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                              {getInternAvatar(selectedIntern.email) ? (
                                <img src={getInternAvatar(selectedIntern.email)} alt={selectedIntern.name} className="w-full h-full object-cover" />
                              ) : (
                                selectedIntern.name.charAt(0).toUpperCase()
                              )}
                            </div>
                            <span className="font-medium text-slate-700 truncate">{selectedIntern.name}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">Select Intern...</span>
                        )}
                        <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isDropdownOpen && (
                        <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-30 overflow-hidden">
                          {/* Search Input */}
                          <div className="p-2 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                            <Search className="h-3.5 w-3.5 text-slate-400 ml-1 shrink-0" />
                            <input
                              type="text"
                              placeholder="Search name or email..."
                              value={dropdownSearch}
                              onChange={(e) => setDropdownSearch(e.target.value)}
                              className="w-full bg-transparent text-xs text-slate-700 focus:outline-none placeholder-slate-400 py-1"
                              autoFocus
                            />
                          </div>

                          {/* Intern Options */}
                          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                            {filteredDropdownInterns.length === 0 ? (
                              <p className="p-3 text-xs text-slate-400 text-center">No registered interns found</p>
                            ) : (
                              filteredDropdownInterns.map((intern) => {
                                const internAvatar = getInternAvatar(intern.email);
                                return (
                                  <button
                                    key={intern._id}
                                    type="button"
                                    onClick={() => {
                                      setAssignedTo(intern.email);
                                      setIsDropdownOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-between p-2.5 text-left hover:bg-slate-50 transition ${
                                      assignedTo === intern.email ? 'bg-blue-50/70' : ''
                                    }`}
                                  >
                                    <div className="flex items-center space-x-2.5 min-w-0">
                                      <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                                        {internAvatar ? (
                                          <img src={internAvatar} alt={intern.name} className="w-full h-full object-cover" />
                                        ) : (
                                          intern.name.charAt(0).toUpperCase()
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-slate-800 truncate">{intern.name}</p>
                                        <p className="text-[11px] text-slate-400 truncate">{intern.email}</p>
                                      </div>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ml-2 ${
                                      intern.isFree
                                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                        : 'bg-blue-50 text-blue-600 border border-blue-200'
                                    }`}>
                                      {intern.isFree ? 'Available' : intern.statusLabel || 'Active Task'}
                                    </span>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Due Date</label>
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        required
                      />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700 transition shadow-sm">
                      Create Task
                    </button>
                  </form>
                </div>
              )}

              {/* Tasks List */}
              <div className={isSupervisor ? 'lg:col-span-2' : 'lg:col-span-3'}>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-base font-bold text-slate-800">Recent Tasks</h2>
                      <p className="text-xs text-slate-400">Filter and manage assigned tasks</p>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
                      {['All', 'Pending', 'In Progress', 'Completed'].map((tab) => {
                        const count =
                          tab === 'All' ? totalTasks :
                          tab === 'Pending' ? pendingTasks :
                          tab === 'In Progress' ? inProgressTasks : completedTasks;
                        return (
                          <button
                            key={tab}
                            onClick={() => setTaskFilter(tab)}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                              taskFilter === tab
                                ? 'bg-white text-slate-800 shadow-sm'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            {tab} <span className="text-[10px] opacity-70">({count})</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {filteredTasks.length === 0 ? (
                    <p className="text-slate-400 text-center py-8 text-sm">No tasks found.</p>
                  ) : (
                    <div className="space-y-3">
                      {filteredTasks.map((task) => {
                        const overdue = isOverdue(task.dueDate, task.status);
                        const assigneeEmail = task.assignedTo?.email || task.assignedTo;
                        const assigneeObj = interns.find(i => i.email === assigneeEmail);
                        const assigneeDisplay = task.assignedTo?.name || assigneeObj?.name || assigneeEmail;

                        return (
                          <div key={task._id} className="p-4 border border-slate-200/80 rounded-xl hover:shadow-sm transition bg-slate-50/60 flex flex-col md:flex-row justify-between md:items-center gap-4">
                            
                            {editingTaskId === task._id ? (
                              <div className="w-full space-y-2">
                                <input
                                  type="text"
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className="w-full p-2 border rounded-lg text-sm"
                                />
                                <textarea
                                  value={editDescription}
                                  onChange={(e) => setEditDescription(e.target.value)}
                                  className="w-full p-2 border rounded-lg text-sm"
                                />
                                <div className="flex space-x-2">
                                  <button onClick={() => handleUpdateTask(task._id)} className="bg-green-600 text-white px-3 py-1 rounded-md text-xs">Save</button>
                                  <button onClick={() => setEditingTaskId(null)} className="bg-gray-400 text-white px-3 py-1 rounded-md text-xs">Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center space-x-2">
                                  <h3 className="font-bold text-slate-800 text-sm truncate">{task.title}</h3>
                                </div>
                                <p className="text-xs text-slate-600 mt-1">{task.description}</p>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 mt-2.5">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3.5 w-3.5" />
                                    Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                                  </span>
                                  {overdue && (
                                    <span className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                                      <AlertTriangle className="h-3 w-3" /> Overdue
                                    </span>
                                  )}
                                  {assigneeDisplay && (
                                    <span className="text-blue-600 font-medium flex items-center gap-1.5">
                                      <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 inline-flex items-center justify-center text-[9px] font-bold">
                                        {assigneeDisplay.charAt(0).toUpperCase()}
                                      </span>
                                      {assigneeDisplay}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}

                            {editingTaskId !== task._id && (
                              <div className="flex items-center space-x-3 shrink-0">
                                {user?.role === 'Intern' ? (
                                  <select
                                    value={task.status}
                                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                                    className="p-2 border border-slate-200 rounded-lg text-xs bg-white font-semibold focus:outline-none"
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                  </select>
                                ) : (
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    task.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 
                                    task.status === 'In Progress' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}>
                                    {task.status}
                                  </span>
                                )}

                                {isSupervisor && (
                                  <div className="flex space-x-1 border-l border-slate-200 pl-2">
                                    <button onClick={() => startEdit(task)} className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition">
                                      <Edit3 className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => handleDeleteTask(task._id)} className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </>
        )}

        {/* TAB 2: TASKS VIEW */}
        {activeTab === 'tasks' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-800">All Assigned Tasks</h2>
                <p className="text-xs text-slate-500">Search and view full list of tasks</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search tasks or intern..."
                    value={taskSearch}
                    onChange={(e) => setTaskSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-48 sm:w-60"
                  />
                </div>
                <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-3 py-1 rounded-full border border-blue-100">
                  {filteredTasks.length} total
                </span>
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <p className="text-slate-400 text-center py-8 text-sm">No tasks found.</p>
            ) : (
              <div className="space-y-3">
                {filteredTasks.map((task) => (
                  <div key={task._id} className="p-4 border border-slate-200/80 rounded-xl hover:shadow-sm transition bg-slate-50/60 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">{task.title}</h3>
                      <p className="text-xs text-slate-600 mt-1">{task.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-slate-400 mt-2">
                        <span>Due Date: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</span>
                        {task.assignedTo && <span className="text-blue-600 font-medium">Assigned to: {task.assignedTo?.email || task.assignedTo}</span>}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      task.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 
                      task.status === 'In Progress' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REGISTERED INTERNS OVERVIEW */}
        {activeTab === 'interns' && isSupervisor && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Registered Interns Overview</h2>
                <p className="text-xs text-slate-500">List of all registered interns with real-time status</p>
              </div>
              <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-3 py-1 rounded-full border border-blue-100">
                {interns.length} Registered
              </span>
            </div>

            {interns.length === 0 ? (
              <p className="text-slate-400 text-center py-8 text-sm">No interns registered yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {interns.map((intern) => {
                  const internAvatar = getInternAvatar(intern.email);
                  return (
                    <div key={intern._id} className="p-5 border border-slate-200/80 rounded-xl bg-slate-50/60 hover:shadow-sm transition flex items-start justify-between">
                      <div className="flex items-start space-x-3.5 min-w-0">
                        <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-base shrink-0 overflow-hidden border ${
                          intern.isFree ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-blue-50 text-blue-600 border-blue-200'
                        }`}>
                          {internAvatar ? (
                            <img src={internAvatar} alt={intern.name} className="w-full h-full object-cover" />
                          ) : (
                            intern.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-800 text-sm truncate">{intern.name}</h3>
                          <p className="text-xs text-blue-600 font-medium truncate">{intern.email}</p>
                          
                          <div className="mt-3 text-xs text-slate-500 space-y-1">
                            <p>Assigned Tasks: <span className="font-bold text-slate-800">{intern.assignedTasks}</span></p>
                            <p>In Progress: <span className="font-bold text-amber-600">{intern.inProgressTasks}</span></p>
                            <p>Completed: <span className="font-bold text-emerald-600">{intern.completedTasks}</span></p>
                          </div>
                        </div>
                      </div>

                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                        intern.isFree ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {intern.statusLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ACCOUNT & PROFILE SETTINGS */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Card 1: Profile Information & Photo */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center space-x-2.5 mb-5 pb-4 border-b border-slate-100">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800">Profile Settings</h2>
                  <p className="text-xs text-slate-400">Update your display name, department, and avatar</p>
                </div>
              </div>

              {/* Avatar Upload Section */}
              <div className="flex items-center space-x-4 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200/70">
                <div className="w-16 h-16 rounded-full bg-blue-100 border-2 border-blue-200 text-blue-600 flex items-center justify-center font-bold text-2xl overflow-hidden shrink-0">
                  {profilePhoto ? (
                    <img src={profilePhoto} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <span>{avatarLetter}</span>
                  )}
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-700">Profile Picture</p>
                  <p className="text-[11px] text-slate-400">JPG, PNG or WebP (Max 2MB)</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition"
                    >
                      Upload Photo
                    </button>
                    {profilePhoto && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-3 py-1.5 bg-white border border-slate-200 text-rose-600 text-xs font-semibold rounded-lg hover:bg-rose-50 transition"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <form onSubmit={handleUpdateProfileSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Email Address (Read-only)</label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Department</label>
                    <input
                      type="text"
                      value={profileDepartment}
                      onChange={(e) => setProfileDepartment(e.target.value)}
                      placeholder="e.g. Software Development"
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Account Role</label>
                    <input
                      type="text"
                      value={(user?.role === 'Admin' || user?.role === 'Supervisor') ? 'Supervisor' : user?.role || 'Intern'}
                      disabled
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700 transition shadow-sm disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>{isUpdatingProfile ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                </button>
              </form>
            </div>

            {/* Card 2: Security & Password Change */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
              <div className="flex items-center space-x-2.5 mb-5 pb-4 border-b border-slate-100">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800">Change Password</h2>
                  <p className="text-xs text-slate-400">Ensure your account stays secure with a strong password</p>
                </div>
              </div>

              <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPass ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full p-2.5 pr-10 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showCurrentPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full p-2.5 pr-10 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showNewPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white font-semibold py-2.5 rounded-lg hover:bg-slate-800 transition shadow-sm disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  <span>{isChangingPassword ? 'Updating Password...' : 'Update Password'}</span>
                </button>
              </form>
            </div>

          </div>
        )}

      </main>
    </div>
  );
};

export default Dashboard;