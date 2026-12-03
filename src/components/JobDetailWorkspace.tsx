import { ArrowLeft, CheckCircle2, ImagePlus, Star, UserCheck } from 'lucide-react';
import { useState } from 'react';
import {
  painterAssignmentApi,
  paintingJobsApi,
  paymentsApi,
  quotationsApi,
  reviewsApi,
} from '../api';
import type {
  PaintingJob,
  PaymentMethod,
  PaymentStage,
  PhotoStage,
  SurfaceCondition,
  User,
} from '../types/painting';
import { JobLifecycleTracker } from './JobLifecycleTracker';
import { SafeImage } from './SafeImage';
import { JobStatusText, PaymentStatusText, formatDate, formatKsh } from './StatusText';

interface JobDetailWorkspaceProps {
  job: PaintingJob;
  currentUser: User;
  painters: User[];
  onBack: () => void;
  onJobUpdated: () => Promise<void>;
}

const SURFACE_CONDITIONS: SurfaceCondition[] = [
  'Good — Ready for Coat',
  'Minor Hairline Cracks',
  'Peeling Paint / Scraping Needed',
  'Damp / Plaster Repair Needed',
];

export function JobDetailWorkspace({
  job,
  currentUser,
  painters,
  onBack,
  onJobUpdated,
}: JobDetailWorkspaceProps) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Step 3: Admin Decision
  const [adminNote, setAdminNote] = useState('');

  // Step 4: Site Assessment
  const [wallAreaSqm, setWallAreaSqm] = useState(job.siteAssessment?.wallAreaSqm || 120);
  const [surfaceCondition, setSurfaceCondition] = useState<SurfaceCondition>(
    job.siteAssessment?.surfaceCondition || 'Good — Ready for Coat',
  );
  const [paintLiters, setPaintLiters] = useState(
    job.siteAssessment?.materialsRequired.paintLiters || 35,
  );
  const [primerLiters, setPrimerLiters] = useState(
    job.siteAssessment?.materialsRequired.primerLiters || 12,
  );
  const [brushesCount, setBrushesCount] = useState(
    job.siteAssessment?.materialsRequired.brushesCount || 4,
  );
  const [rollersCount, setRollersCount] = useState(
    job.siteAssessment?.materialsRequired.rollersCount || 3,
  );
  const [estimatedDays, setEstimatedDays] = useState(job.siteAssessment?.estimatedDays || 4);
  const [recommendedPainters, setRecommendedPainters] = useState(
    job.siteAssessment?.recommendedPainters || 2,
  );
  const [assessmentNotes, setAssessmentNotes] = useState(
    job.siteAssessment?.materialsRequired.notes || '',
  );

  // Step 5: Quotation Builder
  const [paintCost, setPaintCost] = useState(11000);
  const [primerCost, setPrimerCost] = useState(2500);
  const [brushesCost, setBrushesCost] = useState(700);
  const [rollersCost, setRollersCost] = useState(800);
  const [otherSuppliesCost, setOtherSuppliesCost] = useState(0);
  const [quotePaintersCount, setQuotePaintersCount] = useState(
    job.siteAssessment?.recommendedPainters || 2,
  );
  const [quoteWorkingDays, setQuoteWorkingDays] = useState(job.siteAssessment?.estimatedDays || 5);
  const [dailyRatePerPainter, setDailyRatePerPainter] = useState(1000);
  const [quoteNotes, setQuoteNotes] = useState(
    'Includes surface preparation, two finish coats, floor protection, and post-job cleanup.',
  );

  // Step 7: Painter Assignment
  const [selectedPainterIds, setSelectedPainterIds] = useState<string[]>(
    job.assignments.map((a) => a.painterId),
  );

  // Step 8: Painter Progress & Photo Upload
  const [progressStatus, setProgressStatus] = useState<'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED'>(
    job.status === 'COMPLETED'
      ? 'COMPLETED'
      : job.status === 'IN_PROGRESS'
        ? 'IN_PROGRESS'
        : 'ASSIGNED',
  );
  const [completionPct, setCompletionPct] = useState(job.completionPercentage);
  const [expectedDate, setExpectedDate] = useState(job.expectedCompletionDate || '');
  const [photoStage, setPhotoStage] = useState<PhotoStage>('PROGRESS');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoUrl, setPhotoUrl] = useState('/src/assets/images/sample_progress_painting_1796322402311.jpg');

  // Step 10: Payments
  const totalQuoted = job.quotation?.totalAmount || 0;
  const totalPaid = job.payments.reduce((sum, p) => sum + p.amount, 0);
  const remainingBalance = Math.max(0, totalQuoted - totalPaid);
  const defaultPayStage: PaymentStage = totalPaid === 0 ? 'DEPOSIT' : 'BALANCE';
  const [payStage, setPayStage] = useState<PaymentStage>(defaultPayStage);
  const [payAmount, setPayAmount] = useState(
    totalPaid === 0 ? Math.round(totalQuoted * 0.5) : remainingBalance,
  );
  const [payMethod, setPayMethod] = useState<PaymentMethod>('M-Pesa');
  const [payRef, setPayRef] = useState('');

  // Step 11: Customer Review
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [confirmedCompletion, setConfirmedCompletion] = useState(true);

  const materialTotal =
    Number(paintCost) +
    Number(primerCost) +
    Number(brushesCost) +
    Number(rollersCost) +
    Number(otherSuppliesCost);
  const labourTotal =
    Number(quotePaintersCount) * Number(quoteWorkingDays) * Number(dailyRatePerPainter);
  const calculatedQuoteTotal = materialTotal + labourTotal;

  async function runAction(fn: () => Promise<void>, successMessage: string) {
    setBusy(true);
    setFeedback(null);
    try {
      await fn();
      await onJobUpdated();
      setFeedback({ type: 'ok', text: successMessage });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Action could not be completed.',
      });
    } finally {
      setBusy(false);
    }
  }

  function handleLocalPhotoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        if (!photoCaption) setPhotoCaption(file.name.replace(/\.[^.]+$/, ''));
      }
    };
    reader.readAsDataURL(file);
  }

  const isAdmin = currentUser.role === 'ADMIN';
  const isCustomer = currentUser.role === 'CUSTOMER';
  const isPainter = currentUser.role === 'PAINTER';

  return (
    <div className="space-y-6">
      {/* Top Return & Job Summary Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-2 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Painting Jobs</span>
            </button>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-xl font-bold text-slate-900">
                {job.jobCode} · {job.propertyType} ({job.scope})
              </h1>
              <JobStatusText status={job.status} />
            </div>
            <div className="mt-1.5 text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{job.location}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{job.roomsOrWalls} rooms/walls</span>
              <span aria-hidden="true">·</span>
              <span>Target start {formatDate(job.desiredStartDate)}</span>
              {job.expectedCompletionDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Expected finish {formatDate(job.expectedCompletionDate)}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div className="text-right">
              <div className="text-[11px] text-slate-500">Completion</div>
              <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
                {job.completionPercentage}%
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-slate-500">Quotation</div>
              <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
                {job.quotation ? formatKsh(job.quotation.totalAmount) : 'Pending'}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5">
          <JobLifecycleTracker status={job.status} />
        </div>

        {feedback && (
          <div
            role="status"
            className={`mt-5 p-3 rounded-lg border text-xs font-medium ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </div>

      {/* Main Two-Column Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Active Workflow Stage Controls & Specifications */}
        <div className="lg:col-span-7 space-y-6">
          {/* STEP 3: Admin Reviews Request */}
          {isAdmin && job.status === 'PENDING_REVIEW' && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-base font-semibold text-slate-900">
                03. Admin Job Review
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Verify customer details, property location, and painter availability ({painters.filter((p) => p.availabilityStatus === 'AVAILABLE').length} painters currently available).
              </p>

              <div className="mt-4">
                <label htmlFor="admin-decision-note" className="block text-xs font-medium text-slate-700 mb-1">
                  Review Note (Optional)
                </label>
                <input
                  id="admin-decision-note"
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="e.g. Accepted; supervisor scheduled for wall measurement."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () =>
                        paintingJobsApi
                          .adminDecision(job.id, {
                            decision: 'ACCEPT',
                            note: adminNote,
                            scheduleAssessment: true,
                          })
                          .then(() => undefined),
                      'Job accepted and moved to Site Assessment.',
                    )
                  }
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Accept Job & Schedule Site Assessment
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () =>
                        paintingJobsApi
                          .adminDecision(job.id, {
                            decision: 'REJECT',
                            note: adminNote || 'Declined due to scheduling conflict.',
                          })
                          .then(() => undefined),
                      'Painting request marked as declined.',
                    )
                  }
                  className="px-4 py-2 bg-white border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Decline Request
                </button>
              </div>
            </section>
          )}

          {/* STEP 4: Site Assessment Form (Admin or Painter) */}
          {(isAdmin || isPainter) &&
            (job.status === 'ASSESSMENT_SCHEDULED' || job.status === 'ASSESSED') &&
            !job.quotation && (
              <section className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  04. Site Assessment & Wall Measurements
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Record measured wall area, surface condition, and estimated materials required from the site visit.
                </p>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Measured Wall Area (m²)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={wallAreaSqm}
                      onChange={(e) => setWallAreaSqm(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Surface Condition
                    </label>
                    <select
                      value={surfaceCondition}
                      onChange={(e) => setSurfaceCondition(e.target.value as SurfaceCondition)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {SURFACE_CONDITIONS.map((sc) => (
                        <option key={sc} value={sc}>
                          {sc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Paint Required (Liters)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={paintLiters}
                      onChange={(e) => setPaintLiters(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Primer Required (Liters)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={primerLiters}
                      onChange={(e) => setPrimerLiters(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Brushes / Rollers Needed
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={1}
                        value={brushesCount}
                        onChange={(e) => setBrushesCount(Number(e.target.value))}
                        aria-label="Brushes count"
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                      <input
                        type="number"
                        min={1}
                        value={rollersCount}
                        onChange={(e) => setRollersCount(Number(e.target.value))}
                        aria-label="Rollers count"
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Est. Days / Painters
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={1}
                        value={estimatedDays}
                        onChange={(e) => setEstimatedDays(Number(e.target.value))}
                        aria-label="Estimated working days"
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                      <input
                        type="number"
                        min={1}
                        value={recommendedPainters}
                        onChange={(e) => setRecommendedPainters(Number(e.target.value))}
                        aria-label="Recommended painters"
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Surface & Material Notes
                  </label>
                  <textarea
                    rows={2}
                    value={assessmentNotes}
                    onChange={(e) => setAssessmentNotes(e.target.value)}
                    placeholder="Crack filling, sanding, moisture checks, scaffolding needs..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () =>
                          paintingJobsApi
                            .submitSiteAssessment(job.id, {
                              wallAreaSqm,
                              surfaceCondition,
                              paintLiters,
                              primerLiters,
                              brushesCount,
                              rollersCount,
                              notes: assessmentNotes,
                              estimatedDays,
                              recommendedPainters,
                            })
                            .then(() => undefined),
                        'Site assessment saved to painting job record.',
                      )
                    }
                    className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Save Site Assessment
                  </button>
                </div>
              </section>
            )}

          {/* STEP 5: Admin Generates Quotation */}
          {isAdmin && (job.status === 'ASSESSED' || job.status === 'ASSESSMENT_SCHEDULED') && !job.quotation && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-base font-semibold text-slate-900">
                05. Generate System Quotation (Ksh)
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Calculate itemized material costs (paint, primer, brushes, rollers) and labour costs (painters × days).
              </p>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Paint (Ksh)</label>
                  <input
                    type="number"
                    min={0}
                    value={paintCost}
                    onChange={(e) => setPaintCost(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Primer (Ksh)</label>
                  <input
                    type="number"
                    min={0}
                    value={primerCost}
                    onChange={(e) => setPrimerCost(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Brushes (Ksh)</label>
                  <input
                    type="number"
                    min={0}
                    value={brushesCost}
                    onChange={(e) => setBrushesCost(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Rollers (Ksh)</label>
                  <input
                    type="number"
                    min={0}
                    value={rollersCost}
                    onChange={(e) => setRollersCost(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Other Supplies</label>
                  <input
                    type="number"
                    min={0}
                    value={otherSuppliesCost}
                    onChange={(e) => setOtherSuppliesCost(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Painters Count</label>
                  <input
                    type="number"
                    min={1}
                    value={quotePaintersCount}
                    onChange={(e) => setQuotePaintersCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Working Days</label>
                  <input
                    type="number"
                    min={1}
                    value={quoteWorkingDays}
                    onChange={(e) => setQuoteWorkingDays(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Daily Rate / Painter</label>
                  <input
                    type="number"
                    min={100}
                    value={dailyRatePerPainter}
                    onChange={(e) => setDailyRatePerPainter(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <span className="text-slate-500">Materials: </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {formatKsh(materialTotal)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Labour: </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {formatKsh(labourTotal)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Total Quotation: </span>
                  <span className="font-mono tabular-nums text-sm font-bold text-blue-700">
                    {formatKsh(calculatedQuoteTotal)}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Quotation Terms / Notes
                </label>
                <input
                  type="text"
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () =>
                        quotationsApi
                          .create({
                            jobId: job.id,
                            paint: paintCost,
                            primer: primerCost,
                            brushes: brushesCost,
                            rollers: rollersCost,
                            otherSupplies: otherSuppliesCost,
                            paintersCount: quotePaintersCount,
                            workingDays: quoteWorkingDays,
                            dailyRatePerPainter,
                            notes: quoteNotes,
                          })
                          .then(() => undefined),
                      'Quotation generated and sent to customer.',
                    )
                  }
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Send Quotation to Customer
                </button>
              </div>
            </section>
          )}

          {/* STEP 6: Customer Accepts or Rejects Quotation */}
          {job.quotation && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Itemized Quotation Breakdown
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Issued {formatDate(job.quotation.createdAt)} ·{' '}
                    {job.quotation.status === 'PENDING_CUSTOMER'
                      ? 'Awaiting customer approval'
                      : job.quotation.status === 'ACCEPTED'
                        ? `Accepted ${formatDate(job.quotation.respondedAt)}`
                        : `Declined ${formatDate(job.quotation.respondedAt)}`}
                  </p>
                </div>
                <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
                  {formatKsh(job.quotation.totalAmount)}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                <div className="space-y-2">
                  <div className="font-semibold text-slate-900">Material Cost</div>
                  <div className="flex justify-between text-slate-600">
                    <span>Paint</span>
                    <span className="font-mono tabular-nums">{formatKsh(job.quotation.materialCosts.paint)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Primer</span>
                    <span className="font-mono tabular-nums">{formatKsh(job.quotation.materialCosts.primer)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Brushes & Rollers</span>
                    <span className="font-mono tabular-nums">
                      {formatKsh(job.quotation.materialCosts.brushes + job.quotation.materialCosts.rollers)}
                    </span>
                  </div>
                  {job.quotation.materialCosts.otherSupplies > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Other Supplies</span>
                      <span className="font-mono tabular-nums">
                        {formatKsh(job.quotation.materialCosts.otherSupplies)}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-semibold text-slate-900">
                    <span>Material Subtotal</span>
                    <span className="font-mono tabular-nums">{formatKsh(job.quotation.materialTotal)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-semibold text-slate-900">Labour Cost</div>
                  <div className="flex justify-between text-slate-600">
                    <span>Painters Assigned</span>
                    <span className="font-mono tabular-nums">{job.quotation.labourCosts.paintersCount}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Working Days</span>
                    <span className="font-mono tabular-nums">{job.quotation.labourCosts.workingDays} days</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Daily Rate / Painter</span>
                    <span className="font-mono tabular-nums">
                      {formatKsh(job.quotation.labourCosts.dailyRatePerPainter)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-semibold text-slate-900">
                    <span>Labour Subtotal</span>
                    <span className="font-mono tabular-nums">{formatKsh(job.quotation.labourTotal)}</span>
                  </div>
                </div>
              </div>

              {job.quotation.notes && (
                <p className="mt-4 text-xs text-slate-600 pt-3 border-t border-slate-100">
                  {job.quotation.notes}
                </p>
              )}

              {isCustomer && job.status === 'QUOTED' && (
                <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () => quotationsApi.accept(job.quotation!.id).then(() => undefined),
                        'Quotation accepted. Your painting job is now ACTIVE.',
                      )
                    }
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Accept Quotation & Activate Job
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () => quotationsApi.reject(job.quotation!.id).then(() => undefined),
                        'Quotation declined. Job marked as cancelled.',
                      )
                    }
                    className="px-4 py-2 bg-white border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Reject Quotation
                  </button>
                </div>
              )}
            </section>
          )}

          {/* STEP 7: Admin Assigns Painter(s) */}
          {isAdmin && (job.status === 'ACTIVE' || job.status === 'ASSIGNED') && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-base font-semibold text-slate-900">
                07. Assign Painter Crew
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Select one or more painters for this active job. Assigned painters receive an immediate job notification.
              </p>

              <div className="mt-4 space-y-2">
                {painters.map((p) => {
                  const checked = selectedPainterIds.includes(p.id);
                  return (
                    <label
                      key={p.id}
                      className={`flex items-center justify-between gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        checked
                          ? 'border-blue-700 bg-blue-50/50'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedPainterIds((prev) =>
                              prev.includes(p.id)
                                ? prev.filter((id) => id !== p.id)
                                : [...prev, p.id],
                            )
                          }
                          className="h-4 w-4 rounded border-slate-300 text-blue-700"
                        />
                        <div>
                          <div className="text-xs font-semibold text-slate-900">{p.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {p.specialty} · {p.phone}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-medium ${
                          p.availabilityStatus === 'AVAILABLE'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {p.availabilityStatus === 'AVAILABLE' ? 'Available' : 'On Active Job'}
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  disabled={busy || selectedPainterIds.length === 0}
                  onClick={() =>
                    runAction(
                      () =>
                        painterAssignmentApi
                          .assign({ jobId: job.id, painterIds: selectedPainterIds })
                          .then(() => undefined),
                      'Painters assigned and notified.',
                    )
                  }
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Assign Selected Painters
                </button>
              </div>
            </section>
          )}

          {/* STEP 8: Painter Execution & Progress Photos */}
          {isPainter &&
            (job.status === 'ASSIGNED' ||
              job.status === 'IN_PROGRESS' ||
              job.status === 'ACTIVE') && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    08. Update Work Progress
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Move status from Assigned → In Progress → Completed and update completion percentage.
                  </p>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Job Status
                      </label>
                      <select
                        value={progressStatus}
                        onChange={(e) => {
                          const next = e.target.value as 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
                          setProgressStatus(next);
                          if (next === 'COMPLETED') setCompletionPct(100);
                        }}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="ASSIGNED">Assigned</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Completion ({completionPct}%)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={completionPct}
                        onChange={(e) => setCompletionPct(Number(e.target.value))}
                        className="w-full mt-2 accent-blue-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Expected Completion
                      </label>
                      <input
                        type="date"
                        value={expectedDate}
                        onChange={(e) => setExpectedDate(e.target.value)}
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          () =>
                            paintingJobsApi
                              .updateProgress(job.id, {
                                status: progressStatus,
                                completionPercentage: completionPct,
                                expectedCompletionDate: expectedDate || undefined,
                              })
                              .then(() => undefined),
                          'Work progress updated.',
                        )
                      }
                      className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Save Progress Update
                    </button>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Upload Site Photos (Before / Progress / After)
                  </h3>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Stage</label>
                      <select
                        value={photoStage}
                        onChange={(e) => setPhotoStage(e.target.value as PhotoStage)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="BEFORE">Before Photo</option>
                        <option value="PROGRESS">Progress Photo</option>
                        <option value="AFTER">After Photo</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">Caption</label>
                      <input
                        type="text"
                        value={photoCaption}
                        onChange={(e) => setPhotoCaption(e.target.value)}
                        placeholder="e.g. Second finish coat completed in living room"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer">
                      <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Choose Image File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLocalPhotoFile}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoUrl('/src/assets/images/sample_after_finish_1796322402261.jpg');
                        setPhotoStage('AFTER');
                        setPhotoCaption('Completed interior finish coat and clean trim lines.');
                      }}
                      className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                    >
                      Use finished room sample
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          () =>
                            paintingJobsApi
                              .uploadPhoto(job.id, {
                                stage: photoStage,
                                url: photoUrl,
                                caption: photoCaption || `${photoStage} site update`,
                              })
                              .then(() => undefined),
                          'Site photo added to job timeline.',
                        )
                      }
                      className="ml-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Upload Photo
                    </button>
                  </div>
                </div>
              </section>
            )}

          {/* STEP 11A: Admin Verifies Completion */}
          {isAdmin && job.status === 'COMPLETED' && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-base font-semibold text-slate-900">
                11. Verify Completed Work
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Painters marked this job 100% completed. Confirm quality inspection to unlock customer final verification and review.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  runAction(
                    () => paintingJobsApi.verifyCompletion(job.id).then(() => undefined),
                    'Job verified and closed.',
                  )
                }
                className="mt-4 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Verify Completion & Close Job
              </button>
            </section>
          )}

          {/* STEP 11B: Customer Confirms & Leaves Review */}
          {isCustomer &&
            (job.status === 'COMPLETED' || job.status === 'VERIFIED') &&
            !job.review && (
              <section className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  11. Confirm Completion & Rate Service
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Confirm the painting work meets your expectations and leave feedback for the crew.
                </p>

                <div className="mt-4 flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-mono tabular-nums font-medium text-slate-700">
                    {rating} / 5
                  </span>
                </div>

                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the wall preparation, finish quality, and crew professionalism went..."
                  className="mt-3 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />

                <label className="mt-3 flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={confirmedCompletion}
                    onChange={(e) => setConfirmedCompletion(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700"
                  />
                  <span>I confirm that the painting work has been completed satisfactorily.</span>
                </label>

                <button
                  type="button"
                  disabled={busy || !reviewComment.trim()}
                  onClick={() =>
                    runAction(
                      () =>
                        reviewsApi
                          .create({
                            jobId: job.id,
                            rating,
                            comment: reviewComment.trim(),
                            confirmedCompletion,
                          })
                          .then(() => undefined),
                      'Thank you! Your review has been recorded.',
                    )
                  }
                  className="mt-4 px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Submit Confirmation & Review
                </button>
              </section>
            )}

          {/* Job Request Details & Site Assessment Summary */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Work Scope & Customer Request
              </h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">{job.description}</p>
              <div className="mt-3 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Preferred Colors: </span>
                {job.preferredColors.join(' · ')}
              </div>
              {job.adminDecisionNote && (
                <div className="mt-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Admin Note: </span>
                  {job.adminDecisionNote}
                </div>
              )}
            </div>

            {job.siteAssessment && (
              <div className="pt-5 border-t border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">Site Assessment Record</h3>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500">Wall Area</div>
                    <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                      {job.siteAssessment.wallAreaSqm} m²
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Paint / Primer</div>
                    <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                      {job.siteAssessment.materialsRequired.paintLiters}L / {job.siteAssessment.materialsRequired.primerLiters}L
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Brushes / Rollers</div>
                    <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                      {job.siteAssessment.materialsRequired.brushesCount} / {job.siteAssessment.materialsRequired.rollersCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Est. Schedule</div>
                    <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                      {job.siteAssessment.estimatedDays}d · {job.siteAssessment.recommendedPainters} crew
                    </div>
                  </div>
                </div>
                <div className="mt-3 text-xs text-slate-600">
                  Surface: <span className="font-medium text-slate-800">{job.siteAssessment.surfaceCondition}</span>
                  {job.siteAssessment.materialsRequired.notes && ` — ${job.siteAssessment.materialsRequired.notes}`}
                </div>
              </div>
            )}
          </section>

          {/* Photo Timeline Gallery (Before / Progress / After) */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Site Photography ({job.photos.length})
            </h2>
            {job.photos.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No site photos uploaded yet. Customers can attach initial photos and painters upload Before, Progress, and After photos during execution.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {job.photos.map((photo) => (
                  <div key={photo.id} className="border border-slate-200 rounded-lg overflow-hidden">
                    <SafeImage
                      src={photo.url}
                      alt={photo.caption}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-3 bg-white">
                      <div className="text-[11px] font-semibold text-blue-700">
                        {photo.stage} · {formatDate(photo.uploadedAt)}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-800">{photo.caption}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">By {photo.uploadedBy}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right 5 Columns: Tracking, Crew, Payments & Customer Review */}
        <div className="lg:col-span-5 space-y-6">
          {/* Step 9: Progress & Assigned Painters */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Progress & Assigned Crew
            </h2>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-600">Overall Completion</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {job.completionPercentage}%
                </span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 transition-all duration-300"
                  style={{ width: `${job.completionPercentage}%` }}
                />
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-700 mb-2.5">Assigned Painters</div>
              {job.assignments.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No painters assigned yet. Painters are dispatched once quotation is accepted.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {job.assignments.map((asg) => (
                    <li
                      key={asg.id}
                      className="flex items-center justify-between gap-2 text-xs py-2 border-b border-slate-100 last:border-b-0"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">{asg.painterName}</div>
                        <div className="text-[11px] text-slate-500">
                          {asg.specialty} · {asg.painterPhone}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 shrink-0">
                        <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Notified</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200 text-xs space-y-1">
              <div className="font-semibold text-slate-700">Customer Contact</div>
              <div className="text-slate-900 font-medium">{job.customerName}</div>
              <div className="text-slate-500">
                {job.customerPhone} · {job.customerEmail}
              </div>
            </div>
          </section>

          {/* STEP 10: Payments */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <h2 className="font-display text-base font-semibold text-slate-900">
                10. Payments
              </h2>
              <PaymentStatusText status={job.paymentStatus} />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
              <div>
                <div className="text-slate-500">Quoted</div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                  {formatKsh(totalQuoted)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Paid</div>
                <div className="font-mono tabular-nums font-semibold text-emerald-700 mt-0.5">
                  {formatKsh(totalPaid)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Balance</div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                  {formatKsh(remainingBalance)}
                </div>
              </div>
            </div>

            {job.payments.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-200 space-y-2">
                {job.payments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-800">{p.stage}</span>
                      <span className="text-slate-500">
                        {' '}
                        · {p.method} · {p.referenceCode}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {formatKsh(p.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {(isCustomer || isAdmin) &&
              job.quotation?.status === 'ACCEPTED' &&
              remainingBalance > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-800">
                    Record {totalPaid === 0 ? 'Deposit Payment' : 'Balance Payment'}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Payment Type
                      </label>
                      <select
                        value={payStage}
                        onChange={(e) => {
                          const stage = e.target.value as PaymentStage;
                          setPayStage(stage);
                          if (stage === 'DEPOSIT') setPayAmount(Math.round(totalQuoted * 0.5));
                          if (stage === 'BALANCE' || stage === 'FULL') setPayAmount(remainingBalance);
                        }}
                        className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="DEPOSIT">Deposit (50%)</option>
                        <option value="BALANCE">Balance Payment</option>
                        <option value="FULL">Full Amount</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Method
                      </label>
                      <select
                        value={payMethod}
                        onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                        className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="M-Pesa">M-Pesa</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Card">Card</option>
                        <option value="Cash">Cash</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Amount (Ksh)
                      </label>
                      <input
                        type="number"
                        min={100}
                        max={remainingBalance}
                        value={payAmount}
                        onChange={(e) => setPayAmount(Number(e.target.value))}
                        className="w-full px-2.5 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Reference Code
                      </label>
                      <input
                        type="text"
                        value={payRef}
                        onChange={(e) => setPayRef(e.target.value)}
                        placeholder="e.g. MP892104"
                        className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busy || payAmount <= 0}
                    onClick={() =>
                      runAction(
                        () =>
                          paymentsApi
                            .record({
                              jobId: job.id,
                              amount: payAmount,
                              stage: payStage,
                              method: payMethod,
                              referenceCode: payRef,
                            })
                            .then(() => undefined),
                        'Payment recorded successfully.',
                      )
                    }
                    className="w-full py-2 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Record {formatKsh(payAmount)} Payment
                  </button>
                </div>
              )}
          </section>

          {/* Customer Review Display */}
          {job.review && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Verified Customer Review
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Confirmed</span>
                </span>
              </div>
              <div className="mt-2 flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-4 w-4 ${
                      idx < job.review!.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                    }`}
                  />
                ))}
                <span className="ml-2 text-xs text-slate-500">
                  {formatDate(job.review.createdAt)}
                </span>
              </div>
              <p className="mt-2.5 text-xs text-slate-700 leading-relaxed">
                “{job.review.comment}”
              </p>
              <div className="mt-2 text-[11px] font-medium text-slate-500">
                — {job.review.customerName}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
