import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  Sparkles,
  ArrowRight,
  LogOut,
  HelpCircle,
  Video,
  Calendar,
  CalendarCheck,
  CreditCard,
  ShieldCheck,
  Zap,
  UserCheck,
  FileText,
  XCircle,
  PlusCircle,
  Layers,
  Award
} from "lucide-react";
import studentApi from "../api/studentApi";
import { useAuth } from "../context/AuthContext";
import { extractListData, extractItemData } from "../utils/dataHelper";
import toast from "react-hot-toast";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [student, setStudent] = useState(null);
  const [availableTests, setAvailableTests] = useState([]);
  const [results, setResults] = useState([]);
  const [packageInfo, setPackageInfo] = useState(null);
  const [counselingRequests, setCounselingRequests] = useState([]);
  const [counselingTopic, setCounselingTopic] = useState("");
  const [counselingNotes, setCounselingNotes] = useState("");
  const [counselingDate, setCounselingDate] = useState("");
  const [bookingCounseling, setBookingCounseling] = useState(false);
  const [loading, setLoading] = useState(true);

  const logoutUser = () => {
    logout();
    navigate("/login");
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch Me, tests, results, & individual packages
      const [meRes, testsRes, resultsRes, pkgRes] = await Promise.allSettled([
        studentApi.getMe(),
        studentApi.getAvailableTests(),
        studentApi.getMyResults(),
        studentApi.getMyPackages(),
      ]);

      if (meRes.status === "fulfilled") {
        setStudent(extractItemData(meRes.value));
      } else if (user) {
        setStudent(user);
      }

      if (testsRes.status === "fulfilled") {
        setAvailableTests(extractListData(testsRes.value));
      }

      if (resultsRes.status === "fulfilled") {
        setResults(extractListData(resultsRes.value));
      }

      if (pkgRes.status === "fulfilled") {
        const pkgData = extractItemData(pkgRes.value);
        setPackageInfo(pkgData?.activePackage || null);
        setCounselingRequests(pkgData?.counselingRequests || []);
      }
    } catch (err) {
      console.warn("Failed to load student dashboard", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Student Welcome Header Card */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center justify-center font-black text-2xl shrink-0">
            {student?.name?.charAt(0) || "S"}
          </div>
          <div>
            <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
              Student Workspace
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{student?.name || "Student"}</h1>
            <p className="text-xs text-slate-300 mt-1">
              {student?.email} {student?.schoolInstitute ? `• ${student?.schoolInstitute}` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/tests"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/30"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Take Assessment</span>
          </Link>
          <button
            onClick={logoutUser}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-300 border border-white/10 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Available Assessments Count */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Available Assessments
            </span>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              {availableTests.length}{" "}
              <span className="text-xs font-normal text-slate-500">Tests</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {availableTests.length > 0
                ? "Ready to start or resume"
                : "No tests available right now"}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        {/* Completed Tests & Reports Count */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Completed Assessments
            </span>
            <div className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">
              {results.length}{" "}
              <span className="text-xs font-normal text-slate-500">Generated</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {results.length > 0 ? "Report available via Counselor / Admin" : "Take your first assessment"}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <FileCheck2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Active Individual Package & Counseling Section */}
      <div className="card p-6 border border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-white space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>My Individual Package</span>
            </div>
            {packageInfo ? (
              <>
                <h3 className="text-lg font-black text-slate-900">
                  {packageInfo.package?.name || "Active Package"}
                </h3>
                <p className="text-xs text-slate-600">
                  Tests Remaining:{" "}
                  <strong className="text-indigo-700">
                    {packageInfo.totalTests === -1
                      ? "Unlimited"
                      : `${Math.max(0, packageInfo.totalTests - packageInfo.usedTests)} of ${packageInfo.totalTests}`}
                  </strong>{" "}
                  • Counseling:{" "}
                  <strong className={packageInfo.includesCounseling ? "text-emerald-700" : "text-slate-500"}>
                    {packageInfo.includesCounseling
                      ? `${Math.max(0, packageInfo.counselingSessions - packageInfo.usedCounseling)} of ${packageInfo.counselingSessions} sessions left`
                      : "Not included (Upgrade to unlock)"}
                  </strong>{" "}
                  • Valid until {new Date(packageInfo.expiresAt).toLocaleDateString()}
                </p>
              </>
            ) : (
              <>
                <h3 className="text-base font-bold text-slate-900">No Active Package</h3>
                <p className="text-xs text-slate-600">
                  Save more with multi-test bundles (2+ tests) and unlock 1-on-1 career counseling in upgraded packages.
                </p>
              </>
            )}
          </div>
          <Link
            to="/pricing"
            className="btn-primary text-xs px-5 py-2.5 shrink-0 inline-flex items-center gap-1.5"
          >
            <span>{packageInfo ? "Upgrade Package" : "Explore Packages"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {packageInfo?.includesCounseling &&
          packageInfo.usedCounseling < packageInfo.counselingSessions && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!counselingTopic.trim()) {
                  toast.error("Please enter a counseling topic");
                  return;
                }
                try {
                  setBookingCounseling(true);
                  await studentApi.requestCounseling({
                    preferredTopic: counselingTopic.trim(),
                    notes: counselingNotes.trim() || undefined,
                    preferredDate: counselingDate || undefined,
                  });
                  toast.success("Counseling session requested!");
                  setCounselingTopic("");
                  setCounselingNotes("");
                  setCounselingDate("");
                  fetchDashboardData();
                } catch (err) {
                  toast.error(err?.response?.data?.message || err.message || "Failed to request counseling");
                } finally {
                  setBookingCounseling(false);
                }
              }}
              className="pt-4 border-t border-indigo-100 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Counseling Topic *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Stream selection / Career path"
                  value={counselingTopic}
                  onChange={(e) => setCounselingTopic(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={counselingDate}
                  onChange={(e) => setCounselingDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  placeholder="Any specific questions..."
                  value={counselingNotes}
                  onChange={(e) => setCounselingNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={bookingCounseling}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer disabled:opacity-60"
              >
                {bookingCounseling ? "Booking..." : "Book 1-on-1 Counseling"}
              </button>
            </form>
          )}

        {counselingRequests.length > 0 && (
          <div className="pt-3 border-t border-indigo-100 space-y-2">
            <p className="text-xs font-bold text-slate-700">Your Counseling Requests</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {counselingRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-3 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">{req.preferredTopic}</div>
                    {req.adminRemarks && (
                      <div className="text-slate-600 mt-0.5">{req.adminRemarks}</div>
                    )}
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 shrink-0">
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Grid: Assessments and Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Available Assessments */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              <span>Available Assessments</span>
            </h2>
            <Link to="/tests" className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="min-h-[150px] flex items-center justify-center">
              <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : availableTests.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-xs text-slate-500 font-semibold">
                No new tests currently assigned. Browse our full assessment catalog.
              </p>
              <Link to="/tests" className="btn-primary text-xs mt-4">
                Explore Catalog
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {availableTests.map((t) => (
                <div
                  key={t.id}
                  className="card p-5 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900">{t.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1 text-indigo-600 font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        {t.duration || 45} mins
                      </span>
                      <span className="flex items-center gap-1 text-amber-600 font-semibold">
                        <HelpCircle className="w-3.5 h-3.5" />
                        {t.questionCount ?? t.totalQuestions ?? t._count?.questions ?? 0} Questions
                      </span>
                      <span className="font-bold bg-slate-100 px-2 py-0.5 rounded-md">
                        {t.isFree || (t.price || 0) === 0 ? (
                          <span className="text-emerald-600">FREE</span>
                        ) : t.studentStatus?.hasAccess ? (
                          <span className="text-emerald-600">UNLOCKED</span>
                        ) : (
                          <span className="text-indigo-600">₹{t.price}</span>
                        )}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/test/${t.id}/instructions`}
                    className="btn-primary text-xs px-4 py-2 shrink-0"
                  >
                    <span>
                      {t.isFree || (t.price || 0) === 0 || t.studentStatus?.hasAccess
                        ? "Take Test"
                        : `Unlock for ₹${t.price}`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Completed Tests & Reports */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-600" />
              <span>Completed Assessments</span>
            </h2>
          </div>

          {loading ? (
            <div className="min-h-[150px] flex items-center justify-center">
              <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : results.length === 0 ? (
            <div className="card p-8 text-center space-y-3">
              <FileCheck2 className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 font-semibold">
                You haven't completed any assessments yet.
              </p>
              <Link
                to="/tests"
                className="inline-block text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                Start an assessment now →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((r) => (
                <div
                  key={r.id || r.attemptId}
                  className="card p-5 hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {r.test?.title || r.testTitle || "Psychometric Assessment"}
                      </h4>
                      <div className="text-[11px] text-slate-400">
                        Attempted on: {new Date(r.createdAt || r.endTime || Date.now()).toLocaleDateString()}
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full shrink-0 border border-emerald-100">
                      Completed
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      Official Report is available via your Counselor / Admin
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
