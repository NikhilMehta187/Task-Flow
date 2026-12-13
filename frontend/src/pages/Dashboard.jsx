import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = `${import.meta.env.VITE_API_URL}/api/tasks`;
const AUTH_API = `${import.meta.env.VITE_API_URL}/api/auth/me`;

function Dashboard() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    progress: 0,
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [toast, setToast] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    dueDate: "",
  });

  const headers = {
    Authorization: `Bearer ${token}`,
  };


  // TOAST NOTIFICATION
  const showToast = (message, type = "success") => {
    setToast({ message, type });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  };


  // DEBOUNCED SEARCH
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);


  // CURRENT USER
  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get(AUTH_API, {
        headers,
      });

      setUser(response.data.data);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      } else {
        showToast("Unable to load user details", "error");
      }
    }
  };


  // FETCH TASKS
  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await axios.get(API, {
        headers,
        params: {
          page,
          limit: 5,
          search,
          status,
          priority,
          sortOrder,
        },
      });

      setTasks(response.data.data || []);

      setTotalPages(
        response.data.pagination?.totalPages || 1
      );

      setTotalTasks(
        response.data.pagination?.totalTasks || 0
      );
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      } else {
        showToast(
          error.response?.data?.message || "Unable to load tasks",
          "error"
        );
      }
    } finally {
      setLoading(false);
    }
  };


  // FETCH DASHBOARD STATISTICS
  const fetchStats = async () => {
    try {
      setStatsLoading(true);

      const response = await axios.get(API, {
        headers,
        params: {
          page: 1,
          limit: 1000,
        },
      });

      const allTasks = response.data.data || [];

      const total = response.data.pagination?.totalTasks || 0;

      const completed = allTasks.filter(
        (task) => task.status === "completed"
      ).length;

      const inProgress = allTasks.filter(
        (task) => task.status === "in-progress"
      ).length;

      const pending = allTasks.filter(
        (task) => task.status === "todo"
      ).length;

      const progress =
        total > 0
          ? Math.round((completed / total) * 100)
          : 0;

      setStats({
        total,
        completed,
        pending,
        progress,
        inProgress,
      });
    } catch (error) {
      console.log("Stats error:", error);
    } finally {
      setStatsLoading(false);
    }
  };


  // INITIAL LOAD
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchCurrentUser();
    fetchStats();
  }, []);


  // REFRESH TASKS WHEN FILTERS CHANGE
  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [page, search, status, priority, sortOrder]);


  // RESET FORM
  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      dueDate: "",
    });

    setEditingId(null);
    setShowForm(false);
  };


  // OPEN EDIT FORM
  const handleEdit = (task) => {
    setEditingId(task._id);

    setFormData({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "todo",
      priority: task.priority || "medium",
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : "",
    });

    setShowForm(true);
  };


  // CREATE OR UPDATE TASK
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      showToast("Please enter task title", "error");
      return;
    }

    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        dueDate: formData.dueDate || null,
      };

      if (editingId) {
        await axios.put(
          `${API}/${editingId}`,
          payload,
          { headers }
        );

        showToast("Task updated successfully");
      } else {
        await axios.post(API, payload, { headers });

        showToast("Task created successfully");
      }

      resetForm();

      setPage(1);

      await fetchStats();
      await fetchTasks();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Something went wrong",
        "error"
      );
    }
  };


  // DELETE TASK
  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await axios.delete(`${API}/${deleteId}`, {
        headers,
      });

      showToast("Task deleted successfully");

      setDeleteId(null);

      await fetchStats();

      if (tasks.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchTasks();
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to delete task",
        "error"
      );
    }
  };


  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");

    showToast("Logged out successfully");

    navigate("/login");
  };


  // STATUS COLORS
  const getStatusStyle = (taskStatus) => {
    if (taskStatus === "completed") {
      return "bg-green-500/10 text-green-400 border-green-500/30";
    }

    if (taskStatus === "in-progress") {
      return "bg-blue-500/10 text-blue-400 border-blue-500/30";
    }

    return "bg-yellow-500/10 text-yellow-400 border-yellow-500/30";
  };


  // PRIORITY COLORS
  const getPriorityStyle = (taskPriority) => {
    if (taskPriority === "high") {
      return "text-red-400";
    }

    if (taskPriority === "low") {
      return "text-green-400";
    }

    return "text-yellow-400";
  };


  const inputStyle =
    "w-full rounded-xl border border-gray-700 bg-[#151515] px-4 py-3 text-white outline-none focus:border-yellow-500";

  const buttonStyle =
    "rounded-xl bg-yellow-500 px-5 py-3 font-semibold text-black transition hover:bg-yellow-400";


  return (
    <div className="min-h-screen bg-[#080808] text-white">

      {/* TOAST */}
      {toast && (
        <div
          className={`fixed right-5 top-5 z-[100] rounded-xl border px-6 py-4 shadow-2xl ${
            toast.type === "error"
              ? "border-red-500 bg-red-950 text-red-300"
              : "border-green-500 bg-green-950 text-green-300"
          }`}
        >
          {toast.message}
        </div>
      )}


      {/* HEADER */}
      <header className="border-b border-gray-800 bg-[#101010]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">

          <div>
            <h1 className="text-3xl font-bold text-yellow-500">
              TaskFlow
            </h1>

            <p className="mt-1 text-sm text-gray-400">
              Manage your work. Achieve your goals.
            </p>
          </div>

          <div className="flex items-center gap-4">

            <div className="text-right">
              <p className="font-semibold">
                {user?.name || "User"}
              </p>

              <p className="text-sm text-gray-400">
                {user?.email || ""}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-red-500 px-4 py-2 text-red-400 transition hover:bg-red-500 hover:text-white"
            >
              Logout
            </button>

          </div>
        </div>
      </header>


      <main className="mx-auto max-w-7xl px-6 py-8">

        {/* WELCOME */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-3xl font-bold">
              Dashboard
            </h2>

            <p className="mt-2 text-gray-400">
              Welcome back, {user?.name || "User"}!
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className={buttonStyle}
          >
            + Add New Task
          </button>

        </div>


        {/* STATISTICS */}
        <section className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {[
            {
              label: "Total Tasks",
              value: stats.total,
              color: "text-yellow-400",
            },
            {
              label: "Completed",
              value: stats.completed,
              color: "text-green-400",
            },
            {
              label: "Pending",
              value: stats.pending,
              color: "text-orange-400",
            },
            {
              label: "In Progress",
              value: stats.inProgress || 0,
              color: "text-blue-400",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-800 bg-[#111111] p-6"
            >
              <p className="text-sm text-gray-400">
                {item.label}
              </p>

              <h3 className={`mt-3 text-4xl font-bold ${item.color}`}>
                {statsLoading ? "..." : item.value}
              </h3>
            </div>
          ))}

        </section>


        {/* COMPLETION PROGRESS */}
        <section className="mb-8 rounded-2xl border border-gray-800 bg-[#111111] p-6">

          <div className="mb-4 flex items-center justify-between">

            <div>
              <h3 className="text-xl font-bold">
                Task Completion Progress
              </h3>

              <p className="mt-1 text-sm text-gray-400">
                Your overall productivity
              </p>
            </div>

            <span className="text-2xl font-bold text-yellow-400">
              {stats.progress}%
            </span>

          </div>

          <div className="h-4 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full rounded-full bg-yellow-500 transition-all duration-700"
              style={{
                width: `${stats.progress}%`,
              }}
            />
          </div>

          <p className="mt-3 text-sm text-gray-400">
            {stats.completed} out of {stats.total} tasks completed
          </p>

        </section>


        {/* DASHBOARD CHARTS */}
        <section className="mb-8 rounded-2xl border border-gray-800 bg-[#111111] p-6">

          <h3 className="mb-6 text-xl font-bold">
            Task Overview
          </h3>

          <div className="space-y-6">

            {[
              {
                label: "Completed",
                value: stats.completed,
                color: "bg-green-500",
              },
              {
                label: "In Progress",
                value: stats.inProgress || 0,
                color: "bg-blue-500",
              },
              {
                label: "Pending",
                value: stats.pending,
                color: "bg-yellow-500",
              },
            ].map((item) => {
              const percentage =
                stats.total > 0
                  ? Math.round((item.value / stats.total) * 100)
                  : 0;

              return (
                <div key={item.label}>

                  <div className="mb-2 flex justify-between text-sm">

                    <span className="text-gray-300">
                      {item.label}
                    </span>

                    <span className="text-gray-400">
                      {item.value} ({percentage}%)
                    </span>

                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-gray-800">

                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-700`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />

                  </div>

                </div>
              );
            })}

          </div>

        </section>


        {/* SEARCH AND FILTERS */}
        <section className="mb-6 rounded-2xl border border-gray-800 bg-[#111111] p-5">

          <h3 className="mb-4 text-lg font-semibold">
            Search and Filter Tasks
          </h3>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

            {/* SEARCH */}
            <input
              type="text"
              placeholder="Search task title..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className={inputStyle}
            />


            {/* STATUS */}
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className={inputStyle}
            >
              <option value="">All Status</option>
              <option value="todo">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>


            {/* PRIORITY */}
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
              className={inputStyle}
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>


            {/* SORT */}
            <select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
              className={inputStyle}
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>

          </div>

          <button
            onClick={() => {
              setSearchInput("");
              setSearch("");
              setStatus("");
              setPriority("");
              setSortOrder("desc");
              setPage(1);
            }}
            className="mt-4 text-sm text-yellow-400 hover:text-yellow-300"
          >
            Clear All Filters
          </button>

        </section>


        {/* TASK LIST */}
        <section>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <h3 className="text-2xl font-bold">
              My Tasks
            </h3>

            <p className="text-sm text-gray-400">
              {totalTasks} tasks found
            </p>

          </div>


          {/* LOADING SKELETONS */}
          {loading && (
            <div className="space-y-4">

              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-gray-800 bg-[#111111] p-6"
                >
                  <div className="mb-4 h-5 w-1/3 rounded bg-gray-800" />

                  <div className="mb-4 h-4 w-2/3 rounded bg-gray-800" />

                  <div className="h-8 w-1/4 rounded bg-gray-800" />
                </div>
              ))}

            </div>
          )}


          {/* EMPTY STATE */}
          {!loading && tasks.length === 0 && (
            <div className="rounded-2xl border border-gray-800 bg-[#111111] py-16 text-center">

              <h3 className="text-xl font-semibold text-gray-300">
                No Tasks Found
              </h3>

              <p className="mt-2 text-gray-500">
                Create a new task or change your search filters.
              </p>

              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className={`mt-5 ${buttonStyle}`}
              >
                Create Your First Task
              </button>

            </div>
          )}


          {/* TASK CARDS */}
          {!loading && tasks.length > 0 && (
            <div className="space-y-4">

              {tasks.map((task) => (

                <div
                  key={task._id}
                  className="rounded-2xl border border-gray-800 bg-[#111111] p-6 transition hover:border-yellow-500/50"
                >

                  <div className="flex flex-wrap items-start justify-between gap-4">

                    <div className="flex-1">

                      <h3 className="text-xl font-bold">
                        {task.title}
                      </h3>

                      <p className="mt-2 text-gray-400">
                        {task.description || "No description provided"}
                      </p>

                    </div>


                    <div className="flex flex-wrap gap-2">

                      <span
                        className={`rounded-full border px-3 py-1 text-xs ${getStatusStyle(task.status)}`}
                      >
                        {task.status}
                      </span>

                      <span
                        className={`rounded-full border border-gray-700 px-3 py-1 text-xs ${getPriorityStyle(task.priority)}`}
                      >
                        {task.priority?.toUpperCase()}
                      </span>

                    </div>

                  </div>


                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-gray-800 pt-4">

                    <div className="text-sm text-gray-500">

                      <p>
                        Created:{" "}
                        {new Date(task.createdAt).toLocaleDateString()}
                      </p>

                      <p className="mt-1">
                        Due Date:{" "}
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString()
                          : "Not set"}
                      </p>

                    </div>


                    <div className="flex gap-3">

                      <button
                        onClick={() => handleEdit(task)}
                        className="rounded-lg border border-yellow-500 px-4 py-2 text-sm text-yellow-400 transition hover:bg-yellow-500 hover:text-black"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => setDeleteId(task._id)}
                        className="rounded-lg border border-red-500 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500 hover:text-white"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>
          )}


          {/* PAGINATION */}
          {!loading && totalTasks > 0 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">

              <button
                disabled={page === 1}
                onClick={() => setPage((previous) => previous - 1)}
                className="rounded-xl border border-gray-700 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Previous
              </button>

              <span className="text-gray-400">
                Page {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((previous) => previous + 1)}
                className="rounded-xl border border-gray-700 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next
              </button>

            </div>
          )}

        </section>

      </main>


      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">

          <div className="my-8 w-full max-w-xl rounded-2xl border border-gray-700 bg-[#111111] p-7">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-2xl font-bold text-yellow-500">
                {editingId ? "Edit Task" : "Create New Task"}
              </h2>

              <button
                onClick={resetForm}
                className="text-2xl text-gray-400 hover:text-white"
              >
                ×
              </button>

            </div>


            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Task Title *
                </label>

                <input
                  type="text"
                  placeholder="Enter task title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      title: e.target.value,
                    })
                  }
                  className={inputStyle}
                  required
                />
              </div>


              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Description
                </label>

                <textarea
                  placeholder="Enter task description"
                  rows="3"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  className={inputStyle}
                />
              </div>


              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Status
                  </label>

                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value,
                      })
                    }
                    className={inputStyle}
                  >
                    <option value="todo">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>


                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Priority
                  </label>

                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        priority: e.target.value,
                      })
                    }
                    className={inputStyle}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

              </div>


              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Due Date
                </label>

                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      dueDate: e.target.value,
                    })
                  }
                  className={inputStyle}
                />
              </div>


              <div className="flex gap-3 pt-4">

                <button
                  type="submit"
                  className={`flex-1 ${buttonStyle}`}
                >
                  {editingId ? "Update Task" : "Create Task"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 rounded-xl border border-gray-700 px-5 py-3 text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        </div>
      )}


      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4">

          <div className="w-full max-w-md rounded-2xl border border-gray-700 bg-[#151515] p-7">

            <h2 className="text-xl font-bold text-white">
              Delete Task?
            </h2>

            <p className="mt-3 text-gray-400">
              Are you sure you want to delete this task? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">

              <button
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-500"
              >
                Yes, Delete
              </button>

              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 rounded-xl border border-gray-700 px-4 py-3 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Dashboard;