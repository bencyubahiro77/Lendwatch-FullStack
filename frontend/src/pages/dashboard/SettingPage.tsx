import { useState, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { updateUserProfile } from '@/store/actions/usersActions';
import { fetchCurrentUser } from '@/store/actions/authActions';
import { useToast } from '@/hooks/use-toast';
import { validateRwandaPhoneNumber } from '@/utils/phoneValidation';
import { avatarColor, initials } from '@/utils/dashboardUtils';
import DarkMode from '@/utils/darkmode';
import {
  type Section,
  type NotificationPrefKey,
  SETTING_NAV,
  WORKSPACE_FIELDS,
  NOTIFICATION_ROWS,
  DEFAULT_NOTIFICATION_PREFS,
  INTEGRATIONS,
  Card, CardHead, FieldRow, Btn, Toggle,
} from '@/utils/settingUtils';
import { Pencil, Loader2, Phone, Download, Settings2 } from 'lucide-react';

// ── Sections ──────────────────────────────────────────────────────────────────

function ProfileSection() {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { user } = useAppSelector((s) => s.auth);

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData]   = useState({ full_name: '', phone_number: '' });
  const [errors, setErrors]       = useState({ full_name: '', phone_number: '' });

  useEffect(() => {
    if (user) setFormData({ full_name: user.full_name, phone_number: user.phone_number });
  }, [user]);

  if (!user) return null;

  const validate = () => {
    const e = {
      full_name:    !formData.full_name.trim() ? 'Full name is required' : formData.full_name.trim().length < 2 ? 'Min 2 characters' : '',
      phone_number: validateRwandaPhoneNumber(formData.phone_number) || '',
    };
    setErrors(e);
    return !e.full_name && !e.phone_number;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    try {
      const result = await dispatch(updateUserProfile({ userId: user.id, data: formData }));
      if (updateUserProfile.fulfilled.match(result)) {
        await dispatch(fetchCurrentUser());
        toast({ title: 'Success', description: 'Profile updated', variant: 'success' });
        setIsEditing(false);
      } else {
        toast({ title: 'Error', description: result.payload as string || 'Failed', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error', description: 'Unexpected error', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (user) setFormData({ full_name: user.full_name, phone_number: user.phone_number });
    setErrors({ full_name: '', phone_number: '' });
    setIsEditing(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHead
          title="Profile"
          subtitle="This is how others see you across Credora."
          action={
            !isEditing ? (
              <Btn onClick={() => setIsEditing(true)}>
                <Pencil className="h-3 w-3" /> Edit
              </Btn>
            ) : undefined
          }
        />

        {/* Avatar row */}
        <div className="px-6 py-5 flex items-center gap-4 border-b border-gray-100 dark:border-white/[0.06]">
          <div
            className="h-14 w-14 rounded-full flex items-center justify-center text-[18px] font-bold text-white shrink-0"
            style={{ backgroundColor: avatarColor(user.full_name) }}
          >
            {initials(user.full_name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-semibold text-gray-900 dark:text-white">{user.full_name}</p>
            <p className="text-[12px] text-gray-400 dark:text-gray-500">{user.role} · Kigali Desk</p>
            {/* TODO: implement avatar upload — buttons below name on mobile */}
            <div className="flex items-center gap-2 mt-2 md:hidden">
              <Btn disabled title="Coming soon">Upload</Btn>
              <Btn disabled title="Coming soon">Remove</Btn>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <Btn disabled title="Coming soon">Upload</Btn>
            <Btn disabled title="Coming soon">Remove</Btn>
          </div>
        </div>

        {/* Fields */}
        {!isEditing ? (
          <>
            <FieldRow label="Full name">{user.full_name}</FieldRow>
            <FieldRow label="Email">
              <span className="flex items-center gap-2 flex-wrap">
                <span className="truncate">{user.email}</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  verified
                </span>
              </span>
            </FieldRow>
            <FieldRow label="Phone">{user.phone_number || '—'}</FieldRow>
            <FieldRow label="Role">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                {user.role}
              </span>
            </FieldRow>
            {/* TODO: make time zone and language user-configurable */}
            <FieldRow label="Time zone">
              <span className="text-gray-400 dark:text-gray-500">Africa/Kigali (CAT · UTC+2)</span>
            </FieldRow>
            <FieldRow label="Language">
              <span className="text-gray-400 dark:text-gray-500">English</span>
            </FieldRow>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            <div>
              <label className="text-[12px] font-semibold text-gray-600 dark:text-gray-300 mb-1.5 block">Full name</label>
              <input
                value={formData.full_name}
                onChange={(e) => setFormData((p) => ({ ...p, full_name: e.target.value }))}
                disabled={isLoading}
                className="w-full px-3 py-2 text-[13px] rounded-lg border border-gray-200 dark:border-white/[0.08] bg-gray-50 dark:bg-white/[0.04] text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-colors"
              />
              {errors.full_name && <p className="text-[11px] text-red-500 mt-1">{errors.full_name}</p>}
            </div>
            <div>
              <label className="text-[12px] font-semibold text-gray-600 dark:text-gray-300 mb-1.5 block">Phone number</label>
              <input
                value={formData.phone_number}
                onChange={(e) => setFormData((p) => ({ ...p, phone_number: e.target.value }))}
                disabled={isLoading}
                className="w-full px-3 py-2 text-[13px] rounded-lg border border-gray-200 dark:border-white/[0.08] bg-gray-50 dark:bg-white/[0.04] text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-colors"
              />
              {errors.phone_number && <p className="text-[11px] text-red-500 mt-1">{errors.phone_number}</p>}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center gap-1.5 px-4 py-2 text-[12px] font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {isLoading ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…</> : 'Save changes'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={isLoading}
                className="px-4 py-2 text-[12px] font-semibold border border-gray-200 dark:border-white/[0.1] text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.05] transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </Card>

      {/* Danger zone */}
      <Card>
        <CardHead title="Danger zone" subtitle="Irreversible account actions." />
        <div className="px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-[13px] font-semibold text-gray-900 dark:text-white">Delete account</p>
            <p className="text-[12px] text-gray-400 dark:text-gray-500 mt-0.5">
              Permanently remove your account and all lending data.
            </p>
          </div>
          {/* TODO: implement account deletion endpoint */}
          <Btn variant="danger" disabled title="Coming soon">Delete</Btn>
        </div>
      </Card>
    </div>
  );
}

function WorkspaceSection() {
  // TODO: add workspace settings API (interest rate, loan term, grace period)
  return (
    <Card>
      <CardHead title="Workspace" subtitle="Single-workspace deployment · read-only for now." />
      {WORKSPACE_FIELDS.map(({ label, value, hint }) => (
        <FieldRow key={label} label={label}>
          {value ? (
            <span className="flex items-center gap-2">
              <span>{value}</span>
              {hint && (
                <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-white/[0.06] px-2 py-0.5 rounded-full">
                  {hint}
                </span>
              )}
            </span>
          ) : (
            <span className="text-gray-400 dark:text-gray-500">—</span>
          )}
        </FieldRow>
      ))}
    </Card>
  );
}

function NotificationsSection() {
  // TODO: save notification preferences via API
  const [prefs, setPrefs] = useState<Record<NotificationPrefKey, boolean>>(DEFAULT_NOTIFICATION_PREFS);

  const toggle = (key: NotificationPrefKey) =>
    setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <Card>
      <CardHead title="Notifications" subtitle="Choose how Credora contacts you." />
      {NOTIFICATION_ROWS.map(({ key, label, disabled }) => (
        <div key={key} className="flex items-center justify-between px-6 py-4 border-b border-gray-50 dark:border-white/[0.04] last:border-b-0">
          <p className={`text-[13px] font-medium ${disabled ? 'text-gray-400 dark:text-gray-600' : 'text-gray-700 dark:text-gray-200'}`}>
            {label}
          </p>
          <Toggle enabled={prefs[key]} onChange={() => toggle(key)} disabled={disabled} />
        </div>
      ))}
    </Card>
  );
}

function SecuritySection() {
  return (
    <div className="space-y-4">
      <Card>
        <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100 dark:border-white/[0.06]">
          <div>
            <h3 className="text-[15px] font-semibold text-gray-900 dark:text-white">Password</h3>
            <p className="text-[12px] text-gray-400 dark:text-gray-500 mt-0.5">
              Reset your password via the login page OTP flow.
            </p>
          </div>
          {/* TODO: add in-app change password flow (currently only reset via OTP on login page) */}
          <Btn disabled title="Coming soon">Change password</Btn>
        </div>
        <div className="px-6 py-4">
          <p className="text-[13px] text-gray-400 dark:text-gray-500">Last changed — · Strength —</p>
        </div>
      </Card>

      <Card>
        <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100 dark:border-white/[0.06]">
          <div>
            <h3 className="text-[15px] font-semibold text-gray-900 dark:text-white">Two-factor authentication</h3>
            <p className="text-[12px] text-gray-400 dark:text-gray-500 mt-0.5">Your account is protected with 2FA on every sign-in.</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Enabled
          </span>
        </div>
        <div className="px-6 py-4">
          <p className="text-[13px] text-gray-400 dark:text-gray-500">
            2FA is enforced on all accounts and cannot be disabled.
          </p>
        </div>
      </Card>

      {/* TODO: implement sessions API to list/revoke active tokens */}
      <Card>
        <CardHead title="Active sessions" subtitle="Devices signed in to your account" />
        <div className="px-6 py-10 flex flex-col items-center justify-center text-center">
          <Settings2 className="h-8 w-8 text-gray-300 dark:text-gray-600 mb-2" />
          <p className="text-[13px] text-gray-400 dark:text-gray-500">Session management coming soon.</p>
        </div>
      </Card>
    </div>
  );
}

function BillingSection() {
  // TODO: integrate billing provider (Stripe or similar)
  return (
    <Card>
      <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100 dark:border-white/[0.06]">
        <div>
          <h3 className="text-[15px] font-semibold text-gray-900 dark:text-white">Plan</h3>
          <p className="text-[12px] text-gray-400 dark:text-gray-500 mt-0.5">Billing management coming soon.</p>
        </div>
        <Btn variant="primary" disabled title="Coming soon">Upgrade</Btn>
      </div>
      <div className="px-6 py-5 border-b border-gray-100 dark:border-white/[0.06]">
        <p className="text-[28px] font-bold text-gray-400 dark:text-gray-600">
          — <span className="text-[14px] font-normal">/ month</span>
        </p>
        <p className="text-[12px] text-gray-400 dark:text-gray-500 mt-1">Next invoice · —</p>
        <div className="flex items-center gap-2 mt-4">
          <Btn disabled title="Coming soon">
            <Download className="h-3.5 w-3.5" /> Download invoices
          </Btn>
          <Btn disabled title="Coming soon">Change plan</Btn>
        </div>
      </div>
    </Card>
  );
}

function IntegrationsSection() {
  // TODO: implement integration connections for MTN MoMo, Airtel Money, Slack, Google Sheets
  return (
    <Card>
      <CardHead title="Integrations" subtitle="Connect Credora with the tools you already use." />
      <div className="grid grid-cols-1 sm:grid-cols-2">
        {INTEGRATIONS.map((int, i) => (
          <div
            key={int.name}
            className={`p-5 ${i % 2 === 0 ? 'border-r border-gray-100 dark:border-white/[0.06]' : ''} ${i < 2 ? 'border-b border-gray-100 dark:border-white/[0.06]' : ''}`}
          >
            <div className="flex items-start gap-3">
              <div className={`h-10 w-10 rounded-xl ${int.color} flex items-center justify-center shrink-0`}>
                <Phone className={`h-5 w-5 ${int.iconColor}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-[13px] font-semibold text-gray-900 dark:text-white">{int.name}</p>
                  {int.connected && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      connected
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-gray-400 dark:text-gray-500 mb-3">{int.desc}</p>
                <Btn disabled title="Coming soon" variant={int.connected ? 'outline' : 'primary'}>
                  {int.connected ? 'Manage' : 'Connect'}
                </Btn>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SettingPage() {
  const [section, setSection] = useState<Section>('profile');

  return (
    <div className="-mx-4 md:-mx-6">

      {/* ── Sticky page header ── */}
      <div className="sticky top-0 z-20 px-4 md:px-6 pt-5 pb-4 bg-[#FAFAF7] dark:bg-[#0B0E14] border-b border-black/[0.06] dark:border-white/[0.05]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-gray-400 dark:text-gray-500 mb-0.5">
              Account · Workspace · Billing
            </p>
            <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-gray-900 dark:text-white">
              Settings
            </h1>
          </div>
          <span className="hidden lg:flex"><DarkMode /></span>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="px-4 md:px-6 py-6 flex flex-col md:flex-row gap-6">

        {/* ── Left nav ── */}
        <nav className="md:w-[200px] md:shrink-0">
          <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-gray-400 dark:text-gray-500 mb-2 px-2 hidden md:block">
            Account
          </p>
          <div className="flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0 -mx-1 px-1">
            {SETTING_NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setSection(id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  section === id
                    ? 'bg-[#eef3fe] text-[#0b3aa8] dark:bg-blue-900/30 dark:text-blue-300'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-white/[0.05] hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </button>
            ))}
          </div>
        </nav>

        {/* ── Right content ── */}
        <div className="flex-1 min-w-0">
          {section === 'profile'       && <ProfileSection />}
          {section === 'workspace'     && <WorkspaceSection />}
          {section === 'notifications' && <NotificationsSection />}
          {section === 'security'      && <SecuritySection />}
          {section === 'billing'       && <BillingSection />}
          {section === 'integrations'  && <IntegrationsSection />}
        </div>
      </div>
    </div>
  );
}
