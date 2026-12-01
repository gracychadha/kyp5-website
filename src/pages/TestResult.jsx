import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  CheckCircle,
  FileText,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import studentApi from "../api/studentApi";
import confetti from "canvas-confetti";

export default function TestResult() {
  const { attemptId } = useParams();
  const [resultData, setResultData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fire celebration confetti upon landing
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });

    const fetchResult = async () => {
      try {
        setLoading(true);
        const res = await studentApi.getResultById(attemptId);
        if (res && res.data) {
          setResultData(res.data);
        }
      } catch (err) {
        console.warn("Could not fetch completion status", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [attemptId]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-500">Submitting your assessment...</p>
      </div>
    );
  }

  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 rounded-3xl p-8 sm:p-12 text-white shadow-2xl space-y-4 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Assessment Completed Successfully</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Thank You for Completing Your Assessment
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {resultData?.test?.title || "Psychometric Assessment"} — Completed on{" "}
            {new Date(resultData?.endTime || Date.now()).toLocaleDateString("en-IN", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex flex-col items-center sm:items-end gap-2.5 text-center sm:text-right shrink-0">
          <Link
            to="/student/dashboard"
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15 text-xs font-semibold text-white transition-colors"
          >
            <span>Back to Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Official Report Institutional Notice */}
      <div className="card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 border-indigo-100 bg-indigo-50/40">
        <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
          <FileText className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-indigo-700">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Result & Report Policy</span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900">
            Official Report is available via your Counselor / Admin
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your responses have been securely recorded. Detailed psychometric scores, career archetypes, and personalized recommendations are reviewed and shared directly by your institution administrator or certified counselor.
          </p>
        </div>
      </div>

      {/* Next Steps CTA */}
      <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="font-extrabold text-base text-slate-900">
            Need Expert Help Interpreting Your Results?
          </h4>
          <p className="text-xs text-slate-600">
            Book a one-on-one session with our senior psychologists to finalize your school stream or college degree.
          </p>
        </div>
        <Link
          to="/services"
          className="btn-primary text-xs shrink-0"
        >
          <span>Book Counselor Session</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
