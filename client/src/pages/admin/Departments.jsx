import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import api from "../../services/api";

import {
  LayoutDashboard,
  ListOrdered,
  Stethoscope,
  Users,
  Calendar,
  Building2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

const adminLinks = [
  { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/queue", icon: ListOrdered, label: "Queue" },
  { to: "/admin/doctors", icon: Stethoscope, label: "Doctors" },
  { to: "/admin/patients", icon: Users, label: "Patients" },
  { to: "/admin/appointments", icon: Calendar, label: "Appointments" },
  { to: "/admin/departments", icon: Building2, label: "Departments" },
];

const colors = [
  "bg-cyan-100 text-cyan-600",
  "bg-emerald-100 text-emerald-600",
  "bg-violet-100 text-violet-600",
  "bg-orange-100 text-orange-600",
  "bg-pink-100 text-pink-600",
  "bg-indigo-100 text-indigo-600",
];

export default function AdminDepartments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);

      const res = await api.get("/departments");

      setDepartments(res.data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      await api.post("/departments", form);

      setForm({
        name: "",
        description: "",
      });

      setShowForm(false);

      fetchDepartments();
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteDepartment = async (id) => {
    if (!window.confirm("Delete this department?")) return;

    try {
      await api.delete(`/departments/${id}`);

      fetchDepartments();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <DashboardLayout links={adminLinks}>
      <div className="min-h-screen bg-slate-50 p-8">

        {/* Header */}

        <div className="rounded-3xl bg-gradient-to-r from-cyan-500 to-emerald-500 p-8 text-white shadow-xl mb-8">

          <div className="flex items-center justify-between">

            <div>

              <p className="uppercase tracking-[4px] text-cyan-100 text-xs font-semibold">
                CareLink Admin
              </p>

              <h1 className="text-3xl font-bold mt-2">
                Department Management
              </h1>

              <p className="text-cyan-50 mt-2 text-sm">
                Create, manage and organize hospital departments.
              </p>

            </div>

            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-white text-cyan-600 px-6 py-3 rounded-xl font-semibold hover:scale-105 transition flex items-center gap-2"
            >
              <Plus size={18} />

              {showForm ? "Close" : "Add Department"}
            </button>

          </div>

        </div>

        {/* Stats */}

        <div className="grid md:grid-cols-3 gap-5 mb-8">

          <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">

            <p className="text-sm text-gray-500">
              Total Departments
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {departments.length}
            </h2>

          </div>

          <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">

            <p className="text-sm text-gray-500">
              Status
            </p>

            <h2 className="text-3xl font-bold text-green-600 mt-2">
              Active
            </h2>

          </div>

          <div className="bg-white rounded-2xl shadow border border-slate-100 p-6 flex justify-between items-center">

            <div>

              <p className="text-sm text-gray-500">
                Refresh Data
              </p>

              <button
                onClick={fetchDepartments}
                className="flex items-center gap-2 mt-2 text-cyan-600 font-semibold"
              >
                <RefreshCw size={18} />
                Refresh
              </button>

            </div>

          </div>

        </div>
                {/* ================= ADD FORM ================= */}

        {showForm && (

          <div className="bg-white rounded-2xl shadow border border-slate-100 p-6 mb-8">

            <h2 className="text-xl font-bold text-slate-800 mb-5">
              Add New Department
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>

                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Department Name
                </label>

                <input
                  type="text"
                  required
                  value={form.name}
                  placeholder="Cardiology"
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500"
                />

              </div>

              <div>

                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Description
                </label>

                <textarea
                  rows={4}
                  value={form.description}
                  placeholder="Department description..."
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 resize-none outline-none focus:ring-2 focus:ring-cyan-500"
                />

              </div>

              <div className="flex gap-3">

                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-60"
                >
                  {submitting ? "Creating..." : "Create Department"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="border border-gray-200 px-6 py-3 rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        )}

        {/* ================= LOADING ================= */}

        {loading && (

          <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-5">

            {[...Array(6)].map((_, i) => (

              <div
                key={i}
                className="h-44 bg-white rounded-2xl animate-pulse border border-gray-100"
              />

            ))}

          </div>

        )}

        {/* ================= EMPTY ================= */}

        {!loading && departments.length === 0 && (

          <div className="bg-white rounded-2xl border border-dashed border-cyan-200 p-16 text-center">

            <Building2
              size={50}
              className="mx-auto text-cyan-500"
            />

            <h2 className="text-2xl font-bold mt-4">
              No Departments Found
            </h2>

            <p className="text-gray-500 mt-2">
              Click "Add Department" to create your first department.
            </p>

          </div>

        )}

        {/* ================= DEPARTMENT GRID ================= */}

        {!loading && departments.length > 0 && (

          <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-5">

            {departments.map((dept, index) => (

              <div
                key={dept._id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition p-5"
              >

                <div className="flex justify-between">

                  <div className="flex gap-4">

                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center ${colors[index % colors.length]}`}
                    >
                      <Building2 size={24} />
                    </div>

                    <div>

                      <h3 className="font-bold text-lg text-slate-800">
                        {dept.name}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1 line-clamp-3">
                        {dept.description || "No description available."}
                      </p>

                    </div>

                  </div>

                  <button
                    onClick={() => deleteDepartment(dept._id)}
                    className="w-10 h-10 rounded-lg bg-red-50 hover:bg-red-500 transition flex items-center justify-center"
                  >
                    <Trash2
                      size={18}
                      className="text-red-500 hover:text-white"
                    />
                  </button>

                </div>

                <div className="border-t mt-5 pt-4 flex justify-between">

                  <div>

                    <p className="text-xs text-gray-400">
                      Status
                    </p>

                    <p className="text-green-600 font-semibold">
                      Active
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-400">
                      Department ID
                    </p>

                    <p className="text-sm font-medium text-gray-700">
                      #{dept._id.slice(-5)}
                    </p>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </DashboardLayout>

  )
}