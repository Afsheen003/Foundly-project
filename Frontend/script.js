/* USERS/AUTH */

function getUsers() {
  return JSON.parse(localStorage.getItem("foundlyUsers")) || [];
}

function saveUsers(users) {
  localStorage.setItem("foundlyUsers", JSON.stringify(users));
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function setCurrentUser(user) {
  localStorage.setItem("foundlyCurrentUser", JSON.stringify(user));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("foundlyCurrentUser")) || null;
}

function logoutUser() {
  localStorage.removeItem("foundlyCurrentUser");
  window.location.replace("index.html");
}

function logoutAdmin() {
  localStorage.removeItem("foundlyAdminLoggedIn");
  window.location.replace("index.html");
}

/* LEGACY LOCAL HELPERS  */

function getLostItems() {
  return JSON.parse(localStorage.getItem("foundlyLostItems")) || [];
}

function saveLostItems(items) {
  localStorage.setItem("foundlyLostItems", JSON.stringify(items));
}

function getFoundItems() {
  return JSON.parse(localStorage.getItem("foundlyFoundItems")) || [];
}

function saveFoundItems(items) {
  localStorage.setItem("foundlyFoundItems", JSON.stringify(items));
}

function getClaims() {
  return JSON.parse(localStorage.getItem("foundlyClaims")) || [];
}

function saveClaims(claims) {
  localStorage.setItem("foundlyClaims", JSON.stringify(claims));
}

function getNotifications() {
  return JSON.parse(localStorage.getItem("foundlyNotifications")) || [];
}

function saveNotifications(notifications) {
  localStorage.setItem("foundlyNotifications", JSON.stringify(notifications));
}

/* NOTIFICATION HELPERS(legacy/fallback only)*/

function addNotification(notification) {
  const notifications = getNotifications();

  const newNotification = {
    ...notification,
    id: notification.id || notification._id || generateId("notif"),
    isRead: notification.isRead === true ? true : false,
    createdAt: notification.createdAt || new Date().toISOString()
  };

  notifications.unshift(newNotification);
  saveNotifications(notifications);
}

function getUserNotifications(email) {
  const normalizedEmail = normalizeEmail(email);

  return getNotifications().filter(n => {
    return normalizeEmail(n.userEmail || n.email) === normalizedEmail;
  });
}

function getUnreadNotificationsCount(email) {
  return getUserNotifications(email).filter(n => !n.isRead).length;
}

function markAllNotificationsAsRead(email) {
  const normalizedEmail = normalizeEmail(email);
  const notifications = getNotifications();

  notifications.forEach(n => {
    if (normalizeEmail(n.userEmail || n.email) === normalizedEmail) {
      n.isRead = true;
    }
  });

  saveNotifications(notifications);
}

function markSingleNotificationAsRead(id) {
  const notifications = getNotifications();
  const index = notifications.findIndex(
    n => String(n.id || n._id) === String(id)
  );

  if (index !== -1) {
    notifications[index].isRead = true;
    saveNotifications(notifications);
  }
}

function generateId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}

function safeJsonParse(text, fallback = []) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return fallback;
  }
}

function isAcceptedStatus(status) {
  return String(status || "").toLowerCase() === "accepted" ||
         String(status || "").toLowerCase() === "approved";
}

/* PROFILE */

function updateUserInStorage(updatedUser) {
  const users = getUsers();
  const index = users.findIndex(
    u => normalizeEmail(u.email) === normalizeEmail(updatedUser.email)
  );

  if (index !== -1) {
    users[index] = updatedUser;
    saveUsers(users);
    setCurrentUser(updatedUser);
    return true;
  }

  return false;
}

function updateUserName(name) {
  const user = getCurrentUser();
  if (!user) return false;

  const cleanName = String(name || "").trim();
  if (!cleanName) return false;

  user.name = cleanName;
  user.fullName = cleanName;
  return updateUserInStorage(user);
}

function updateUserPassword(currentPassword, newPassword) {
  const user = getCurrentUser();

  if (!user) {
    return { success: false, message: "No user logged in." };
  }

  if (user.password !== currentPassword) {
    return { success: false, message: "Incorrect current password" };
  }

  user.password = newPassword;
  updateUserInStorage(user);

  return { success: true, message: "Password updated" };
}

function getUserProfilePicture() {
  const user = getCurrentUser();
  return user && user.profilePicture ? user.profilePicture : "";
}

/* LEGACY ADMIN ACTION HELPERS */

function updateLostItemStatus(itemId, status) {
  const items = getLostItems();
  const index = items.findIndex(
    i => String(i.id || i._id) === String(itemId)
  );

  if (index === -1) return false;

  items[index].reportStatus = status;
  items[index].reviewedAt = new Date().toISOString();
  saveLostItems(items);

  return true;
}

function updateFoundItemStatus(itemId, status) {
  const items = getFoundItems();
  const index = items.findIndex(
    i => String(i.id || i._id) === String(itemId)
  );

  if (index === -1) return false;

  items[index].reportStatus = status;
  items[index].reviewedAt = new Date().toISOString();
  saveFoundItems(items);

  return true;
}

function deleteLostItemById(id) {
  saveLostItems(
    getLostItems().filter(i => String(i.id || i._id) !== String(id))
  );
}

function deleteFoundItemById(id) {
  saveFoundItems(
    getFoundItems().filter(i => String(i.id || i._id) !== String(id))
  );
}

/* LEGACY CLAIM HELPERS */

function approveClaimAndLockItem(claimId) {
  const claims = getClaims();
  const foundItems = getFoundItems();

  const claim = claims.find(c => String(c.id || c._id) === String(claimId));
  if (!claim) return false;

  claim.status = "Approved";
  claim.reviewedAt = new Date().toISOString();

  claims.forEach(c => {
    if (
      String(c.itemId) === String(claim.itemId) &&
      String(c.id || c._id) !== String(claimId)
    ) {
      c.status = "Rejected";
      c.reviewedAt = new Date().toISOString();
    }
  });

  const item = foundItems.find(
    i => String(i.id || i._id) === String(claim.itemId)
  );

  if (item) {
    item.claimed = true;
    item.claimedBy = claim.userEmail || claim.email;
  }

  saveClaims(claims);
  saveFoundItems(foundItems);

  return true;
}

function rejectClaimOnly(claimId) {
  const claims = getClaims();
  const claim = claims.find(c => String(c.id || c._id) === String(claimId));

  if (!claim) return false;

  claim.status = "Rejected";
  claim.reviewedAt = new Date().toISOString();
  saveClaims(claims);

  return true;
}

/* LEGACY MATCH SYSTEM  */

function generateMatches() {
  const lostItems = getLostItems();
  const foundItems = getFoundItems();
  const matches = [];

  lostItems.forEach(l => {
    foundItems.forEach(f => {
      let score = 0;

      const lName = String(l.itemName || "").toLowerCase().trim();
      const fName = String(f.itemName || "").toLowerCase().trim();
      const lColor = String(l.color || "").toLowerCase().trim();
      const fColor = String(f.color || "").toLowerCase().trim();
      const lPlace = String(l.place || "").toLowerCase().trim();
      const fPlace = String(f.place || "").toLowerCase().trim();

      if (lName && lName === fName) score += 40;
      if (lColor && lColor === fColor) score += 30;
      if (lPlace && lPlace === fPlace) score += 20;

      if (score > 0) {
        matches.push({
          id: generateId("match"),
          lost: l,
          found: f,
          score
        });
      }
    });
  });

  localStorage.setItem("foundlyMatches", JSON.stringify(matches));
  return matches;
}

function getAllMatches() {
  return JSON.parse(localStorage.getItem("foundlyMatches")) || [];
}

/*BACKEND CLAIM HELPERS*/

async function fetchClaimsFromAPI() {
  try {
    const res = await fetch("http://localhost:5000/api/claims");
    const text = await res.text();
    const data = safeJsonParse(text, []);

    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Error fetching claims:", err);
    return [];
  }
}

async function getClaimStatusFromAPI(itemId, userEmail) {
  const claims = await fetchClaimsFromAPI();

  const claim = claims.find(c =>
    String(c.itemId || c.foundItemId) === String(itemId) &&
    normalizeEmail(c.userEmail || c.email || c.claimerEmail) === normalizeEmail(userEmail)
  );

  return claim ? claim.status : null;
}

async function submitClaimToAPI(claimData) {
  try {
    const res = await fetch("http://localhost:5000/api/claims", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(claimData)
    });

    const text = await res.text();
    return safeJsonParse(text, null);
  } catch (err) {
    console.error("Error submitting claim:", err);
    return null;
  }
}

/*BACKEND NOTIFICATION HELPERS*/

async function fetchNotificationsFromAPIByEmail(email) {
  try {
    const res = await fetch(`http://localhost:5000/api/notifications/${encodeURIComponent(email)}`);
    const text = await res.text();
    const data = safeJsonParse(text, []);

    if (!res.ok) return [];

    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Error fetching notifications:", err);
    return [];
  }
}

async function getUnreadNotificationsCountAsync(email) {
  const apiNotifications = await fetchNotificationsFromAPIByEmail(email);

  if (apiNotifications.length > 0) {
    return apiNotifications.filter(n => !n.isRead).length;
  }

  return getUnreadNotificationsCount(email);
}

/*MULTILINGUAL SYSTEM*/

function getLanguage() {
  return localStorage.getItem("foundlyLanguage") || "en";
}

function setLanguage(lang) {
  localStorage.setItem("foundlyLanguage", lang);
}

const translations = {
  en: {
    home: "Home",
    login: "Login",
    register: "Register",
    adminPortal: "Admin Portal",
    dashboard: "Dashboard",
    reportLost: "Report Lost Item",
    reportFound: "Report Found Item",
    notifications: "Notifications",
    matchRecords: "Match Records",
    myReports: "My Reports",
    logout: "Logout",
    claimItem: "Claim Item",
    claimed: "Claimed",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    welcome: "Welcome back",
    profile: "Profile",
    myClaims: "My Claims",
    changePassword: "Change Password",
    saveProfile: "Save Profile",
    updatePassword: "Update Password",
    noClaims: "No claims submitted yet.",
    loading: "Loading...",
    account: "Account",
    lostReports: "Lost Reports",
    foundReports: "Found Reports",
    claimVerification: "Claim Verification",
    sendNotification: "Send Notification",
    search: "Search...",
    allMatches: "All Matches",
    highMatch: "High Match",
    possibleMatch: "Possible Match",
    lowMatch: "Low Match",
    submitClaim: "Submit Claim",
    alreadyClaimed: "Already Claimed",
    personalDashboard: "Personal Dashboard",
    quickActions: "Quick Actions",
    profileSettings: "Profile Settings",
    fullName: "Full Name",
    email: "Email",
    currentPassword: "Current Password",
    newPassword: "New Password",
    confirmPassword: "Confirm New Password",
    removeDisplayPicture: "Remove Display Picture",
    uploadDisplayPicture: "Upload Display Picture",
    noPicture: "No Picture",

    smartPlatform: "Smart Lost & Found Platform",
    heroTitle: "A modern and reliable way to manage lost and found records",
    heroDesc: "Foundly helps users report lost or found items, discover matches, submit claims, and receive updates.",
    whyFoundly: "Why Foundly?",
    whyDesc: "Built for faster tracking and smarter claim handling.",
    easyReporting: "Easy Reporting",
    easyReportingDesc: "Submit lost and found items easily.",
    smartMatching: "Smart Matching",
    smartMatchingDesc: "System compares item details to find matches.",
    liveUpdates: "Live Updates",
    liveUpdatesDesc: "Receive notifications instantly.",
    getStarted: "Get Started",
    getStartedDesc: "Choose how you want to use the system.",
    userLogin: "User Login",
    userLoginDesc: "Login to access your dashboard.",
    createAccount: "Create Account",
    createAccountDesc: "Register to start using Foundly.",
    adminDesc: "Admins manage reports and claims.",
    goLogin: "Go to Login",
    goRegister: "Go to Register",
    openAdmin: "Open Admin Portal",

    coreFeatures: "Core Features",
    coreFeaturesDesc: "Built to make lost and found management faster, easier, and more efficient.",
    reportLostOrFound: "Report Lost or Found Items",
    reportLostOrFoundDesc: "Users can submit item details such as category, color, location, date, and optional image upload.",
    smartMatchingFeatureDesc: "The system compares key item details such as type, color, place, and description to identify possible matches.",
    notificationsFeatureDesc: "Users receive updates when matches are found, reports are reviewed, or claim statuses change.",
    howFoundlyWorks: "How Foundly Works",
    howFoundlyWorksDesc: "A simple step-by-step process for both users and administrators.",
    loginOrRegister: "Login or Register",
    loginOrRegisterDesc: "Create an account or sign in to access the full Foundly platform.",
    submitItemDetails: "Submit Item Details",
    submitItemDetailsDesc: "Enter item information such as type, color, place, date, and upload an image if available.",
    reviewAndMatch: "Review and Match",
    reviewAndMatchDesc: "The system and admin panel work together to review reports and identify possible matches.",
    receiveUpdates: "Receive Updates",
    receiveUpdatesDesc: "Users are notified when there is a match, report update, or change in claim status.",
    finalYearProjectPrototype: "Final Year Project Prototype"
  },

  ar: {
    home: "الرئيسية",
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    adminPortal: "بوابة الإدارة",
    dashboard: "لوحة التحكم",
    reportLost: "الإبلاغ عن عنصر مفقود",
    reportFound: "الإبلاغ عن عنصر تم العثور عليه",
    notifications: "الإشعارات",
    matchRecords: "سجلات المطابقة",
    myReports: "تقاريري",
    logout: "تسجيل الخروج",
    claimItem: "المطالبة بالعنصر",
    claimed: "تمت المطالبة",
    pending: "قيد الانتظار",
    approved: "تمت الموافقة",
    rejected: "مرفوض",
    welcome: "مرحبًا بعودتك",
    profile: "الملف الشخصي",
    myClaims: "مطالباتي",
    changePassword: "تغيير كلمة المرور",
    saveProfile: "حفظ الملف الشخصي",
    updatePassword: "تحديث كلمة المرور",
    noClaims: "لا توجد مطالبات مقدمة حتى الآن.",
    loading: "جارٍ التحميل...",
    account: "الحساب",
    lostReports: "تقارير المفقودات",
    foundReports: "تقارير الموجودات",
    claimVerification: "التحقق من المطالبات",
    sendNotification: "إرسال إشعار",
    search: "بحث...",
    allMatches: "كل المطابقات",
    highMatch: "مطابقة عالية",
    possibleMatch: "مطابقة محتملة",
    lowMatch: "مطابقة منخفضة",
    submitClaim: "إرسال المطالبة",
    alreadyClaimed: "تمت المطالبة بالفعل",
    personalDashboard: "لوحة التحكم الشخصية",
    quickActions: "إجراءات سريعة",
    profileSettings: "إعدادات الملف الشخصي",
    fullName: "الاسم الكامل",
    email: "البريد الإلكتروني",
    currentPassword: "كلمة المرور الحالية",
    newPassword: "كلمة المرور الجديدة",
    confirmPassword: "تأكيد كلمة المرور الجديدة",
    removeDisplayPicture: "إزالة صورة العرض",
    uploadDisplayPicture: "رفع صورة عرض",
    noPicture: "لا توجد صورة",

    smartPlatform: "منصة المفقودات الذكية",
    heroTitle: "طريقة حديثة وموثوقة لإدارة المفقودات",
    heroDesc: "يساعدك Foundly في الإبلاغ عن العناصر المفقودة أو الموجودة واكتشاف التطابقات وتلقي التحديثات.",
    whyFoundly: "لماذا Foundly؟",
    whyDesc: "مصمم لتتبع أسرع وإدارة مطالبات أكثر ذكاءً.",
    easyReporting: "إبلاغ سهل",
    easyReportingDesc: "أدخل بيانات العناصر بسهولة.",
    smartMatching: "مطابقة ذكية",
    smartMatchingDesc: "يقارن النظام التفاصيل لاكتشاف التطابق.",
    liveUpdates: "تحديثات مباشرة",
    liveUpdatesDesc: "استلم إشعارات فورية.",
    getStarted: "ابدأ الآن",
    getStartedDesc: "اختر كيف تريد استخدام النظام.",
    userLogin: "دخول المستخدم",
    userLoginDesc: "سجل الدخول للوصول للوحة التحكم.",
    createAccount: "إنشاء حساب",
    createAccountDesc: "سجل حساب جديد للبدء.",
    adminDesc: "المسؤول يدير التقارير والمطالبات.",
    goLogin: "اذهب لتسجيل الدخول",
    goRegister: "اذهب للتسجيل",
    openAdmin: "فتح بوابة الإدارة",

    coreFeatures: "الميزات الأساسية",
    coreFeaturesDesc: "مصمم لجعل إدارة المفقودات أسرع وأسهل وأكثر كفاءة.",
    reportLostOrFound: "الإبلاغ عن عنصر مفقود أو تم العثور عليه",
    reportLostOrFoundDesc: "يمكن للمستخدمين إدخال تفاصيل العنصر مثل الفئة واللون والموقع والتاريخ والصورة الاختيارية.",
    smartMatchingFeatureDesc: "يقارن النظام تفاصيل العنصر مثل النوع واللون والمكان والوصف لتحديد التطابقات المحتملة.",
    notificationsFeatureDesc: "يتلقى المستخدمون تحديثات عند العثور على تطابقات أو مراجعة التقارير أو تغيير حالة المطالبات.",
    howFoundlyWorks: "كيف يعمل Foundly",
    howFoundlyWorksDesc: "خطوات بسيطة لكل من المستخدمين والإداريين.",
    loginOrRegister: "تسجيل الدخول أو إنشاء حساب",
    loginOrRegisterDesc: "أنشئ حسابًا أو سجّل الدخول للوصول الكامل إلى المنصة.",
    submitItemDetails: "إدخال تفاصيل العنصر",
    submitItemDetailsDesc: "أدخل معلومات العنصر مثل النوع واللون والمكان والتاريخ وارفع صورة إذا كانت متاحة.",
    reviewAndMatch: "المراجعة والمطابقة",
    reviewAndMatchDesc: "يعمل النظام ولوحة الإدارة معًا لمراجعة التقارير وتحديد التطابقات المحتملة.",
    receiveUpdates: "استلام التحديثات",
    receiveUpdatesDesc: "يتم إشعار المستخدمين عند وجود تطابق أو تحديث في التقرير أو تغيير في حالة المطالبة.",
    finalYearProjectPrototype: "نموذج مشروع السنة النهائية"
  }
};

function t(key) {
  const lang = getLanguage();
  return (translations[lang] && translations[lang][key]) || key;
}

function applyDirection() {
  const lang = getLanguage();
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.documentElement.lang = lang;
}

function changeLang(lang) {
  setLanguage(lang);
  applyDirection();
  location.reload();
}

function getLanguageOptionsHTML() {
  const lang = getLanguage();
  return `
    <select onchange="changeLang(this.value)" style="padding:8px 10px;border-radius:10px;background:#0f172a;color:#fff;border:1px solid rgba(148,163,184,0.22);">
      <option value="en" ${lang === "en" ? "selected" : ""}>EN</option>
      <option value="ar" ${lang === "ar" ? "selected" : ""}>AR</option>
    </select>
  `;
}

document.addEventListener("DOMContentLoaded", applyDirection);