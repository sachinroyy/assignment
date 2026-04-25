import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { createTask, getTasks, updateTask, deleteTask } from "../../../api/api";

interface Task {
  _id: string;
  title: string;
  description: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "In Progress" | "Completed";
  dueDate: string | null;
  createdAt: string;
}

const sidebarItems = [
  { key: "dashboard", label: "Dashboard", icon: "🏠" },
  { key: "tasks", label: "Task List", icon: "📋" },
  { key: "add-task", label: "Add Task", icon: "➕" },
  { key: "profile", label: "Profile", icon: "👤" },
  { key: "settings", label: "Settings", icon: "⚙️" },
];

const priorityColor: Record<string, string> = {
  Low: "bg-blue-100 text-blue-700",
  Medium: "bg-yellow-100 text-yellow-700",
  High: "bg-red-100 text-red-700",
};

const statusColor: Record<string, string> = {
  Pending: "bg-gray-100 text-gray-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState({ title: "", description: "", priority: "Medium", dueDate: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getTasks();
      setTasks(res.data.tasks || []);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required");
    try {
      await createTask({
        title: form.title,
        description: form.description,
        priority: form.priority,
        dueDate: form.dueDate || undefined,
      });
      toast.success("Task created!");
      setForm({ title: "", description: "", priority: "Medium", dueDate: "" });
      setActiveTab("tasks");
      fetchTasks();
    } catch {
      toast.error("Failed to create task");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    try {
      await updateTask(editingTask._id, {
        title: form.title,
        description: form.description,
        priority: form.priority,
        dueDate: form.dueDate || undefined,
      });
      toast.success("Task updated!");
      setEditingTask(null);
      setForm({ title: "", description: "", priority: "Medium", dueDate: "" });
      setActiveTab("tasks");
      fetchTasks();
    } catch {
      toast.error("Failed to update task");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      await deleteTask(id);
      toast.success("Task deleted!");
      fetchTasks();
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const handleStatusChange = async (task: Task, newStatus: string) => {
    try {
      await updateTask(task._id, { status: newStatus });
      toast.success("Status updated!");
      fetchTasks();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const startEdit = (task: Task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    });
    setActiveTab("add-task");
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setForm({ title: "", description: "", priority: "Medium", dueDate: "" });
    setActiveTab("tasks");
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;
  const pending = tasks.filter((t) => t.status === "Pending").length;

  return (
    <div className="min-h-screen  flex">
      {/* Sidebar */}
      <aside
        className={`bg-[#133538] text-white transition-all duration-300 flex flex-col ${
          sidebarOpen ? "w-64" : "w-20"
        }`}
      >
        <div className="p-4 border-b border-[#133538] flex items-center justify-between">
          {sidebarOpen && <h1 className="text-lg font-bold tracking-wide">TaskManager</h1>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg hover:bg-white/20 transition">
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        <nav className="flex-1 py-4">
          {sidebarItems.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setActiveTab(item.key);
                if (item.key === "add-task" && !editingTask) {
                  setForm({ title: "", description: "", priority: "Medium", dueDate: "" });
                  setEditingTask(null);
                }
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
                activeTab === item.key ? "bg-white/20 border-r-4 border-white" : "hover:bg-white/10"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/20">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-red-600/80 transition text-red-100 hover:text-white">
            <span className="text-xl">🚪</span>
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {getGreeting()}, {user.fullName || user.name || "User"} 👋
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">Welcome to your Task Management Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-700">{user.fullName || user.name || "User"}</p>
              <p className="text-xs text-gray-400">{user.email || ""}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#067B57] text-white flex items-center justify-center font-bold text-sm">
              {(user.fullName || user.name || "U")[0].toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          {/* DASHBOARD TAB */}
          {activeTab === "dashboard" && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <StatCard title="Total Tasks" value={String(total)} icon="📋" color="bg-blue-500" />
                <StatCard title="Completed" value={String(completed)} icon="✅" color="bg-green-500" />
                <StatCard title="In Progress" value={String(inProgress)} icon="🔄" color="bg-yellow-500" />
                <StatCard title="Pending" value={String(pending)} icon="⏳" color="bg-red-500" />
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Welcome to Task Manager!</h3>
                <p className="text-gray-500">
                  Organize your work and boost productivity. Create tasks, track progress,
                  and stay on top of your goals. Click <strong>"Task List"</strong> in the sidebar to get started.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h4 className="font-semibold text-gray-700 mb-3">📅 Recent Tasks</h4>
                  {tasks.length === 0 ? (
                    <p className="text-gray-500 text-sm">No tasks yet. Start by adding a new task!</p>
                  ) : (
                    <ul className="space-y-2">
                      {tasks.slice(0, 5).map((t) => (
                        <li key={t._id} className="flex items-center justify-between text-sm">
                          <span className="text-gray-700 truncate max-w-[200px]">{t.title}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor[t.status]}`}>{t.status}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h4 className="font-semibold text-gray-700 mb-3">📊 Productivity</h4>
                  {total === 0 ? (
                    <p className="text-gray-500 text-sm">Your productivity stats will appear here once you start completing tasks.</p>
                  ) : (
                    <div className="space-y-3">
                      <ProgressBar label="Completed" value={completed} max={total} color="bg-green-500" />
                      <ProgressBar label="In Progress" value={inProgress} max={total} color="bg-blue-500" />
                      <ProgressBar label="Pending" value={pending} max={total} color="bg-yellow-500" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TASK LIST TAB */}
          {activeTab === "tasks" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-[#067B57]">📋 Task List</h3>
                <button
                  onClick={() => { setEditingTask(null); setForm({ title: "", description: "", priority: "Medium", dueDate: "" }); setActiveTab("add-task"); }}
                  className="bg-[#067B57] text-white px-4 py-2 rounded-lg hover:bg-[#056447] transition text-sm font-medium"
                >
                  + Add Task
                </button>
              </div>
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="🔍 Search tasks by title, description, priority or status..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#067B57] focus:border-transparent outline-none text-sm"
                />
              </div>

              {(() => {
                const q = searchQuery.toLowerCase();
                const filtered = tasks.filter((t) =>
                  t.title.toLowerCase().includes(q) ||
                  t.description.toLowerCase().includes(q) ||
                  t.priority.toLowerCase().includes(q) ||
                  t.status.toLowerCase().includes(q)
                );
                return loading ? (
                  <div className="text-center py-10 text-gray-400">Loading tasks...</div>
                ) : filtered.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
                    <p className="text-5xl mb-3">📭</p>
                    <p className="text-gray-500 font-medium">{searchQuery ? "No tasks match your search" : "No tasks yet"}</p>
                    <p className="text-gray-400 text-sm mt-1">{searchQuery ? "Try a different keyword" : "Click \"Add Task\" to create your first task"}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filtered.map((task) => (
                    <div key={task._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-800 truncate">{task.title}</h4>
                        {task.description && <p className="text-sm text-gray-500 mt-0.5 truncate">{task.description}</p>}
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColor[task.priority]}`}>{task.priority}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor[task.status]}`}>{task.status}</span>
                          {task.dueDate && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                              Due: {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task, e.target.value)}
                          className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-[#067B57] outline-none"
                        >
                          <option>Pending</option>
                          <option>In Progress</option>
                          <option>Completed</option>
                        </select>
                        <button onClick={() => startEdit(task)} className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition font-medium">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(task._id)} className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 transition font-medium">
                          Delete
                        </button>
                      </div>
                    </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* ADD / EDIT TASK TAB */}
          {activeTab === "add-task" && (
            <div className="max-w-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-6">
                {editingTask ? "✏️ Edit Task" : "➕ Add New Task"}
              </h3>
              <form onSubmit={editingTask ? handleUpdate : handleCreate} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                    <input
                      type="text"
                      placeholder="Enter task title"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#067B57] focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      placeholder="Enter task description"
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#067B57] focus:border-transparent outline-none resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                      <select
                        value={form.priority}
                        onChange={(e) => setForm({ ...form, priority: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#067B57] focus:border-transparent outline-none"
                      >
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                      <input
                        type="date"
                        value={form.dueDate}
                        onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#067B57] focus:border-transparent outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="flex-1 bg-[#067B57] text-white py-2.5 rounded-lg hover:bg-[#056447] transition font-medium">
                      {editingTask ? "Update Task" : "Create Task"}
                    </button>
                    {editingTask && (
                      <button type="button" onClick={cancelEdit} className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition font-medium">
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === "profile" && (
            <div className="max-w-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-6">👤 Profile</h3>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-[#067B57] text-white flex items-center justify-center text-2xl font-bold">
                    {(user.fullName || user.name || "U")[0].toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800">{user.fullName || user.name || "User"}</h4>
                    <p className="text-sm text-gray-500">{user.email || ""}</p>
                  </div>
                </div>
                <div className="space-y-3 border-t border-gray-200 pt-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Full Name</span>
                    <span className="text-sm font-medium text-gray-700">{user.fullName || user.name || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Email</span>
                    <span className="text-sm font-medium text-gray-700">{user.email || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Verified</span>
                    <span className="text-sm font-medium text-green-600">{user.verified ? "✓ Yes" : "✗ No"}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === "settings" && (
            <div className="max-w-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-6">⚙️ Settings</h3>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <p className="text-gray-500">Settings page coming soon...</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: string; icon: string; color: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center text-white text-xl`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-xs text-gray-500">{title}</p>
      </div>
    </div>
  );
}

function ProgressBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="text-gray-500">{pct}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div className={`${color} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
