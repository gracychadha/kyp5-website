import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Zap,
  School,
  Award,
  ArrowRight,
  ShieldCheck,
  Users,
  Sparkles,
  HelpCircle,
  BarChart3,
  FileSpreadsheet,
  Share2,
  ChevronDown,
  Building2,
  Video,
  FileCheck2
} from "lucide-react";
import SectionHeading from "../components/common/SectionHeading";
import publicApi from "../api/publicApi";
import studentApi from "../api/studentApi";
import { useAuth } from "../context/AuthContext";
import { extractListData, extractItemData } from "../utils/dataHelper";
import toast from "react-hot-toast";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const SAAS_PLANS_DEFAULT = [
  {
    code: "STARTER",
    name: "Starter",
    badgeText: "Small Centers",
    description: "Designed for small coaching centers and early-stage schools.",
    priceMonthly: 3999,
    priceAnnual: 39990,
    maxStudents: 150,
    features: [
      "150 Student Seat Quota Included",
      "Create Custom Private Assessments",
      "Direct Shareable Test Links (Unlisted)",
      "Optional Passcode Protection & Anti-Cheat",
      "Student Roster & Completion Monitoring",
      "Student Seat Quota Top-Up Eligible",
      "Standard Email Support",
    ],
    isFeatured: false,
  },
  {
    code: "GROWTH",
    name: "Growth",
    badgeText: "Most Popular",
    description: "Ideal for growing high schools managing Class 9th through 12th.",
    priceMonthly: 7999,
    priceAnnual: 79990,
    maxStudents: 500,
    features: [
      "500 Student Seat Quota Included",
      "Unlimited Custom Private Assessments",
      "Direct Shareable Exam Links & WhatsApp Share",
      "Passcode Protection & Timed Examination",
      "School Co-Branded PDF Reports with Logo",
      "CSV Batch Student Upload & Credentials",
      "Instant Quota Top-Ups from Portal",
      "Priority Email & Chat Support",
    ],
    isFeatured: true,
  },
  {
    code: "PROFESSIONAL",
    name: "Professional",
    badgeText: "Established Schools",
    description: "Complete infrastructure for large secondary & senior secondary schools.",
    priceMonthly: 14999,
    priceAnnual: 149990,
    maxStudents: 1500,
    features: [
      "1,500 Student Seat Quota Included",
      "Unlimited Custom Tests + Question Bank Access",
      "Direct Exam Links with Custom Branding & Logo",
      "Class & Section-Wise Comparative Analytics",
      "School Branded Student Assessment Portal",
      "Multi-Counselor Role-Based Management",
      "Discounted Student Quota Top-Up Packs",
      "Dedicated Relationship Manager",
    ],
    isFeatured: false,
  },
  {
    code: "ENTERPRISE",
    name: "Enterprise",
    badgeText: "School Chains",
    description: "Multi-branch educational trusts and large school chains.",
    priceMonthly: 24999,
    priceAnnual: 249990,
    maxStudents: 5000,
    features: [
      "5,000 Student Seat Quota Included",
      "Multi-Campus Centralized Oversight & Quota Sharing",
      "Full White-Labeling & Custom Subdomains",
      "Custom Private Assessment Engine & Excel Bulk Import",
      "Custom ERP & SIS Integration Support",
      "Volume-Discounted Student Seat Top-Ups",
      "24/7 SLA Priority Phone Support",
    ],
    isFeatured: false,
  },
  {
    code: "CUSTOM",
    name: "Custom Institutional",
    badgeText: "Tailored",
    description: "For universities, state boards, and 5,000+ student networks.",
    priceMonthly: 50000,
    priceAnnual: 500000,
    maxStudents: 20000,
    features: [
      "20,000+ Tailored Student Seat Quota",
      "Bespoke Psychometric Battery Formulation",
      "On-Premise / Private Cloud Deployment Options",
      "Dedicated Technical & Psychometric Architect",
      "Direct API Webhooks & SSO (SAML/OAuth)",
    ],
    isFeatured: false,
  },
];

export default function Pricing() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  // Tabs, Individual Packages, & SaaS Plans
  const [pricingTab, setPricingTab] = useState("INDIVIDUAL"); // "INDIVIDUAL" | "INSTITUTIONS"
  const [individualPackages, setIndividualPackages] = useState([]);
  const [activePackage, setActivePackage] = useState(null);
  const [purchasingPkgId, setPurchasingPkgId] = useState(null);
  const [saasPlans, setSaasPlans] = useState(SAAS_PLANS_DEFAULT);
  const [billingCycle, setBillingCycle] = useState("ANNUAL"); // "MONTHLY" | "ANNUAL"
  const [openFaq, setOpenFaq] = useState(null);

  // Fetch Individual Packages, Active Student Package, & SaaS plans live from backend
  useEffect(() => {
    const fetchAllPricingData = async () => {
      try {
        const requests = [
          publicApi.getIndividualPackages(),
          publicApi.getSaasPlans(),
        ];
        if (isAuthenticated) {
          requests.push(studentApi.getMyPackages());
        }
        const [indRes, saasRes, myPkgRes] = await Promise.allSettled(requests);
        if (indRes.status === "fulfilled") {
          const indList = extractListData(indRes.value);
          if (indList && indList.length > 0) {
            setIndividualPackages(indList);
          }
        }
        if (saasRes.status === "fulfilled") {
          const saasList = extractListData(saasRes.value);
          if (saasList && saasList.length > 0) {
            setSaasPlans(saasList);
          }
        }
        if (myPkgRes && myPkgRes.status === "fulfilled") {
          const myData = extractItemData(myPkgRes.value);
          setActivePackage(myData?.activePackage || null);
        }
      } catch (err) {
        // Fallback to static defaults
      }
    };
    fetchAllPricingData();
  }, [isAuthenticated]);

  const handleBuyIndividualPackage = async (pkg) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to purchase an Individual Package.");
      navigate("/login", { state: { returnUrl: "/pricing" } });
      return;
    }

    try {
      setPurchasingPkgId(pkg.id);
      const res = await studentApi.checkoutPackage(pkg.id);
      const data = extractItemData(res);

      if (data?.isFree) {
        toast.success(`Package "${pkg.name}" activated!`);
        navigate("/student/dashboard");
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error("Failed to load Razorpay payment gateway.");
        return;
      }

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "KYP5 Individual Packages",
        description: `${pkg.name} (${pkg.testLimit === -1 ? "Unlimited" : pkg.testLimit} Tests${pkg.includesCounseling ? " + Counseling" : ""})`,
        order_id: data.orderId,
        handler: async function (response) {
          try {
            toast.loading("Activating your package...", { id: "verify-pkg" });
            await studentApi.verifyPackagePayment(pkg.id, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: data.orderId,
            });
            toast.success(`"${pkg.name}" activated! You can now unlock tests from your dashboard.`, {
              id: "verify-pkg",
            });
            navigate("/student/dashboard");
          } catch (err) {
            toast.error(err?.response?.data?.message || "Payment verification failed", {
              id: "verify-pkg",
            });
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: { color: "#4f46e5" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Checkout failed");
    } finally {
      setPurchasingPkgId(null);
    }
  };

  const faqs = [
    {
      q: "What is included in Institutional SaaS Subscriptions?",
      a: "Institutional SaaS subscriptions provide schools and colleges with private assessment test authoring, dedicated student seat quotas, unlisted shareable exam links, anti-cheat passcode protection, school co-branded diagnostic PDF reports, and class/section-wise comparative analytics.",
    },
    {
      q: "Can institutions author their own custom psychometric tests?",
      a: "Yes! Subscribed institutions can author their own custom psychometric and aptitude assessments directly within the Institution Portal. These tests remain completely unlisted and private from the public website. The institution receives a unique direct shareable link (e.g., /exam/invite/:accessCode) with optional passcode protection to distribute to their students via WhatsApp, email, or LMS. The assessment executes on our platform, automatically tracking individual completion and student seat quota.",
    },
    {
      q: "What happens if our school exceeds its allocated student quota?",
      a: "Each institutional SaaS tier includes an active student seat quota (e.g., 150 for Starter, 500 for Growth, 1,500 for Professional). If your student participation grows beyond your plan limit, you can instantly purchase Student Quota Top-Up packs directly inside your Institution Portal without needing to upgrade your entire tier. Additional seats are credited immediately.",
    },
    {
      q: "How does the annual billing discount work?",
      a: "Choosing Annual Billing gives your institution 2 months completely free (you pay for 10 months and receive 12 months full platform access across all features).",
    },
    {
      q: "What payment methods are supported for institutional purchases?",
      a: "We support all major payment methods: UPI (GPay, PhonePe, Paytm), Corporate Credit/Debit Cards, Net Banking, and direct Institutional Bank Transfer / NEFT / RTGS with GST invoices.",
    },
  ];

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          {pricingTab === "INDIVIDUAL"
            ? "Individual Student Packages & Counseling"
            : "Institutional Licensing & Subscriptions"}
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
          {pricingTab === "INDIVIDUAL" ? (
            <>
              Flexible Assessment Bundles for <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                Students & Individual Learners
              </span>
            </>
          ) : (
            <>
              Standardized Psychometric Testing for <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                Schools, Colleges & Educational Institutes
              </span>
            </>
          )}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {pricingTab === "INDIVIDUAL"
            ? "Bundle multiple psychometric assessments at discounted rates, or upgrade to unlock 1-on-1 career counseling sessions with certified experts."
            : "Empower your campus with scientifically validated psychometric assessments, custom private test authoring, automated class analytics, and counselor management tools."}
        </p>

        {/* Audience Switcher */}
        <div className="pt-2 flex justify-center">
          <div className="bg-slate-100 p-1.5 rounded-2xl inline-flex items-center gap-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setPricingTab("INDIVIDUAL")}
              className={
                "px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer " +
                (pricingTab === "INDIVIDUAL"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900")
              }
            >
              For Individuals & Students
            </button>
            <button
              type="button"
              onClick={() => setPricingTab("INSTITUTIONS")}
              className={
                "px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer " +
                (pricingTab === "INSTITUTIONS"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900")
              }
            >
              For Schools & Institutions
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* INDIVIDUAL STUDENT PACKAGES                                  */}
      {/* ============================================================ */}
      {pricingTab === "INDIVIDUAL" && (
        <div className="space-y-8 animate-fadeIn">
          {activePackage && (
            <div className="max-w-5xl mx-auto rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Current Active Package</span>
                </div>
                <div className="text-base font-black text-slate-900">
                  {activePackage.package?.name || "Active Package"}
                </div>
                <p className="text-xs text-slate-600">
                  Tests Remaining:{" "}
                  <strong>
                    {activePackage.totalTests === -1
                      ? "Unlimited"
                      : `${Math.max(0, activePackage.totalTests - activePackage.usedTests)} of ${activePackage.totalTests}`}
                  </strong>{" "}
                  • Counseling:{" "}
                  <strong>
                    {activePackage.includesCounseling
                      ? `${Math.max(0, activePackage.counselingSessions - activePackage.usedCounseling)} of ${activePackage.counselingSessions} left`
                      : "Not included"}
                  </strong>{" "}
                  • Valid until {new Date(activePackage.expiresAt).toLocaleDateString()}
                </p>
              </div>
              <Link
                to="/student/dashboard"
                className="btn-primary text-xs px-5 py-2.5 shrink-0 inline-flex items-center gap-1.5"
              >
                <span>Go to My Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch max-w-5xl mx-auto">
            {individualPackages.map((pkg) => {
              const isCurrentPlan =
                Boolean(activePackage) &&
                (activePackage.packageId === pkg.id ||
                  activePackage.package?.code === pkg.code);

              return (
              <div
                key={pkg.id || pkg.code}
                className={
                  "rounded-3xl p-7 flex flex-col justify-between transition-all relative border " +
                  (isCurrentPlan
                    ? "ring-2 ring-emerald-500 border-emerald-400 "
                    : "") +
                  (pkg.isFeatured
                    ? "bg-gradient-to-b from-indigo-900 via-indigo-950 to-slate-950 text-white shadow-xl shadow-indigo-900/30 border-indigo-500/50 scale-[1.02]"
                    : "bg-white text-slate-900 shadow-md border-slate-200 hover:shadow-lg")
                }
              >
                {(isCurrentPlan || pkg.badgeText) && (
                  <span
                    className={
                      "absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase shadow-md " +
                      (isCurrentPlan
                        ? "bg-emerald-500 text-white"
                        : pkg.isFeatured
                        ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950"
                        : "bg-indigo-50 text-indigo-700 border border-indigo-200")
                    }
                  >
                    {isCurrentPlan ? "Current Plan" : pkg.badgeText}
                  </span>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-black">{pkg.name}</h3>
                    {pkg.description && (
                      <p className={"text-xs mt-1 " + (pkg.isFeatured ? "text-indigo-200" : "text-slate-500")}>
                        {pkg.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black">₹{pkg.price}</span>
                    {pkg.originalPrice && (
                      <span className={"text-sm line-through " + (pkg.isFeatured ? "text-indigo-300" : "text-slate-400")}>
                        ₹{pkg.originalPrice}
                      </span>
                    )}
                    <span className={"text-xs " + (pkg.isFeatured ? "text-indigo-200" : "text-slate-500")}>
                      / {pkg.validityDays || 365} days
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className={
                        "text-[11px] font-bold px-2.5 py-1 rounded-full " +
                        (pkg.isFeatured ? "bg-white/10 text-white" : "bg-indigo-50 text-indigo-700")
                      }
                    >
                      {pkg.testLimit === -1 ? "Unlimited Tests" : `${pkg.testLimit} Tests Included`}
                    </span>
                    {pkg.includesCounseling && (
                      <span
                        className={
                          "text-[11px] font-bold px-2.5 py-1 rounded-full " +
                          (pkg.isFeatured ? "bg-emerald-400/20 text-emerald-300" : "bg-emerald-50 text-emerald-700")
                        }
                      >
                        {pkg.counselingSessions} Counseling Session{pkg.counselingSessions > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2.5 pt-2">
                    {(Array.isArray(pkg.features) ? pkg.features : []).map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs">
                        <CheckCircle2
                          className={
                            "w-4 h-4 shrink-0 mt-0.5 " +
                            (pkg.isFeatured ? "text-emerald-400" : "text-indigo-600")
                          }
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 mt-4">
                  {isCurrentPlan ? (
                    <button
                      type="button"
                      onClick={() => navigate("/student/dashboard")}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Active Plan • View Dashboard</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={purchasingPkgId === pkg.id}
                      onClick={() => handleBuyIndividualPackage(pkg)}
                      className={
                        "w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-60 " +
                        (pkg.isFeatured
                          ? "bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-600/30"
                          : "btn-outline border-slate-300 hover:border-indigo-600 hover:text-indigo-600")
                      }
                    >
                      <span>{purchasingPkgId === pkg.id ? "Processing..." : "Get Package Now"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* INSTITUTIONAL SAAS SUBSCRIPTIONS                             */}
      {/* ============================================================ */}
      {pricingTab === "INSTITUTIONS" && (
      <div className="space-y-10 animate-fadeIn">
        {/* Monthly / Annual Toggle */}
        <div className="flex flex-col items-center gap-3">
          <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center gap-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setBillingCycle("MONTHLY")}
              className={
                "px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer " +
                (billingCycle === "MONTHLY"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900")
              }
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("ANNUAL")}
              className={
                "px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 " +
                (billingCycle === "ANNUAL"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900")
              }
            >
              <span>Annual Billing</span>
              <span className="bg-emerald-400 text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-md">
                2 Months Free
              </span>
            </button>
          </div>
        </div>

        {/* SaaS Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 items-stretch">
          {saasPlans.map((plan) => {
            const isAnnual = billingCycle === "ANNUAL";
            const displayPrice = isAnnual
              ? plan.priceAnnual || plan.priceMonthly * 10
              : plan.priceMonthly;

            return (
              <div
                key={plan.code || plan.id}
                className={
                  "rounded-3xl p-6 flex flex-col justify-between transition-all relative border " +
                  (plan.isFeatured
                    ? "bg-gradient-to-b from-indigo-900 via-indigo-950 to-slate-950 text-white shadow-xl shadow-indigo-900/30 border-indigo-500/50 scale-[1.02]"
                    : "bg-white text-slate-900 shadow-md border-slate-200 hover:shadow-lg")
                }
              >
                {plan.badgeText && (
                  <span
                    className={
                      "absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase shadow-md " +
                      (plan.isFeatured
                        ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950"
                        : "bg-indigo-50 text-indigo-700 border border-indigo-200")
                    }
                  >
                    {plan.badgeText}
                  </span>
                )}

                <div className="space-y-4">
                  <div className="pt-2">
                    <h3 className="text-lg font-black">{plan.name}</h3>
                    <p
                      className={
                        "text-xs mt-1 line-clamp-2 " +
                        (plan.isFeatured ? "text-slate-300" : "text-slate-500")
                      }
                    >
                      {plan.description || "Comprehensive psychometric evaluation platform."}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100/10">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black">
                        ₹{Number(displayPrice).toLocaleString("en-IN")}
                      </span>
                      <span
                        className={
                          "text-xs font-semibold " +
                          (plan.isFeatured ? "text-slate-400" : "text-slate-500")
                        }
                      >
                        /{isAnnual ? "year" : "month"}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-indigo-400 mt-1 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>Up to {plan.maxStudents || 500} Student Seats</span>
                    </div>
                  </div>

                  <div
                    className={
                      "pt-4 border-t space-y-2.5 " +
                      (plan.isFeatured ? "border-slate-800" : "border-slate-100")
                    }
                  >
                    {(Array.isArray(plan.features) ? plan.features : []).map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span className={plan.isFeatured ? "text-slate-300" : "text-slate-700"}>
                          {feat}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 mt-4">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        "/institution/register?plan=" +
                          (plan.code || "GROWTH") +
                          "&billing=" +
                          billingCycle
                      )
                    }
                    className={
                      "w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all cursor-pointer " +
                      (plan.isFeatured
                        ? "bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-600/30"
                        : "btn-outline border-slate-300 hover:border-indigo-600 hover:text-indigo-600")
                    }
                  >
                    <span>Get Started for School</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      )}

      {/* Institutional Workflow Steps */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-400">
            How It Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-black">
            4-Step Institutional Onboarding
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Get your school running psychometric assessments in less than 5 minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 font-black flex items-center justify-center text-sm">
              01
            </div>
            <h4 className="font-bold text-sm text-white">Register School</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Fill in your school details, choose your student seat capacity, and complete instant setup.
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 font-black flex items-center justify-center text-sm">
              02
            </div>
            <h4 className="font-bold text-sm text-white">Get Referral Code</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Instantly receive your custom School Code & One-Click Registration Link for your students.
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 font-black flex items-center justify-center text-sm">
              03
            </div>
            <h4 className="font-bold text-sm text-white">Share with Students</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Share via WhatsApp, SMS, or School Portal. Students take their tests smoothly from any device.
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 font-black flex items-center justify-center text-sm">
              04
            </div>
            <h4 className="font-bold text-sm text-white">Live School Roster</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Track submissions live, download 15-page branded PDF reports, and organize counselor sessions.
            </p>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Got Questions About Institutional Licensing?
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Everything you need to know about school licenses, student seat quotas, and institutional psychometric testing.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left px-6 py-4.5 flex items-center justify-between gap-4 font-bold text-sm text-slate-800 hover:text-indigo-600 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{faq.q}</span>
                  </span>
                  <ChevronDown
                    className={
                      "w-4 h-4 text-slate-400 transition-transform " +
                      (isOpen ? "rotate-180 text-indigo-600" : "")
                    }
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
