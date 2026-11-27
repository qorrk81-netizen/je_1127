import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Trash2, X } from 'lucide-react';
import { JOB_TRACKS, SENIOR_JOBS } from '../data/seniorJobs';
import { SeniorJob } from '../types/job';

interface SavedJobsDrawerProps {
  open: boolean;
  onClose: () => void;
  savedIds: string[];
  onRemoveSaved: (jobId: string) => void;
  onSelectJob: (job: SeniorJob) => void;
}

export function SavedJobsDrawer({
  open,
  onClose,
  savedIds,
  onRemoveSaved,
  onSelectJob,
}: SavedJobsDrawerProps) {
  const [copiedAll, setCopiedAll] = useState(false);

  useEffect(() => {
    setCopiedAll(false);
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const savedJobs = SENIOR_JOBS.filter((j) => savedIds.includes(j.id));
  const trackMap = Object.fromEntries(JOB_TRACKS.map((t) => [t.id, t.shortName]));

  const handleCopyAll = async () => {
    if (savedJobs.length === 0) return;
    const lines = savedJobs.map(
      (j, i) =>
        `${i + 1}. ${j.title} (${trackMap[j.trackId]} / ${j.region})\n   - 예상 수입: ${j.monthlyPayLabel} · 근무: ${j.scheduleSummary}\n   - 문의처: ${j.organizationTypes.join(', ')}`
    );
    const text = `[천안시시니어클럽 관심 노인일자리 목록]\n\n${lines.join('\n\n')}\n\n공식 홈페이지: https://www.cascsniorclub.co.kr/cbu`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2500);
    } catch {
      setCopiedAll(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-drawer-title"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg h-full flex flex-col border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="saved-drawer-title"
              className="font-display text-xl font-bold text-slate-900 tabular-nums"
            >
              관심 일자리 목록 ({savedJobs.length}건)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              저장해 둔 일자리를 한눈에 비교하고 가족에게 공유해 보세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="관심 목록 닫기"
            className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {savedJobs.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center mt-4">
              <p className="text-base font-bold text-slate-900 mb-2">
                아직 저장한 일자리가 없습니다
              </p>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                마음에 드는 일자리에서 &ldquo;저장&rdquo; 버튼을 누르시면
                이곳에 모여 급여와 근무시간을 쉽게 비교하실 수 있습니다.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg cursor-pointer"
              >
                일자리 둘러보기
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {savedJobs.map((job) => (
                <article
                  key={job.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-5"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <p className="text-xs text-slate-600 mb-1 tabular-nums">
                        {trackMap[job.trackId]} · {job.region}
                      </p>
                      <h3 className="text-lg font-bold text-slate-900">
                        {job.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(job.id)}
                      aria-label={`${job.title} 목록에서 삭제`}
                      className="p-2 text-slate-500 hover:text-red-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-200 my-3 text-sm tabular-nums">
                    <div>
                      <span className="text-slate-600 block text-xs">월 예상 수입</span>
                      <span className="font-bold text-slate-900">
                        {job.monthlyPayLabel}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600 block text-xs">근무 시간</span>
                      <span className="font-medium text-slate-800">
                        월 {job.monthlyHours}시간
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectJob(job);
                    }}
                    className="w-full py-2.5 text-sm font-semibold text-teal-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    상세 정보 및 준비 서류 보기
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>

        {savedJobs.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-white space-y-2.5">
            <button
              type="button"
              onClick={handleCopyAll}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-xl transition-colors cursor-pointer"
            >
              {copiedAll ? (
                <>
                  <Check className="w-5 h-5" aria-hidden="true" />
                  <span>저장한 {savedJobs.length}건 내용 복사 완료</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" aria-hidden="true" />
                  <span>저장한 목록 한 번에 복사하기</span>
                </>
              )}
            </button>

            <a
              href="https://www.cascsniorclub.co.kr/cbu"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-teal-900 bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <span>천안시시니어클럽 공식 홈페이지 이동</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
