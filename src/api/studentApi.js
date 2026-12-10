import apiClient from "./client";

export const studentApi = {
  // Auth
  register: (payload) => apiClient.post("student/auth/register", payload),
  verifyOtp: (payload) => apiClient.post("student/auth/verify-otp", payload),
  resendOtp: (payload) => apiClient.post("student/auth/resend-otp", payload),
  login: (payload) => apiClient.post("student/auth/login", payload),
  forgotPassword: (payload) => apiClient.post("student/auth/forgot-password", payload),
  resetPassword: (payload) => apiClient.post("student/auth/reset-password", payload),
  changePassword: (payload) => apiClient.post("student/auth/change-password", payload),
  getMe: () => apiClient.get("student/auth/me"),
  refreshSession: (token) => apiClient.post("student/auth/refresh", { token }),
  updateProfile: (payload) => apiClient.patch("student/auth/me", payload),
  logout: () => apiClient.post("student/auth/logout"),

  // Student Tests Dashboard
  getAvailableTests: (params) => apiClient.get("student/tests", { params }),
  getTestDetails: (id, lang = "en") => apiClient.get(`student/tests/${id}?lang=${lang}`),

  // Test Attempt Flow
  startAttempt: (testId, languageCode = "en") =>
    apiClient.post(`student/attempts/${testId}/start`, { languageCode }),
  
  // Checkout & Payment for Test
  checkoutTest: (testId) => apiClient.post(`student/tests/${testId}/checkout`),
  verifyTestPayment: (testId, payload) => apiClient.post(`student/tests/${testId}/verify-payment`, payload),
  
  getQuestions: (attemptId) =>
    apiClient.get(`student/attempts/${attemptId}/questions`),

  changeLanguage: (attemptId, languageCode) =>
    apiClient.patch(`student/attempts/${attemptId}/language`, { languageCode }),

  saveAnswer: (attemptId, { questionId, selectedOptionId, isMarkedForReview, timeTakenSeconds }) =>
    apiClient.post(`student/attempts/${attemptId}/save`, {
      questionId,
      selectedOptionId,
      isMarkedForReview,
      timeTakenSeconds,
    }),

  submitAttempt: (attemptId) =>
    apiClient.post(`student/attempts/${attemptId}/submit`),

  recordBrowserWarning: (attemptId) =>
    apiClient.post(`student/attempts/${attemptId}/browser-warning`),

  // Results & Reports
  getMyResults: (params) => apiClient.get("student/results", { params }),
  getResultById: (attemptId) => apiClient.get(`student/results/${attemptId}`),

  // Commercial Orders & Razorpay Checkout
  createOrder: (payload) => apiClient.post("student/orders", payload),
  getOrders: (params) => apiClient.get("student/orders", { params }),
  getOrderById: (id) => apiClient.get(`student/orders/${id}`),
  initiateOrderCheckout: (id) => apiClient.post(`student/orders/${id}/checkout`),
  verifyPayment: (payload) => apiClient.post("payments/razorpay/verify", payload),

  // Package Entitlements
  getEntitlements: () => apiClient.get("student/entitlements"),

  // 1-on-1 Career Counseling
  getCounselors: () => apiClient.get("student/counseling/counselors"),
  bookCounseling: (payload) => apiClient.post("student/counseling/book", payload),
  getCounselingBookings: () => apiClient.get("student/counseling/bookings"),
  cancelCounseling: (id, payload) => apiClient.post(`student/counseling/bookings/${id}/cancel`, payload),

  // Institution Private Invite Exam Start
  startInviteExamAttempt: (accessCode, payload) =>
    apiClient.post(`student/exam/invite/${accessCode}/start`, payload),

  // Individual Packages & Counseling Requests
  getMyPackages: () => apiClient.get("student/packages/my"),
  checkoutPackage: (packageId) => apiClient.post(`student/packages/${packageId}/checkout`),
  verifyPackagePayment: (packageId, payload) =>
    apiClient.post(`student/packages/${packageId}/verify`, payload),
  unlockTestWithPackage: (testId) =>
    apiClient.post(`student/tests/${testId}/unlock-with-package`),
  requestCounseling: (payload) =>
    apiClient.post("student/packages/counseling-request", payload),
};

export default studentApi;
