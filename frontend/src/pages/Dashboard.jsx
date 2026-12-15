import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Globe,
  CheckCircle2,
  Clock,
  AlertCircle,
  ListTodo,
  LogOut,
  Trash2,
  Edit3,
  Plus,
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
  Save,
  X,
  FileText,
  Sparkles,
  Check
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

  // Assign Task Slide-over Modal State (for Supervisor)
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // Daily Sprint Log State (for Intern Workspace)
  const [dailyLogText, setDailyLogText] = useState('');
  const [dailyLogStatus, setDailyLogStatus] = useState('In Progress');
  const [dailyLogs, setDailyLogs] = useState([]);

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

        const savedLogs = JSON.parse(localStorage.getItem(`sprint_logs_${storedUser.email}`) || '[]');
        setDailyLogs(savedLogs);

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
      setIsAssignModalOpen(false);
      fetchTasks(user?.token);
      if (isSupervisor) {
        fetchInternsOverview(user?.token);
      }
      showModal('success', 'Task Assigned!', 'The task has been created and assigned to the intern.');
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

  const handleDailyLogSubmit = (e) => {
    e.preventDefault();
    if (!dailyLogText.trim()) return;
    const newEntry = {
      id: Date.now(),
      note: dailyLogText.trim(),
      status: dailyLogStatus,
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    };
    const updatedLogs = [newEntry, ...dailyLogs].slice(0, 5);
    setDailyLogs(updatedLogs);
    if (user?.email) {
      localStorage.setItem(`sprint_logs_${user.email}`, JSON.stringify(updatedLogs));
    }
    setDailyLogText('');
    showModal('success', 'Sprint Log Submitted', 'Your daily progress note has been recorded.');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-blue-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-500">Loading workspace...</p>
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
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Dynamic Assigning Supervisor Resolution (from assigned tasks)
  const latestTaskWithCreator = tasks.find(
    (t) => t.createdBy || t.assignedBy
  );
  const assigningSupervisorName =
    latestTaskWithCreator?.createdBy?.name ||
    latestTaskWithCreator?.assignedBy?.name ||
    (typeof latestTaskWithCreator?.createdBy === 'string' && latestTaskWithCreator.createdBy.includes('@')
      ? latestTaskWithCreator.createdBy.split('@')[0]
      : null) ||
    'Assigned Supervisor';

  const assigningSupervisorContact =
    latestTaskWithCreator?.createdBy?.email ||
    latestTaskWithCreator?.assignedBy?.email ||
    'Software Engineering Team • PnH IT Solution';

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

  // Filtered Tasks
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
  const roleLabel = isSupervisor ? 'Admin' : 'Intern';

  const getInternAvatar = (email) => {
    return localStorage.getItem(`avatar_${email}`) || null;
  };

  const getStatusBadgeStyle = (status) => {
    if (status === 'Completed') {
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200/90';
    }
    if (status === 'In Progress') {
      return 'bg-amber-50 text-amber-700 border border-amber-200/90';
    }
    return 'bg-slate-100 text-slate-700 border border-slate-200/90';
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 font-sans flex flex-col">
      
      {/* Custom Notification Modal */}
      <NotificationModal
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        onConfirm={modalConfig.onConfirm}
        type={modalConfig.type}
        title={modalConfig.title}
        message={modalConfig.message}
      />

      {/* Slide-Over Assign Task Modal (Supervisor) */}
      {isSupervisor && isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Plus className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Assign New Task</h3>
                  <p className="text-xs text-slate-500">Create a deliverable and assign it to an intern</p>
                </div>
              </div>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Task Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Role-Based Dashboard UI Integration"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Description & Deliverables
                </label>
                <textarea
                  placeholder="Specify technical requirements, module scope, or acceptance criteria..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                  rows="3"
                  required
                />
              </div>

              {/* Searchable Assignee Intern Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Assign To Intern
                </label>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                >
                  {selectedIntern ? (
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                        {getInternAvatar(selectedIntern.email) ? (
                          <img src={getInternAvatar(selectedIntern.email)} alt={selectedIntern.name} className="w-full h-full object-cover" />
                        ) : (
                          selectedIntern.name.charAt(0).toUpperCase()
                        )}
                      </div>
                      <span className="font-medium text-slate-800 truncate">{selectedIntern.name}</span>
                      <span className="text-xs text-slate-400 truncate">({selectedIntern.email})</span>
                    </div>
                  ) : (
                    <span className="text-slate-400">Select registered intern...</span>
                  )}
                  <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-30 overflow-hidden">
                    <div className="p-2 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                      <Search className="h-3.5 w-3.5 text-slate-400 ml-1 shrink-0" />
                      <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={dropdownSearch}
                        onChange={(e) => setDropdownSearch(e.target.value)}
                        className="w-full bg-transparent text-xs text-slate-700 focus:outline-none placeholder-slate-400 py-1"
                        autoFocus
                      />
                    </div>

                    <div className="max-h-52 overflow-y-auto divide-y divide-slate-100">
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
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ml-2 ${
                                intern.isFree
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}>
                                {intern.isFree ? 'Available' : intern.statusLabel || 'Active'}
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
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Target Deadline
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition cursor-pointer"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Top Clean SaaS Navigation Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          
          {/* Left: Brand & Navigation Tabs */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-blue-600 rounded-xl text-white shadow-xs">
                <Globe className="h-5 w-5" />
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                  PnH Task Manager
                </span>
                {!isSupervisor && (
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-semibold">
                    Intern Workspace
                  </span>
                )}
              </div>
            </div>

            {/* Horizontal Navigation Links */}
            <nav className="hidden md:flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                {isSupervisor ? 'Dashboard' : 'My Workspace'}
              </button>

              <button
                onClick={() => setActiveTab('tasks')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'tasks'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                All Tasks
              </button>

              {isSupervisor && (
                <button
                  onClick={() => setActiveTab('interns')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeTab === 'interns'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  Interns ({interns.length})
                </button>
              )}

              <button
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                Settings
              </button>
            </nav>
          </div>

          {/* Center: Global Search Input */}
          <div className="hidden lg:flex flex-1 max-w-xs">
            <div className="relative w-full">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search tasks, interns, or modules..."
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200/90 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>
          </div>

          {/* Right: Primary CTA + User Profile + Logout */}
          <div className="flex items-center space-x-3">
            {isSupervisor && (
              <button
                onClick={() => setIsAssignModalOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs shadow-blue-600/20 transition flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Assign New Task</span>
              </button>
            )}

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              className="hidden"
            />

            <div className="flex items-center space-x-2.5 pl-2 border-l border-slate-200">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Update profile photo"
                className="relative group w-9 h-9 rounded-full bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold text-xs overflow-hidden shrink-0"
              >
                {profilePhoto ? (
                  <img src={profilePhoto} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <span>{avatarLetter}</span>
                )}
                <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                  <Camera className="h-3.5 w-3.5 text-white" />
                </div>
              </button>

              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-bold text-slate-900 truncate max-w-[130px]">{displayName}</p>
                <p className="text-[11px] text-slate-500 font-medium">{roleLabel}</p>
              </div>

              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

        </div>

        {/* Mobile Nav Strip */}
        <div className="flex md:hidden items-center gap-1 px-4 py-2 border-t border-slate-100 bg-slate-50/60 overflow-x-auto">
          {['dashboard', 'tasks', ...(isSupervisor ? ['interns'] : []), 'settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 rounded-md text-xs font-semibold capitalize whitespace-nowrap ${
                activeTab === tab ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7">

        {/* ============================================================
            TAB 1: DASHBOARD VIEW (ROLE-AWARE: ADMIN vs INTERN)
           ============================================================ */}
        {activeTab === 'dashboard' && (
          <>
            {/* Page Title Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {isSupervisor ? 'Dashboard Overview' : 'My Workspace'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {isSupervisor
                    ? 'Monitor intern workloads, track task completions, and manage active sprints'
                    : `Welcome back, ${displayName} • PnH IT Solution Intern Workspace`}
                </p>
              </div>

              {!isSupervisor && (
                <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 text-xs font-medium text-slate-600 shadow-2xs">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  <span>Department: {profileDepartment}</span>
                </div>
              )}
            </div>

            {/* KPI Summary Cards */}
            {isSupervisor ? (
              /* Admin / Supervisor 4-Card KPI Row */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Total Tasks</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalTasks}</h3>
                    <p className="text-[11px] text-slate-400 mt-1">Across {interns.length} registered interns</p>
                  </div>
                  <div className="p-2.5 rounded-full bg-blue-50 text-blue-600">
                    <ListTodo className="h-4 w-4" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">In Progress</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{inProgressTasks}</h3>
                    <p className="text-[11px] text-amber-600 font-medium mt-1">Active sprint tasks</p>
                  </div>
                  <div className="p-2.5 rounded-full bg-amber-50 text-amber-600">
                    <Clock className="h-4 w-4" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Pending Queue</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{pendingTasks}</h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {overdueCount > 0 ? `${overdueCount} overdue items` : 'Awaiting completion'}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-full bg-indigo-50 text-indigo-600">
                    <AlertCircle className="h-4 w-4" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Completed</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{completedTasks}</h3>
                    <p className="text-[11px] text-emerald-600 font-medium mt-1">{completionRate}% completion rate</p>
                  </div>
                  <div className="p-2.5 rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                </div>
              </div>
            ) : (
              /* Intern Workspace 3-Card Metric Row */
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">My Assigned Tasks</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalTasks}</h3>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {inProgressTasks} in progress, {pendingTasks} pending, {completedTasks} completed
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
                    <ListTodo className="h-4 w-4" />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-medium text-slate-500">Sprint Progress</p>
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-xs font-bold">
                      {completionRate}%
                    </span>
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900">{completionRate}%</h3>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden my-2">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-300"
                      style={{ width: `${completionRate}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {completedTasks} of {totalTasks} tasks finalized
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Completed Milestones</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                      {completedTasks}/{totalTasks || 0}
                    </h3>
                    <p className="text-[11px] text-emerald-600 font-medium mt-1">
                      Verified deliverables
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================
                SUPERVISOR VIEW: CLEAN SAAS TASK TABLE CARD
               ============================================================ */}
            {isSupervisor ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                {/* Table Card Header & Filter Controls */}
                <div className="px-6 py-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <h2 className="text-base font-bold text-slate-900">Recent Tasks</h2>
                    <span className="text-xs font-semibold text-slate-400">({filteredTasks.length})</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Inline Table Search */}
                    <div className="relative">
                      <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search task or intern..."
                        value={taskSearch}
                        onChange={(e) => setTaskSearch(e.target.value)}
                        className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 w-44 sm:w-52"
                      />
                    </div>

                    {/* Status Filter Pills */}
                    <div className="flex items-center bg-slate-100/90 p-1 rounded-lg">
                      {['All', 'Pending', 'In Progress', 'Completed'].map((statusTab) => (
                        <button
                          key={statusTab}
                          onClick={() => setTaskFilter(statusTab)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                            taskFilter === statusTab
                              ? 'bg-white text-slate-900 shadow-2xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {statusTab}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Responsive Data Table */}
                {filteredTasks.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-sm font-medium text-slate-500">No matching tasks found.</p>
                    <p className="text-xs text-slate-400 mt-1">Click &ldquo;+ Assign New Task&rdquo; to create a new assignment.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          <th className="py-3 px-6">Task Title</th>
                          <th className="py-3 px-4">Assigned Intern</th>
                          <th className="py-3 px-4">Deadline</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredTasks.map((task) => {
                          const overdue = isOverdue(task.dueDate, task.status);
                          const assigneeEmail = task.assignedTo?.email || task.assignedTo || '';
                          const assigneeObj = interns.find(i => i.email === assigneeEmail);
                          const assigneeDisplay = task.assignedTo?.name || assigneeObj?.name || assigneeEmail || 'Unassigned';
                          const internAvatar = getInternAvatar(assigneeEmail);

                          return (
                            <tr key={task._id} className="hover:bg-slate-50/70 transition">
                              {/* Column 1: Task Title & Description */}
                              <td className="py-3.5 px-6 max-w-sm">
                                {editingTaskId === task._id ? (
                                  <div className="space-y-1.5">
                                    <input
                                      type="text"
                                      value={editTitle}
                                      onChange={(e) => setEditTitle(e.target.value)}
                                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-medium"
                                    />
                                    <textarea
                                      value={editDescription}
                                      onChange={(e) => setEditDescription(e.target.value)}
                                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                                      rows="2"
                                    />
                                  </div>
                                ) : (
                                  <div>
                                    <p className="font-semibold text-slate-900 text-sm">{task.title}</p>
                                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{task.description}</p>
                                  </div>
                                )}
                              </td>

                              {/* Column 2: Assigned Intern */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="flex items-center space-x-2.5">
                                  <div className="w-7 h-7 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 flex items-center justify-center text-[11px] font-bold shrink-0 overflow-hidden">
                                    {internAvatar ? (
                                      <img src={internAvatar} alt={assigneeDisplay} className="w-full h-full object-cover" />
                                    ) : (
                                      assigneeDisplay.charAt(0).toUpperCase()
                                    )}
                                  </div>
                                  <span className="font-medium text-slate-800">{assigneeDisplay}</span>
                                </div>
                              </td>

                              {/* Column 3: Deadline */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="flex items-center space-x-1.5 text-slate-600 font-medium">
                                  <span>
                                    {task.dueDate
                                      ? new Date(task.dueDate).toLocaleDateString(undefined, {
                                          month: 'short',
                                          day: 'numeric',
                                          year: 'numeric'
                                        })
                                      : 'N/A'}
                                  </span>
                                  {overdue && (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-semibold border border-rose-200">
                                      <AlertTriangle className="h-2.5 w-2.5" /> Overdue
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Column 4: Status Pill */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${getStatusBadgeStyle(task.status)}`}>
                                  {task.status}
                                </span>
                              </td>

                              {/* Column 5: Actions */}
                              <td className="py-3.5 px-6 whitespace-nowrap text-right">
                                {editingTaskId === task._id ? (
                                  <div className="inline-flex items-center space-x-1.5">
                                    <button
                                      onClick={() => handleUpdateTask(task._id)}
                                      className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                                      title="Save"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      onClick={() => setEditingTaskId(null)}
                                      className="p-1.5 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
                                      title="Cancel"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center space-x-1">
                                    <button
                                      onClick={() => startEdit(task)}
                                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                                      title="Edit Task"
                                    >
                                      <Edit3 className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteTask(task._id)}
                                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                      title="Delete Task"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Table Footer */}
                <div className="px-6 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Showing {filteredTasks.length} of {totalTasks} assigned tasks</span>
                  <span className="font-medium text-slate-400">PnH IT Solution Workspace</span>
                </div>
              </div>
            ) : (
              /* ============================================================
                  INTERN WORKSPACE VIEW: 2-COLUMN SPLIT (TASKS + DAILY LOG)
                 ============================================================ */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left 2 Columns: Active Tasks & Sprint Backlog */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900">Active Tasks & Sprint Backlog</h2>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
                    {/* Filter Tabs */}
                    <div className="flex flex-wrap items-center gap-2 pb-4 mb-4 border-b border-slate-100">
                      {['All', 'In Progress', 'Pending', 'Completed'].map((tab) => {
                        const count =
                          tab === 'All' ? totalTasks :
                          tab === 'Pending' ? pendingTasks :
                          tab === 'In Progress' ? inProgressTasks : completedTasks;
                        return (
                          <button
                            key={tab}
                            onClick={() => setTaskFilter(tab)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                              taskFilter === tab
                                ? 'bg-blue-50 text-blue-700 border border-blue-200/80'
                                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                            }`}
                          >
                            {tab} ({count})
                          </button>
                        );
                      })}
                    </div>

                    {filteredTasks.length === 0 ? (
                      <p className="text-center py-10 text-sm text-slate-400">No tasks in this category.</p>
                    ) : (
                      <div className="space-y-3.5">
                        {filteredTasks.map((task) => {
                          const progressValue =
                            task.status === 'Completed' ? 100 :
                            task.status === 'In Progress' ? 60 : 15;

                          const taskAssigner =
                            task.createdBy?.name ||
                            task.assignedBy?.name ||
                            (typeof task.createdBy === 'string' && task.createdBy.includes('@')
                              ? task.createdBy
                              : null);

                          return (
                            <div
                              key={task._id}
                              className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/40 hover:bg-white hover:shadow-xs transition space-y-3"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                <div>
                                  <h3 className="text-sm font-bold text-slate-900">{task.title}</h3>
                                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{task.description}</p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 w-fit ${getStatusBadgeStyle(task.status)}`}>
                                  {task.status}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                  Deadline:{' '}
                                  <strong className="text-slate-700">
                                    {task.dueDate
                                      ? new Date(task.dueDate).toLocaleDateString(undefined, {
                                          month: 'short',
                                          day: 'numeric',
                                          year: 'numeric'
                                        })
                                      : 'N/A'}
                                  </strong>
                                </span>
                                {taskAssigner && (
                                  <span className="text-slate-500">
                                    Assigned by: <strong className="text-slate-700">{taskAssigner}</strong>
                                  </span>
                                )}
                              </div>

                              {/* Progress Bar & Instant Status Switcher */}
                              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center space-x-3 flex-1">
                                  <span className="text-[11px] font-medium text-slate-500">Progress:</span>
                                  <div className="flex-1 max-w-[180px] h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all duration-300 ${
                                        task.status === 'Completed' ? 'bg-emerald-500' : 'bg-blue-600'
                                      }`}
                                      style={{ width: `${progressValue}%` }}
                                    />
                                  </div>
                                  <span className="text-[11px] font-bold text-slate-700">{progressValue}%</span>
                                </div>

                                <div className="flex items-center space-x-2">
                                  <label className="text-[11px] font-medium text-slate-500">Update Status:</label>
                                  <select
                                    value={task.status}
                                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-600 cursor-pointer"
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Daily Activity Log & Dynamic Supervisor Info */}
                <div className="space-y-5">
                  <h2 className="text-base font-bold text-slate-900">Daily Activity Log</h2>

                  {/* Submit Daily Sprint Log Card */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">Submit Daily Sprint Log</h3>
                    <form onSubmit={handleDailyLogSubmit} className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          What did you accomplish today?
                        </label>
                        <textarea
                          rows="3"
                          value={dailyLogText}
                          onChange={(e) => setDailyLogText(e.target.value)}
                          placeholder="Implemented JWT verification middleware and updated frontend UI..."
                          className="w-full px-3 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Sprint Status</label>
                        <select
                          value={dailyLogStatus}
                          onChange={(e) => setDailyLogStatus(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-600"
                        >
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Pending Review">Pending Review</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 rounded-xl border border-blue-200 bg-blue-50/60 hover:bg-blue-600 text-blue-700 hover:text-white text-xs font-semibold transition cursor-pointer"
                      >
                        Submit Log
                      </button>
                    </form>
                  </div>

                  {/* Recent Logged Notes / Dynamic Supervisor Card */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">Supervisor & Recent Logs</h3>
                      <FileText className="h-4 w-4 text-slate-400" />
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <p className="text-xs font-bold text-slate-900">{assigningSupervisorName}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{assigningSupervisorContact}</p>
                    </div>

                    {dailyLogs.length > 0 && (
                      <div className="space-y-2 pt-1">
                        {dailyLogs.slice(0, 2).map((item) => (
                          <div key={item.id} className="p-3 rounded-xl border border-slate-100 bg-white text-xs">
                            <p className="text-slate-700 leading-snug">{item.note}</p>
                            <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-400">
                              <span>{item.date}</span>
                              <span className="font-semibold text-blue-600">{item.status}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}
          </>
        )}

        {/* ============================================================
            TAB 2: ALL TASKS VIEW
           ============================================================ */}
        {activeTab === 'tasks' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">All Assigned Tasks</h2>
                <p className="text-xs text-slate-500">Complete repository of sprint tasks and deliverables</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search tasks or intern..."
                    value={taskSearch}
                    onChange={(e) => setTaskSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 w-48 sm:w-60"
                  />
                </div>
                <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-3 py-1 rounded-full border border-blue-100">
                  {filteredTasks.length} tasks
                </span>
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <p className="text-slate-400 text-center py-12 text-sm">No tasks found.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredTasks.map((task) => (
                  <div key={task._id} className="px-6 py-4 hover:bg-slate-50/70 transition flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{task.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">{task.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-slate-400 mt-2">
                        <span>Due Date: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</span>
                        {task.assignedTo && (
                          <span className="text-blue-600 font-medium">
                            Assigned to: {task.assignedTo?.name || task.assignedTo?.email || task.assignedTo}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold w-fit ${getStatusBadgeStyle(task.status)}`}>
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 3: REGISTERED INTERNS OVERVIEW (SUPERVISOR)
           ============================================================ */}
        {activeTab === 'interns' && isSupervisor && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Registered Interns Overview</h2>
                <p className="text-xs text-slate-500">Real-time workload and availability across team interns</p>
              </div>
              <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-3 py-1 rounded-full border border-blue-100">
                {interns.length} Registered
              </span>
            </div>

            {interns.length === 0 ? (
              <p className="text-slate-400 text-center py-10 text-sm">No interns registered yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {interns.map((intern) => {
                  const internAvatar = getInternAvatar(intern.email);
                  return (
                    <div key={intern._id} className="p-5 border border-slate-200/90 rounded-xl bg-slate-50/50 hover:bg-white hover:shadow-xs transition flex items-start justify-between">
                      <div className="flex items-start space-x-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold text-base shrink-0 overflow-hidden">
                          {internAvatar ? (
                            <img src={internAvatar} alt={intern.name} className="w-full h-full object-cover" />
                          ) : (
                            intern.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900 text-sm truncate">{intern.name}</h3>
                          <p className="text-xs text-slate-500 truncate">{intern.email}</p>

                          <div className="mt-3 text-xs text-slate-500 space-y-1">
                            <p>Assigned Tasks: <span className="font-bold text-slate-900">{intern.assignedTasks}</span></p>
                            <p>In Progress: <span className="font-bold text-amber-600">{intern.inProgressTasks}</span></p>
                            <p>Completed: <span className="font-bold text-emerald-600">{intern.completedTasks}</span></p>
                          </div>
                        </div>
                      </div>

                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                        intern.isFree
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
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

        {/* ============================================================
            TAB 4: ACCOUNT & PROFILE SETTINGS
           ============================================================ */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Card 1: Profile Information & Photo */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="flex items-center space-x-2.5 mb-5 pb-4 border-b border-slate-100">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Profile Settings</h2>
                  <p className="text-xs text-slate-400">Update your display name, department, and avatar</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200/70">
                <div className="w-16 h-16 rounded-full bg-blue-100 border-2 border-blue-200 text-blue-700 flex items-center justify-center font-bold text-2xl overflow-hidden shrink-0">
                  {profilePhoto ? (
                    <img src={profilePhoto} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <span>{avatarLetter}</span>
                  )}
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-800">Profile Picture</p>
                  <p className="text-[11px] text-slate-400">JPG, PNG or WebP (Max 2MB)</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition cursor-pointer"
                    >
                      Upload Photo
                    </button>
                    {profilePhoto && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-3 py-1.5 bg-white border border-slate-200 text-rose-600 text-xs font-semibold rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <form onSubmit={handleUpdateProfileSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address (Read-only)</label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Department</label>
                    <input
                      type="text"
                      value={profileDepartment}
                      onChange={(e) => setProfileDepartment(e.target.value)}
                      placeholder="e.g. Software Development"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Account Role</label>
                    <input
                      type="text"
                      value={roleLabel}
                      disabled
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-2.5 rounded-xl hover:bg-blue-700 transition shadow-xs disabled:opacity-60 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>{isUpdatingProfile ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                </button>
              </form>
            </div>

            {/* Card 2: Security & Password Change */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs h-fit">
              <div className="flex items-center space-x-2.5 mb-5 pb-4 border-b border-slate-100">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Change Password</h2>
                  <p className="text-xs text-slate-400">Ensure your account stays secure with a strong password</p>
                </div>
              </div>

              <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPass ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full px-3.5 py-2.5 pr-10 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 pr-10 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white font-semibold py-2.5 rounded-xl hover:bg-slate-800 transition shadow-xs disabled:opacity-60 cursor-pointer"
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