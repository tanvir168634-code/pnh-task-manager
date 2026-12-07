import React, { useState, useEffect } from 'react';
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
  UserCheck,
  UserX
} from 'lucide-react';
import NotificationModal from '../components/NotificationModal';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://pnh-task-manager.onrender.com';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'tasks', 'interns'

  // Task Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  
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

  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (!storedUser || !storedUser.token) {
        navigate('/login');
      } else {
        setUser(storedUser);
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
      <div className="flex h-screen items-center justify-center bg-gray-100">
        <p className="text-lg font-semibold text-gray-600">Loading Dashboard...</p>
      </div>
    );
  }

  if (!user) return null;

  // Stat Counters Calculation
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const pendingTasks = tasks.filter(t => t.status === 'Pending' || t.status === 'To-Do').length;

  const displayName = user?.name || (user?.email ? user.email.split('@')[0] : 'User');
  const avatarLetter = displayName ? displayName.charAt(0).toUpperCase() : 'U';

  return (
    <div className="flex h-screen bg-gray-100 font-sans relative">
      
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
      <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between p-4 shadow-lg">
        <div>
          <div className="flex items-center space-x-3 mb-8 px-2">
            <LayoutDashboard className="h-8 w-8 text-blue-400" />
            <span className="text-xl font-bold tracking-wide">PnH Task Manager</span>
          </div>

          <nav className="space-y-2">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition ${
                activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Dashboard</span>
            </button>

            <button 
              onClick={() => setActiveTab('tasks')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition ${
                activeTab === 'tasks' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ListTodo className="h-5 w-5" />
              <span>Tasks</span>
            </button>

            {isSupervisor && (
              <button 
                onClick={() => setActiveTab('interns')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition ${
                  activeTab === 'interns' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Users className="h-5 w-5" />
                <span>Interns</span>
              </button>
            )}
          </nav>
        </div>

        <button 
          onClick={handleLogout} 
          className="flex items-center space-x-3 px-4 py-3 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition font-medium w-full"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8">
        
        {/* Top Bar */}
        <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Welcome, {displayName}</h1>
            <p className="text-sm text-gray-500">
              Role: <span className="font-semibold text-blue-600">
                {(user?.role === 'Admin' || user?.role === 'Supervisor') ? 'Supervisor' : user?.role || 'Intern'}
              </span>
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
              {avatarLetter}
            </div>
          </div>
        </div>

        {/* TAB 1: DASHBOARD VIEW */}
        {activeTab === 'dashboard' && (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-blue-500 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Tasks</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">{totalTasks}</h3>
                </div>
                <ListTodo className="h-8 w-8 text-blue-500 opacity-80" />
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-green-500 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Completed</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">{completedTasks}</h3>
                </div>
                <CheckCircle2 className="h-8 w-8 text-green-500 opacity-80" />
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-yellow-500 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">In Progress</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">{inProgressTasks}</h3>
                </div>
                <Clock className="h-8 w-8 text-yellow-500 opacity-80" />
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-red-500 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Pending</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">{pendingTasks}</h3>
                </div>
                <AlertCircle className="h-8 w-8 text-red-500 opacity-80" />
              </div>
            </div>

            {/* Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Supervisor Task Creation Form */}
              {isSupervisor && (
                <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-fit">
                  <div className="flex items-center space-x-2 mb-4 text-gray-800">
                    <PlusCircle className="h-5 w-5 text-blue-600" />
                    <h2 className="text-lg font-bold">Create & Assign Task</h2>
                  </div>
                  <form onSubmit={handleCreateTask} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Task Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Setup Frontend Route"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full p-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Description</label>
                      <textarea
                        placeholder="Provide detailed instructions..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full p-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows="3"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Assignee Intern</label>
                      <select
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                        className="w-full p-2.5 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                        required
                      >
                        <option value="" disabled>-- Select Registered Intern --</option>
                        {interns.map((intern) => (
                          <option key={intern._id} value={intern.email}>
                            {intern.name} ({intern.email}) — {intern.isFree ? 'Available' : intern.statusLabel || 'Busy'}
                          </option>
                        ))}
                      </select>
                      {interns.length === 0 && (
                        <p className="text-[11px] text-amber-600 mt-1">No registered interns available yet.</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Due Date</label>
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full p-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition">
                      Create Task
                    </button>
                  </form>
                </div>
              )}

              {/* Tasks List */}
              <div className={isSupervisor ? 'lg:col-span-2' : 'lg:col-span-3'}>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-gray-800">Recent Tasks</h2>
                    <span className="text-xs bg-gray-100 text-gray-600 font-medium px-2.5 py-1 rounded-full">{tasks.length} items</span>
                  </div>

                  {tasks.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No tasks found.</p>
                  ) : (
                    <div className="space-y-4">
                      {tasks.map((task) => (
                        <div key={task._id} className="p-4 border rounded-xl hover:shadow-md transition bg-gray-50 flex flex-col md:flex-row justify-between md:items-center gap-4">
                          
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
                            <div>
                              <div className="flex items-center space-x-2">
                                <h3 className="font-bold text-gray-800">{task.title}</h3>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                              <div className="flex items-center space-x-4 text-xs text-gray-400 mt-2">
                                <span>Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</span>
                                {task.assignedTo && (
                                  <span className="text-blue-600 font-medium">Assignee: {task.assignedTo?.email || task.assignedTo}</span>
                                )}
                              </div>
                            </div>
                          )}

                          {editingTaskId !== task._id && (
                            <div className="flex items-center space-x-3">
                              {user?.role === 'Intern' ? (
                                <select
                                  value={task.status}
                                  onChange={(e) => handleStatusChange(task._id, e.target.value)}
                                  className="p-2 border rounded-lg text-xs bg-white font-medium focus:outline-none"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="In Progress">In Progress</option>
                                  <option value="Completed">Completed</option>
                                </select>
                              ) : (
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  task.status === 'Completed' ? 'bg-green-100 text-green-700' : 
                                  task.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                }`}>
                                  {task.status}
                                </span>
                              )}

                              {isSupervisor && (
                                <div className="flex space-x-1">
                                  <button onClick={() => startEdit(task)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition">
                                    <Edit3 className="h-4 w-4" />
                                  </button>
                                  <button onClick={() => handleDeleteTask(task._id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </>
        )}

        {/* TAB 2: TASKS VIEW */}
        {activeTab === 'tasks' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">All Assigned Tasks</h2>
                <p className="text-sm text-gray-500">View and manage full list of tasks</p>
              </div>
              <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-3 py-1 rounded-full">{tasks.length} total</span>
            </div>

            {tasks.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No tasks found.</p>
            ) : (
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div key={task._id} className="p-4 border rounded-xl hover:shadow-md transition bg-gray-50 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-gray-800 text-base">{task.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-400 mt-2">
                        <span>Due Date: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</span>
                        {task.assignedTo && <span className="text-blue-600 font-medium">Assigned to: {task.assignedTo?.email || task.assignedTo}</span>}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      task.status === 'Completed' ? 'bg-green-100 text-green-700' : 
                      task.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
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
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Registered Interns Overview</h2>
                <p className="text-sm text-gray-500">List of all registered interns with real-time status</p>
              </div>
              <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-3 py-1 rounded-full">
                {interns.length} Registered
              </span>
            </div>

            {interns.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No interns registered yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {interns.map((intern) => (
                  <div key={intern._id} className="p-5 border rounded-xl bg-gray-50 hover:shadow-md transition flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${
                        intern.isFree ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                      }`}>
                        {intern.isFree ? <UserX className="h-6 w-6" /> : <UserCheck className="h-6 w-6" />}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800">{intern.name}</h3>
                        <p className="text-xs text-blue-600 font-medium">{intern.email}</p>
                        
                        <div className="mt-3 text-xs text-gray-500 space-y-1">
                          <p>Assigned Tasks: <span className="font-bold text-gray-800">{intern.assignedTasks}</span></p>
                          <p>In Progress: <span className="font-bold text-yellow-600">{intern.inProgressTasks}</span></p>
                          <p>Completed: <span className="font-bold text-green-600">{intern.completedTasks}</span></p>
                        </div>
                      </div>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      intern.isFree ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {intern.statusLabel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
};

export default Dashboard;