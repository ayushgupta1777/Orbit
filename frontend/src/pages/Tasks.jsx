import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Loader2, ChevronLeft, ChevronRight, X, CheckCircle, Clock, ArrowUpDown, Trash2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [totalCount, setTotalCount] = useState(0);
  
  // Filters & State
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('-createdAt');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '', description: '', status: 'Todo', priority: 'Medium', assignedTo: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTasks = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      let url = `${API_URL}/tasks?page=${page}&limit=6&sort=${sortBy}`;
      if (search) url += `&search=${search}`;
      if (statusFilter) url += `&status=${statusFilter}`;
      if (priorityFilter) url += `&priority=${priorityFilter}`;

      const res = await axios.get(url);
      setTasks(res.data.data);
      setPagination(res.data.pagination);
      setTotalCount(res.data.total);
    } catch (error) {
      toast.error('Failed to fetch tasks');
      console.error(error);
    }
    if (showLoading) setLoading(false);
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API_URL}/users`);
      setUsers(res.data.data);
    } catch (error) {
      toast.error('Failed to load users');
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [page, search, statusFilter, priorityFilter, sortBy]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    const toastId = toast.loading(editingTask ? 'Updating task...' : 'Creating task...');
    try {
      const payload = { ...formData };
      if (payload.assignedTo === "") {
        payload.assignedTo = null;
      }
      
      if (editingTask) {
        await axios.put(`${API_URL}/tasks/${editingTask._id}`, payload);
        toast.success('Task updated successfully!', { id: toastId });
      } else {
        await axios.post(`${API_URL}/tasks`, payload);
        toast.success('Task created successfully!', { id: toastId });
      }
      setIsModalOpen(false);
      setEditingTask(null);
      setFormData({ title: '', description: '', status: 'Todo', priority: 'Medium', assignedTo: '' });
      fetchTasks(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error saving task', { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this task?')) {
      const toastId = toast.loading('Deleting task...');
      try {
        await axios.delete(`${API_URL}/tasks/${id}`);
        toast.success('Task deleted', { id: toastId });
        fetchTasks(false);
      } catch (error) {
        toast.error('Failed to delete task', { id: toastId });
      }
    }
  };

  const markAsDone = async (task) => {
    const toastId = toast.loading('Marking as done...');
    try {
      await axios.put(`${API_URL}/tasks/${task._id}`, { ...task, status: 'Done', assignedTo: task.assignedTo?._id });
      toast.success('Task completed! 🎉', { id: toastId });
      fetchTasks(false);
    } catch (error) {
      toast.error('Failed to update task', { id: toastId });
    }
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assignedTo: task.assignedTo?._id || ''
    });
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-64px)] w-full">
      {/* Sidebar for Filters */}
      <aside className="w-full md:w-80 bg-[rgba(26,29,39,0.7)] backdrop-blur-md border-r border-white/10 p-6 flex flex-col gap-6 overflow-y-auto hidden md:flex">
        <button onClick={() => { setIsModalOpen(true); setEditingTask(null); }} className="btn btn-primary w-full">
          <Plus size={18} /> New Task
        </button>

        <div className="flex flex-col gap-4 mt-4">
          <div className="input-group mb-0">
            <label className="input-label">Search Tasks</label>
            <div className="search-wrapper w-full">
              <Search className="text-muted shrink-0" size={18} />
              <input 
                type="text" 
                placeholder="Search by title..." 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>

          <div className="input-group mb-0">
            <label className="input-label">Filter by Status</label>
            <select 
              className="input-field select-field w-full" 
              style={{ marginBottom: 0 }}
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Statuses</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
          </div>

          <div className="input-group mb-0">
            <label className="input-label">Filter by Priority</label>
            <select 
              className="input-field select-field w-full" 
              style={{ marginBottom: 0 }}
              value={priorityFilter}
              onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="input-group mb-0">
            <label className="input-label">Sort By</label>
            <select 
              className="input-field select-field w-full" 
              style={{ marginBottom: 0 }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="title">Title (A-Z)</option>
              <option value="-title">Title (Z-A)</option>
            </select>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-2xl font-bold">Tasks Board</h2>
            <p className="text-sm text-muted">Manage your team tasks here.</p>
          </div>
          <button onClick={() => { setIsModalOpen(true); setEditingTask(null); }} className="btn btn-primary md:hidden">
            <Plus size={18} /> New
          </button>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="glass-panel p-6 flex items-center justify-between">
              <div>
                <p className="text-muted text-sm font-semibold uppercase tracking-wider mb-1">Total Tasks</p>
                <h2 className="text-3xl font-bold text-gradient">{totalCount}</h2>
              </div>
              <div className="text-info"><Clock size={24} /></div>
            </div>
            
            <div className="glass-panel p-6 flex items-center justify-between">
              <div>
                <p className="text-muted text-sm font-semibold uppercase tracking-wider mb-1">Tasks Loaded</p>
                <h2 className="text-3xl font-bold text-success">{tasks.length}</h2>
              </div>
              <div className="text-success"><CheckCircle size={24} /></div>
            </div>

            <div className="glass-panel p-6 flex items-center justify-between">
              <div>
                <p className="text-muted text-sm font-semibold uppercase tracking-wider mb-1">Current Page</p>
                <h2 className="text-3xl font-bold text-warning">{page}</h2>
              </div>
              <div className="text-warning"><ArrowUpDown size={24} /></div>
            </div>
        </div>

        {/* Tasks Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="spinner" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-20 text-muted glass-panel">
            <Search size={48} className="mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold mb-2">No tasks found</h3>
            <p>Try adjusting your filters or search query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
            {tasks.map(task => (
              <div key={task._id} className={`glass-panel card flex flex-col justify-between ${task.status === 'Done' ? 'opacity-70 grayscale-[30%]' : ''}`}>
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                    <span className={`badge badge-${task.status.toLowerCase().replace(' ', '')}`}>{task.status}</span>
                  </div>
                  <h3 className={`text-lg font-bold mb-2 ${task.status === 'Done' ? 'line-through text-muted' : ''}`}>{task.title}</h3>
                  <p className="text-muted text-sm mb-6 line-clamp-3">{task.description}</p>
                </div>
                  
                <div className="flex justify-between items-center border-t border-white/10 pt-4 mt-auto">
                  <div className="flex items-center gap-2">
                    {task.assignedTo ? (
                      <span className="text-xs font-medium truncate max-w-[150px]">{task.assignedTo.name}</span>
                    ) : (
                      <span className="text-xs text-muted">Unassigned</span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {task.status !== 'Done' && (
                      <button onClick={() => markAsDone(task)} className="btn-icon text-success" title="Mark as Done">
                        <CheckCircle size={18} />
                      </button>
                    )}
                    <button onClick={() => openEditModal(task)} className="btn-icon text-info" title="Edit">
                       <Edit2 size={18} />
                    </button>
                    <button onClick={() => handleDelete(task._id)} className="btn-icon text-danger" title="Delete">
                       <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {(!loading && (pagination.prev || pagination.next)) && (
          <div className="flex justify-center gap-4 items-center">
            <button 
              className="btn btn-outline"
              disabled={!pagination.prev}
              onClick={() => setPage(p => p - 1)}
            >
              <ChevronLeft size={18} /> Prev
            </button>
            <span className="font-semibold text-sm px-4 py-2 bg-white/5 rounded-md border border-white/10">Page {page}</span>
            <button 
              className="btn btn-outline"
              disabled={!pagination.next}
              onClick={() => setPage(p => p + 1)}
            >
              Next <ChevronRight size={18} />
            </button>
          </div>
        )}
      </main>

      {/* Task Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="glass-panel p-6 modal-content shadow-glow relative z-[101]">
            <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                {editingTask ? <Edit2 className="text-info" /> : <Plus className="text-success" />}
                {editingTask ? 'Edit Task' : 'New Task'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="btn-icon bg-white/5 hover:bg-white/10 rounded-full"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label">Title</label>
                <input 
                  type="text" 
                  className="input-field focus:shadow-glow" 
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g., Update Marketing Strategy"
                />
              </div>
              
              <div className="input-group">
                <label className="input-label">Description</label>
                <textarea 
                  className="input-field focus:shadow-glow" 
                  rows="3" 
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Detailed explanation of the task..."
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="input-group">
                  <label className="input-label">Status</label>
                  <select 
                    className="input-field select-field focus:shadow-glow"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                  </select>
                </div>
                
                <div className="input-group">
                  <label className="input-label">Priority</label>
                  <select 
                    className="input-field select-field focus:shadow-glow"
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="input-group mb-8">
                <label className="input-label">Assign To</label>
                <select 
                  className="input-field select-field focus:shadow-glow"
                  value={formData.assignedTo}
                  onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}
                >
                  <option value="">Unassigned</option>
                  {users.map(u => (
                    <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline" disabled={isSubmitting}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <span className="flex items-center gap-2"><Loader2 className="spinner" size={16} /> Saving...</span>
                  ) : (
                    editingTask ? 'Save Changes' : 'Create Task'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
