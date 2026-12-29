
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  Camera,
  UserRound,
  Sparkles,
  CalendarDays,
  TrendingUp,
  MessageCircle,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  User,
  SlidersHorizontal,
  ShieldCheck,
  Bell,
  LockKeyhole,
  Database,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  ChevronRight,
  Trash2,
  CircleHelp,
  CheckCircle2,
  AlertCircle,
  Heart,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

const settingsTabs = [
  { id: "general", label: "General Information", icon: User },
  { id: "skin", label: "Skin Preferences", icon: SlidersHorizontal },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "account", label: "Account", icon: UserRound },
  { id: "privacy", label: "Data & Privacy", icon: Database },
];

const defaultPreferences = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  dateOfBirth: "",
  newPassword: "",
  skinType: "Not specified",
  skinConcerns: [],
  preferredBrands: [],
  excludedIngredients: "",
  fragranceFree: false,
  preferredBudget: "No preference",
  shoppingRegion: "Kenya",
  emailNotifications: true,
  routineReminders: true,
  progressReminders: true,
  productUpdates: false,
  securityAlerts: true,
};

const concernOptions = [
  "Acne",
  "Hyperpigmentation",
  "Dryness",
  "Oiliness",
  "Redness",
  "Sensitivity",
  "Fine lines",
  "Uneven skin tone",
];

const brandOptions = [
  "CeraVe",
  "La Roche-Posay",
  "Anua",
  "COSRX",
  "The Ordinary",
  "Purito Seoul",
  "Cetaphil",
  "Beauty of Joseon",
];

function Settings() {
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();

  const fullName = user?.full_name || user?.username || "";
  const nameParts = fullName.trim().split(/\s+/);

  const initialPreferences = {
    ...defaultPreferences,
    firstName: nameParts[0] || "",
    lastName: nameParts.slice(1).join(" "),
    email: user?.email || "",
  };

  const [activeTab, setActiveTab] = useState("account");
  const [form, setForm] = useState(initialPreferences);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");

  // Account deletion state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
    setNotice("");
  };

  const toggleArrayValue = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: previous[field].includes(value)
        ? previous[field].filter((item) => item !== value)
        : [...previous[field], value],
    }));
    setNotice("");
  };

  const handleCancel = () => {
    setForm(initialPreferences);
    setNotice("Your unsaved changes have been reset.");
    setNoticeType("success");
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setNotice("Please enter your first and last name.");
      setNoticeType("error");
      return;
    }

    if (form.newPassword && form.newPassword.length < 8) {
      setNotice("Your new password must contain at least 8 characters.");
      setNoticeType("error");
      return;
    }

    setNotice(
      "Your changes are currently held in this session. Persistent saving will be enabled when the settings backend endpoints are connected."
    );
    setNoticeType("info");
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Permanently delete the authenticated user's account.
  const handleDeleteAccount = async (event) => {
    event.preventDefault();

    if (!deletePassword.trim()) {
      setDeleteError("Please enter your current password.");
      return;
    }

    if (!token) {
      setDeleteError(
        "Your login session has expired. Please sign in again."
      );
      return;
    }

    setDeleteLoading(true);
    setDeleteError("");

    try {
      await apiRequest(
        "/api/v1/auth/me",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            password: deletePassword,
          }),
        },
        token
      );

      // Clear the local authentication session after successful deletion.
      logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setDeleteError(
        error.message ||
          "Unable to delete your account. Please try again."
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const openDeleteDialog = () => {
    setDeletePassword("");
    setDeleteError("");
    setShowDeletePassword(false);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    if (deleteLoading) return;

    setDeleteDialogOpen(false);
    setDeletePassword("");
    setDeleteError("");
    setShowDeletePassword(false);
  };

  const closeSidebar = () => setSidebarOpen(false);

  const navigationItems = [
    { label: "Overview", icon: Home, path: "/dashboard" },
    { label: "Skin Assessment", icon: Camera, path: "/assessment" },
    { label: "My Skin Profile", icon: UserRound },
    {
      label: "Product Recommendations",
      icon: Sparkles,
      path: "/products",
    },
    { label: "My Routine", icon: CalendarDays, path: "/routine" },
    { label: "Skin Progress", icon: TrendingUp, path: "/progress" },
    { label: "AI Assistant", icon: MessageCircle },
  ];

  const renderAccount = () => (
    <>
      <SectionHeading
        title="Account"
        description="Manage your personal account information and profile details."
      />

      <div className="settings-subheading">
        <div>
          <h3>My Profile</h3>
          <p>Keep your personal information up to date.</p>
        </div>
        <div className="settings-profile-icon">
          <UserRound size={19} />
        </div>
      </div>

      <div className="settings-form-grid">
        <FormField label="First Name" required>
          <input
            value={form.firstName}
            onChange={(e) => updateField("firstName", e.target.value)}
            placeholder="Enter first name"
          />
        </FormField>

        <FormField label="Last Name" required>
          <input
            value={form.lastName}
            onChange={(e) => updateField("lastName", e.target.value)}
            placeholder="Enter last name"
          />
        </FormField>

        <FormField label="Phone Number">
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="+254 7XX XXX XXX"
          />
        </FormField>

        <FormField label="Email Address">
          <input
            type="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="Enter email address"
          />
        </FormField>

        <FormField label="Date of Birth">
          <input
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => updateField("dateOfBirth", e.target.value)}
          />
        </FormField>

        <FormField label="New Password">
          <PasswordInput
            value={form.newPassword}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            onChange={(value) => updateField("newPassword", value)}
          />
          <small>Leave blank if you do not want to change your password.</small>
        </FormField>
      </div>

      <div className="settings-subheading settings-status-heading">
        <div>
          <h3>Account Status</h3>
          <p>Your current account information.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        <ReadOnlyField label="Account Type" value="Not available" />
        <ReadOnlyField
          label="Subscription / Plan Status"
          value="Not available"
        />
      </div>

      <div className="settings-secondary-action">
        <div>
          <h3>Your Skin Profile</h3>
          <p>
            Review or update your skin assessment and recorded skin type.
          </p>
        </div>
        <button
          type="button"
          className="settings-primary-button"
          onClick={() => navigate("/assessment")}
        >
          <Sparkles size={14} />
          Update Skin Profile
        </button>
      </div>

      <DangerZone onDeleteClick={openDeleteDialog} />
    </>
  );

  const renderGeneral = () => (
    <>
      <SectionHeading
        title="General Information"
        description="Manage the personal details associated with your DERMA-SENSE AI account."
      />

      <div className="settings-subheading">
        <div>
          <h3>Personal Details</h3>
          <p>Your basic contact and profile information.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        <FormField label="First Name" required>
          <input
            value={form.firstName}
            onChange={(e) => updateField("firstName", e.target.value)}
            placeholder="First name"
          />
        </FormField>

        <FormField label="Last Name" required>
          <input
            value={form.lastName}
            onChange={(e) => updateField("lastName", e.target.value)}
            placeholder="Last name"
          />
        </FormField>

        <FormField label="Email Address">
          <input
            type="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="Email address"
          />
        </FormField>

        <FormField label="Phone Number">
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="+254 7XX XXX XXX"
          />
        </FormField>

        <FormField label="Date of Birth">
          <input
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => updateField("dateOfBirth", e.target.value)}
          />
        </FormField>
      </div>
    </>
  );

  const renderSkinPreferences = () => (
    <>
      <SectionHeading
        title="Skin Preferences"
        description="Personalise your skincare recommendations based on your needs and preferences."
      />

      <div className="settings-subheading">
        <div>
          <h3>Skin Information</h3>
          <p>Tell us more about your skincare needs.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        <FormField label="Preferred Skin Type">
          <select
            value={form.skinType}
            onChange={(e) => updateField("skinType", e.target.value)}
          >
            <option>Not specified</option>
            <option>Normal</option>
            <option>Dry</option>
            <option>Oily</option>
            <option>Combination</option>
            <option>Sensitive</option>
          </select>
        </FormField>

        <FormField label="Preferred Budget">
          <select
            value={form.preferredBudget}
            onChange={(e) => updateField("preferredBudget", e.target.value)}
          >
            <option>No preference</option>
            <option>Budget-friendly</option>
            <option>Mid-range</option>
            <option>Premium</option>
            <option>Flexible</option>
          </select>
        </FormField>

        <FormField label="Shopping Region">
          <select
            value={form.shoppingRegion}
            onChange={(e) => updateField("shoppingRegion", e.target.value)}
          >
            <option>Kenya</option>
            <option>International</option>
            <option>United States</option>
            <option>United Kingdom</option>
            <option>European Union</option>
            <option>South Korea</option>
          </select>
        </FormField>
      </div>

      <PreferenceGroup
        title="Skin Concerns"
        description="Choose the concerns you would like your recommendations to consider."
        options={concernOptions}
        selected={form.skinConcerns}
        onToggle={(value) => toggleArrayValue("skinConcerns", value)}
      />

      <PreferenceGroup
        title="Preferred Skincare Brands"
        description="Select brands you would like to see in your recommendations."
        options={brandOptions}
        selected={form.preferredBrands}
        onToggle={(value) => toggleArrayValue("preferredBrands", value)}
      />

      <div className="settings-subheading">
        <div>
          <h3>Ingredient Preferences</h3>
          <p>Specify ingredients you prefer to avoid.</p>
        </div>
      </div>

      <FormField label="Excluded Ingredients">
        <textarea
          value={form.excludedIngredients}
          onChange={(e) => updateField("excludedIngredients", e.target.value)}
          placeholder="Enter ingredients separated by commas..."
          rows={3}
        />
      </FormField>

      <PreferenceToggle
        title="Prefer fragrance-free products"
        description="Prioritise products without added fragrance."
        checked={form.fragranceFree}
        onChange={(value) => updateField("fragranceFree", value)}
      />
    </>
  );

  const renderSecurity = () => (
    <>
      <SectionHeading
        title="Security"
        description="Manage your password and keep your account protected."
      />

      <div className="settings-security-card">
        <div className="settings-security-icon">
          <LockKeyhole size={19} />
        </div>
        <div>
          <h3>Password Management</h3>
          <p>Use a strong, unique password to protect your account.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        <FormField label="New Password">
          <PasswordInput
            value={form.newPassword}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            onChange={(value) => updateField("newPassword", value)}
          />
        </FormField>
      </div>

      <div className="settings-info-note">
        <CircleHelp size={16} />
        <p>
          Password changes are not yet connected to the backend. Do not enter
          a password here expecting it to be changed.
        </p>
      </div>

      <div className="settings-subheading">
        <div>
          <h3>Security Notifications</h3>
          <p>Choose whether you want to receive security alerts.</p>
        </div>
      </div>

      <PreferenceToggle
        title="Account security alerts"
        description="Receive notifications about important account security events."
        checked={form.securityAlerts}
        onChange={(value) => updateField("securityAlerts", value)}
      />
    </>
  );

  const renderNotifications = () => (
    <>
      <SectionHeading
        title="Notifications"
        description="Choose which skincare and account updates you would like to receive."
      />

      <div className="settings-subheading">
        <div>
          <h3>Skincare Notifications</h3>
          <p>Stay informed about your skincare journey.</p>
        </div>
      </div>

      <PreferenceToggle
        title="Email notifications"
        description="Receive important updates through your email."
        checked={form.emailNotifications}
        onChange={(value) => updateField("emailNotifications", value)}
      />

      <PreferenceToggle
        title="Skincare routine reminders"
        description="Receive reminders to follow your daily skincare routine."
        checked={form.routineReminders}
        onChange={(value) => updateField("routineReminders", value)}
      />

      <PreferenceToggle
        title="Skin progress reminders"
        description="Receive reminders to record and review your skin progress."
        checked={form.progressReminders}
        onChange={(value) => updateField("progressReminders", value)}
      />

      <PreferenceToggle
        title="Product recommendation updates"
        description="Receive updates about skincare products and recommendations."
        checked={form.productUpdates}
        onChange={(value) => updateField("productUpdates", value)}
      />

      <PreferenceToggle
        title="Security notifications"
        description="Receive important account security alerts."
        checked={form.securityAlerts}
        onChange={(value) => updateField("securityAlerts", value)}
      />
    </>
  );

  const renderPrivacy = () => (
    <>
      <SectionHeading
        title="Data & Privacy"
        description="Understand and manage the information associated with your account."
      />

      <div className="settings-privacy-card">
        <div className="settings-privacy-icon">
          <ShieldCheck size={19} />
        </div>
        <div>
          <h3>Your Privacy Matters</h3>
          <p>
            Your facial images, assessment results, and skincare information
            should be handled responsibly.
          </p>
        </div>
      </div>

      <div className="settings-subheading">
        <div>
          <h3>Personal Data</h3>
          <p>Available privacy actions and information.</p>
        </div>
      </div>

      <div className="settings-privacy-row">
        <div>
          <h4>Account information</h4>
          <p>Personal details associated with your account.</p>
        </div>
        <span className="settings-status-label">Account data</span>
      </div>

      <div className="settings-privacy-row">
        <div>
          <h4>Skin assessment history</h4>
          <p>Saved skin assessment results and progress records.</p>
        </div>
        <span className="settings-status-label">Assessment data</span>
      </div>

      <div className="settings-privacy-row">
        <div>
          <h4>Facial images</h4>
          <p>Images submitted for AI-assisted skin assessments.</p>
        </div>
        <span className="settings-status-label">Image data</span>
      </div>

      <div className="settings-info-note">
        <CircleHelp size={16} />
        <p>
          Account deletion is available below. Data export is not currently
          available.
        </p>
      </div>

      <div className="settings-secondary-action">
        <div>
          <h3>Need help with your data?</h3>
          <p>Contact support for questions about your personal information.</p>
        </div>
        <button
          type="button"
          className="settings-outline-button"
          onClick={() => {
            setNotice(
              "Please contact the DERMA-SENSE AI support team when support contact details are available."
            );
            setNoticeType("info");
          }}
        >
          <CircleHelp size={14} />
          Learn More
        </button>
      </div>

      <DangerZone onDeleteClick={openDeleteDialog} />
    </>
  );

  const renderActivePanel = () => {
    switch (activeTab) {
      case "general":
        return renderGeneral();
      case "skin":
        return renderSkinPreferences();
      case "security":
        return renderSecurity();
      case "notifications":
        return renderNotifications();
      case "privacy":
        return renderPrivacy();
      case "account":
      default:
        return renderAccount();
    }
  };

  const displayName =
    user?.full_name || user?.username || "DERMA-SENSE User";

  return (
    <main className="settings-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        .settings-page {
          --settings-bg: #FAF7FF;
          --settings-sidebar: #F5F0FF;
          --settings-primary: #7C3AED;
          --settings-primary-hover: #6D28D9;
          --settings-soft: #F1E9FF;
          --settings-border: #E7DDF5;
          --settings-heading: #302044;
          --settings-text: #6B6078;

          min-height: 100vh;
          display: flex;
          background: var(--settings-bg);
          color: var(--settings-heading);
          font-family: 'DM Sans', sans-serif;
        }

        .settings-page * {
          box-sizing: border-box;
        }

        .settings-sidebar {
          width: 225px;
          min-width: 225px;
          height: 100vh;
          position: sticky;
          top: 0;
          padding: 15px 12px;
          display: flex;
          flex-direction: column;
          background: var(--settings-sidebar);
          border-right: 1px solid var(--settings-border);
        }

        .settings-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 0 0 19px 5px;
          color: var(--settings-primary);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 13px;
          font-weight: 800;
          line-height: 1.15;
          text-decoration: none;
        }

        .settings-brand-mark {
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: var(--settings-primary);
          color: white;
          font-size: 21px;
        }

        .settings-brand-text {
          display: flex;
          flex-direction: column;
          letter-spacing: 0.3px;
        }

        .settings-sidebar-label {
          margin: 0 0 7px 9px;
          color: var(--settings-text);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.9px;
        }

        .settings-sidebar-nav,
        .settings-sidebar-bottom {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .settings-sidebar-link {
          width: 100%;
          min-height: 35px;
          padding: 0 10px;
          display: flex;
          align-items: center;
          gap: 9px;
          border: none;
          border-radius: 9px;
          background: transparent;
          color: var(--settings-heading);
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .settings-sidebar-link:hover {
          background: #EDE3FF;
          color: var(--settings-primary);
        }

        .settings-sidebar-link.active {
          background: #E7D9FF;
          color: #6425C5;
          font-weight: 800;
          box-shadow: inset 3px 0 0 var(--settings-primary);
        }

        .settings-sidebar-bottom {
          margin-top: auto;
          padding-top: 12px;
          border-top: 1px solid var(--settings-border);
        }

        .settings-mood-card {
          margin-top: 10px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          border: 1px solid #E6D8FF;
          border-radius: 11px;
          background: #EDE3FF;
          text-align: center;
        }

        .settings-mood-card svg {
          color: var(--settings-primary);
        }

        .settings-mood-card p {
          margin: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 11px;
          font-weight: 700;
          line-height: 1.3;
        }

        .settings-main {
          min-width: 0;
          flex: 1;
          height: 100vh;
          overflow-y: auto;
          padding: 0 23px 14px;
        }

        .settings-topbar {
          min-height: 49px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          border-bottom: 1px solid var(--settings-border);
        }

        .settings-topbar-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .settings-topbar-left h2 {
          margin: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px;
          font-weight: 800;
        }

        .settings-user {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-left: 11px;
          border-left: 1px solid var(--settings-border);
        }

        .settings-avatar {
          width: 31px;
          height: 31px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: var(--settings-primary);
          color: white;
          font-size: 12px;
          font-weight: 800;
        }

        .settings-user-details strong {
          display: block;
          max-width: 160px;
          overflow: hidden;
          font-size: 10px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .settings-user-details span {
          display: block;
          margin-top: 2px;
          color: var(--settings-text);
          font-size: 9px;
        }

        .settings-icon-button {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border: 1px solid var(--settings-border);
          border-radius: 8px;
          background: white;
          color: var(--settings-primary);
          cursor: pointer;
        }

        .settings-mobile-menu {
          display: none;
        }

        .settings-content {
          width: 100%;
          max-width: 1250px;
          margin: 0 auto;
          padding-top: 13px;
        }

        .settings-page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 12px;
        }

        .settings-page-header h1 {
          margin: 0 0 3px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 23px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .settings-page-header p {
          margin: 0;
          color: var(--settings-text);
          font-size: 10px;
        }

        .settings-header-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
        }

        .settings-primary-button,
        .settings-outline-button {
          min-height: 33px;
          padding: 0 11px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          border-radius: 8px;
          font-family: inherit;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .settings-primary-button {
          border: 1px solid var(--settings-primary);
          background: var(--settings-primary);
          color: white;
        }

        .settings-primary-button:hover {
          border-color: var(--settings-primary-hover);
          background: var(--settings-primary-hover);
        }

        .settings-outline-button {
          border: 1px solid var(--settings-border);
          background: white;
          color: var(--settings-heading);
        }

        .settings-outline-button:hover {
          border-color: var(--settings-primary);
          color: var(--settings-primary);
          background: var(--settings-soft);
        }

        .settings-layout {
          display: grid;
          grid-template-columns: 205px minmax(0, 1fr);
          align-items: start;
          gap: 13px;
        }

        .settings-subnav {
          padding: 9px;
          border: 1px solid var(--settings-border);
          border-radius: 11px;
          background: white;
        }

        .settings-subnav-label {
          margin: 3px 6px 7px;
          color: var(--settings-text);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        .settings-tab {
          width: 100%;
          min-height: 35px;
          padding: 0 9px;
          display: flex;
          align-items: center;
          gap: 8px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: var(--settings-heading);
          font-family: inherit;
          font-size: 10px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .settings-tab:hover {
          background: #F8F4FF;
          color: var(--settings-primary);
        }

        .settings-tab.active {
          background: var(--settings-soft);
          color: var(--settings-primary);
          font-weight: 800;
        }

        .settings-tab svg {
          flex-shrink: 0;
        }

        .settings-panel {
          min-width: 0;
          padding: 16px 19px;
          border: 1px solid var(--settings-border);
          border-radius: 11px;
          background: white;
          box-shadow: 0 3px 12px rgba(76, 29, 149, 0.04);
        }

        .settings-section-heading {
          padding-bottom: 11px;
          margin-bottom: 13px;
          border-bottom: 1px solid var(--settings-border);
        }

        .settings-section-heading h2 {
          margin: 0 0 3px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 17px;
          font-weight: 800;
        }

        .settings-section-heading p {
          margin: 0;
          color: var(--settings-text);
          font-size: 10px;
          line-height: 1.4;
        }

        .settings-subheading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 0 0 9px;
        }

        .settings-subheading h3 {
          margin: 0 0 2px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 12px;
          font-weight: 800;
        }

        .settings-subheading p {
          margin: 0;
          color: var(--settings-text);
          font-size: 9px;
        }

        .settings-profile-icon,
        .settings-security-icon,
        .settings-privacy-icon {
          width: 33px;
          height: 33px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: var(--settings-soft);
          color: var(--settings-primary);
        }

        .settings-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px 13px;
          margin-bottom: 13px;
        }

        .settings-field {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .settings-field label {
          color: var(--settings-heading);
          font-size: 9px;
          font-weight: 700;
        }

        .settings-required {
          color: #DC2626;
        }

        .settings-field input,
        .settings-field select,
        .settings-field textarea {
          width: 100%;
          min-height: 34px;
          padding: 7px 9px;
          border: 1px solid var(--settings-border);
          border-radius: 7px;
          outline: none;
          background: white;
          color: var(--settings-heading);
          font-family: inherit;
          font-size: 10px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .settings-field textarea {
          min-height: 60px;
          resize: vertical;
        }

        .settings-field input:focus,
        .settings-field select:focus,
        .settings-field textarea:focus {
          border-color: var(--settings-primary);
          box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.09);
        }

        .settings-field input::placeholder,
        .settings-field textarea::placeholder {
          color: #A49AAF;
        }

        .settings-field small {
          color: var(--settings-text);
          font-size: 8px;
          line-height: 1.4;
        }

        .settings-password-input {
          position: relative;
        }

        .settings-password-input input {
          padding-right: 36px;
        }

        .settings-password-input button {
          position: absolute;
          top: 50%;
          right: 8px;
          display: grid;
          place-items: center;
          padding: 3px;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: var(--settings-text);
          cursor: pointer;
        }

        .settings-readonly {
          min-height: 34px;
          padding: 7px 9px;
          display: flex;
          align-items: center;
          border: 1px solid var(--settings-border);
          border-radius: 7px;
          background: #FAF8FD;
          color: var(--settings-text);
          font-size: 10px;
        }

        .settings-status-heading {
          margin-top: 3px;
        }

        .settings-secondary-action {
          padding: 10px 12px;
          margin: 4px 0 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          border: 1px solid var(--settings-border);
          border-radius: 9px;
          background: #FCFAFF;
        }

        .settings-secondary-action h3 {
          margin: 0 0 3px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 10px;
          font-weight: 800;
        }

        .settings-secondary-action p {
          margin: 0;
          color: var(--settings-text);
          font-size: 9px;
          line-height: 1.4;
        }

        .settings-danger-zone {
          padding-top: 11px;
          margin-top: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          border-top: 1px solid var(--settings-border);
        }

        .settings-danger-copy {
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }

        .settings-danger-icon {
          width: 29px;
          height: 29px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 8px;
          background: #FFF1F2;
          color: #DC2626;
        }

        .settings-danger-copy h3 {
          margin: 0 0 3px;
          color: #B42332;
          font-size: 10px;
          font-weight: 800;
        }

        .settings-danger-copy p {
          max-width: 330px;
          margin: 0;
          color: var(--settings-text);
          font-size: 8px;
          line-height: 1.4;
        }

        .settings-danger-actions {
          display: flex;
          flex-shrink: 0;
          gap: 6px;
        }

        .settings-delete-button {
          min-height: 30px;
          padding: 0 9px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: 1px solid #E9A5AD;
          border-radius: 7px;
          background: white;
          color: #C12D3B;
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
          opacity: 1;
          transition: background 0.2s ease;
        }

        .settings-delete-button:hover {
          background: #FFF1F2;
        }

        .settings-learn-button {
          min-height: 30px;
          padding: 0 9px;
          border: 1px solid var(--settings-border);
          border-radius: 7px;
          background: white;
          color: var(--settings-heading);
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .settings-preference-group {
          margin: 13px 0;
        }

        .settings-preference-group h3 {
          margin: 0 0 3px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 11px;
        }

        .settings-preference-group > p {
          margin: 0 0 8px;
          color: var(--settings-text);
          font-size: 9px;
          line-height: 1.4;
        }

        .settings-choice-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
        }

        .settings-choice {
          min-height: 30px;
          padding: 5px 7px;
          display: flex;
          align-items: center;
          gap: 6px;
          border: 1px solid var(--settings-border);
          border-radius: 7px;
          background: white;
          color: var(--settings-heading);
          font-size: 9px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .settings-choice.selected {
          border-color: #B99AEF;
          background: var(--settings-soft);
          color: var(--settings-primary);
          font-weight: 700;
        }

        .settings-choice input {
          width: 13px;
          height: 13px;
          margin: 0;
          accent-color: var(--settings-primary);
        }

        .settings-toggle-row {
          min-height: 49px;
          padding: 8px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          border-bottom: 1px solid #F0EAF6;
        }

        .settings-toggle-row:last-child {
          border-bottom: none;
        }

        .settings-toggle-copy h4 {
          margin: 0 0 2px;
          font-size: 10px;
          font-weight: 700;
        }

        .settings-toggle-copy p {
          margin: 0;
          color: var(--settings-text);
          font-size: 9px;
          line-height: 1.4;
        }

        .settings-switch {
          position: relative;
          width: 37px;
          height: 21px;
          flex-shrink: 0;
          border: none;
          border-radius: 20px;
          background: #D6CDDF;
          cursor: pointer;
          transition: background 0.2s;
        }

        .settings-switch.on {
          background: var(--settings-primary);
        }

        .settings-switch span {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          background: white;
          transition: transform 0.2s;
        }

        .settings-switch.on span {
          transform: translateX(16px);
        }

        .settings-security-card,
        .settings-privacy-card {
          padding: 10px;
          margin-bottom: 13px;
          display: flex;
          align-items: center;
          gap: 9px;
          border: 1px solid var(--settings-border);
          border-radius: 9px;
          background: #FCFAFF;
        }

        .settings-security-card h3,
        .settings-privacy-card h3 {
          margin: 0 0 3px;
          font-size: 10px;
          font-weight: 800;
        }

        .settings-security-card p,
        .settings-privacy-card p {
          margin: 0;
          color: var(--settings-text);
          font-size: 9px;
          line-height: 1.4;
        }

        .settings-info-note {
          padding: 9px;
          margin: 9px 0;
          display: flex;
          align-items: flex-start;
          gap: 8px;
          border: 1px solid #E3D5F5;
          border-radius: 8px;
          background: #F8F4FF;
          color: var(--settings-primary);
        }

        .settings-info-note svg {
          flex-shrink: 0;
        }

        .settings-info-note p {
          margin: 0;
          color: var(--settings-text);
          font-size: 9px;
          line-height: 1.4;
        }

        .settings-privacy-row {
          min-height: 48px;
          padding: 8px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          border-bottom: 1px solid #F0EAF6;
        }

        .settings-privacy-row h4 {
          margin: 0 0 2px;
          font-size: 10px;
        }

        .settings-privacy-row p {
          margin: 0;
          color: var(--settings-text);
          font-size: 9px;
        }

        .settings-status-label {
          padding: 4px 7px;
          flex-shrink: 0;
          border-radius: 20px;
          background: var(--settings-soft);
          color: var(--settings-primary);
          font-size: 8px;
          font-weight: 700;
        }

        .settings-notice {
          padding: 8px 10px;
          margin-bottom: 10px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
          border: 1px solid var(--settings-border);
          border-radius: 8px;
          background: var(--settings-soft);
          color: var(--settings-heading);
          font-size: 9px;
          line-height: 1.4;
        }

        .settings-notice.error {
          border-color: #F1C3C8;
          background: #FFF1F2;
          color: #A51D32;
        }

        .settings-notice.info {
          background: #F8F4FF;
        }

        .settings-notice svg {
          flex-shrink: 0;
        }

        /* Account deletion confirmation dialog */

        .settings-modal-overlay {
          position: fixed;
          z-index: 100;
          inset: 0;
          padding: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(35, 20, 55, 0.55);
        }

        .settings-delete-modal {
          width: 100%;
          max-width: 420px;
          padding: 24px;
          border: 1px solid var(--settings-border);
          border-radius: 14px;
          background: white;
          box-shadow: 0 15px 50px rgba(35, 20, 55, 0.2);
        }

        .settings-modal-icon {
          width: 43px;
          height: 43px;
          margin-bottom: 14px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: #FFF1F2;
          color: #DC2626;
        }

        .settings-delete-modal h2 {
          margin: 0 0 8px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 18px;
          font-weight: 800;
        }

        .settings-modal-description {
          margin: 0 0 14px;
          color: var(--settings-text);
          font-size: 11px;
          line-height: 1.6;
        }

        .settings-modal-warning {
          padding: 10px;
          margin-bottom: 17px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
          border: 1px solid #F1C3C8;
          border-radius: 8px;
          background: #FFF5F5;
          color: #A51D32;
          font-size: 10px;
          line-height: 1.5;
        }

        .settings-modal-warning svg {
          flex-shrink: 0;
        }

        .settings-modal-error {
          padding: 9px;
          margin-top: 10px;
          display: flex;
          align-items: flex-start;
          gap: 7px;
          border: 1px solid #F1C3C8;
          border-radius: 7px;
          background: #FFF1F2;
          color: #A51D32;
          font-size: 10px;
          line-height: 1.4;
        }

        .settings-modal-error svg {
          flex-shrink: 0;
        }

        .settings-modal-actions {
          margin-top: 20px;
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        .settings-confirm-delete {
          min-height: 34px;
          padding: 0 11px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          border: 1px solid #C6283D;
          border-radius: 8px;
          background: #C6283D;
          color: white;
          font-family: inherit;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .settings-confirm-delete:hover:not(:disabled) {
          background: #A91F32;
        }

        .settings-confirm-delete:disabled {
          cursor: not-allowed;
          opacity: 0.55;
        }

        .settings-modal-actions button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .settings-mobile-overlay {
          display: none;
        }

        @media (max-width: 1050px) and (min-width: 761px) {
          .settings-sidebar {
            width: 205px;
            min-width: 205px;
          }

          .settings-main {
            padding-right: 16px;
            padding-left: 16px;
          }

          .settings-layout {
            grid-template-columns: 180px minmax(0, 1fr);
          }

          .settings-panel {
            padding: 14px;
          }

          .settings-danger-zone {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media (max-width: 760px) {
          .settings-sidebar {
            position: fixed;
            z-index: 30;
            top: 0;
            bottom: 0;
            left: 0;
            width: 265px;
            min-width: 265px;
            height: 100vh;
            transform: translateX(-100%);
            transition: transform 0.25s ease;
          }

          .settings-sidebar.open {
            transform: translateX(0);
          }

          .settings-mobile-overlay {
            position: fixed;
            z-index: 29;
            inset: 0;
            display: block;
            border: none;
            background: rgba(35, 20, 55, 0.45);
          }

          .settings-main {
            width: 100%;
            height: auto;
            min-height: 100vh;
            overflow: visible;
            padding: 0 15px 20px;
          }

          .settings-mobile-menu {
            display: grid;
          }

          .settings-layout {
            grid-template-columns: 1fr;
          }

          .settings-subnav {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 5px;
          }

          .settings-subnav-label {
            grid-column: 1 / -1;
          }

          .settings-tab {
            min-height: 35px;
            font-size: 9px;
          }

          .settings-panel {
            padding: 14px;
          }
        }

        @media (max-width: 520px) {
          .settings-main {
            padding-right: 11px;
            padding-left: 11px;
          }

          .settings-topbar {
            min-height: 55px;
          }

          .settings-user-details {
            display: none;
          }

          .settings-page-header {
            align-items: flex-start;
            flex-direction: column;
            gap: 10px;
          }

          .settings-page-header h1 {
            font-size: 22px;
          }

          .settings-header-actions {
            width: 100%;
          }

          .settings-header-actions button {
            flex: 1;
          }

          .settings-form-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .settings-choice-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .settings-secondary-action {
            align-items: flex-start;
            flex-direction: column;
          }

          .settings-danger-zone {
            align-items: flex-start;
            flex-direction: column;
          }

          .settings-danger-actions {
            width: 100%;
          }

          .settings-danger-actions button {
            flex: 1;
            justify-content: center;
          }

          .settings-privacy-row {
            align-items: flex-start;
            flex-direction: column;
          }

          .settings-delete-modal {
            padding: 19px;
          }

          .settings-modal-actions {
            flex-direction: column-reverse;
          }

          .settings-modal-actions button {
            width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .settings-page *,
          .settings-page *::before,
          .settings-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Account deletion dialog */}
      {deleteDialogOpen && (
        <div
          className="settings-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeleteDialog();
            }
          }}
        >
          <section
            className="settings-delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
          >
            <div className="settings-modal-icon">
              <Trash2 size={23} />
            </div>

            <h2 id="delete-account-title">Delete your account?</h2>

            <p className="settings-modal-description">
              This action is permanent. Your account and associated
              personal data, including saved skin assessments and
              skincare routine information, will be deleted.
            </p>

            <div className="settings-modal-warning">
              <AlertCircle size={16} />
              <span>
                You will not be able to recover your account after
                deletion.
              </span>
            </div>

            <form onSubmit={handleDeleteAccount}>
              <div className="settings-field">
                <label htmlFor="delete-account-password">
                  Confirm your current password
                </label>

                <div className="settings-password-input">
                  <input
                    id="delete-account-password"
                    type={showDeletePassword ? "text" : "password"}
                    value={deletePassword}
                    onChange={(event) => {
                      setDeletePassword(event.target.value);
                      setDeleteError("");
                    }}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                    required
                    disabled={deleteLoading}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowDeletePassword((previous) => !previous)
                    }
                    aria-label={
                      showDeletePassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showDeletePassword ? (
                      <EyeOff size={15} />
                    ) : (
                      <Eye size={15} />
                    )}
                  </button>
                </div>
              </div>

              {deleteError && (
                <div className="settings-modal-error" role="alert">
                  <AlertCircle size={15} />
                  <span>{deleteError}</span>
                </div>
              )}

              <div className="settings-modal-actions">
                <button
                  type="button"
                  className="settings-outline-button"
                  disabled={deleteLoading}
                  onClick={closeDeleteDialog}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="settings-confirm-delete"
                  disabled={deleteLoading || !deletePassword.trim()}
                >
                  <Trash2 size={14} />
                  {deleteLoading
                    ? "Deleting Account..."
                    : "Permanently Delete"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {sidebarOpen && (
        <button
          type="button"
          className="settings-mobile-overlay"
          aria-label="Close navigation"
          onClick={closeSidebar}
        />
      )}

      <aside className={`settings-sidebar ${sidebarOpen ? "open" : ""}`}>
        <a href="/" className="settings-brand">
          <span className="settings-brand-mark">D</span>
          <span className="settings-brand-text">
            <span>DERMA-SENSE</span>
            <span>AI</span>
          </span>
        </a>

        <p className="settings-sidebar-label">WORKSPACE</p>

        <nav className="settings-sidebar-nav" aria-label="Dashboard navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                type="button"
                className="settings-sidebar-link"
                onClick={() => {
                  closeSidebar();

                  if (item.path) {
                    navigate(item.path);
                  } else {
                    setNotice(`${item.label} is not available yet.`);
                    setNoticeType("info");
                  }
                }}
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="settings-sidebar-bottom">
          <button
            type="button"
            className="settings-sidebar-link active"
          >
            <SettingsIcon size={15} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            className="settings-sidebar-link"
            onClick={handleLogout}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>

          <div className="settings-mood-card">
            <Sparkles size={16} />
            <p>
              Healthy skin.
              <br />
              Confident you.
            </p>
            <Heart size={13} />
          </div>
        </div>
      </aside>

      <section className="settings-main">
        <header className="settings-topbar">
          <div className="settings-topbar-left">
            <button
              type="button"
              className="settings-icon-button settings-mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={17} />
            </button>
            <h2>Settings</h2>
          </div>

          <div className="settings-user">
            <div className="settings-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="settings-user-details">
              <strong>{displayName}</strong>
              <span>Personal skincare space</span>
            </div>
          </div>
        </header>

        <div className="settings-content">
          <div className="settings-page-header">
            <div>
              <h1>Settings</h1>
              <p>
                Manage your account, skin preferences, and privacy settings.
              </p>
            </div>

            <div className="settings-header-actions">
              <button
                type="button"
                className="settings-outline-button"
                onClick={handleCancel}
              >
                <RotateCcw size={13} />
                Cancel
              </button>

              <button
                type="button"
                className="settings-primary-button"
                onClick={handleSave}
              >
                <Save size={13} />
                Save Changes
              </button>
            </div>
          </div>

          {notice && (
            <div className={`settings-notice ${noticeType}`} role="status">
              {noticeType === "error" ? (
                <AlertCircle size={15} />
              ) : (
                <CheckCircle2 size={15} />
              )}
              <span>{notice}</span>
            </div>
          )}

          <form onSubmit={handleSave}>
            <div className="settings-layout">
              <nav className="settings-subnav" aria-label="Settings sections">
                <p className="settings-subnav-label">SETTINGS MENU</p>

                {settingsTabs.map((tab) => {
                  const Icon = tab.icon;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      className={`settings-tab ${
                        activeTab === tab.id ? "active" : ""
                      }`}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setNotice("");
                      }}
                    >
                      <Icon size={15} />
                      <span>{tab.label}</span>
                      {activeTab === tab.id && (
                        <ChevronRight
                          size={13}
                          style={{ marginLeft: "auto" }}
                        />
                      )}
                    </button>
                  );
                })}
              </nav>

              <section className="settings-panel">
                {renderActivePanel()}
              </section>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

function SectionHeading({ title, description }) {
  return (
    <div className="settings-section-heading">
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <div className="settings-field">
      <label>
        {label}
        {required && <span className="settings-required"> *</span>}
      </label>
      {children}
    </div>
  );
}

function ReadOnlyField({ label, value }) {
  return (
    <div className="settings-field">
      <label>{label}</label>
      <div className="settings-readonly">{value}</div>
    </div>
  );
}

function PasswordInput({
  value,
  showPassword,
  setShowPassword,
  onChange,
}) {
  return (
    <div className="settings-password-input">
      <input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter a new password"
        autoComplete="new-password"
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  );
}

function PreferenceGroup({
  title,
  description,
  options,
  selected,
  onToggle,
}) {
  return (
    <div className="settings-preference-group">
      <h3>{title}</h3>
      <p>{description}</p>

      <div className="settings-choice-grid">
        {options.map((option) => (
          <label
            key={option}
            className={`settings-choice ${
              selected.includes(option) ? "selected" : ""
            }`}
          >
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => onToggle(option)}
            />
            {option}
          </label>
        ))}
      </div>
    </div>
  );
}

function PreferenceToggle({ title, description, checked, onChange }) {
  return (
    <div className="settings-toggle-row">
      <div className="settings-toggle-copy">
        <h4>{title}</h4>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        className={`settings-switch ${checked ? "on" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}

function DangerZone({ onDeleteClick }) {
  return (
    <div className="settings-danger-zone">
      <div className="settings-danger-copy">
        <div className="settings-danger-icon">
          <Trash2 size={15} />
        </div>
        <div>
          <h3>Delete Account</h3>
          <p>
            Permanently delete your account, skin assessments,
            progress history, and associated personal information.
            This action cannot be undone.
          </p>
        </div>
      </div>

      <div className="settings-danger-actions">
        <button
          type="button"
          className="settings-delete-button"
          onClick={onDeleteClick}
        >
          <Trash2 size={12} />
          Delete Account
        </button>
      </div>
    </div>
  );
}

export default Settings;
