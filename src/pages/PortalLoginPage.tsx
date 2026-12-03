import { ArrowLeft, ArrowRight, Lock, Mail, MapPin, Phone, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { authApi } from '../api';
import { navigate } from '../router';
import type { User, UserRole } from '../types/painting';

interface PortalLoginPageProps {
  portalRole: UserRole;
  initialMode?: 'login' | 'register';
  onAuthenticated: (user: User) => void;
}

const PORTAL_CONFIG: Record<
  UserRole,
  {
    title: string;
    subtitle: string;
    portalPath: string;
    demoAccounts: Array<{ id: string; label: string; email: string }>;
  }
> = {
  CUSTOMER: {
    title: 'Client Portal Sign In',
    subtitle: 'Access your painting service requests, Ksh quotations, crew progress updates, and payment history.',
    portalPath: '/client',
    demoAccounts: [
      { id: 'usr_cust_1', label: 'Wanjiku Kamau (Residential Client)', email: 'wanjiku.kamau@example.com' },
      { id: 'usr_cust_2', label: 'Aura Innovations Ltd (Commercial Client)', email: 'facilities@aurainnovations.co.ke' },
    ],
  },
  ADMIN: {
    title: 'Admin Operations Sign In',
    subtitle: 'Restricted operations console for request review, site assessments, quotations, painter dispatch, and final verification.',
    portalPath: '/admin',
    demoAccounts: [
      { id: 'usr_admin_1', label: 'David Ochieng (Operations Admin)', email: 'admin@coatcraft.co.ke' },
    ],
  },
  PAINTER: {
    title: 'Painter Field Portal Sign In',
    subtitle: 'View your assigned jobs, log site assessment measurements, update progress percentage, and upload work photos.',
    portalPath: '/painter',
    demoAccounts: [
      { id: 'usr_paint_1', label: 'Samuel Kiprop (Interior Specialist)', email: 'samuel.kiprop@coatcraft.co.ke' },
      { id: 'usr_paint_2', label: 'Grace Mutua (Prep & Priming)', email: 'grace.mutua@coatcraft.co.ke' },
    ],
  },
};

export function PortalLoginPage({
  portalRole,
  initialMode = 'login',
  onAuthenticated,
}: PortalLoginPageProps) {
  const cfg = PORTAL_CONFIG[portalRole];
  const canRegister = portalRole === 'CUSTOMER';
  const [mode, setMode] = useState<'login' | 'register'>(canRegister ? initialMode : 'login');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === 'register' && canRegister
          ? await authApi.register({ name, phone, email, location, password })
          : await authApi.login({ email, password }, portalRole);
      onAuthenticated(res.user);
      navigate(cfg.portalPath, true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoAccount(userId: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.loginPortalDemo(userId, portalRole);
      onAuthenticated(res.user);
      navigate(cfg.portalPath, true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1120px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            CoatCraft
          </a>

          <div className="text-xs font-medium text-slate-500">
            {portalRole === 'CUSTOMER'
              ? 'Client Access'
              : portalRole === 'ADMIN'
                ? 'Admin Access'
                : 'Painter Access'}
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="font-mono text-xs font-semibold text-blue-700">
            {cfg.portalPath}
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            {cfg.title}
          </h1>
          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{cfg.subtitle}</p>

          {canRegister && (
            <div className="mt-5 grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  navigate('/client/login', true);
                }}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Client Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                  navigate('/client/register', true);
                }}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === 'register' && canRegister && (
              <>
                <div>
                  <label htmlFor="p-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="p-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Wanjiku Kamau"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="p-phone" className="block text-xs font-medium text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      <input
                        id="p-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+254 712 345 678"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="p-loc" className="block text-xs font-medium text-slate-700 mb-1">
                      Location / Address
                    </label>
                    <div className="relative">
                      <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      <input
                        id="p-loc"
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Westlands, Nairobi"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="p-email" className="block text-xs font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="p-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="p-pass" className="block text-xs font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="p-pass"
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {loading
                  ? 'Signing in...'
                  : mode === 'register' && canRegister
                    ? 'Create Client Account'
                    : 'Sign In'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {/* Portal-Specific Demo Sign-In (strictly scoped to this role only) */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="text-xs font-medium text-slate-500 mb-2.5">
              Quick sign-in for this portal:
            </div>
            <div className="space-y-2">
              {cfg.demoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoAccount(acc.id)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-slate-900">{acc.label}</div>
                  <div className="text-[11px] font-mono text-slate-500">{acc.email}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
