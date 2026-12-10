import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Sparkles,
  CheckCircle2,
  Mail,
  Lock,
  User,
  Phone,
  School,
  Building,
  ArrowRight,
  ShieldCheck,
  Calendar,
  MapPin,
  Users,
  AlertCircle,
  Eye,
  EyeOff
} from "lucide-react";
import toast from "react-hot-toast";
import { studentApi } from "../api/studentApi";
import { publicApi } from "../api/publicApi";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/common/Modal";

export default function Register() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const refCodeFromUrl = searchParams.get("ref") || searchParams.get("referral") || "";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    dateOfBirth: "",
    gender: "MALE", // MALE | FEMALE | OTHER
    fatherName: "",
    motherName: "",
    country: "India",
    state: "",
    city: "",
    address: "",
    schoolInstitute: "",
    teacherReferrer: refCodeFromUrl.toUpperCase(),
  });

  const [verifiedInstitution, setVerifiedInstitution] = useState(null);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Auto-verify referral code if provided in URL
  useEffect(() => {
    if (refCodeFromUrl) {
      verifyCode(refCodeFromUrl);
    }
  }, [refCodeFromUrl]);

  const verifyCode = async (code) => {
    if (!code || code.trim().length < 3) {
      setVerifiedInstitution(null);
      return;
    }

    try {
      setVerifyingCode(true);
      const res = await publicApi.verifyReferralCode(code.trim());
      if (res && res.data && res.data.valid) {
        setVerifiedInstitution(res.data.institution);
        if (res.data.institution.name && !formData.schoolInstitute) {
          setFormData((prev) => ({
            ...prev,
            schoolInstitute: res.data.institution.name,
            teacherReferrer: code.trim().toUpperCase(),
          }));
        }
      } else {
        setVerifiedInstitution(null);
      }
    } catch (err) {
      setVerifiedInstitution(null);
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleReferralChange = (e) => {
    const val = e.target.value.toUpperCase();
    handleFieldChange("teacherReferrer", val);
    if (val.trim().length >= 3) {
      verifyCode(val);
    } else {
      setVerifiedInstitution(null);
    }
  };

  const NAME_REGEX = /^[a-zA-Z\s.'-]+$/;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_ALLOWED_REGEX = /^\+?[0-9\s()-]+$/;
  const LOCATION_REGEX = /^[a-zA-Z\s.'-]+$/;
  const REFERRAL_REGEX = /^[A-Z0-9_-]+$/;
  const todayStr = new Date().toISOString().split("T")[0];

  const validateField = (field, value, currentForm = formData) => {
    const trimmed = typeof value === "string" ? value.trim() : value;

    switch (field) {
      case "name":
        if (!trimmed) return "Full student name is required.";
        if (trimmed.length < 2) return "Name must be at least 2 characters.";
        if (trimmed.length > 100) return "Name must not exceed 100 characters.";
        if (!NAME_REGEX.test(trimmed)) return "Name can only contain letters, spaces, dots, hyphens, or apostrophes.";
        return "";

      case "email":
        if (!trimmed) return "Email address is required.";
        if (!EMAIL_REGEX.test(trimmed)) return "Please enter a valid email address (e.g. student@email.com).";
        return "";

      case "phone": {
        if (!trimmed) return "";
        if (!PHONE_ALLOWED_REGEX.test(trimmed)) return "Mobile number can only contain digits, spaces, +, -, or parentheses.";
        const digits = trimmed.replace(/\D/g, "");
        if (digits.length < 10 || digits.length > 15) return "Mobile number must contain 10 to 15 digits.";
        return "";
      }

      case "gender":
        if (!["MALE", "FEMALE", "OTHER"].includes(value)) return "Please select a valid gender.";
        return "";

      case "dateOfBirth": {
        if (!value) return "";
        const dob = new Date(value);
        if (Number.isNaN(dob.getTime())) return "Please enter a valid date of birth.";
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        if (dob > now) return "Date of birth cannot be in the future.";
        let age = now.getFullYear() - dob.getFullYear();
        const m = now.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
        if (age < 5) return "Student must be at least 5 years old.";
        if (age > 100) return "Please enter a valid date of birth.";
        return "";
      }

      case "fatherName":
        if (!trimmed) return "Father / Guardian name is required.";
        if (trimmed.length < 2) return "Father / Guardian name must be at least 2 characters.";
        if (trimmed.length > 100) return "Father / Guardian name must not exceed 100 characters.";
        if (!NAME_REGEX.test(trimmed)) return "Name can only contain letters, spaces, dots, hyphens, or apostrophes.";
        return "";

      case "motherName":
        if (!trimmed) return "Mother name is required.";
        if (trimmed.length < 2) return "Mother name must be at least 2 characters.";
        if (trimmed.length > 100) return "Mother name must not exceed 100 characters.";
        if (!NAME_REGEX.test(trimmed)) return "Name can only contain letters, spaces, dots, hyphens, or apostrophes.";
        return "";

      case "schoolInstitute":
        if (!trimmed) return "School / Institute name is required.";
        if (trimmed.length < 2) return "School / Institute name must be at least 2 characters.";
        if (trimmed.length > 150) return "School / Institute name must not exceed 150 characters.";
        return "";

      case "teacherReferrer":
        if (!trimmed) return "";
        if (trimmed.length < 3) return "Referral code must be at least 3 characters.";
        if (!REFERRAL_REGEX.test(trimmed)) return "Referral code can only contain letters, numbers, hyphens, or underscores.";
        return "";

      case "country":
        if (!trimmed) return "Country is required.";
        if (trimmed.length < 2) return "Country must be at least 2 characters.";
        if (!LOCATION_REGEX.test(trimmed)) return "Country name can only contain letters and spaces.";
        return "";

      case "state":
        if (!trimmed) return "";
        if (trimmed.length < 2) return "State must be at least 2 characters.";
        if (!LOCATION_REGEX.test(trimmed)) return "State name can only contain letters and spaces.";
        return "";

      case "city":
        if (!trimmed) return "";
        if (trimmed.length < 2) return "City must be at least 2 characters.";
        if (!LOCATION_REGEX.test(trimmed)) return "City name can only contain letters and spaces.";
        return "";

      case "address":
        if (!trimmed) return "";
        if (trimmed.length < 5) return "Address must be at least 5 characters.";
        if (trimmed.length > 300) return "Address must not exceed 300 characters.";
        return "";

      case "password":
        if (!value) return "Password is required.";
        if (/\s/.test(value)) return "Password must not contain spaces.";
        if (value.length < 6) return "Password must be at least 6 characters.";
        if (!/[A-Z]/.test(value)) return "Password must contain at least one uppercase letter (A-Z).";
        if (!/[0-9]/.test(value)) return "Password must contain at least one number (0-9).";
        return "";

      case "confirmPassword":
        if (!value) return "Please confirm your password.";
        if (value !== currentForm.password) return "Passwords do not match.";
        return "";

      default:
        return "";
    }
  };

  const handleFieldChange = (field, value) => {
    const nextForm = { ...formData, [field]: value };
    setFormData(nextForm);

    if (errors[field]) {
      const errMsg = validateField(field, value, nextForm);
      setErrors((prev) => ({ ...prev, [field]: errMsg }));
    }
    if (field === "password" && errors.confirmPassword) {
      const confirmErr = validateField("confirmPassword", nextForm.confirmPassword, nextForm);
      setErrors((prev) => ({ ...prev, confirmPassword: confirmErr }));
    }
  };

  const handleFieldBlur = (field) => {
    const errMsg = validateField(field, formData[field], formData);
    setErrors((prev) => ({ ...prev, [field]: errMsg }));
  };

  const validateForm = () => {
    const fieldsToValidate = [
      "name",
      "email",
      "phone",
      "gender",
      "dateOfBirth",
      "fatherName",
      "motherName",
      "schoolInstitute",
      "teacherReferrer",
      "country",
      "state",
      "city",
      "address",
      "password",
      "confirmPassword",
    ];

    const newErrors = {};
    let firstErrorMessage = "";
    let firstErrorField = "";

    for (const field of fieldsToValidate) {
      const msg = validateField(field, formData[field], formData);
      if (msg) {
        newErrors[field] = msg;
        if (!firstErrorMessage) {
          firstErrorMessage = msg;
          firstErrorField = field;
        }
      }
    }

    setErrors(newErrors);

    if (firstErrorMessage) {
      toast.error(firstErrorMessage);
      const el = document.querySelector(`[name="${firstErrorField}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus();
      }
      return false;
    }

    return true;
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone ? formData.phone.trim() : undefined,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth || undefined,
        fatherName: formData.fatherName.trim(),
        motherName: formData.motherName.trim(),
        country: formData.country.trim(),
        state: formData.state ? formData.state.trim() : undefined,
        city: formData.city ? formData.city.trim() : undefined,
        address: formData.address ? formData.address.trim() : undefined,
        schoolInstitute: formData.schoolInstitute.trim(),
        teacherReferrer: formData.teacherReferrer ? formData.teacherReferrer.trim() : undefined,
      };

      const res = await studentApi.register(payload);
      if (res && res.data) {
        setOtp("");
        toast.success("Account created! Please check your email for the 6-digit OTP code.");
        setOtpModalOpen(true);
      }
    } catch (err) {
      if (err.errors && Array.isArray(err.errors)) {
        const apiErrors = {};
        err.errors.forEach((e) => {
          if (e.field) apiErrors[e.field] = e.message;
        });
        if (Object.keys(apiErrors).length > 0) {
          setErrors((prev) => ({ ...prev, ...apiErrors }));
        }
        const msg = err.errors.map((e) => e.field + ": " + e.message).join(", ");
        toast.error(msg);
      } else {
        toast.error(err.message || "Registration failed. Please check your details.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCloseOtpModal = () => {
    setOtp("");
    setOtpModalOpen(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.trim().length < 6) {
      toast.error("Please enter the 6-digit OTP.");
      return;
    }

    try {
      setVerifyingOtp(true);
      const res = await studentApi.verifyOtp({ email: formData.email, otp: otp.trim() });
      if (res && res.data) {
        setOtp("");
        loginUser(res.data.user, res.data.accessToken);
        toast.success("Email verified successfully! Welcome to KYP5 Career Assessment.");
        setOtpModalOpen(false);
        navigate("/tests");
      }
    } catch (err) {
      toast.error(err.message || "Invalid or expired OTP code.");
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setOtp("");
      await studentApi.resendOtp({ email: formData.email });
      toast.success("A fresh 6-digit OTP has been sent to your email.");
    } catch (err) {
      toast.error(err.message || "Could not resend OTP. Please try again later.");
    }
  };

  const getInputClass = (field, extra = "") =>
    `w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 transition-colors ${
      errors[field]
        ? "border-red-500 focus:border-red-500 focus:ring-red-500 bg-red-50/30"
        : "border-slate-300 focus:border-indigo-600 focus:ring-indigo-600"
    } ${extra}`;

  const renderFieldError = (field) =>
    errors[field] ? (
      <p className="mt-1 text-[11px] font-medium text-red-600 flex items-center gap-1">
        <AlertCircle className="w-3 h-3 shrink-0" />
        <span>{errors[field]}</span>
      </p>
    ) : null;

  return (
    <div className="py-12 min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-slate-50/50">
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-inner">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Student Account Registration</h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Fill in your profile details to register for certified psychometric assessment and customized career reports.
          </p>
        </div>

        {/* Verified School Referral Banner */}
        {verifiedInstitution ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <div className="font-bold text-emerald-950">
                School Quota Verified: {verifiedInstitution.name}
              </div>
              <div className="text-[11px] text-emerald-700 mt-0.5">
                Your assessment participation is sponsored under your institution package.
              </div>
            </div>
          </div>
        ) : refCodeFromUrl ? (
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-xs text-indigo-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              School Referral Code <strong>{refCodeFromUrl}</strong> applied.
            </span>
          </div>
        ) : null}

        <form onSubmit={handleRegister} noValidate className="space-y-6">
          
          {/* 1. Student Personal Information */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-indigo-700 border-b border-slate-100 pb-2 flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>1. Student Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Student Name *</label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="e.g. Navjot Kaur"
                  value={formData.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  onBlur={() => handleFieldBlur("name")}
                  className={getInputClass("name")}
                />
                {renderFieldError("name")}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="student@email.com"
                  value={formData.email}
                  onChange={(e) => handleFieldChange("email", e.target.value)}
                  onBlur={() => handleFieldBlur("email")}
                  className={getInputClass("email")}
                />
                {renderFieldError("email")}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
                <input
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => handleFieldChange("phone", e.target.value)}
                  onBlur={() => handleFieldBlur("phone")}
                  className={getInputClass("phone")}
                />
                {renderFieldError("phone")}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={(e) => handleFieldChange("gender", e.target.value)}
                  onBlur={() => handleFieldBlur("gender")}
                  className={getInputClass("gender")}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                {renderFieldError("gender")}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                <input
                  name="dateOfBirth"
                  type="date"
                  max={todayStr}
                  value={formData.dateOfBirth}
                  onChange={(e) => handleFieldChange("dateOfBirth", e.target.value)}
                  onBlur={() => handleFieldBlur("dateOfBirth")}
                  className={getInputClass("dateOfBirth")}
                />
                {renderFieldError("dateOfBirth")}
              </div>
            </div>
          </div>

          {/* 2. Parents / Guardian Information */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-indigo-700 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>2. Parents / Guardian Information</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Father / Guardian Name *</label>
                <input
                  name="fatherName"
                  type="text"
                  required
                  placeholder="Father's full name"
                  value={formData.fatherName}
                  onChange={(e) => handleFieldChange("fatherName", e.target.value)}
                  onBlur={() => handleFieldBlur("fatherName")}
                  className={getInputClass("fatherName")}
                />
                {renderFieldError("fatherName")}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mother Name *</label>
                <input
                  name="motherName"
                  type="text"
                  required
                  placeholder="Mother's full name"
                  value={formData.motherName}
                  onChange={(e) => handleFieldChange("motherName", e.target.value)}
                  onBlur={() => handleFieldBlur("motherName")}
                  className={getInputClass("motherName")}
                />
                {renderFieldError("motherName")}
              </div>
            </div>
          </div>

          {/* 3. School & Location Information */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-indigo-700 border-b border-slate-100 pb-2 flex items-center gap-2">
              <School className="w-4 h-4" />
              <span>3. School & Location</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">School / Institute Name *</label>
                <input
                  name="schoolInstitute"
                  type="text"
                  required
                  placeholder="e.g. Delhi Public School"
                  value={formData.schoolInstitute}
                  onChange={(e) => handleFieldChange("schoolInstitute", e.target.value)}
                  onBlur={() => handleFieldBlur("schoolInstitute")}
                  className={getInputClass("schoolInstitute")}
                />
                {renderFieldError("schoolInstitute")}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    School Referral Code (Optional)
                  </label>
                  {verifyingCode && (
                    <span className="text-[10px] text-slate-400">Verifying...</span>
                  )}
                </div>
                <input
                  name="teacherReferrer"
                  type="text"
                  placeholder="e.g. DPS2026"
                  value={formData.teacherReferrer}
                  onChange={handleReferralChange}
                  onBlur={() => handleFieldBlur("teacherReferrer")}
                  className={getInputClass("teacherReferrer", "font-mono uppercase")}
                />
                {renderFieldError("teacherReferrer")}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Country *</label>
                <input
                  name="country"
                  type="text"
                  required
                  placeholder="e.g. India"
                  value={formData.country}
                  onChange={(e) => handleFieldChange("country", e.target.value)}
                  onBlur={() => handleFieldBlur("country")}
                  className={getInputClass("country")}
                />
                {renderFieldError("country")}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                <input
                  name="state"
                  type="text"
                  placeholder="e.g. Punjab / Delhi"
                  value={formData.state}
                  onChange={(e) => handleFieldChange("state", e.target.value)}
                  onBlur={() => handleFieldBlur("state")}
                  className={getInputClass("state")}
                />
                {renderFieldError("state")}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  name="city"
                  type="text"
                  placeholder="e.g. Ludhiana / Noida"
                  value={formData.city}
                  onChange={(e) => handleFieldChange("city", e.target.value)}
                  onBlur={() => handleFieldBlur("city")}
                  className={getInputClass("city")}
                />
                {renderFieldError("city")}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Address</label>
              <input
                name="address"
                type="text"
                placeholder="e.g. House No. 12, Sector 15, Model Town"
                value={formData.address}
                onChange={(e) => handleFieldChange("address", e.target.value)}
                onBlur={() => handleFieldBlur("address")}
                className={getInputClass("address")}
              />
              {renderFieldError("address")}
            </div>
          </div>

          {/* 4. Password & Security */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-indigo-700 border-b border-slate-100 pb-2 flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span>4. Password & Security</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Create Password *</label>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Min 6 chars, 1 uppercase, 1 number"
                    value={formData.password}
                    onChange={(e) => handleFieldChange("password", e.target.value)}
                    onBlur={() => handleFieldBlur("password")}
                    className={getInputClass("password", "pr-9")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {renderFieldError("password")}
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] mt-1.5">
                  <span className={formData.password.length >= 6 ? "text-emerald-600 font-semibold" : "text-slate-500"}>
                    {formData.password.length >= 6 ? "✓" : "•"} ≥6 characters
                  </span>
                  <span className={/[A-Z]/.test(formData.password) ? "text-emerald-600 font-semibold" : "text-slate-500"}>
                    {/[A-Z]/.test(formData.password) ? "✓" : "•"} 1 uppercase (A-Z)
                  </span>
                  <span className={/[0-9]/.test(formData.password) ? "text-emerald-600 font-semibold" : "text-slate-500"}>
                    {/[0-9]/.test(formData.password) ? "✓" : "•"} 1 number (0-9)
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password *</label>
                <div className="relative">
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleFieldChange("confirmPassword", e.target.value)}
                    onBlur={() => handleFieldBlur("confirmPassword")}
                    className={getInputClass("confirmPassword", "pr-9")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {renderFieldError("confirmPassword")}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full text-sm py-4"
          >
            {loading ? (
              <span>Creating Student Account...</span>
            ) : (
              <>
                <span>Create Student Account & Verify OTP</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Institution Onboarding Link */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-center space-y-1">
          <span className="text-xs text-slate-600 font-medium">Are you a School, Principal or Counselor?</span>
          <div>
            <Link
              to="/institution/register"
              className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1"
            >
              <span>Register Your School & Buy Assessment Package</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-600">
          <span>Already have an account? </span>
          <Link to="/login" className="font-bold text-indigo-600 hover:underline">
            Login
          </Link>
        </div>
      </div>

      {/* OTP Verification Modal */}
      <Modal
        isOpen={otpModalOpen}
        onClose={handleCloseOtpModal}
        title="Verify Email Address"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <p className="text-xs text-slate-600">
            We sent a 6-digit OTP code to <strong>{formData.email}</strong>. Enter it below to activate your account:
          </p>

          <div>
            <input
              type="text"
              required
              maxLength={6}
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-center text-base font-mono font-black tracking-widest text-slate-800 focus:outline-none focus:border-indigo-600"
            />
          </div>

          <button
            type="submit"
            disabled={verifyingOtp}
            className="btn-primary w-full text-xs py-3"
          >
            {verifyingOtp ? "Verifying..." : "Verify OTP & Continue"}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={handleResendOtp}
              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              Didn't receive code? Resend OTP
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
