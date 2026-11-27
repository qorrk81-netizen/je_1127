import { useEffect, useMemo, useState } from 'react';
import { Bookmark, RotateCcw, Search, Square, Volume2 } from 'lucide-react';
import { JOB_TRACKS, REGIONS, SENIOR_JOBS } from '../data/seniorJobs';
import {
  DiagnosisInput,
  JobTrackId,
  RegionGroup,
  ScheduleBand,
  SeniorJob,
  WorkCategory,
} from '../types/job';
import { evaluateSeniorJobs, rankJobsByFilter } from '../utils/matching';
import { isSpeechSupported, speakKorean, stopSpeaking } from '../utils/voiceGuide';

interface JobCatalogProps {
  selectedTrack: JobTrackId | 'all';
  onSelectTrack: (track: JobTrackId | 'all') => void;
  diagnosis: DiagnosisInput;
  hasCompletedDiagnosis: boolean;
  onlyEligibleMode: boolean;
  onToggleOnlyEligible: (val: boolean) => void;
  savedIds: string[];
  onToggleSave: (jobId: string) => void;
  onSelectJob: (job: SeniorJob) => void;
}

const WORK_CATEGORY_OPTIONS: { value: WorkCategory | '전체'; label: string }[] = [
  { value: '전체', label: '전체 업무' },
  { value: '봉사·돌봄', label: '봉사 · 돌봄' },
  { value: '단순 노무', label: '단순 노무 · 정리' },
  { value: '기술·경력 활용', label: '기술 · 경력 활용' },
  { value: '매장·서비스', label: '매장 · 조리 서비스' },
];

const SCHEDULE_OPTIONS: { value: ScheduleBand | '전체'; label: string }[] = [
  { value: '전체', label: '시간 무관' },
  { value: 'short_30', label: '가볍게 (주 2~3일 · 월 30시간)' },
  { value: 'medium_60', label: '적당히 (주 3~4일 · 월 60시간)' },
  { value: 'regular_100plus', label: '꾸준히 (주 4~5일 · 월 100시간+)' },
];

export function JobCatalog({
  selectedTrack,
  onSelectTrack,
  diagnosis,
  hasCompletedDiagnosis,
  onlyEligibleMode,
  onToggleOnlyEligible,
  savedIds,
  onToggleSave,
  onSelectJob,
}: JobCatalogProps) {
  const [regionFilter, setRegionFilter] = useState<RegionGroup>('천안 전역');
  const [workCategory, setWorkCategory] = useState<WorkCategory | '전체'>('전체');
  const [scheduleBand, setScheduleBand] = useState<ScheduleBand | '전체'>('전체');
  const [strictMatchOnly, setStrictMatchOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSpeakingList, setIsSpeakingList] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const trackNameMap = useMemo(
    () => Object.fromEntries(JOB_TRACKS.map((t) => [t.id, t.shortName])),
    []
  );

  const evaluatedMap = useMemo(() => {
    if (!hasCompletedDiagnosis) return null;
    const list = evaluateSeniorJobs(SENIOR_JOBS, diagnosis);
    return Object.fromEntries(list.map((item) => [item.job.id, item]));
  }, [hasCompletedDiagnosis, diagnosis]);

  const rankedResults = useMemo(() => {
    const baseRanked = rankJobsByFilter(SENIOR_JOBS, {
      region: regionFilter,
      workCategory,
      scheduleBand,
      trackId: selectedTrack,
      strictMatchOnly,
      searchQuery,
    });

    if (onlyEligibleMode && evaluatedMap) {
      return baseRanked.filter((item) => evaluatedMap[item.job.id]?.isEligible);
    }

    return baseRanked;
  }, [
    regionFilter,
    workCategory,
    scheduleBand,
    selectedTrack,
    strictMatchOnly,
    searchQuery,
    onlyEligibleMode,
    evaluatedMap,
  ]);

  const hasAnyFilter =
    regionFilter !== '천안 전역' ||
    workCategory !== '전체' ||
    scheduleBand !== '전체' ||
    selectedTrack !== 'all' ||
    searchQuery.trim() !== '' ||
    onlyEligibleMode;

  const handleResetFilters = () => {
    onSelectTrack('all');
    setRegionFilter('천안 전역');
    setWorkCategory('전체');
    setScheduleBand('전체');
    setStrictMatchOnly(false);
    setSearchQuery('');
    onToggleOnlyEligible(false);
  };

  const handleSpeakTopResults = () => {
    if (isSpeakingList) {
      stopSpeaking();
      setIsSpeakingList(false);
      return;
    }
    if (!isSpeechSupported() || rankedResults.length === 0) return;

    const topThree = rankedResults.slice(0, 3);
    const script = [
      `현재 검색된 일자리 ${rankedResults.length}건 중 추천 상위 ${topThree.length}건을 안내해 드립니다.`,
      ...topThree.map(
        (item, idx) =>
          `${idx + 1}번째, ${item.job.title}. ${item.job.region} 지역이며, ${item.job.monthlyPayLabel}, 근무 시간은 ${item.job.scheduleSummary}입니다.`
      ),
      '자세한 내용과 신청 서류는 각 일자리의 자세히 보기 버튼을 눌러 확인해 주세요.',
    ].join(' ');

    const started = speakKorean(script, {
      onStart: () => setIsSpeakingList(true),
      onEnd: () => setIsSpeakingList(false),
      onError: () => setIsSpeakingList(false),
    });
    if (started) setIsSpeakingList(true);
  };

  return (
    <section id="catalog" className="py-16 sm:py-20 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-3"
              style={{ textWrap: 'balance' }}
            >
              천안시시니어클럽 사업단 우선순위 검색
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">
              천안 거주 권역, 원하시는 업무 유형, 근무 시간 버튼을 누르시면 조건에
              가장 잘 맞는 사업단이 맨 위에 표시됩니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {rankedResults.length > 0 && (
              <button
                type="button"
                onClick={handleSpeakTopResults}
                aria-pressed={isSpeakingList}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSpeakingList
                    ? 'bg-teal-800 text-white border-teal-800'
                    : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {isSpeakingList ? (
                  <>
                    <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>음성 읽기 멈춤</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    <span>추천 결과 소리로 듣기</span>
                  </>
                )}
              </button>
            )}

            <p className="text-base font-bold text-slate-900 tabular-nums">
              일자리 {rankedResults.length}건
            </p>
          </div>
        </div>

        {/* Senior-Friendly Large Button Filter Panel */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-7 mb-8 space-y-6">
          {/* 1. Region Large Buttons */}
          <div>
            <p className="text-base font-bold text-slate-900 mb-3">
              1. 천안 거주 권역 선택
            </p>
            <div className="flex flex-wrap gap-2">
              {REGIONS.map((reg) => {
                const active = regionFilter === reg;
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegionFilter(reg)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-4 py-2 text-sm sm:text-base font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                      active
                        ? 'bg-teal-800 text-white border-teal-800'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {reg}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Work Category Large Buttons */}
          <div className="pt-5 border-t border-slate-200">
            <p className="text-base font-bold text-slate-900 mb-3">
              2. 선호하는 업무 유형
            </p>
            <div className="flex flex-wrap gap-2">
              {WORK_CATEGORY_OPTIONS.map((opt) => {
                const active = workCategory === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setWorkCategory(opt.value)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-4 py-2 text-sm sm:text-base font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                      active
                        ? 'bg-teal-800 text-white border-teal-800'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Schedule Band Large Buttons */}
          <div className="pt-5 border-t border-slate-200">
            <p className="text-base font-bold text-slate-900 mb-3">
              3. 희망 근무 시간
            </p>
            <div className="flex flex-wrap gap-2">
              {SCHEDULE_OPTIONS.map((opt) => {
                const active = scheduleBand === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setScheduleBand(opt.value)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-4 py-2 text-sm sm:text-base font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 tabular-nums ${
                      active
                        ? 'bg-teal-800 text-white border-teal-800'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Official Track Segmented Tabs + Keyword Search + Strict Toggle */}
          <div className="pt-5 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-7">
              <p className="text-sm font-bold text-slate-700 mb-2">
                사업 유형별 모아보기
              </p>
              <div className="overflow-x-auto pb-1">
                <div
                  role="tablist"
                  aria-label="노인일자리 사업 유형 필터"
                  className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedTrack === 'all'}
                    onClick={() => onSelectTrack('all')}
                    className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedTrack === 'all'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    전체
                  </button>
                  {JOB_TRACKS.map((track) => (
                    <button
                      key={track.id}
                      type="button"
                      role="tab"
                      aria-selected={selectedTrack === track.id}
                      onClick={() => onSelectTrack(track.id)}
                      className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedTrack === track.id
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {track.shortName}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <label
                htmlFor="job-search"
                className="block text-sm font-bold text-slate-700 mb-2"
              >
                직접 단어로 찾기
              </label>
              <div className="relative">
                <Search
                  className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="job-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="예: 남산의봄, 가스안전, 편의점, 호두과자"
                  className="w-full min-h-[46px] pl-11 pr-4 py-2 text-base bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>
          </div>

          {/* Priority Mode / Strict Filter & Reset */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={strictMatchOnly}
                  onChange={(e) => setStrictMatchOnly(e.target.checked)}
                  className="w-5 h-5 accent-teal-800 rounded cursor-pointer"
                />
                <span>선택한 조건에 정확히 맞는 일자리만 남기기</span>
              </label>

              {hasCompletedDiagnosis && (
                <label className="inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyEligibleMode}
                    onChange={(e) => onToggleOnlyEligible(e.target.checked)}
                    className="w-5 h-5 accent-teal-800 rounded cursor-pointer"
                  />
                  <span>내 연령·기초연금 자격 가능만 보기</span>
                </label>
              )}
            </div>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                선택 조건 모두 초기화
              </button>
            )}
          </div>
        </div>

        {/* Populated or Empty State */}
        {rankedResults.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-xl font-bold text-slate-900 mb-2">
              선택하신 조건과 모두 일치하는 일자리가 없습니다
            </p>
            <p className="text-base text-slate-600 mb-6">
              &ldquo;정확히 맞는 일자리만 남기기&rdquo;를 해제하시면 비슷한 조건의
              일자리를 추천순으로 보실 수 있습니다.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {strictMatchOnly && (
                <button
                  type="button"
                  onClick={() => setStrictMatchOnly(false)}
                  className="px-6 py-3 text-base font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-xl transition-colors cursor-pointer"
                >
                  유사한 일자리 함께 보기
                </button>
              )}
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-6 py-3 text-base font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                전체 일자리 다시 보기
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rankedResults.map((ranked) => {
              const { job } = ranked;
              const isSaved = savedIds.includes(job.id);
              const matchInfo = evaluatedMap ? evaluatedMap[job.id] : null;

              return (
                <article
                  key={job.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-sm text-slate-600 mb-2 tabular-nums">
                      {trackNameMap[job.trackId]}
                      <span aria-hidden="true"> · </span>
                      {job.workCategory}
                      <span aria-hidden="true"> · </span>
                      {job.region}
                    </p>

                    <h3 className="text-lg font-bold text-slate-900 leading-snug mb-2">
                      {job.title}
                    </h3>

                    {ranked.activeCriteriaCount > 0 && (
                      <p
                        className={`text-sm font-semibold mb-2 ${
                          ranked.fitLabel === '선택한 조건 모두 일치'
                            ? 'text-teal-800'
                            : ranked.fitLabel === '주요 조건 일치'
                              ? 'text-slate-800'
                              : 'text-slate-500'
                        }`}
                      >
                        {ranked.fitLabel}
                        {ranked.matchedReasons.length > 0 && (
                          <span className="font-normal text-slate-600">
                            {' '}
                            · {ranked.matchedReasons.join(' · ')}
                          </span>
                        )}
                      </p>
                    )}

                    {matchInfo && !matchInfo.isEligible && (
                      <p className="text-sm font-medium text-amber-800 mb-2">
                        {matchInfo.eligibilityNote}
                      </p>
                    )}

                    <p className="text-sm text-slate-700 leading-relaxed mb-5">
                      {job.shortSummary}
                    </p>
                  </div>

                  <div>
                    <div className="border-t border-slate-100 pt-4 mb-5 space-y-1.5 text-sm tabular-nums">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">월 예상 수입</span>
                        <span className="font-bold text-slate-900">
                          {job.monthlyPayLabel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">근무 시간</span>
                        <span className="font-medium text-slate-800">
                          {job.scheduleSummary}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">신청 연령 · 체력</span>
                        <span className="font-medium text-slate-800">
                          만 {job.minAge}세+ · {job.intensity}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectJob(job)}
                        className="flex-1 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        자세히 보기
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(job.id)}
                        aria-pressed={isSaved}
                        aria-label={`${job.title} 관심 목록에 저장`}
                        className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSaved
                            ? 'bg-teal-50 text-teal-900 border-teal-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <Bookmark
                          className={`w-4 h-4 ${isSaved ? 'fill-teal-800 text-teal-800' : ''}`}
                          aria-hidden="true"
                        />
                        {isSaved ? '저장됨' : '저장'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
