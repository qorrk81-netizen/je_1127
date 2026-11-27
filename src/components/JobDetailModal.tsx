import { useEffect, useState } from 'react';
import { Bookmark, Check, Copy, ExternalLink, Phone, Square, Volume2, X } from 'lucide-react';
import { JOB_TRACKS } from '../data/seniorJobs';
import { DiagnosisInput, SeniorJob } from '../types/job';
import { evaluateSeniorJobs } from '../utils/matching';
import { isSpeechSupported, speakKorean, stopSpeaking } from '../utils/voiceGuide';

interface JobDetailModalProps {
  job: SeniorJob | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (jobId: string) => void;
  diagnosis: DiagnosisInput;
  hasCompletedDiagnosis: boolean;
  checkedDocs: Record<string, boolean>;
  onToggleDoc: (docKey: string) => void;
}

export function JobDetailModal({
  job,
  onClose,
  isSaved,
  onToggleSave,
  diagnosis,
  hasCompletedDiagnosis,
  checkedDocs,
  onToggleDoc,
}: JobDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    setCopied(false);
    setIsSpeaking(false);
    stopSpeaking();

    if (!job) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeaking();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      stopSpeaking();
    };
  }, [job, onClose]);

  if (!job) return null;

  const track = JOB_TRACKS.find((t) => t.id === job.trackId);
  const matchResult = hasCompletedDiagnosis
    ? evaluateSeniorJobs([job], diagnosis)[0]
    : null;

  const handleToggleVoiceRead = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    if (!isSpeechSupported()) return;

    const script = [
      `${job.title} 안내입니다.`,
      `사업 유형은 ${track?.name ?? ''}이며, 모집 지역은 ${job.region}입니다.`,
      `예상 수입은 ${job.monthlyPayLabel}, 근무 시간은 ${job.scheduleSummary}입니다.`,
      `주요 업무는 ${job.shortSummary}`,
      `세부 활동으로는 ${job.dailyTasks.join(', ')} 등이 있습니다.`,
      `신청 자격은 ${job.eligibilityDetail}이며, 문의 기관은 ${job.organizationTypes.join(', ')}입니다.`,
      `방문 전 준비 서류는 ${job.requiredDocuments.join(', ')}입니다.`,
    ].join(' ');

    const started = speakKorean(script, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
    if (started) setIsSpeaking(true);
  };

  const handleCopyForFamily = async () => {
    const summaryText = [
      `[천안시시니어클럽 노인일자리 안내]`,
      `일자리명: ${job.title}`,
      `사업유형: ${track?.name ?? ''}`,
      `모집지역: ${job.region}`,
      `예상급여: ${job.monthlyPayLabel}`,
      `근무시간: ${job.scheduleSummary}`,
      `참여자격: ${job.eligibilityDetail}`,
      `문의기관: ${job.organizationTypes.join(', ')}`,
      `준비서류: ${job.requiredDocuments.join(', ')}`,
      `공식 홈페이지: https://www.cascsniorclub.co.kr/cbu`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
          <div>
            <p className="text-sm text-slate-600 mb-1.5 tabular-nums">
              {track?.name}
              <span aria-hidden="true"> · </span>
              {job.workCategory}
              <span aria-hidden="true"> · </span>
              {job.region}
              <span aria-hidden="true"> · </span>
              만 {job.minAge}세 이상
            </p>
            <h2
              id="job-modal-title"
              className="font-display text-2xl font-bold text-slate-900"
            >
              {job.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="상세 창 닫기"
            className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        {/* Senior Voice Read-Aloud Action */}
        <div className="mb-6">
          <button
            type="button"
            onClick={handleToggleVoiceRead}
            aria-pressed={isSpeaking}
            className={`w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-base font-semibold rounded-xl border transition-colors cursor-pointer ${
              isSpeaking
                ? 'bg-teal-800 text-white border-teal-800'
                : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-slate-100'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>일자리 설명 음성 멈춤</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5 text-teal-800" aria-hidden="true" />
                <span>이 일자리 내용 소리로 듣기</span>
              </>
            )}
          </button>
        </div>

        {/* Eligibility Check from Wizard */}
        {matchResult && (
          <div
            className={`p-4 rounded-xl border mb-6 ${
              matchResult.isEligible
                ? 'bg-teal-50/70 border-teal-200 text-teal-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <p className="text-base font-bold mb-1">
              {matchResult.isEligible
                ? '내 진단 조건 기준: 신청 자격이 충족됩니다'
                : `내 진단 조건 확인 필요: ${matchResult.eligibilityNote}`}
            </p>
            {matchResult.reasons.length > 0 && (
              <p className="text-sm opacity-90">
                {matchResult.reasons.join(' · ')}
              </p>
            )}
          </div>
        )}

        {/* Key Numbers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 bg-slate-50 border border-slate-200 rounded-xl mb-6 tabular-nums">
          <div>
            <p className="text-xs text-slate-600 mb-1">월 예상 급여·활동비</p>
            <p className="text-lg font-bold text-slate-900">
              {job.monthlyPayLabel}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-600 mb-1">근무 시간</p>
            <p className="text-base font-bold text-slate-900">
              {job.scheduleSummary}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-600 mb-1">신체 부담 정도</p>
            <p className="text-base font-bold text-slate-900">
              {job.intensity}
            </p>
          </div>
        </div>

        {/* Description & Tasks */}
        <div className="space-y-6 mb-8">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-2">
              어떤 일을 하나요?
            </h3>
            <p className="text-base text-slate-700 leading-relaxed mb-3">
              {job.shortSummary}
            </p>
            <ul className="space-y-2 text-base text-slate-700">
              {job.dailyTasks.map((task) => (
                <li key={task} className="flex items-start gap-2.5">
                  <span className="text-teal-800 font-bold mt-0.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{task}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-5 border-t border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              참여 자격 및 신청 기관
            </h3>
            <p className="text-base text-slate-700 mb-2">
              <span className="font-semibold text-slate-900">자격 요건:</span>{' '}
              {job.eligibilityDetail}
            </p>
            <p className="text-base text-slate-700 mb-2">
              <span className="font-semibold text-slate-900">신청·문의 기관:</span>{' '}
              {job.organizationTypes.join(' · ')}
            </p>
            <p className="text-sm text-teal-900 bg-slate-50 border border-slate-200 rounded-lg p-3.5 mt-3">
              <span className="font-semibold">참여 안내:</span> {job.applicationTip}
            </p>
          </div>

          {/* Interactive Required Documents Checklist */}
          <div className="pt-5 border-t border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1.5">
              방문 전 준비 서류 체크리스트
            </h3>
            <p className="text-sm text-slate-600 mb-3">
              미리 챙기신 서류를 눌러 표시해 두실 수 있습니다.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {job.requiredDocuments.map((doc) => {
                const key = `${job.id}::${doc}`;
                const checked = Boolean(checkedDocs[key]);
                return (
                  <button
                    key={doc}
                    type="button"
                    onClick={() => onToggleDoc(key)}
                    aria-pressed={checked}
                    className={`flex items-center gap-3 p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      checked
                        ? 'bg-teal-50 border-teal-700 text-teal-950'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                        checked
                          ? 'bg-teal-800 border-teal-800 text-white'
                          : 'bg-white border-slate-400'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                    <span className={`text-sm font-medium ${checked ? 'line-through opacity-80' : ''}`}>
                      {doc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyForFamily}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-teal-800" aria-hidden="true" />
                  <span>복사되었습니다</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>가족에게 내용 복사</span>
                </>
              )}
            </button>

            <a
              href="tel:041-415-2090"
              className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-teal-900 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>일자리 상담 전화</span>
            </a>

            <a
              href="https://www.cascsniorclub.co.kr/cbu"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <span>공식 홈페이지</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleSave(job.id)}
              className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSaved
                  ? 'bg-teal-50 text-teal-900 border-teal-700'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${isSaved ? 'fill-teal-800 text-teal-800' : ''}`}
                aria-hidden="true"
              />
              {isSaved ? '저장됨' : '관심 목록 저장'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
