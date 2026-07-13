import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  User,
  Stethoscope,
  ShieldCheck,
  Award,
  Star,
  Clock,
} from "lucide-react";
import api from "../services/api";

import HeroDoctor from "../assets/images/hero-doctor.png";

// Backend base URL - move to .env (VITE_API_URL) for production
const API_BASE_URL = import.meta.env.VITE_API_URL;

// Safely builds the full image URL regardless of how the backend
// stored/returned the path (full URL, "/uploads/x.png", "uploads/x.png")
const getImageUrl = (imagePath) => {
  if (!imagePath) return null;

  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

const quickFilters = [
  "Cardiology",
  "Dermatology",
  "Neurology",
  "ENT",
  "Orthopedic",
  "Gynecology",
];

const Doctors = () => {
  const [searchParams] = useSearchParams();

  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [filterDept, setFilterDept] = useState(
    searchParams.get("department") || ""
  );

  const [filterExp, setFilterExp] = useState("");

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [filterDept, filterExp]);

  const fetchDepartments = async () => {
    try {
      const res = await api.get("/departments");
      setDepartments(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchDoctors = async (overrides = {}) => {
    setLoading(true);

    const currentSearch = overrides.search !== undefined ? overrides.search : search;
    const currentDept = overrides.dept !== undefined ? overrides.dept : filterDept;
    const currentExp = overrides.exp !== undefined ? overrides.exp : filterExp;

    try {
      const params = {};

      if (currentSearch) params.search = currentSearch;

      if (currentDept) params.departmentName = currentDept;

      if (currentExp) params.experience = currentExp;

      const res = await api.get("/doctors", {
        params,
      });

      setDoctors(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  return (
    <div className="relative min-h-screen overflow-hidden">

      {/* Motion keyframes for this page */}
      <style>{`
        @keyframes floatSlow {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(20px, -30px) scale(1.05); }
        }
        @keyframes floatSlower {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-25px, 25px) scale(1.08); }
        }
        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes gentleBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .blob-a { animation: floatSlow 9s ease-in-out infinite; }
        .blob-b { animation: floatSlower 11s ease-in-out infinite; }
        .bob { animation: gentleBob 4s ease-in-out infinite; }
        .fade-up { animation: fadeUp 0.6s ease both; }
        .shine-btn { position: relative; overflow: hidden; }
        .shine-btn::after {
          content: '';
          position: absolute;
          top: 0; left: 0;
          width: 40%; height: 100%;
          background: linear-gradient(120deg, transparent, rgba(255,255,255,0.55), transparent);
          transform: translateX(-120%) skewX(-15deg);
        }
        .shine-btn:hover::after { animation: shine 0.9s ease forwards; }
        @keyframes shine {
          0% { transform: translateX(-120%) skewX(-15deg); }
          100% { transform: translateX(220%) skewX(-15deg); }
        }
        .doc-card { transition: transform 0.4s ease, box-shadow 0.4s ease; }
      `}</style>

      {/* Background */}

      <div className="absolute inset-0 bg-gradient-to-br from-sky-100 via-cyan-50 to-green-100"></div>

      <div className="blob-a absolute -top-40 -left-40 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] rounded-full bg-sky-300/30 blur-[110px] sm:blur-[130px]"></div>

      <div className="blob-b absolute right-0 top-60 w-[280px] h-[280px] sm:w-[450px] sm:h-[450px] rounded-full bg-green-300/30 blur-[100px] sm:blur-[120px]"></div>

      <div className="blob-a absolute left-1/2 bottom-0 w-[240px] h-[240px] sm:w-[400px] sm:h-[400px] rounded-full bg-cyan-300/30 blur-[110px] sm:blur-[130px]"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">

        {/* HERO */}

        <section className="overflow-hidden rounded-[28px] sm:rounded-[40px] bg-gradient-to-r from-sky-100 via-cyan-50 to-green-100 shadow-xl mb-8 sm:mb-12 relative">

          <div className="grid lg:grid-cols-2 items-center">

            {/* LEFT */}

            <div className="p-6 sm:p-10 lg:p-12 fade-up">

              <span className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white shadow text-sky-600 text-xs sm:text-sm font-semibold">

                <ShieldCheck size={16} className="animate-pulse" />

                Trusted Healthcare Platform

              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-800 mt-5 sm:mt-6 leading-tight">

                Find the

                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-emerald-500">

                  {" "}
                  Best Doctors

                </span>

                <br />

                Near You

              </h1>

              <p className="text-gray-600 text-base sm:text-lg mt-4 sm:mt-5 leading-7 sm:leading-8 max-w-md">

                Search experienced specialists, compare profiles,

                and instantly book appointments with trusted

                healthcare professionals.

              </p>

              <div className="flex gap-3 sm:gap-4 mt-6 sm:mt-8 flex-wrap">

                <div className="bg-white rounded-2xl px-5 sm:px-6 py-3 sm:py-4 shadow-md hover:-translate-y-1 hover:shadow-lg transition-transform duration-300">

                  <h3 className="text-2xl sm:text-3xl font-bold text-sky-600">

                    {doctors.length > 0 ? doctors.length : "500"}+

                  </h3>

                  <p className="text-xs sm:text-sm text-gray-500">

                    Expert Doctors

                  </p>

                </div>

                <div className="bg-white rounded-2xl px-5 sm:px-6 py-3 sm:py-4 shadow-md hover:-translate-y-1 hover:shadow-lg transition-transform duration-300">

                  <h3 className="text-2xl sm:text-3xl font-bold text-green-600">

                    15K+

                  </h3>

                  <p className="text-xs sm:text-sm text-gray-500">

                    Happy Patients

                  </p>

                </div>

                <div className="bg-white rounded-2xl px-5 sm:px-6 py-3 sm:py-4 shadow-md hover:-translate-y-1 hover:shadow-lg transition-transform duration-300">

                  <h3 className="text-2xl sm:text-3xl font-bold text-yellow-500">

                    4.9★

                  </h3>

                  <p className="text-xs sm:text-sm text-gray-500">

                    Average Rating

                  </p>

                </div>

              </div>

            </div>

            {/* RIGHT */}

            <div className="relative flex justify-center px-6 pb-8 lg:pb-0">

              <img
                src={HeroDoctor}
                alt="Doctor"
                className="w-full max-w-[280px] sm:max-w-md lg:max-w-lg object-contain"
              />

              <div className="bob absolute top-4 left-2 sm:top-16 sm:left-8 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg px-4 sm:px-5 py-2.5 sm:py-3">

                <div className="flex items-center gap-3">

                  <Award className="text-yellow-500" size={20} />

                  <div>

                    <h4 className="font-bold text-xs sm:text-base">

                      Best Specialists

                    </h4>

                    <p className="text-[10px] sm:text-xs text-gray-500">

                      Verified Doctors

                    </p>

                  </div>

                </div>

              </div>


            </div>

          </div>

        </section>

        {/* SEARCH CARD */}

        <form
          onSubmit={handleSearch}
          className="bg-white/80 backdrop-blur-xl border border-white shadow-xl rounded-[24px] sm:rounded-[30px] p-4 sm:p-6 mb-8 sm:mb-10"
        >

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Search */}

            <div className="relative sm:col-span-2">
              <Search
                size={18}
                className="absolute left-5 top-1/2 -translate-y-1/2 text-sky-500"
              />

              <input
                type="text"
                placeholder="Search doctor by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-12 sm:h-14 rounded-2xl border border-sky-100 bg-white pl-14 pr-5 outline-none focus:ring-2 focus:ring-sky-300 transition"
              />
            </div>

            {/* Department */}

            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="h-12 sm:h-14 rounded-2xl border border-sky-100 px-5 outline-none focus:ring-2 focus:ring-sky-300 bg-white"
            >
              <option value="">All Departments</option>

              {departments.map((dept) => (
                <option key={dept._id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>

            {/* Experience */}

            <select
              value={filterExp}
              onChange={(e) => setFilterExp(e.target.value)}
              className="h-12 sm:h-14 rounded-2xl border border-sky-100 px-5 outline-none focus:ring-2 focus:ring-sky-300 bg-white"
            >
              <option value="">Experience</option>

              <option value="5">5+ Years</option>

              <option value="10">10+ Years</option>

              <option value="15">15+ Years</option>
            </select>

          </div>

          <div className="flex flex-col lg:flex-row lg:flex-wrap justify-between items-stretch lg:items-center gap-4 mt-6">

            <div className="flex flex-wrap gap-2 sm:gap-3 overflow-x-auto pb-1 -mx-1 px-1 sm:mx-0 sm:px-0">

              {quickFilters.map((item) => (

                <button
                  type="button"
                  key={item}
                  onClick={() => setFilterDept((prev) => (prev === item ? "" : item))}
                  className={`shrink-0 px-4 sm:px-5 py-2 rounded-full transition font-medium text-xs sm:text-sm ${
                    filterDept === item
                      ? "bg-sky-500 text-white shadow-md"
                      : "bg-sky-50 hover:bg-sky-500 hover:text-white"
                  }`}
                >

                  {item}

                </button>

              ))}

            </div>

            <button
              type="submit"
              className="shine-btn flex items-center justify-center gap-3 px-8 h-12 sm:h-14 rounded-2xl bg-gradient-to-r from-sky-500 to-green-500 text-white font-semibold shadow-lg hover:scale-[1.02] transition-transform"
            >

              <SlidersHorizontal size={20} />

              Search Doctors

            </button>

          </div>

        </form>

        {/* Heading */}

        <div className="flex justify-between items-center mb-6 sm:mb-8">

          <div>

            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">

              Available Doctors

            </h2>

            <p className="text-sm sm:text-base text-gray-500">

              {doctors.length} Specialists Available

            </p>

          </div>

        </div>

        {/* Loading */}

        {loading ? (

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">

            {[1, 2, 3, 4, 5, 6].map((i) => (

              <div
                key={i}
                className="rounded-3xl bg-white p-6 shadow animate-pulse h-[380px] sm:h-[420px]"
              >

              </div>

            ))}

          </div>

        ) : doctors.length === 0 ? (

          <div className="bg-white rounded-3xl shadow-lg p-10 sm:p-16 text-center">

            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-sky-100 flex items-center justify-center mx-auto">

              <User size={42} className="text-sky-500" />

            </div>

            <h3 className="text-xl sm:text-2xl font-bold mt-6">

              No Doctors Found

            </h3>

            <p className="text-gray-500 mt-2 text-sm sm:text-base">

              Try changing your filters or search keywords.

            </p>

            <button

              onClick={() => {
                setSearch("")
                setFilterDept("")
                setFilterExp("")
                fetchDoctors({ search: "", dept: "", exp: "" })
              }}

              className="mt-6 px-6 py-3 rounded-xl bg-sky-500 text-white hover:bg-sky-600 transition-colors"

            >

              Clear Filters

            </button>

          </div>

        ) : (

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8">

            {doctors.map((doc, i) => (

              <div

                key={doc._id}

                style={{ animationDelay: `${i * 0.08}s` }}

                className="doc-card fade-up group bg-white rounded-[24px] sm:rounded-[30px] overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 sm:hover:-translate-y-3"

              >

                {/* IMAGE */}

                <div className="relative h-56 sm:h-72 bg-gradient-to-br from-sky-100 via-white to-green-100 overflow-hidden">

                  {doc.image && !doc._imgError ? (

                    <img

                      src={getImageUrl(doc.image)}

                      alt={doc.name}

                      loading="lazy"

                      className="w-full h-full object-cover object-top group-hover:scale-110 transition duration-700"

                      onError={(e) => {
                        console.log('Doctor card image failed to load:', getImageUrl(doc.image))
                        e.target.style.display = 'none'
                        e.target.nextSibling.style.display = 'flex'
                      }}

                    />

                  ) : null}

                  <div
                    className="w-full h-full flex-col items-center justify-center"
                    style={{ display: doc.image ? 'none' : 'flex' }}
                  >

                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-r from-sky-500 to-green-500 flex items-center justify-center shadow-xl">

                      <User
                        size={50}
                        className="text-white"
                      />

                    </div>

                    <p className="mt-4 text-gray-400 text-sm">

                      Doctor Photo

                    </p>

                  </div>

                  <div className="absolute top-4 sm:top-5 left-4 sm:left-5">

                    <span className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-green-500 text-white text-[11px] sm:text-xs font-semibold shadow">

                      Available Today

                    </span>

                  </div>

                  <div className="absolute top-4 sm:top-5 right-4 sm:right-5 flex items-center gap-1 bg-white/95 backdrop-blur-sm text-amber-600 text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-full shadow">
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    {doc.rating || "4.8"}
                  </div>

                </div>

                {/* BODY */}

                <div className="p-5 sm:p-6 flex flex-col flex-1">

                  <h3 className="text-xl sm:text-2xl font-bold text-slate-800">

                    {doc.name}

                  </h3>

                  <p className="text-sky-600 font-semibold mt-1 text-sm sm:text-base">

                    {doc.specialization}

                  </p>

                  <p className="text-gray-500 mt-1 text-sm">

                    {doc.department?.name}

                  </p>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-5 sm:mt-6">{/* Experience */}

                    <div className="rounded-2xl bg-sky-50 p-3 sm:p-4">

                      <p className="text-[11px] sm:text-xs text-gray-500 flex items-center gap-1">
                        <Clock size={11} />
                        Experience

                      </p>

                      <p className="text-base sm:text-lg font-bold text-sky-600">

                        {doc.experience} Years

                      </p>

                    </div>

                    {/* Fee */}

                    <div className="rounded-2xl bg-green-50 p-3 sm:p-4">

                      <p className="text-[11px] sm:text-xs text-gray-500">

                        Consultation Fee

                      </p>

                      <p className="text-base sm:text-lg font-bold text-green-600">

                        PKR {doc.fee}

                      </p>

                    </div>

                  </div>

                  {/* About */}

                  {doc.about && (

                    <p className="text-xs sm:text-sm text-gray-500 leading-6 mt-5 sm:mt-6 line-clamp-3">

                      {doc.about}

                    </p>

                  )}

                  {/* Buttons */}

                  <div className="flex gap-3 mt-6 sm:mt-8">

                    <Link

                      to={`/doctors/${doc._id}`}

                      className="flex-1 h-11 sm:h-12 rounded-2xl border-2 border-sky-500 text-sky-600 font-semibold flex items-center justify-center hover:bg-sky-500 hover:text-white transition text-sm sm:text-base"

                    >

                      View Profile

                    </Link>

                    <Link

                      to={`/doctors/${doc._id}`}

                      className="shine-btn flex-1 h-11 sm:h-12 rounded-2xl bg-gradient-to-r from-sky-500 to-green-500 text-white font-semibold flex items-center justify-center hover:shadow-xl hover:scale-[1.02] transition text-sm sm:text-base"

                    >

                      Book Now

                    </Link>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>

  )

}

export default Doctors