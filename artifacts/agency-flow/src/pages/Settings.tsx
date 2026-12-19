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
        </div>
      </div>
    </div>
  );
}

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
  );
}
