import type {
  AdminJobDecisionDto,
  AssignPaintersDto,
  AuthResponse,
  CreatePaintingJobDto,
  CreateQuotationDto,
  CreateReviewDto,
  CustomerProfile,
  JobPhoto,
  JobReview,
  LoginDto,
  PainterAssignment,
  PaintingJob,
  PaymentRecord,
  PaymentStatus,
  Quotation,
  RecordPaymentDto,
  RegisterDto,
  SiteAssessmentDto,
  UpdateJobProgressDto,
  UploadJobPhotoDto,
  User,
  UserRole,
} from '../types/painting';

const STORAGE_KEY = 'coatcraft_store_v1';
const TOKEN_KEY = 'coatcraft_jwt_token';

interface LocalStoreState {
  users: User[];
  jobs: PaintingJob[];
  activeUserId: string | null;
}

const INITIAL_USERS: User[] = [
  {
    id: 'usr_cust_1',
    name: 'Wanjiku Kamau',
    email: 'wanjiku.kamau@example.com',
    phone: '+254 712 345 678',
    role: 'CUSTOMER',
    location: 'Westlands, Nairobi',
    createdAt: '2026-11-10T08:30:00.000Z',
  },
  {
    id: 'usr_cust_2',
    name: 'Aura Innovations Ltd',
    email: 'facilities@aurainnovations.co.ke',
    phone: '+254 720 881 204',
    role: 'CUSTOMER',
    location: 'Kilimani, Nairobi',
    createdAt: '2026-10-18T11:00:00.000Z',
  },
  {
    id: 'usr_admin_1',
    name: 'David Ochieng',
    email: 'admin@coatcraft.co.ke',
    phone: '+254 701 555 100',
    role: 'ADMIN',
    location: 'Upper Hill HQ, Nairobi',
    createdAt: '2026-01-05T07:00:00.000Z',
  },
  {
    id: 'usr_paint_1',
    name: 'Samuel Kiprop',
    email: 'samuel.kiprop@coatcraft.co.ke',
    phone: '+254 722 410 890',
    role: 'PAINTER',
    location: 'Nairobi Metro',
    specialty: 'Interior Finishes & Feature Walls',
    availabilityStatus: 'BUSY',
    createdAt: '2026-02-12T08:00:00.000Z',
  },
  {
    id: 'usr_paint_2',
    name: 'Grace Mutua',
    email: 'grace.mutua@coatcraft.co.ke',
    phone: '+254 733 612 440',
    role: 'PAINTER',
    location: 'Nairobi Metro',
    specialty: 'Plaster Prep, Priming & Trim',
    availabilityStatus: 'AVAILABLE',
    createdAt: '2026-03-04T08:00:00.000Z',
  },
  {
    id: 'usr_paint_3',
    name: 'Brian Mwangi',
    email: 'brian.mwangi@coatcraft.co.ke',
    phone: '+254 718 904 312',
    role: 'PAINTER',
    location: 'Karen & Langata',
    specialty: 'Exterior Weatherguard & Masonry',
    availabilityStatus: 'AVAILABLE',
    createdAt: '2026-04-15T08:00:00.000Z',
  },
];

const INITIAL_JOBS: PaintingJob[] = [
  {
    id: 'job_104',
    jobCode: 'PJ-2026-104',
    customerId: 'usr_cust_1',
    customerName: 'Wanjiku Kamau',
    customerPhone: '+254 712 345 678',
    customerEmail: 'wanjiku.kamau@example.com',
    propertyType: 'House',
    location: 'Ring Road, Westlands, Nairobi',
    scope: 'Interior',
    roomsOrWalls: 4,
    preferredColors: ['Alabaster White', 'Slate Blue Accent', 'Warm Sand'],
    desiredStartDate: '2026-12-01',
    expectedCompletionDate: '2026-12-06',
    description:
      'Repainting main living room, dining area, hallway, and master bedroom with low-VOC matte washable emulsion and a slate-blue feature wall.',
    status: 'IN_PROGRESS',
    completionPercentage: 65,
    adminDecisionNote: 'Accepted; crew scheduled after site wall inspection.',
    siteAssessment: {
      id: 'ass_104',
      jobId: 'job_104',
      assessorId: 'usr_paint_1',
      assessorName: 'Samuel Kiprop',
      wallAreaSqm: 145,
      surfaceCondition: 'Minor Hairline Cracks',
      materialsRequired: {
        paintLiters: 40,
        primerLiters: 15,
        brushesCount: 4,
        rollersCount: 3,
        notes: 'Requires acrylic crack filler and one coat of alkali-resistant primer on living room east wall.',
      },
      estimatedDays: 5,
      recommendedPainters: 2,
      assessedAt: '2026-11-26T10:15:00.000Z',
    },
    quotation: {
      id: 'quo_104',
      jobId: 'job_104',
      materialCosts: {
        paint: 10500,
        primer: 2500,
        brushes: 900,
        rollers: 1100,
        otherSupplies: 0,
      },
      materialTotal: 15000,
      labourCosts: {
        paintersCount: 2,
        workingDays: 5,
        dailyRatePerPainter: 1000,
      },
      labourTotal: 10000,
      totalAmount: 25000,
      currency: 'Ksh',
      status: 'ACCEPTED',
      notes: 'Includes two finish coats, masking, floor drop sheets, and final cleanup.',
      createdAt: '2026-11-26T15:00:00.000Z',
      respondedAt: '2026-11-27T09:10:00.000Z',
    },
    assignments: [
      {
        id: 'asg_104_1',
        jobId: 'job_104',
        painterId: 'usr_paint_1',
        painterName: 'Samuel Kiprop',
        painterPhone: '+254 722 410 890',
        specialty: 'Interior Finishes & Feature Walls',
        assignedBy: 'David Ochieng',
        assignedAt: '2026-11-28T08:00:00.000Z',
        notified: true,
      },
      {
        id: 'asg_104_2',
        jobId: 'job_104',
        painterId: 'usr_paint_2',
        painterName: 'Grace Mutua',
        painterPhone: '+254 733 612 440',
        specialty: 'Plaster Prep, Priming & Trim',
        assignedBy: 'David Ochieng',
        assignedAt: '2026-11-28T08:00:00.000Z',
        notified: true,
      },
    ],
    photos: [
      {
        id: 'pho_104_1',
        jobId: 'job_104',
        stage: 'BEFORE',
        url: '/src/assets/images/sample_before_wall_1796322402359.jpg',
        caption: 'Living room west wall after hairline crack patching, prior to priming.',
        uploadedBy: 'Samuel Kiprop',
        uploadedAt: '2026-12-01T09:00:00.000Z',
      },
      {
        id: 'pho_104_2',
        jobId: 'job_104',
        stage: 'PROGRESS',
        url: '/src/assets/images/sample_progress_painting_1796322402311.jpg',
        caption: 'First finish coat rolling underway in master bedroom; floors masked.',
        uploadedBy: 'Grace Mutua',
        uploadedAt: '2026-12-02T14:30:00.000Z',
      },
    ],
    payments: [
      {
        id: 'pay_104_1',
        jobId: 'job_104',
        customerId: 'usr_cust_1',
        amount: 12500,
        stage: 'DEPOSIT',
        method: 'M-Pesa',
        referenceCode: 'SLK9824PQ1',
        status: 'COMPLETED',
        paidAt: '2026-11-28T11:20:00.000Z',
      },
    ],
    paymentStatus: 'DEPOSIT_PAID',
    createdAt: '2026-11-24T13:20:00.000Z',
    updatedAt: '2026-12-02T14:30:00.000Z',
  },
  {
    id: 'job_105',
    jobCode: 'PJ-2026-105',
    customerId: 'usr_cust_1',
    customerName: 'Wanjiku Kamau',
    customerPhone: '+254 712 345 678',
    customerEmail: 'wanjiku.kamau@example.com',
    propertyType: 'Apartment',
    location: 'Oloitoktok Road, Kileleshwa, Nairobi',
    scope: 'Interior',
    roomsOrWalls: 3,
    preferredColors: ['Soft Linen', 'Mist Grey'],
    desiredStartDate: '2026-12-10',
    description:
      'Guest apartment refresh between tenants: two bedrooms, study nook, and ceiling trim repaint.',
    status: 'QUOTED',
    completionPercentage: 0,
    adminDecisionNote: 'Site measured. Quotation issued for customer review.',
    siteAssessment: {
      id: 'ass_105',
      jobId: 'job_105',
      assessorId: 'usr_paint_2',
      assessorName: 'Grace Mutua',
      wallAreaSqm: 92,
      surfaceCondition: 'Good — Ready for Coat',
      materialsRequired: {
        paintLiters: 25,
        primerLiters: 10,
        brushesCount: 3,
        rollersCount: 2,
        notes: 'Walls in clean state; light sanding and 2 coats of silk vinyl.',
      },
      estimatedDays: 3,
      recommendedPainters: 2,
      assessedAt: '2026-12-01T11:00:00.000Z',
    },
    quotation: {
      id: 'quo_105',
      jobId: 'job_105',
      materialCosts: {
        paint: 7800,
        primer: 1800,
        brushes: 600,
        rollers: 800,
        otherSupplies: 400,
      },
      materialTotal: 11400,
      labourCosts: {
        paintersCount: 2,
        workingDays: 3,
        dailyRatePerPainter: 1100,
      },
      labourTotal: 6600,
      totalAmount: 18000,
      currency: 'Ksh',
      status: 'PENDING_CUSTOMER',
      notes: 'Quotation valid for 14 days. 50% deposit required upon acceptance.',
      createdAt: '2026-12-02T10:00:00.000Z',
    },
    assignments: [],
    photos: [
      {
        id: 'pho_105_1',
        jobId: 'job_105',
        stage: 'REQUEST',
        url: '/src/assets/images/sample_before_wall_1796322402359.jpg',
        caption: 'Existing apartment living wall prior to refresh.',
        uploadedBy: 'Wanjiku Kamau',
        uploadedAt: '2026-11-30T16:10:00.000Z',
      },
    ],
    payments: [],
    paymentStatus: 'UNPAID',
    createdAt: '2026-11-30T16:10:00.000Z',
    updatedAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'job_106',
    jobCode: 'PJ-2026-106',
    customerId: 'usr_cust_1',
    customerName: 'Wanjiku Kamau',
    customerPhone: '+254 712 345 678',
    customerEmail: 'wanjiku.kamau@example.com',
    propertyType: 'Shop',
    location: 'James Gichuru Road, Lavington, Nairobi',
    scope: 'Interior & Exterior',
    roomsOrWalls: 6,
    preferredColors: ['Chalk White', 'Charcoal Trim'],
    desiredStartDate: '2026-12-15',
    description:
      'Boutique coffee & bakery storefront facade repaint plus interior service counter walls before holiday opening.',
    status: 'PENDING_REVIEW',
    completionPercentage: 0,
    assignments: [],
    photos: [],
    payments: [],
    paymentStatus: 'UNPAID',
    createdAt: '2026-12-03T07:45:00.000Z',
    updatedAt: '2026-12-03T07:45:00.000Z',
  },
  {
    id: 'job_107',
    jobCode: 'PJ-2026-107',
    customerId: 'usr_cust_2',
    customerName: 'Aura Innovations Ltd',
    customerPhone: '+254 720 881 204',
    customerEmail: 'facilities@aurainnovations.co.ke',
    propertyType: 'Office',
    location: 'Ngong Road Annex, Nairobi',
    scope: 'Exterior',
    roomsOrWalls: 8,
    preferredColors: ['Warm Limestone', 'Deep Slate'],
    desiredStartDate: '2026-12-05',
    expectedCompletionDate: '2026-12-11',
    description:
      'Exterior masonry weatherguard coat on courtyard annex walls and steel window frames.',
    status: 'ACTIVE',
    completionPercentage: 0,
    adminDecisionNote: 'Quotation approved by client. Ready for painter assignment.',
    siteAssessment: {
      id: 'ass_107',
      jobId: 'job_107',
      assessorId: 'usr_paint_3',
      assessorName: 'Brian Mwangi',
      wallAreaSqm: 210,
      surfaceCondition: 'Peeling Paint / Scraping Needed',
      materialsRequired: {
        paintLiters: 60,
        primerLiters: 20,
        brushesCount: 6,
        rollersCount: 4,
        notes: 'High-pressure wash and wire-brush loose exterior masonry before priming.',
      },
      estimatedDays: 6,
      recommendedPainters: 2,
      assessedAt: '2026-11-29T13:00:00.000Z',
    },
    quotation: {
      id: 'quo_107',
      jobId: 'job_107',
      materialCosts: {
        paint: 14500,
        primer: 4200,
        brushes: 1200,
        rollers: 1300,
        otherSupplies: 800,
      },
      materialTotal: 22000,
      labourCosts: {
        paintersCount: 2,
        workingDays: 6,
        dailyRatePerPainter: 1000,
      },
      labourTotal: 12000,
      totalAmount: 34000,
      currency: 'Ksh',
      status: 'ACCEPTED',
      notes: 'Includes scaffolding setup and anti-fungal weatherproof topcoat.',
      createdAt: '2026-11-30T09:00:00.000Z',
      respondedAt: '2026-12-01T14:20:00.000Z',
    },
    assignments: [],
    photos: [],
    payments: [
      {
        id: 'pay_107_1',
        jobId: 'job_107',
        customerId: 'usr_cust_2',
        amount: 17000,
        stage: 'DEPOSIT',
        method: 'Bank Transfer',
        referenceCode: 'EFT-88201-KCB',
        status: 'COMPLETED',
        paidAt: '2026-12-02T09:45:00.000Z',
      },
    ],
    paymentStatus: 'DEPOSIT_PAID',
    createdAt: '2026-11-27T10:00:00.000Z',
    updatedAt: '2026-12-02T09:45:00.000Z',
  },
  {
    id: 'job_103',
    jobCode: 'PJ-2026-103',
    customerId: 'usr_cust_2',
    customerName: 'Aura Innovations Ltd',
    customerPhone: '+254 720 881 204',
    customerEmail: 'facilities@aurainnovations.co.ke',
    propertyType: 'Office',
    location: 'Argwings Kodhek Road, Kilimani, Nairobi',
    scope: 'Interior',
    roomsOrWalls: 5,
    preferredColors: ['Warm Travertine', 'Crisp White Trim'],
    desiredStartDate: '2026-11-12',
    expectedCompletionDate: '2026-11-18',
    description:
      'Main reception lobby, boardroom, and executive corridor painted in architectural matte stone tones with satin white trim.',
    status: 'VERIFIED',
    completionPercentage: 100,
    adminDecisionNote: 'Final inspection passed with zero snags.',
    siteAssessment: {
      id: 'ass_103',
      jobId: 'job_103',
      assessorId: 'usr_paint_1',
      assessorName: 'Samuel Kiprop',
      wallAreaSqm: 240,
      surfaceCondition: 'Good — Ready for Coat',
      materialsRequired: {
        paintLiters: 70,
        primerLiters: 25,
        brushesCount: 6,
        rollersCount: 5,
        notes: 'Weekend schedule to avoid office downtime.',
      },
      estimatedDays: 6,
      recommendedPainters: 3,
      assessedAt: '2026-11-08T10:00:00.000Z',
    },
    quotation: {
      id: 'quo_103',
      jobId: 'job_103',
      materialCosts: {
        paint: 17500,
        primer: 4500,
        brushes: 1400,
        rollers: 1600,
        otherSupplies: 1000,
      },
      materialTotal: 26000,
      labourCosts: {
        paintersCount: 3,
        workingDays: 5,
        dailyRatePerPainter: 1100,
      },
      labourTotal: 16500,
      totalAmount: 42500,
      currency: 'Ksh',
      status: 'ACCEPTED',
      notes: 'Includes after-hours office masking and full handover polish.',
      createdAt: '2026-11-09T11:30:00.000Z',
      respondedAt: '2026-11-10T08:15:00.000Z',
    },
    assignments: [
      {
        id: 'asg_103_1',
        jobId: 'job_103',
        painterId: 'usr_paint_1',
        painterName: 'Samuel Kiprop',
        painterPhone: '+254 722 410 890',
        specialty: 'Interior Finishes & Feature Walls',
        assignedBy: 'David Ochieng',
        assignedAt: '2026-11-11T09:00:00.000Z',
        notified: true,
      },
    ],
    photos: [
      {
        id: 'pho_103_1',
        jobId: 'job_103',
        stage: 'AFTER',
        url: '/src/assets/images/sample_after_finish_1796322402261.jpg',
        caption: 'Completed reception lobby with warm stone finish and crisp trim lines.',
        uploadedBy: 'Samuel Kiprop',
        uploadedAt: '2026-11-18T16:40:00.000Z',
      },
    ],
    payments: [
      {
        id: 'pay_103_1',
        jobId: 'job_103',
        customerId: 'usr_cust_2',
        amount: 21250,
        stage: 'DEPOSIT',
        method: 'Bank Transfer',
        referenceCode: 'EFT-66120-KCB',
        status: 'COMPLETED',
        paidAt: '2026-11-11T10:00:00.000Z',
      },
      {
        id: 'pay_103_2',
        jobId: 'job_103',
        customerId: 'usr_cust_2',
        amount: 21250,
        stage: 'BALANCE',
        method: 'Bank Transfer',
        referenceCode: 'EFT-66984-KCB',
        status: 'COMPLETED',
        paidAt: '2026-11-19T11:15:00.000Z',
      },
    ],
    paymentStatus: 'FULLY_PAID',
    review: {
      id: 'rev_103',
      jobId: 'job_103',
      customerId: 'usr_cust_2',
      customerName: 'Aura Innovations Ltd',
      rating: 5,
      comment:
        'Seamless weekend execution. Clean edges along the glass partitions and zero paint odor on Monday morning.',
      confirmedCompletion: true,
      createdAt: '2026-11-20T09:00:00.000Z',
    },
    createdAt: '2026-11-06T09:30:00.000Z',
    updatedAt: '2026-11-20T09:00:00.000Z',
  },
];

function loadStore(): LocalStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as LocalStoreState;
    }
  } catch {
    // Fallback to initial seed
  }
  const initial: LocalStoreState = {
    users: INITIAL_USERS,
    jobs: INITIAL_JOBS,
    activeUserId: null,
  };
  saveStore(initial);
  return initial;
}

function saveStore(state: LocalStoreState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

function computePaymentStatus(payments: PaymentRecord[], quotationTotal?: number): PaymentStatus {
  const paid = payments.reduce((sum, item) => sum + item.amount, 0);
  if (paid <= 0) return 'UNPAID';
  if (quotationTotal && paid >= quotationTotal) return 'FULLY_PAID';
  return 'DEPOSIT_PAID';
}

function requireActiveUser(store: LocalStoreState, allowedRoles?: UserRole[]): User {
  const user = store.users.find((u) => u.id === store.activeUserId);
  if (!user) {
    throw new Error('Authentication required. Please sign in to your portal.');
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new Error('403 Forbidden: Your account role cannot access this operation.');
  }
  return user;
}

/**
 * Redacts operational fields that belong exclusively to other roles:
 * - Painters cannot see quotations, payment records, or internal admin notes.
 * - Clients cannot see internal admin notes or other clients' jobs.
 */
function sanitizeJobForRole(job: PaintingJob, user: User): PaintingJob {
  if (user.role === 'ADMIN') {
    return job;
  }
  if (user.role === 'CUSTOMER') {
    return {
      ...job,
      adminDecisionNote: undefined,
    };
  }
  // PAINTER: strip all commercial pricing, payments, and customer email
  return {
    ...job,
    customerEmail: '',
    adminDecisionNote: undefined,
    quotation: undefined,
    payments: [],
    paymentStatus: 'UNPAID',
  };
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore
  }
}

export const localAdapter = {
  register(dto: RegisterDto): AuthResponse {
    const store = loadStore();
    const existing = store.users.find((u) => u.email.toLowerCase() === dto.email.toLowerCase());
    if (existing) {
      throw new Error('An account with this email already exists.');
    }
    const user: User = {
      id: makeId('usr'),
      name: dto.name.trim(),
      email: dto.email.trim().toLowerCase(),
      phone: dto.phone.trim(),
      role: 'CUSTOMER',
      location: dto.location.trim(),
      createdAt: new Date().toISOString(),
    };
    store.users.unshift(user);
    store.activeUserId = user.id;
    saveStore(store);
    const token = `jwt_${user.id}_${Date.now()}`;
    setStoredToken(token);
    return { accessToken: token, user };
  },

  login(dto: LoginDto, expectedRole?: UserRole): AuthResponse {
    const store = loadStore();
    const user = store.users.find((u) => u.email.toLowerCase() === dto.email.trim().toLowerCase());
    if (!user) {
      throw new Error('Invalid email or password.');
    }
    if (expectedRole && user.role !== expectedRole) {
      throw new Error(
        `This account is registered as ${user.role.toLowerCase()}. Please use the ${user.role.toLowerCase()} login page.`,
      );
    }
    store.activeUserId = user.id;
    saveStore(store);
    const token = `jwt_${user.id}_${Date.now()}`;
    setStoredToken(token);
    return { accessToken: token, user };
  },

  loginByDemoId(userId: string, expectedRole: UserRole): AuthResponse {
    const store = loadStore();
    const user = store.users.find((u) => u.id === userId && u.role === expectedRole);
    if (!user) throw new Error('Account not available for this portal.');
    store.activeUserId = user.id;
    saveStore(store);
    const token = `jwt_${user.id}_${Date.now()}`;
    setStoredToken(token);
    return { accessToken: token, user };
  },

  getProfile(): User | null {
    const store = loadStore();
    if (!store.activeUserId) return null;
    return store.users.find((u) => u.id === store.activeUserId) || null;
  },

  logout(): void {
    const store = loadStore();
    store.activeUserId = null;
    saveStore(store);
    setStoredToken(null);
  },

  getUsers(): User[] {
    const store = loadStore();
    requireActiveUser(store, ['ADMIN']);
    return store.users;
  },

  getPainters(): User[] {
    const store = loadStore();
    requireActiveUser(store, ['ADMIN']);
    return store.users.filter((u) => u.role === 'PAINTER');
  },

  getCustomers(): CustomerProfile[] {
    const store = loadStore();
    requireActiveUser(store, ['ADMIN']);
    return store.users
      .filter((u) => u.role === 'CUSTOMER')
      .map((u) => ({
        id: u.id,
        userId: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        address: u.location,
        totalJobs: store.jobs.filter((j) => j.customerId === u.id).length,
        createdAt: u.createdAt,
      }));
  },

  getJobs(): PaintingJob[] {
    const store = loadStore();
    const user = requireActiveUser(store);

    if (user.role === 'ADMIN') {
      return store.jobs;
    }
    if (user.role === 'CUSTOMER') {
      return store.jobs
        .filter((j) => j.customerId === user.id)
        .map((j) => sanitizeJobForRole(j, user));
    }
    // PAINTER: only jobs assigned to this specific painter
    return store.jobs
      .filter((j) => j.assignments.some((a) => a.painterId === user.id))
      .map((j) => sanitizeJobForRole(j, user));
  },

  getJobById(id: string): PaintingJob {
    const store = loadStore();
    const user = requireActiveUser(store);
    const job = store.jobs.find((j) => j.id === id);
    if (!job) throw new Error('Painting job not found.');

    if (user.role === 'CUSTOMER' && job.customerId !== user.id) {
      throw new Error('403 Forbidden: You can only view your own painting jobs.');
    }
    if (user.role === 'PAINTER' && !job.assignments.some((a) => a.painterId === user.id)) {
      throw new Error('403 Forbidden: This painting job is not assigned to you.');
    }
    return sanitizeJobForRole(job, user);
  },

  createJob(dto: CreatePaintingJobDto): PaintingJob {
    const store = loadStore();
    const currentUser = requireActiveUser(store, ['CUSTOMER']);

    const nextNum = 108 + store.jobs.length;
    const jobId = makeId('job');
    const now = new Date().toISOString();

    const photos: JobPhoto[] = (dto.initialPhotos || []).map((p) => ({
      id: makeId('pho'),
      jobId,
      stage: 'REQUEST',
      url: p.url,
      caption: p.caption || 'Customer site photo',
      uploadedBy: currentUser.name,
      uploadedAt: now,
    }));

    const job: PaintingJob = {
      id: jobId,
      jobCode: `PJ-2026-${nextNum}`,
      customerId: currentUser.id,
      customerName: currentUser.name,
      customerPhone: currentUser.phone,
      customerEmail: currentUser.email,
      propertyType: dto.propertyType,
      location: dto.location,
      scope: dto.scope,
      roomsOrWalls: dto.roomsOrWalls,
      preferredColors: dto.preferredColors,
      desiredStartDate: dto.desiredStartDate,
      description: dto.description,
      status: 'PENDING_REVIEW',
      completionPercentage: 0,
      assignments: [],
      photos,
      payments: [],
      paymentStatus: 'UNPAID',
      createdAt: now,
      updatedAt: now,
    };

    store.jobs.unshift(job);
    saveStore(store);
    return sanitizeJobForRole(job, currentUser);
  },

  adminDecision(jobId: string, dto: AdminJobDecisionDto): PaintingJob {
    const store = loadStore();
    requireActiveUser(store, ['ADMIN']);
    const job = store.jobs.find((j) => j.id === jobId);
    if (!job) throw new Error('Painting job not found.');

    if (dto.decision === 'REJECT') {
      job.status = 'REJECTED';
      job.adminDecisionNote = dto.note || 'Declined by operations admin.';
    } else {
      job.status = dto.scheduleAssessment === false ? 'ASSESSED' : 'ASSESSMENT_SCHEDULED';
      job.adminDecisionNote = dto.note || 'Request accepted. Site assessment scheduled.';
    }
    job.updatedAt = new Date().toISOString();
    saveStore(store);
    return job;
  },

  submitSiteAssessment(jobId: string, dto: SiteAssessmentDto): PaintingJob {
    const store = loadStore();
    const currentUser = requireActiveUser(store, ['ADMIN', 'PAINTER']);
    const job = store.jobs.find((j) => j.id === jobId);
    if (!job) throw new Error('Painting job not found.');

    job.siteAssessment = {
      id: makeId('ass'),
      jobId,
      assessorId: currentUser.id,
      assessorName: currentUser.name,
      wallAreaSqm: dto.wallAreaSqm,
      surfaceCondition: dto.surfaceCondition,
      materialsRequired: {
        paintLiters: dto.paintLiters,
        primerLiters: dto.primerLiters,
        brushesCount: dto.brushesCount,
        rollersCount: dto.rollersCount,
        notes: dto.notes,
      },
      estimatedDays: dto.estimatedDays,
      recommendedPainters: dto.recommendedPainters,
      assessedAt: new Date().toISOString(),
    };
    job.status = 'ASSESSED';
    job.updatedAt = new Date().toISOString();
    saveStore(store);
    return sanitizeJobForRole(job, currentUser);
  },

  createQuotation(dto: CreateQuotationDto): Quotation {
    const store = loadStore();
    requireActiveUser(store, ['ADMIN']);
    const job = store.jobs.find((j) => j.id === dto.jobId);
    if (!job) throw new Error('Painting job not found.');

    const materialTotal =
      Number(dto.paint) +
      Number(dto.primer) +
      Number(dto.brushes) +
      Number(dto.rollers) +
      Number(dto.otherSupplies);

    const labourTotal =
      Number(dto.paintersCount) * Number(dto.workingDays) * Number(dto.dailyRatePerPainter);

    const quotation: Quotation = {
      id: makeId('quo'),
      jobId: dto.jobId,
      materialCosts: {
        paint: Number(dto.paint),
        primer: Number(dto.primer),
        brushes: Number(dto.brushes),
        rollers: Number(dto.rollers),
        otherSupplies: Number(dto.otherSupplies),
      },
      materialTotal,
      labourCosts: {
        paintersCount: Number(dto.paintersCount),
        workingDays: Number(dto.workingDays),
        dailyRatePerPainter: Number(dto.dailyRatePerPainter),
      },
      labourTotal,
      totalAmount: materialTotal + labourTotal,
      currency: 'Ksh',
      status: 'PENDING_CUSTOMER',
      notes: dto.notes,
      createdAt: new Date().toISOString(),
    };

    job.quotation = quotation;
    job.status = 'QUOTED';
    job.updatedAt = new Date().toISOString();
    saveStore(store);
    return quotation;
  },

  respondToQuotation(quotationId: string, accept: boolean): PaintingJob {
    const store = loadStore();
    const user = requireActiveUser(store, ['CUSTOMER']);
    const job = store.jobs.find((j) => j.quotation?.id === quotationId);
    if (!job || !job.quotation) throw new Error('Quotation not found.');
    if (job.customerId !== user.id) {
      throw new Error('403 Forbidden: You can only respond to your own quotations.');
    }

    job.quotation.status = accept ? 'ACCEPTED' : 'REJECTED';
    job.quotation.respondedAt = new Date().toISOString();
    job.status = accept ? 'ACTIVE' : 'CANCELLED';
    job.updatedAt = new Date().toISOString();
    saveStore(store);
    return sanitizeJobForRole(job, user);
  },

  assignPainters(dto: AssignPaintersDto): PainterAssignment[] {
    const store = loadStore();
    const admin = requireActiveUser(store, ['ADMIN']);
    const job = store.jobs.find((j) => j.id === dto.jobId);
    if (!job) throw new Error('Painting job not found.');

    const selectedPainters = store.users.filter(
      (u) => u.role === 'PAINTER' && dto.painterIds.includes(u.id),
    );
    if (selectedPainters.length === 0) {
      throw new Error('Select at least one painter to assign.');
    }

    const now = new Date().toISOString();
    const assignments: PainterAssignment[] = selectedPainters.map((p) => {
      p.availabilityStatus = 'BUSY';
      return {
        id: makeId('asg'),
        jobId: job.id,
        painterId: p.id,
        painterName: p.name,
        painterPhone: p.phone,
        specialty: p.specialty || 'General Painting',
        assignedBy: admin.name,
        assignedAt: now,
        notified: true,
      };
    });

    job.assignments = assignments;
    if (job.status === 'ACTIVE') {
      job.status = 'ASSIGNED';
    }
    if (!job.expectedCompletionDate && job.siteAssessment?.estimatedDays) {
      const target = new Date(job.desiredStartDate || Date.now());
      target.setDate(target.getDate() + job.siteAssessment.estimatedDays);
      job.expectedCompletionDate = target.toISOString().slice(0, 10);
    }
    job.updatedAt = now;
    saveStore(store);
    return assignments;
  },

  updateJobProgress(jobId: string, dto: UpdateJobProgressDto): PaintingJob {
    const store = loadStore();
    const user = requireActiveUser(store, ['PAINTER']);
    const job = store.jobs.find((j) => j.id === jobId);
    if (!job) throw new Error('Painting job not found.');
    if (!job.assignments.some((a) => a.painterId === user.id)) {
      throw new Error('403 Forbidden: You are not assigned to this job.');
    }

    job.status = dto.status;
    job.completionPercentage = dto.status === 'COMPLETED' ? 100 : dto.completionPercentage;
    if (dto.expectedCompletionDate) {
      job.expectedCompletionDate = dto.expectedCompletionDate;
    }
    job.updatedAt = new Date().toISOString();
    saveStore(store);
    return sanitizeJobForRole(job, user);
  },

  uploadPhoto(jobId: string, dto: UploadJobPhotoDto): JobPhoto {
    const store = loadStore();
    const currentUser = requireActiveUser(store, ['PAINTER', 'CUSTOMER']);
    const job = store.jobs.find((j) => j.id === jobId);
    if (!job) throw new Error('Painting job not found.');

    if (currentUser.role === 'CUSTOMER' && job.customerId !== currentUser.id) {
      throw new Error('403 Forbidden: Cannot upload photos to another customer job.');
    }
    if (
      currentUser.role === 'PAINTER' &&
      !job.assignments.some((a) => a.painterId === currentUser.id)
    ) {
      throw new Error('403 Forbidden: You are not assigned to this job.');
    }

    const photo: JobPhoto = {
      id: makeId('pho'),
      jobId,
      stage: dto.stage,
      url: dto.url,
      caption: dto.caption,
      uploadedBy: currentUser.name,
      uploadedAt: new Date().toISOString(),
    };
    job.photos.push(photo);
    job.updatedAt = new Date().toISOString();
    saveStore(store);
    return photo;
  },

  recordPayment(dto: RecordPaymentDto): PaymentRecord {
    const store = loadStore();
    const user = requireActiveUser(store, ['CUSTOMER', 'ADMIN']);
    const job = store.jobs.find((j) => j.id === dto.jobId);
    if (!job) throw new Error('Painting job not found.');
    if (user.role === 'CUSTOMER' && job.customerId !== user.id) {
      throw new Error('403 Forbidden: Cannot pay for another customer job.');
    }

    const payment: PaymentRecord = {
      id: makeId('pay'),
      jobId: job.id,
      customerId: job.customerId,
      amount: Number(dto.amount),
      stage: dto.stage,
      method: dto.method,
      referenceCode:
        dto.referenceCode?.trim() ||
        `${dto.method === 'M-Pesa' ? 'MP' : 'TX'}${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'COMPLETED',
      paidAt: new Date().toISOString(),
    };

    job.payments.push(payment);
    job.paymentStatus = computePaymentStatus(job.payments, job.quotation?.totalAmount);
    job.updatedAt = new Date().toISOString();
    saveStore(store);
    return payment;
  },

  verifyCompletion(jobId: string): PaintingJob {
    const store = loadStore();
    requireActiveUser(store, ['ADMIN']);
    const job = store.jobs.find((j) => j.id === jobId);
    if (!job) throw new Error('Painting job not found.');

    job.status = 'VERIFIED';
    job.completionPercentage = 100;
    job.updatedAt = new Date().toISOString();
    saveStore(store);
    return job;
  },

  createReview(dto: CreateReviewDto): JobReview {
    const store = loadStore();
    const user = requireActiveUser(store, ['CUSTOMER']);
    const job = store.jobs.find((j) => j.id === dto.jobId);
    if (!job) throw new Error('Painting job not found.');
    if (job.customerId !== user.id) {
      throw new Error('403 Forbidden: You can only review your own painting jobs.');
    }

    const review: JobReview = {
      id: makeId('rev'),
      jobId: job.id,
      customerId: job.customerId,
      customerName: job.customerName,
      rating: dto.rating,
      comment: dto.comment,
      confirmedCompletion: dto.confirmedCompletion,
      createdAt: new Date().toISOString(),
    };

    job.review = review;
    job.updatedAt = new Date().toISOString();
    saveStore(store);
    return review;
  },

  resetDemoData(): void {
    const initial: LocalStoreState = {
      users: INITIAL_USERS,
      jobs: INITIAL_JOBS,
      activeUserId: null,
    };
    saveStore(initial);
    setStoredToken(null);
  },
};
