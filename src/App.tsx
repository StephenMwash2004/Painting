import { useCallback, useEffect, useState } from 'react';
import { authApi, customersApi, localAdapter, paintingJobsApi, usersApi } from './api';
import { AuthPortal } from './components/AuthPortal';
import { JobDetailWorkspace } from './components/JobDetailWorkspace';
import {
  BackendRoutesReferenceView,
  JobsDirectoryView,
  OverviewView,
  PaintersAndCustomersView,
  PaymentsLedgerView,
} from './components/OverviewAndTables';
import { PaintingRequestForm } from './components/PaintingRequestForm';
import { SidebarLayout, type WorkspaceTab } from './components/SidebarLayout';
import type { CustomerProfile, PaintingJob, User, UserRole } from './types/painting';

const ROLE_DEMO_IDS: Record<UserRole, string> = {
  CUSTOMER: 'usr_cust_1',
  ADMIN: 'usr_admin_1',
  PAINTER: 'usr_paint_1',
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const [jobs, setJobs] = useState<PaintingJob[]>([]);
  const [painters, setPainters] = useState<User[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const refreshWorkspaceData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [jobList, painterList, customerList] = await Promise.all([
        paintingJobsApi.list(),
        usersApi.listPainters(),
        customersApi.listAll(),
      ]);
      setJobs(jobList);
      setPainters(painterList);
      setCustomers(customerList);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function bootstrap() {
      try {
        const profile = await authApi.getProfile();
        if (mounted && profile) {
          setUser(profile);
          await refreshWorkspaceData();
        }
      } finally {
        if (mounted) setInitializing(false);
      }
    }
    bootstrap();
    return () => {
      mounted = false;
    };
  }, [refreshWorkspaceData]);

  async function handleAuthenticated(loggedInUser: User) {
    setUser(loggedInUser);
    setSelectedJobId(null);
    setActiveTab('overview');
    await refreshWorkspaceData();
  }

  async function handleSwitchRole(role: UserRole) {
    const res = await authApi.switchDemoAccount(ROLE_DEMO_IDS[role]);
    setUser(res.user);
    setActiveTab('overview');
    setSelectedJobId(null);
    await refreshWorkspaceData();
  }

  async function handleResetDemo() {
    localAdapter.resetDemoData();
    const res = await authApi.switchDemoAccount(user?.id && ROLE_DEMO_IDS[user.role] ? ROLE_DEMO_IDS[user.role] : 'usr_cust_1');
    setUser(res.user);
    setSelectedJobId(null);
    setActiveTab('overview');
    await refreshWorkspaceData();
  }

  async function handleLogout() {
    await authApi.logout();
    setUser(null);
    setSelectedJobId(null);
    setActiveTab('overview');
  }

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return <AuthPortal onAuthenticated={handleAuthenticated} />;
  }

  const selectedJob = selectedJobId ? jobs.find((j) => j.id === selectedJobId) || null : null;

  const breadcrumb = selectedJob
    ? `Workspace / Painting Jobs / ${selectedJob.jobCode}`
    : activeTab === 'overview'
      ? 'Workspace / Overview'
      : activeTab === 'jobs'
        ? 'Workspace / Painting Jobs'
        : activeTab === 'new-request'
          ? 'Workspace / Request Painting Service'
          : activeTab === 'painters'
            ? 'Workspace / Painters & Customers'
            : activeTab === 'payments'
              ? 'Workspace / Payments Ledger'
              : 'Workspace / Backend API Routes';

  return (
    <SidebarLayout
      user={user}
      activeTab={activeTab}
      breadcrumb={breadcrumb}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        setSelectedJobId(null);
      }}
      onSwitchRoleUser={handleSwitchRole}
      onResetDemo={handleResetDemo}
      onLogout={handleLogout}
      primaryAction={
        user.role === 'CUSTOMER' && activeTab !== 'new-request'
          ? {
              label: 'New Painting Request',
              onClick: () => {
                setSelectedJobId(null);
                setActiveTab('new-request');
              },
            }
          : undefined
      }
    >
      {selectedJob ? (
        <JobDetailWorkspace
          job={selectedJob}
          currentUser={user}
          painters={painters}
          onBack={() => {
            setSelectedJobId(null);
            setActiveTab('jobs');
          }}
          onJobUpdated={refreshWorkspaceData}
        />
      ) : activeTab === 'overview' ? (
        <OverviewView
          user={user}
          jobs={jobs}
          painters={painters}
          onOpenJob={(id) => setSelectedJobId(id)}
          onRequestService={() => setActiveTab('new-request')}
        />
      ) : activeTab === 'jobs' ? (
        <JobsDirectoryView
          user={user}
          jobs={jobs}
          loading={loadingData}
          onOpenJob={(id) => setSelectedJobId(id)}
          onRequestService={() => setActiveTab('new-request')}
        />
      ) : activeTab === 'new-request' ? (
        <PaintingRequestForm
          defaultLocation={user.location}
          onCreated={async (created) => {
            await refreshWorkspaceData();
            setActiveTab('jobs');
            setSelectedJobId(created.id);
          }}
          onCancel={() => setActiveTab('overview')}
        />
      ) : activeTab === 'painters' ? (
        <PaintersAndCustomersView painters={painters} customers={customers} jobs={jobs} />
      ) : activeTab === 'payments' ? (
        <PaymentsLedgerView
          user={user}
          jobs={jobs}
          onOpenJob={(id) => setSelectedJobId(id)}
        />
      ) : (
        <BackendRoutesReferenceView />
      )}
    </SidebarLayout>
  );
}
