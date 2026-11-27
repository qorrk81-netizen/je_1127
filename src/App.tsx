import { useEffect, useRef, useState } from 'react';
import { ApplicationGuide } from './components/ApplicationGuide';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { JobCatalog } from './components/JobCatalog';
import { JobDetailModal } from './components/JobDetailModal';
import { MatchingWizard } from './components/MatchingWizard';
import { SavedJobsDrawer } from './components/SavedJobsDrawer';
import { Toast, ToastMessage } from './components/Toast';
import { TrackOverview } from './components/TrackOverview';
import { SENIOR_JOBS } from './data/seniorJobs';
import { DiagnosisInput, JobTrackId, SeniorJob } from './types/job';

const INITIAL_DIAGNOSIS: DiagnosisInput = {
  agePension: null,
  activityStyle: null,
  desiredSchedule: null,
  region: '천안 전역',
  experiences: ['경력 무관'],
};

const VALID_REGIONS = new Set([
  '천안 전역',
  '동남구 도심 (사직·영성·신부·청당)',
  '동남구 읍면 (목천·병천·풍세)',
  '서북구 도심 (성정·두정·쌍용·백석)',
  '서북구 북부 (불당·성거·성환·직산)',
]);

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [largeText, setLargeText] = useState<boolean>(() =>
    readStoredJson<boolean>('naeil_large_text', false)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStoredJson<string[]>('naeil_saved_jobs', [])
  );
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() =>
    readStoredJson<Record<string, boolean>>('naeil_checked_docs', {})
  );
  const [diagnosis, setDiagnosis] = useState<DiagnosisInput>(() => {
    const stored = readStoredJson<DiagnosisInput>('naeil_diagnosis', INITIAL_DIAGNOSIS);
    return VALID_REGIONS.has(stored.region)
      ? stored
      : { ...stored, region: '천안 전역' };
  });
  const [hasCompletedDiagnosis, setHasCompletedDiagnosis] = useState<boolean>(() =>
    readStoredJson<boolean>('naeil_diagnosis_done', false)
  );

  const [selectedTrack, setSelectedTrack] = useState<JobTrackId | 'all'>('all');
  const [onlyEligibleMode, setOnlyEligibleMode] = useState<boolean>(false);
  const [activeJob, setActiveJob] = useState<SeniorJob | null>(null);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (largeText) {
      root.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
    }
    try {
      window.localStorage.setItem('naeil_large_text', JSON.stringify(largeText));
    } catch {
      // ignore storage errors
    }
  }, [largeText]);

  useEffect(() => {
    try {
      window.localStorage.setItem('naeil_saved_jobs', JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('naeil_checked_docs', JSON.stringify(checkedDocs));
    } catch {
      // ignore storage errors
    }
  }, [checkedDocs]);

  useEffect(() => {
    try {
      window.localStorage.setItem('naeil_diagnosis', JSON.stringify(diagnosis));
      window.localStorage.setItem(
        'naeil_diagnosis_done',
        JSON.stringify(hasCompletedDiagnosis)
      );
    } catch {
      // ignore storage errors
    }
  }, [diagnosis, hasCompletedDiagnosis]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const showToast = (type: 'saved' | 'removed', jobId: string) => {
    const job = SENIOR_JOBS.find((j) => j.id === jobId);
    const jobTitle = job ? job.title : '선택한 일자리';
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), type, jobTitle });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  };

  const handleToggleSave = (jobId: string) => {
    const alreadySaved = savedIds.includes(jobId);
    setSavedIds((prev) =>
      alreadySaved ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
    showToast(alreadySaved ? 'removed' : 'saved', jobId);
  };

  const handleToggleDoc = (docKey: string) => {
    setCheckedDocs((prev) => ({
      ...prev,
      [docKey]: !prev[docKey],
    }));
  };

  const handleResetDiagnosis = () => {
    setDiagnosis(INITIAL_DIAGNOSIS);
    setHasCompletedDiagnosis(false);
    setOnlyEligibleMode(false);
  };

  const handleSelectTrackAndScroll = (trackId: JobTrackId) => {
    setSelectedTrack(trackId);
    scrollToSection('catalog');
  };

  const handleApplyDiagnosisToCatalog = () => {
    setOnlyEligibleMode(true);
    setSelectedTrack('all');
    scrollToSection('catalog');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        savedCount={savedIds.length}
        onOpenSaved={() => setSavedDrawerOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          largeText={largeText}
          onToggleLargeText={() => setLargeText((prev) => !prev)}
          savedCount={savedIds.length}
          onStartDiagnosis={() => scrollToSection('diagnosis')}
          onBrowseCatalog={() => scrollToSection('catalog')}
          onSelectTrack={handleSelectTrackAndScroll}
          onOpenGuide={() => scrollToSection('guide')}
          onOpenSaved={() => setSavedDrawerOpen(true)}
        />

        <MatchingWizard
          diagnosis={diagnosis}
          onChangeDiagnosis={setDiagnosis}
          hasCompleted={hasCompletedDiagnosis}
          onComplete={() => setHasCompletedDiagnosis(true)}
          onReset={handleResetDiagnosis}
          savedIds={savedIds}
          onToggleSave={handleToggleSave}
          onSelectJob={setActiveJob}
          onApplyToCatalog={handleApplyDiagnosisToCatalog}
        />

        <TrackOverview onSelectTrack={handleSelectTrackAndScroll} />

        <JobCatalog
          selectedTrack={selectedTrack}
          onSelectTrack={setSelectedTrack}
          diagnosis={diagnosis}
          hasCompletedDiagnosis={hasCompletedDiagnosis}
          onlyEligibleMode={onlyEligibleMode}
          onToggleOnlyEligible={setOnlyEligibleMode}
          savedIds={savedIds}
          onToggleSave={handleToggleSave}
          onSelectJob={setActiveJob}
        />

        <ApplicationGuide />
      </main>

      <JobDetailModal
        job={activeJob}
        onClose={() => setActiveJob(null)}
        isSaved={activeJob ? savedIds.includes(activeJob.id) : false}
        onToggleSave={handleToggleSave}
        diagnosis={diagnosis}
        hasCompletedDiagnosis={hasCompletedDiagnosis}
        checkedDocs={checkedDocs}
        onToggleDoc={handleToggleDoc}
      />

      <SavedJobsDrawer
        open={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        savedIds={savedIds}
        onRemoveSaved={(jobId) => {
          setSavedIds((prev) => prev.filter((id) => id !== jobId));
          showToast('removed', jobId);
        }}
        onSelectJob={setActiveJob}
      />

      <Toast
        toast={toast}
        onDismiss={() => setToast(null)}
        onOpenSaved={() => {
          setActiveJob(null);
          setSavedDrawerOpen(true);
        }}
      />
    </div>
  );
}
