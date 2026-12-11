import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ChevronDown,
  User,
  LogOut,
  LayoutDashboard,
  Sparkles,
  School,
  Building2,
  UserCheck,
  PhoneCall,
  LogIn,
  Layers,
  ArrowRight,
  FileText
} from "lucide-react";
import { useSite } from "../../context/SiteContext";
import { useAuth } from "../../context/AuthContext";
import publicApi from "../../api/publicApi";
import { resolveImageUrl, extractItemData } from "../../utils/dataHelper";

export default function Navbar() {
  const { siteData } = useSite();
  const { student, isAuthenticated, logout, logoutUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const userRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userRef.current && !userRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const handleLogoutConfirm = async () => {
    try {
      if (typeof logout === "function") {
        await logout();
      } else if (typeof logoutUser === "function") {
        await logoutUser();
      }
    } catch (e) {
      console.error(e);
    }
    navigate("/login");
  };

  const isActive = (path) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.startsWith(path)) return true;
    return false;
  };

  const logoSrc = resolveImageUrl(
    siteData?.branding?.logoUrl || siteData?.data?.branding?.logoUrl,
    "/assets/images/logo/main-logo.png"
  );
  const siteName = siteData?.branding?.siteName || siteData?.general?.orgShortName || "KYP5";
  const tagline = siteData?.branding?.tagline || siteData?.general?.tagline || "Scientific Career Guidance";

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[64px] sm:h-20 gap-2 sm:gap-3">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center py-1.5 shrink-0 group" aria-label={siteName}>
            <img
              src={logoSrc}
              alt={siteName}
              className="h-9 sm:h-11 w-auto max-w-[150px] sm:max-w-[180px] object-contain transition-opacity group-hover:opacity-90"
              onError={(e) => {
                e.target.src = "/assets/images/logo/main-logo.png";
              }}
            />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1 2xl:gap-2 flex-nowrap shrink-0">
            <Link
              to="/"
              className={
                "whitespace-nowrap px-3 py-2 text-[13px] 2xl:text-sm font-semibold rounded-lg transition-all " +
                (isActive("/") && location.pathname === "/"
                  ? "text-indigo-600 bg-indigo-50/80 font-bold shadow-xs"
                  : "text-slate-700 hover:text-indigo-600 hover:bg-slate-50")
              }
            >
              Home
            </Link>

            <Link
              to="/about-us"
              className={
                "whitespace-nowrap px-3 py-2 text-[13px] 2xl:text-sm font-semibold rounded-lg transition-all " +
                (isActive("/about-us")
                  ? "text-indigo-600 bg-indigo-50/80 font-bold shadow-xs"
                  : "text-slate-700 hover:text-indigo-600 hover:bg-slate-50")
              }
            >
              About Us
            </Link>

            <Link
              to="/for-schools"
              className={
                "whitespace-nowrap px-3 py-2 text-[13px] 2xl:text-sm font-semibold rounded-lg transition-all flex items-center gap-1.5 " +
                (isActive("/for-schools") || isActive("/institution")
                  ? "text-indigo-600 bg-indigo-50/80 font-bold shadow-xs"
                  : "text-slate-700 hover:text-indigo-600 hover:bg-slate-50")
              }
            >
              <School className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>For Schools</span>
            </Link>

            <Link
              to="/tests"
              className={
                "whitespace-nowrap px-3 py-2 text-[13px] 2xl:text-sm font-semibold rounded-lg transition-all flex items-center gap-1.5 " +
                (isActive("/tests") || isActive("/test/")
                  ? "text-indigo-600 bg-indigo-50/80 font-bold shadow-xs"
                  : "text-slate-700 hover:text-indigo-600 hover:bg-slate-50")
              }
            >
              <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Individual Test</span>
            </Link>

            <Link
              to="/pricing"
              className={
                "whitespace-nowrap px-3 py-2 text-[13px] 2xl:text-sm font-semibold rounded-lg transition-all " +
                (isActive("/pricing")
                  ? "text-indigo-600 bg-indigo-50/80 font-bold shadow-xs"
                  : "text-slate-700 hover:text-indigo-600 hover:bg-slate-50")
              }
            >
              Pricing
            </Link>

            <Link
              to="/services"
              className={
                "whitespace-nowrap px-3 py-2 text-[13px] 2xl:text-sm font-semibold rounded-lg transition-all " +
                (isActive("/services") || isActive("/service-details")
                  ? "text-indigo-600 bg-indigo-50/80 font-bold shadow-xs"
                  : "text-slate-700 hover:text-indigo-600 hover:bg-slate-50")
              }
            >
              Services
            </Link>

            <Link
              to="/our-blogs"
              className={
                "whitespace-nowrap px-3 py-2 text-[13px] 2xl:text-sm font-semibold rounded-lg transition-all " +
                (isActive("/our-blogs")
                  ? "text-indigo-600 bg-indigo-50/80 font-bold shadow-xs"
                  : "text-slate-700 hover:text-indigo-600 hover:bg-slate-50")
              }
            >
              Our Blogs
            </Link>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden xl:flex items-center gap-2.5 2xl:gap-3 shrink-0">
            <Link
              to="/contact-us"
              className="btn-outline text-xs px-3.5 py-2 whitespace-nowrap"
            >
              <span>Contact Us</span>
            </Link>

            {isAuthenticated ? (
              <div className="relative shrink-0" ref={userRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-50 border border-slate-200 transition-colors cursor-pointer"
                >
                  <img
                    src={student?.avatar || "/assets/images/auser.jpg"}
                    alt="User"
                    className="w-8 h-8 rounded-full object-cover border-2 border-indigo-600"
                    onError={(e) => {
                      e.target.src = "/assets/images/auser.jpg";
                    }}
                  />
                  <div className="text-left hidden sm:block">
                    <div className="text-xs font-bold text-slate-800 leading-tight whitespace-nowrap">
                      {student?.name?.split(" ")[0] || "Student"}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[90px]">
                      {student?.email}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <div className="text-xs font-bold text-slate-800">{student?.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{student?.email}</div>
                    </div>

                    <Link
                      to="/student/dashboard"
                      className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-indigo-600" />
                      <span>My Dashboard</span>
                    </Link>

                    <button
                      onClick={handleLogoutConfirm}
                      className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="btn-outline text-xs px-3.5 py-2"
                >
                  <LogIn className="w-3.5 h-3.5 text-slate-600" />
                  <span>Login</span>
                </Link>

                <Link
                  to="/for-schools"
                  className="btn-primary text-xs px-4 py-2"
                >
                  <span>Enroll School</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile & Tablet Action Cluster + Menu Toggle */}
          <div className="xl:hidden flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <Link
                to="/student/dashboard"
                className="hidden sm:inline-flex btn-primary text-xs px-3.5 py-2 items-center gap-1.5"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="btn-outline text-xs px-3 py-2"
                >
                  <LogIn className="w-3.5 h-3.5 text-slate-600" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/for-schools"
                  className="btn-primary text-xs px-3.5 py-2"
                >
                  <span>Enroll School</span>
                </Link>
              </div>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 sm:p-2.5 text-slate-700 rounded-xl hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-t border-slate-100 px-4 pt-4 pb-24 space-y-2 shadow-2xl max-h-[calc(100vh-100px)] overflow-y-auto animate-in slide-in-from-top-4 duration-200">
          <Link
            to="/"
            className="block px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors"
          >
            Home
          </Link>
          <Link
            to="/about-us"
            className="block px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors"
          >
            About Us
          </Link>
          <Link
            to="/for-schools"
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors"
          >
            <School className="w-4 h-4 text-indigo-600" />
            <span>For Schools</span>
          </Link>
          <Link
            to="/tests"
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors"
          >
            <UserCheck className="w-4 h-4 text-indigo-600" />
            <span>Individual Test</span>
          </Link>
          <Link
            to="/pricing"
            className="block px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors"
          >
            Pricing & Packages
          </Link>
          <Link
            to="/services"
            className="block px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors"
          >
            Our Services
          </Link>
          <Link
            to="/why-choose-us"
            className="block px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors"
          >
            Why Choose Us
          </Link>
          <Link
            to="/our-blogs"
            className="block px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors"
          >
            Our Blogs
          </Link>
          <Link
            to="/help-center"
            className="block px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors"
          >
            Help Center
          </Link>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
            <Link
              to="/contact-us"
              className="btn-outline w-full text-center py-2.5"
            >
              Contact Us
            </Link>

            {isAuthenticated ? (
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <img
                    src={student?.avatar || "/assets/images/auser.jpg"}
                    alt="User"
                    className="w-10 h-10 rounded-full object-cover border-2 border-indigo-600 shrink-0"
                    onError={(e) => {
                      e.target.src = "/assets/images/auser.jpg";
                    }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {student?.name || "Student"}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {student?.email}
                    </div>
                  </div>
                </div>

                <Link
                  to="/student/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 text-xs font-bold"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>My Dashboard & Profile</span>
                </Link>

                <button
                  onClick={handleLogoutConfirm}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-red-600 border border-red-200 rounded-xl text-xs font-bold hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  className="btn-outline text-center py-2.5"
                >
                  Login
                </Link>
                <Link
                  to="/for-schools"
                  className="btn-primary text-center py-2.5"
                >
                  Enroll School
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
