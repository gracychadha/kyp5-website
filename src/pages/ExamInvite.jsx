import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import {
  Clock,
  HelpCircle,
  ShieldCheck,
  Building2,
  Lock,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  User,
  GraduationCap,
  Sparkles,
  KeyRound,
  Eye,
  EyeOff,
  AlertTriangle,
  RotateCcw
} from "lucide-react";
import publicApi from "../api/publicApi";
import studentApi from "../api/studentApi";
import { useAuth } from "../context/AuthContext";
import { extractItemData } from "../utils/dataHelper";
import toast from "react-hot-toast";

export default function ExamInvite() {
  const { accessCode } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, student, loginUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [testInfo, setTestInfo] = useState(null);
  const [error, setError] = useState(null);

  // Form states
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [agreed, setAgreed] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [quotaExceededError, setQuotaExceededError] = useState(null);

  // Quick Inline Login/Register states for unauthenticated visitors
  const [authMode, setAuthMode] = useState("login"); // "login" | "register"
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regGender, setRegGender] = useState("MALE");
  const [regDob, setRegDob] = useState("");
  const [regFatherName, setRegFatherName] = useState("");
  const [regMotherName, setRegMotherName] = useState("");
  const [regSchoolInstitute, setRegSchoolInstitute] = useState("");
  const [regCountry, setRegCountry] = useState("India");
  const [regState, setRegState] = useState("");
  const [regCity, setRegCity] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Extract URL parameters for institution referral (?ref=mohan or ?inst=...)
  const searchParams = new URLSearchParams(location.search);
  const refCode = searchParams.get("ref") || searchParams.get("inst") || null;

  // 1. Fetch test and institution details via access code & referral
  useEffect(() => {
    const fetchInviteDetails = async () => {
      if (!accessCode) {
        setError("Invalid assessment link. No access code provided.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setQuotaExceededError(null);
        const res = await publicApi.getInviteExamInfo(
          accessCode,
          refCode ? { ref: refCode } : undefined
        );
        const data = extractItemData(res);

        if (data && (data.test || data.title || data.id)) {
          const testObj = data.test || data;
          const quotaObj = data.studentQuota || testObj.studentQuota;
          const instObj = data.institution || testObj.institution;
          const qCount = testObj.questionCount ?? testObj.totalQuestions ?? 0;
          setTestInfo({
            test: {
              ...testObj,
              questionCount: qCount,
              totalQuestions: testObj.questionsToDisplay || qCount,
              questionsToDisplay: testObj.questionsToDisplay || null,
            },
            institution: instObj,
            studentQuota: quotaObj,
          });
          if (instObj?.name) {
            setRegSchoolInstitute((prev) => prev || instObj.name);
          }
          if (quotaObj?.isExceeded) {
            setQuotaExceededError(
              `The student quota for ${instObj?.name || "this institution"} has been reached (${quotaObj?.usedSeats || 0} / ${quotaObj?.seatLimit || 0} seats used). Please contact your institution administrator to allocate additional quota.`
            );
          }
        } else {
          setError("Assessment not found or this link is no longer active.");
        }
      } catch (err) {
        console.error("Error fetching invite test:", err);
        setError(
          err?.response?.data?.message ||
            "This assessment link is invalid, expired, or has been deactivated by the institution."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInviteDetails();
  }, [accessCode, location.search]);

  // Handle Quick Login
  const handleQuickLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast.error("Please enter your email and password.");
      return;
    }

    try {
      setAuthSubmitting(true);
      const res = await studentApi.login({ email: loginEmail.trim(), password: loginPassword });
      if (res && res.data) {
        loginUser(res.data.user, res.data.accessToken);
        toast.success("Logged in successfully!");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Invalid credentials. Please try again.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Handle Quick Register
  const handleQuickRegister = async (e) => {
    e.preventDefault();
    if (!regName.trim() || regName.trim().length < 2) {
      toast.error("Please enter student full name (min 2 characters).");
      return;
    }
    if (!regEmail.trim() || !regEmail.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!regFatherName.trim() || regFatherName.trim().length < 2) {
      toast.error("Father / Guardian name is required for the report.");
      return;
    }
    if (!regMotherName.trim() || regMotherName.trim().length < 2) {
      toast.error("Mother name is required for the report.");
      return;
    }
    if (!regDob) {
      toast.error("Date of birth is required for the report.");
      return;
    }
    if (regPassword.length < 6 || !/[A-Z]/.test(regPassword) || !/[0-9]/.test(regPassword)) {
      toast.error("Password must be at least 6 characters with 1 uppercase letter and 1 number.");
      return;
    }

    try {
      setAuthSubmitting(true);
      const targetRef = refCode || testInfo?.institution?.referralCode || undefined;
      const targetInstId = testInfo?.institution?.id || undefined;
      const res = await studentApi.register({
        name: regName.trim(),
        email: regEmail.trim().toLowerCase(),
        phone: regPhone ? regPhone.trim() : undefined,
        gender: regGender || "MALE",
        dateOfBirth: regDob || undefined,
        fatherName: regFatherName.trim(),
        motherName: regMotherName.trim(),
        country: regCountry ? regCountry.trim() : "India",
        state: regState ? regState.trim() : undefined,
        city: regCity ? regCity.trim() : undefined,
        address: regAddress ? regAddress.trim() : undefined,
        password: regPassword,
        schoolInstitute: regSchoolInstitute.trim() || testInfo?.institution?.name || undefined,
        teacherReferrer: targetRef,
        institutionId: targetInstId,
      });

      if (res && res.data && res.data.user && res.data.accessToken) {
        loginUser(res.data.user, res.data.accessToken);
        toast.success("Account created successfully!");
      } else {
        const loginRes = await studentApi.login({ email: regEmail.trim(), password: regPassword });
        if (loginRes && loginRes.data) {
          loginUser(loginRes.data.user, loginRes.data.accessToken);
          toast.success("Account created successfully!");
        }
      }
    } catch (err) {
      const errRes = err?.response?.data;
      if (errRes?.errors && Array.isArray(errRes.errors)) {
        const msg = errRes.errors.map((e) => e.message || e.field).join(", ");
        toast.error(msg);
      } else {
        toast.error(errRes?.message || err?.message || "Registration failed. Email may already be in use.");
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  // 2. Start Assessment Attempt
  const handleStartAssessment = async () => {
    if (!agreed) {
      toast.error("Please read and accept the examination guidelines to proceed.");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Please sign in or create an account to record your attempt.");
      return;
    }

    if (testInfo?.test?.hasPasscode && !passcode.trim()) {
      toast.error("This assessment requires a passcode provided by your institution.");
      return;
    }

    if (quotaExceededError) {
      toast.error("Cannot begin assessment: Institution student quota is full.");
      return;
    }

    if ((testInfo?.test?.questionCount ?? 0) <= 0) {
      toast.error("This assessment currently has 0 questions and cannot be started yet.");
      return;
    }

    try {
      setIsStarting(true);
      const targetRef =
        refCode ||
        testInfo?.institution?.referralCode ||
        testInfo?.institution?.id ||
        undefined;

      const res = await studentApi.startInviteExamAttempt(accessCode, {
        passcode: passcode.trim() || undefined,
        languageCode: selectedLanguage,
        ref: targetRef,
      });

      if (res && res.success === false) {
        toast.error(res.message || "Failed to start assessment.");
        return;
      }

      const data = extractItemData(res);
      const attemptId = data?.id || data?.attemptId;

      if (attemptId) {
        toast.success(
          data?.isResumed
            ? "Resuming your existing assessment session..."
            : "Assessment started! All the best."
        );
        navigate(`/test/attempt/${attemptId}`);
      } else {
        toast.error(res?.message || "Could not obtain session attempt. Please refresh and try again.");
      }
    } catch (err) {
      console.error("Failed to start invite exam:", err);
      const msg =
        err?.response?.data?.message ||
        err?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to start assessment.";
      const status = err?.response?.status || err?.status;
      if (status === 403 && msg.toLowerCase().includes("quota")) {
        setQuotaExceededError(msg);
        toast.error(msg);
      } else {
        toast.error(msg);
      }
    } finally {
      setIsStarting(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-600">Verifying secure institution link...</p>
      </div>
    );
  }

  // Error State
  if (error || !testInfo) {
    const isExpiredError = error?.toLowerCase().includes("expired");
    return (
      <div className="py-20 max-w-xl mx-auto px-4 text-center space-y-6">
        <div
          className={`w-16 h-16 rounded-3xl mx-auto flex items-center justify-center ${
            isExpiredError ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"
          }`}
        >
          {isExpiredError ? <Clock className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900">
            {isExpiredError ? "Assessment Link Expired" : "Assessment Link Unavailable"}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            {error || "The assessment link you are trying to access does not exist or has expired."}
          </p>
          {isExpiredError && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200/70 p-3 rounded-2xl max-w-md mx-auto mt-3">
              🛡️ <strong>Security Notice:</strong> To ensure assessment integrity and prevent fraudulent attempts, invitations are valid only during designated windows. Please contact your teacher or institution coordinator to receive a newly regenerated link.
            </p>
          )}
        </div>
        <div className="pt-4 flex justify-center gap-3">
          <button
            onClick={() => window.location.reload()}
            className="btn-outline flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <Link to="/" className="btn-primary">
            <span>Return to Homepage</span>
          </Link>
        </div>
      </div>
    );
  }

  const { test, institution, studentQuota } = testInfo;

  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* 1. Institution Co-Branding Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-10 shadow-xl border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-indigo-300 border border-white/10 backdrop-blur-md">
              <Building2 className="w-3.5 h-3.5" />
              <span>Institutional Private Assessment</span>
            </div>

            <div className="flex items-center gap-3">
              {institution?.logo ? (
                <img
                  src={institution.logo}
                  alt={institution.name}
                  className="w-12 h-12 rounded-2xl object-contain bg-white/10 p-1 border border-white/20"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-300 font-black text-lg">
                  {(institution?.name || "IN")[0]?.toUpperCase()}
                </div>
              )}
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white">
                  {institution?.name || "Institution Assessment"}
                </h2>
                <p className="text-xs text-indigo-200">
                  Exclusive invite link for registered students & candidates
                </p>
              </div>
            </div>
          </div>

          {/* Verification Badge */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center sm:text-right flex sm:flex-col items-center sm:items-end justify-between">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
              Access Code
            </span>
            <span className="font-mono font-bold text-sm text-indigo-300 bg-white/10 px-2.5 py-1 rounded-lg">
              {accessCode}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Quota Full Warning Banner */}
      {quotaExceededError && (
        <div className="bg-rose-50 border-2 border-rose-200 rounded-3xl p-6 sm:p-8 flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-base font-extrabold text-rose-900">
              Student Seat Quota Exceeded
            </h3>
            <p className="text-xs sm:text-sm text-rose-700 leading-relaxed">
              {quotaExceededError}
            </p>
            <p className="text-xs text-rose-600 font-medium">
              If you are the institution administrator or coordinator, please log in to the Institution Portal and purchase additional student seats from the Subscription & Billing tab.
            </p>
          </div>
        </div>
      )}

      {/* 3. Test Information Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div className="space-y-2 border-b border-slate-100 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
              {test?.category || "Psychometric Assessment"}
            </span>
            {test?.hasPasscode && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                <Lock className="w-3 h-3" />
                <span>Passcode Protected</span>
              </span>
            )}
            {test?.expiresAt && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                <Clock className="w-3 h-3 text-blue-600" />
                <span>
                  Valid Until:{" "}
                  {new Date(test.expiresAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {test?.title}
          </h1>
          {test?.description && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {test.description}
            </p>
          )}
        </div>

        {/* Test Highlights Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span>Duration</span>
            </div>
            <p className="text-lg font-black text-slate-900">{test?.duration || 45} Mins</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <HelpCircle className="w-4 h-4 text-indigo-600" />
              <span>Questions</span>
            </div>
            <p className="text-lg font-black text-slate-900">
              {test?.questionsToDisplay && test.questionsToDisplay < test.questionCount ? (
                <span>
                  {test.questionsToDisplay}{" "}
                  <span className="text-xs font-semibold text-indigo-600">
                    / {test.questionCount} pool
                  </span>
                </span>
              ) : (
                test?.questionCount || 0
              )}
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Max Attempts</span>
            </div>
            <p className="text-lg font-black text-slate-900">
              {test?.allowedAttempts || test?.maxAttemptsPerUser || 1}
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Access Fee</span>
            </div>
            <p className="text-lg font-black text-emerald-600">Sponsored</p>
          </div>
        </div>

        {/* Passcode Input if required */}
        {test?.hasPasscode && (
          <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-200 space-y-3">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-700" />
              <label className="text-xs font-extrabold text-amber-900 uppercase tracking-wider">
                Institution Passcode Required
              </label>
            </div>
            <p className="text-xs text-amber-700">
              Please enter the security passcode provided by your teacher, school, or test coordinator.
            </p>
            <div className="relative max-w-sm">
              <input
                type={showPasscode ? "text" : "password"}
                placeholder="Enter access passcode..."
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full bg-white border border-amber-300 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPasscode(!showPasscode)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {/* Language Selection */}
        {test?.testLanguages && test.testLanguages.length > 1 && (
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
              Assessment Language
            </label>
            <div className="flex flex-wrap gap-2">
              {test.testLanguages.map((tl) => {
                const code = tl.language?.code || "en";
                const name = tl.language?.name || code.toUpperCase();
                const isSelected = selectedLanguage === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedLanguage(code)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                      isSelected
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Instructions Checklist */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
            Important Candidate Instructions
          </h4>
          <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 font-bold">•</span>
              <span>This assessment is timed. Once started, the timer runs continuously.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 font-bold">•</span>
              <span>Answer each question instinctively based on your genuine preferences and strengths. There are no right or wrong answers in psychometric profiling.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 font-bold">•</span>
              <span>Do not switch browser tabs or minimize your window during the exam session to avoid anti-cheat warnings.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-indigo-600 font-bold">•</span>
              <span>Your responses are automatically saved in real time. You can review and change your selected options before clicking the final submit button.</span>
            </li>
          </ul>

          <label className="flex items-start gap-3 pt-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
            />
            <span className="text-xs font-semibold text-slate-800">
              I have read and agree to follow all the instructions and examination guidelines.
            </span>
          </label>
        </div>
      </div>

      {/* 4. Student Authentication / Start Action */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        {(test?.questionCount ?? 0) <= 0 && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-800 text-xs sm:text-sm font-medium">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              This assessment currently has <strong>0 questions</strong> and cannot be started yet. Please check back later or contact your institution coordinator.
            </span>
          </div>
        )}
        {isAuthenticated ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black">
                <User className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Logged in candidate:</p>
                <h4 className="text-sm font-extrabold text-slate-900">{student?.name || "Student"}</h4>
                <p className="text-xs text-slate-600">{student?.email}</p>
              </div>
            </div>

            <button
              onClick={handleStartAssessment}
              disabled={isStarting || !agreed || Boolean(quotaExceededError) || (test?.questionCount ?? 0) <= 0}
              className="btn-primary py-3.5 px-8 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20"
            >
              {isStarting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Starting Assessment...</span>
                </>
              ) : (
                <>
                  <span>Begin Assessment</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Candidate Verification
                </h3>
                <p className="text-xs text-slate-500">
                  Please sign in or register with complete details for your report under {institution?.name || "your institution"}.
                </p>
              </div>

              <div className="flex self-start sm:self-auto rounded-xl bg-slate-100 p-1 text-xs font-bold shrink-0">
                <button
                  type="button"
                  onClick={() => setAuthMode("login")}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    authMode === "login" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode("register")}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    authMode === "register" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600"
                  }`}
                >
                  New Student
                </button>
              </div>
            </div>

            {authMode === "login" ? (
              <form onSubmit={handleQuickLogin} className="space-y-4 max-w-md">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Student Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="student@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <Link
                    to="/login"
                    state={{ returnUrl: `/exam/invite/${accessCode}` }}
                    className="text-xs font-bold text-indigo-600 hover:underline"
                  >
                    Open Full Login Page →
                  </Link>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="btn-primary py-2.5 px-6 text-xs font-bold"
                  >
                    {authSubmitting ? "Signing in..." : "Sign In & Continue"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleQuickRegister} className="space-y-4 max-w-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Candidate Name"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="student@example.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Gender *</label>
                    <select
                      value={regGender}
                      onChange={(e) => setRegGender(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth *</label>
                    <input
                      type="date"
                      required
                      value={regDob}
                      onChange={(e) => setRegDob(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Father / Guardian Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Father's full name"
                      value={regFatherName}
                      onChange={(e) => setRegFatherName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Mother Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Mother's full name"
                      value={regMotherName}
                      onChange={(e) => setRegMotherName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">School / Institute Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Delhi Public School"
                      value={regSchoolInstitute}
                      onChange={(e) => setRegSchoolInstitute(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
                    <input
                      type="text"
                      placeholder="e.g. India"
                      value={regCountry}
                      onChange={(e) => setRegCountry(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                    <input
                      type="text"
                      placeholder="e.g. Punjab / Delhi"
                      value={regState}
                      onChange={(e) => setRegState(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      placeholder="e.g. Ludhiana / Noida"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Address</label>
                    <input
                      type="text"
                      placeholder="House / Street / Locality"
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Create Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="Min 6 chars, 1 uppercase, 1 number"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <Link
                    to={refCode || institution?.referralCode ? `/register?ref=${encodeURIComponent(refCode || institution?.referralCode)}` : "/register"}
                    state={{ returnUrl: `/exam/invite/${accessCode}` }}
                    className="text-xs font-bold text-indigo-600 hover:underline text-center sm:text-left"
                  >
                    Open Full Register Page →
                  </Link>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="btn-primary py-2.5 px-6 text-xs font-bold w-full sm:w-auto"
                  >
                    {authSubmitting ? "Creating Account..." : "Register & Continue"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
