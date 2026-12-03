import { ArrowRight, Check, Lock, Mail, MapPin, Phone, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { NESTJS_ENDPOINT_CATALOG, authApi } from '../api';
import type { User } from '../types/painting';
import { SafeImage } from './SafeImage';

interface AuthPortalProps {
  onAuthenticated: (user: User) => void;
}

const WORKFLOW_STAGES = [
  { step: '01', title: 'Customer Account', detail: 'Register or sign in with contact details and property address.' },
  { step: '02', title: 'Service Request', detail: 'Specify property type, rooms, preferred colors, start date, and site photos.' },
  { step: '03', title: 'Admin Review', detail: 'Operations verifies scope, site location, and crew availability.' },
  { step: '04', title: 'Site Assessment', detail: 'Supervisor measures wall square meters and checks surface condition.' },
  { step: '05', title: 'System Quotation', detail: 'Generates itemized material and labour estimate in Ksh.' },
  { step: '06', title: 'Customer Approval', detail: 'Accept quotation to activate the job or decline to cancel.' },
  { step: '07', title: 'Painter Assignment', detail: 'Admin assigns available specialist painters and notifies crew.' },
  { step: '08', title: 'Execution & Photos', detail: 'Painters update status and upload before, progress, and after photos.' },
  { step: '09', title: 'Live Tracking', detail: 'Customer monitors assigned crew, completion %, and target date.' },
  { step: '10', title: 'Deposit & Balance', detail: 'Record deposit before start and balance payment upon completion.' },
  { step: '11', title: 'Verification & Review', detail: 'Admin inspects finish and customer confirms with a star rating.' },
];

export function AuthPortal({ onAuthenticated }: AuthPortalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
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
      if (mode === 'register') {
        const res = await authApi.register({ name, phone, email, location, password });
        onAuthenticated(res.user);
      } else {
        const res = await authApi.login({ email, password });
        onAuthenticated(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(userId: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.switchDemoAccount(userId);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to switch workspace account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            CoatCraft
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#workflow" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Workflow
            </a>
            <a href="#standards" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Standards
            </a>
            <a href="#showcase" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Completed Work
            </a>
            <a href="#api-routes" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              API Routes
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                document.getElementById('auth-card')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split + Account Access */}
        <section className="max-w-[1280px] mx-auto px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Column: Auth Form */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                  Managed painting projects from site measure to final coat
                </h1>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  Request residential or commercial painting, review itemized Ksh quotations, track crew progress photos, and settle milestone payments in one workspace.
                </p>

                {/* Mode Switcher */}
                <div
                  id="auth-card"
                  className="mt-6 grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError(null);
                    }}
                    className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'register'
                        ? 'bg-white text-slate-900 border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Create Customer Account
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                    }}
                    className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'login'
                        ? 'bg-white text-slate-900 border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Customer / Staff Login
                  </button>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                  {mode === 'register' && (
                    <>
                      <div>
                        <label htmlFor="reg-name" className="block text-xs font-medium text-slate-700 mb-1">
                          Full Name
                        </label>
                        <div className="relative">
                          <UserIcon className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                          <input
                            id="reg-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Wanjiku Kamau"
                            className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label htmlFor="reg-phone" className="block text-xs font-medium text-slate-700 mb-1">
                            Phone Number
                          </label>
                          <div className="relative">
                            <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                            <input
                              id="reg-phone"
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
                          <label htmlFor="reg-location" className="block text-xs font-medium text-slate-700 mb-1">
                            Location / Address
                          </label>
                          <div className="relative">
                            <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                            <input
                              id="reg-location"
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
                    <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      <input
                        id="auth-email"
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
                    <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      <input
                        id="auth-password"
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
                        ? 'Submitting...'
                        : mode === 'register'
                          ? 'Create Account & Continue'
                          : 'Sign In to Workspace'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>

              {/* Instant Role Access for Testing Workflow */}
              <div className="mt-6 pt-5 border-t border-slate-200">
                <p className="text-xs font-medium text-slate-500 mb-2.5">
                  Explore role workspaces directly:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('usr_cust_1')}
                    className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <div className="font-semibold text-slate-900">Customer</div>
                    <div className="text-[11px] text-slate-500 truncate">Wanjiku K.</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('usr_admin_1')}
                    className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <div className="font-semibold text-slate-900">Admin</div>
                    <div className="text-[11px] text-slate-500 truncate">David O.</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('usr_paint_1')}
                    className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    <div className="font-semibold text-slate-900">Painter</div>
                    <div className="text-[11px] text-slate-500 truncate">Samuel K.</div>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Architectural Visual */}
            <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-slate-200 min-h-[380px]">
              <SafeImage
                src="/src/assets/images/hero_interior_painting_1796322401328.jpg"
                alt="Freshly painted residential living room with matte slate-blue accent wall"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/25 to-transparent flex flex-col justify-end p-6 sm:p-8">
                <div className="text-xs font-medium text-slate-200 mb-1.5">
                  Nairobi Metro Operations · Residential & Commercial
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-white max-w-xl text-balance">
                  Transparent wall measurements, itemized Ksh material breakdowns, and photo-verified execution
                </h2>
                <div className="mt-4 grid grid-cols-3 gap-4 pt-4 border-t border-white/20 text-white max-w-lg">
                  <div>
                    <div className="font-mono tabular-nums text-lg font-semibold">11 Steps</div>
                    <div className="text-xs text-slate-300">Tracked lifecycle</div>
                  </div>
                  <div>
                    <div className="font-mono tabular-nums text-lg font-semibold">100%</div>
                    <div className="text-xs text-slate-300">Itemized Ksh quotes</div>
                  </div>
                  <div>
                    <div className="font-mono tabular-nums text-lg font-semibold">3 Roles</div>
                    <div className="text-xs text-slate-300">Customer, Admin, Crew</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11-Step System Flow */}
        <section id="workflow" className="bg-white border-y border-slate-200 py-14">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Complete 11-Stage Painting Workflow
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Every request revolves around the central Painting Job record, linking customer intake, site measurement, quotation approval, crew dispatch, milestone payments, and final review.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WORKFLOW_STAGES.map((item) => (
                <div
                  key={item.step}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50/50"
                >
                  <div className="font-mono tabular-nums text-xs font-semibold text-blue-700">
                    {item.step}
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Standards & Showcase */}
        <section id="standards" className="max-w-[1280px] mx-auto px-6 py-14">
          <div id="showcase" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <SafeImage
                src="/src/assets/images/sample_before_wall_1796322402359.jpg"
                alt="Wall surface inspection before priming"
                className="w-full h-48 object-cover"
              />
              <div className="p-5">
                <div className="text-xs text-slate-500">Step 04 · Site Assessment</div>
                <h3 className="mt-1 text-base font-semibold text-slate-900">
                  Measured Wall Area & Prep Check
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  Supervisors inspect plaster cracks, dampness, and exact square meters before calculating paint and primer quantities.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <SafeImage
                src="/src/assets/images/sample_progress_painting_1796322402311.jpg"
                alt="Painter applying coat with roller and drop cloth protection"
                className="w-full h-48 object-cover"
              />
              <div className="p-5">
                <div className="text-xs text-slate-500">Step 08 · Execution & Uploads</div>
                <h3 className="mt-1 text-base font-semibold text-slate-900">
                  Photo-Tracked Crew Progress
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  Assigned painters update completion percentages and upload Before, Progress, and After photographs directly to the job timeline.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <SafeImage
                src="/src/assets/images/sample_after_finish_1796322402261.jpg"
                alt="Finished commercial office reception painted in warm stone"
                className="w-full h-48 object-cover"
              />
              <div className="p-5">
                <div className="text-xs text-slate-500">Step 11 · Admin Verification</div>
                <h3 className="mt-1 text-base font-semibold text-slate-900">
                  Verified Handover & Customer Review
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  Admin verifies completed work against specifications before customers settle the balance and submit a verified review.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* NestJS API Route Catalog */}
        <section id="api-routes" className="bg-white border-t border-slate-200 py-14">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Backend API Route Contract
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Pre-wired TypeScript REST routes aligned with NestJS modules: Auth, Users, Customers, PaintingJobs, Quotations, PainterAssignment, Payments, and Reviews.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 shrink-0">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Set VITE_API_BASE_URL to connect live NestJS server</span>
              </div>
            </div>

            <div className="mt-6 border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Module</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4">Endpoint Route</th>
                      <th className="py-3 px-4">Purpose</th>
                      <th className="py-3 px-4">Authorized Roles</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {NESTJS_ENDPOINT_CATALOG.map((ep) => (
                      <tr key={`${ep.method}-${ep.path}`} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                          {ep.module}
                        </td>
                        <td className="py-2.5 px-4 font-mono font-semibold text-blue-700 whitespace-nowrap">
                          {ep.method}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-800 whitespace-nowrap">
                          {ep.path}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">{ep.description}</td>
                        <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">{ep.roles}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-6">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>CoatCraft Painting Operations System</span>
          <span>Residential · Commercial · Interior & Exterior Services</span>
        </div>
      </footer>
    </div>
  );
}
