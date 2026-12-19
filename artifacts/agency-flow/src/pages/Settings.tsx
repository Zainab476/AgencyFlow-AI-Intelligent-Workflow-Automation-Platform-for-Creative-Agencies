<<<<<<< HEAD
import { useState } from 'react';
import { useTheme } from 'next-themes';
import { useGetMe } from '@workspace/api-client-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Sun, Moon, Monitor, User, Lock, Bell, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

// ── API helpers ────────────────────────────────────────────────────────────
const BASE = '/api';

function getAuthHeader() {
  const token = localStorage.getItem('af_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiFetch(path: string, opts: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...getAuthHeader(), ...opts.headers },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Request failed');
  return data;
}

// ── Tab types ──────────────────────────────────────────────────────────────
type Tab = 'profile' | 'appearance' | 'notifications' | 'security';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'profile',       label: 'Profile',       icon: User },
  { id: 'appearance',    label: 'Appearance',     icon: Monitor },
  { id: 'notifications', label: 'Notifications',  icon: Bell },
  { id: 'security',      label: 'Security',       icon: Lock },
];

// ── Preferences type ───────────────────────────────────────────────────────
interface Preferences {
  theme: 'system' | 'light' | 'dark';
  emailNotifications: boolean;
  inAppNotifications: boolean;
  weeklyDigest: boolean;
  marketingEmails: boolean;
}

// ── Role badge ─────────────────────────────────────────────────────────────
function RoleBadge({ role }: { role?: string }) {
  const styles: Record<string, string> = {
    admin:    'bg-rose-500/10 text-rose-500 border-rose-500/20',
    manager:  'bg-amber-500/10 text-amber-500 border-amber-500/20',
    employee: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  };
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold capitalize', styles[role ?? 'employee'])}>
      <Shield className="h-3 w-3" /> {role ?? 'employee'}
    </span>
  );
}

// ── Main component ─────────────────────────────────────────────────────────
export default function Settings() {
  const [tab, setTab] = useState<Tab>('profile');
  const qc = useQueryClient();

  return (
    <div className="flex flex-col min-h-full bg-background">
      {/* Header */}
      <div className="border-b border-border px-6 py-5">
        <h1 className="text-xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account, appearance, and preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row flex-1">
        {/* Sidebar nav */}
        <nav className="flex md:flex-col gap-1 p-4 border-b md:border-b-0 md:border-r border-border md:w-52 shrink-0 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap',
                tab === t.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent',
              )}
            >
              <t.icon className="h-4 w-4 shrink-0" />
              {t.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 p-6 max-w-2xl">
          {tab === 'profile'       && <ProfileTab />}
          {tab === 'appearance'    && <AppearanceTab />}
          {tab === 'notifications' && <NotificationsTab qc={qc} />}
          {tab === 'security'      && <SecurityTab />}
=======
import { useEffect, useMemo, useState } from 'react';
import { useGetMe } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Bell, Check, Mail, Moon, Palette, Save, Shield, SlidersHorizontal, User, X } from 'lucide-react';

type ThemeMode = 'light' | 'dark';

type EmailPreferenceKey = 'projectUpdates' | 'weeklyDigest' | 'documentAlerts' | 'workflowNotifications';

type EmailPreferences = Record<EmailPreferenceKey, boolean>;

export default function Settings() {
  const { data: user, isLoading } = useGetMe();
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem('agencyflow-theme') as ThemeMode | null;
    return stored ?? 'light';
  });

  const [profile, setProfile] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    role: user?.role ?? 'employee',
  });

  const [preferences, setPreferences] = useState<EmailPreferences>({
    projectUpdates: true,
    weeklyDigest: false,
    documentAlerts: true,
    workflowNotifications: true,
  });

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name,
        email: user.email,
        role: user.role ?? 'employee',
      });
    }
  }, [user]);

  useEffect(() => {
    const root = document.documentElement;
    const isDark = theme === 'dark';
    root.classList.toggle('dark', isDark);
    localStorage.setItem('agencyflow-theme', theme);
  }, [theme]);

  const roleLabel = useMemo(() => {
    return profile.role
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }, [profile.role]);

  const togglePreference = (key: EmailPreferenceKey) => {
    setPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const saveSettings = () => {
    localStorage.setItem('agencyflow-settings-profile', JSON.stringify(profile));
    localStorage.setItem('agencyflow-settings-email-preferences', JSON.stringify(preferences));
  };

  if (isLoading || !user) {
    return (
      <div className="p-8">
        <Card>
          <CardContent className="p-8">
            <div className="h-7 w-40 animate-pulse rounded bg-muted" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Workspace Settings</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight">Settings</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? <Moon className="mr-2 h-4 w-4" /> : <SunIcon className="mr-2 h-4 w-4" />}
              {theme === 'light' ? 'Dark mode' : 'Light mode'}
            </Button>
            <Button onClick={saveSettings}>
              <Save className="mr-2 h-4 w-4" />
              Save changes
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <aside className="space-y-6">
            <Card className="border-border/60 shadow-sm">
              <CardContent className="p-8">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-20 w-20 border-4 border-background shadow-md">
                    <AvatarFallback className="text-2xl bg-primary/10 text-primary font-bold">
                      {getInitials(profile.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="mt-5">
                    <h2 className="text-2xl font-bold tracking-tight">{profile.name}</h2>
                    <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                      <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">{roleLabel}</span>
                    </div>
                    <p className="mt-4 text-sm text-muted-foreground">{profile.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-primary" /> Appearance
                </CardTitle>
                <CardDescription>Choose how AgencyFlow surfaces for your team.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Theme</p>
                    <p className="text-sm text-muted-foreground">{theme === 'light' ? 'Light interface' : 'Dark interface'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant={theme === 'light' ? 'default' : 'outline'} size="sm" onClick={() => setTheme('light')}>Light</Button>
                    <Button variant={theme === 'dark' ? 'default' : 'outline'} size="sm" onClick={() => setTheme('dark')}>Dark</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <section className="space-y-6">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" /> Profile details
                </CardTitle>
                <CardDescription>Edit basic account information.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input id="name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email address</Label>
                    <Input id="email" type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="role">Team role</Label>
                    <Input id="role" value={roleLabel} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Input id="department" value="Creative Operations" disabled />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" /> Email preferences
                </CardTitle>
                <CardDescription>Control the update stream for your workspace.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  {[
                    ['projectUpdates', 'Project updates', 'Track progress and project milestones'],
                    ['weeklyDigest', 'Weekly digest', 'Summaries of tasks, clients, and project velocity'],
                    ['documentAlerts', 'Document alerts', 'Notifications when proposals, docs, or contracts are ready'],
                    ['workflowNotifications', 'Workflow alerts', 'Automation and webhook delivery notices'],
                  ].map(([key, title, description]) => (
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border/60 p-4">
                      <div className="space-y-1">
                        <div className="font-medium">{title}</div>
                        <div className="text-sm text-muted-foreground">{description}</div>
                      </div>
                      <Switch
                        aria-label={title}
                        checked={preferences[key as EmailPreferenceKey]}
                        onCheckedChange={() => togglePreference(key as EmailPreferenceKey)}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" /> Security & workspace
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-border/60 p-4">
                  <div>
                    <div className="font-medium">Session protection</div>
                    <div className="text-sm text-muted-foreground">Keep token-based access protected.</div>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <Check className="h-3.5 w-3.5" /> Active
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border/60 p-4">
                  <div>
                    <div className="font-medium">API access scope</div>
                    <div className="text-sm text-muted-foreground">{roleLabel} workspace permissions</div>
                  </div>
                  <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                    {roleLabel}
                  </span>
                </div>
              </CardContent>
            </Card>
          </section>
>>>>>>> febab6e72b1875347b8f5341918b14359e5ae23c
        </div>
      </div>
    </div>
  );
}

<<<<<<< HEAD
// ── Profile tab ────────────────────────────────────────────────────────────
function ProfileTab() {
  const { data: user, isLoading } = useGetMe();
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // Populate fields once data loads
  useState(() => { if (user) { setName(user.name); setEmail(user.email); } });

  const updateMutation = useMutation({
    mutationFn: (body: { name?: string; email?: string }) =>
      apiFetch('/settings/profile', { method: 'PATCH', body: JSON.stringify(body) }),
    onSuccess: () => {
      toast.success('Profile updated');
      qc.invalidateQueries({ queryKey: ['getMe'] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body: { name?: string; email?: string } = {};
    if (name && name !== user?.name) body.name = name;
    if (email && email !== user?.email) body.email = email;
    if (!Object.keys(body).length) { toast.info('No changes to save'); return; }
    updateMutation.mutate(body);
  };

  return (
    <div className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Personal Information</CardTitle>
          <CardDescription>Update your name and email address.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={name || user?.name || ''}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email || user?.email || ''}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Role:</span>
                <RoleBadge role={(user as any)?.role} />
              </div>
              <Button type="submit" disabled={updateMutation.isPending} size="sm">
                {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ── Appearance tab ─────────────────────────────────────────────────────────
const THEMES = [
  { value: 'light',  label: 'Light',  icon: Sun },
  { value: 'dark',   label: 'Dark',   icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
] as const;

function AppearanceTab() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Theme</CardTitle>
          <CardDescription>Choose your preferred color scheme.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={cn(
                  'flex flex-col items-center gap-3 rounded-xl border-2 p-5 transition-all',
                  theme === value
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border hover:border-primary/40 text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-6 w-6" />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            {theme === 'system' ? 'Automatically matches your OS preference.' : `Fixed to ${theme} mode.`}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ── Notifications tab ──────────────────────────────────────────────────────
function NotificationsTab({ qc }: { qc: ReturnType<typeof useQueryClient> }) {
  const { data: prefs, isLoading } = useQuery<Preferences>({
    queryKey: ['userPreferences'],
    queryFn: () => apiFetch('/settings/preferences'),
  });

  const updateMutation = useMutation({
    mutationFn: (body: Partial<Preferences>) =>
      apiFetch('/settings/preferences', { method: 'PATCH', body: JSON.stringify(body) }),
    onSuccess: (data) => {
      qc.setQueryData(['userPreferences'], data);
      toast.success('Preferences saved');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggle = (key: keyof Preferences, value: boolean) => {
    if (!prefs) return;
    updateMutation.mutate({ [key]: value });
  };

  const PREF_ROWS: { key: keyof Preferences; label: string; desc: string }[] = [
    { key: 'inAppNotifications', label: 'In-app notifications',    desc: 'Show alerts inside AgencyFlow for task updates, deadlines, and assignments.' },
    { key: 'emailNotifications', label: 'Email notifications',     desc: 'Receive important alerts via email (task assignments, mentions).' },
    { key: 'weeklyDigest',       label: 'Weekly digest',           desc: 'Get a weekly summary of project progress every Monday morning.' },
    { key: 'marketingEmails',    label: 'Product updates & tips',  desc: "Occasional emails about new features and AgencyFlow best practices." },
  ];

  if (isLoading) return <div className="space-y-3">{Array.from({length:3}).map((_,i)=><Skeleton key={i} className="h-16"/>)}</div>;

  return (
    <div className="space-y-4">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Notification Preferences</CardTitle>
          <CardDescription>Control how and when you receive notifications.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {PREF_ROWS.map(({ key, label, desc }) => (
            <div key={key} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
              </div>
              <Switch
                checked={!!prefs?.[key]}
                onCheckedChange={(v) => toggle(key, v)}
                disabled={updateMutation.isPending}
                aria-label={label}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

// ── Security tab ───────────────────────────────────────────────────────────
function SecurityTab() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');

  const mutation = useMutation({
    mutationFn: (body: { currentPassword: string; newPassword: string }) =>
      apiFetch('/settings/password', { method: 'PATCH', body: JSON.stringify(body) }),
    onSuccess: (data) => {
      toast.success('Password changed. You may need to log in again on other devices.');
      if (data.token) localStorage.setItem('af_token', data.token);
      setCurrent(''); setNext(''); setConfirm('');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== confirm) { toast.error('New passwords do not match'); return; }
    if (next.length < 8)  { toast.error('Password must be at least 8 characters'); return; }
    mutation.mutate({ currentPassword: current, newPassword: next });
  };

  return (
    <div className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Change Password</CardTitle>
          <CardDescription>Choose a strong password of at least 8 characters.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="current-pw">Current Password</Label>
              <Input id="current-pw" type="password" value={current} onChange={(e)=>setCurrent(e.target.value)} autoComplete="current-password" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-pw">New Password</Label>
              <Input id="new-pw" type="password" value={next} onChange={(e)=>setNext(e.target.value)} autoComplete="new-password" required minLength={8} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-pw">Confirm New Password</Label>
              <Input id="confirm-pw" type="password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} autoComplete="new-password" required minLength={8} />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={mutation.isPending} size="sm">
                {mutation.isPending ? 'Updating…' : 'Update Password'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Session</CardTitle>
          <CardDescription>Your JWT session lasts 7 days and refreshes on login.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Active session
          </div>
        </CardContent>
      </Card>
    </div>
=======
function getInitials(name?: string) {
  if (!name) return 'AF';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function SunIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={props.className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
>>>>>>> febab6e72b1875347b8f5341918b14359e5ae23c
  );
}
