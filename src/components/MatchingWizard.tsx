import { useState } from 'react';
import { Check, ChevronLeft, RotateCcw, Bookmark, ArrowRight } from 'lucide-react';
import { JOB_TRACKS, REGIONS, SENIOR_JOBS } from '../data/seniorJobs';
import {
  ActivityStyle,
  AgePensionStatus,
  DesiredSchedule,
  DiagnosisInput,
  ExperienceTag,
  MatchedJobResult,
  RegionGroup,
  SeniorJob,
} from '../types/job';
import { evaluateSeniorJobs, getPolicyAdviceSummary } from '../utils/matching';

interface MatchingWizardProps {
  diagnosis: DiagnosisInput;
  onChangeDiagnosis: (next: DiagnosisInput) => void;
  hasCompleted: boolean;
  onComplete: () => void;
  onReset: () => void;
  savedIds: string[];
  onToggleSave: (jobId: string) => void;
  onSelectJob: (job: SeniorJob) => void;
  onApplyToCatalog: () => void;
}

const AGE_OPTIONS: { value: AgePensionStatus; title: string; detail: string }[] = [
  {
    value: 'age_65_pension_yes',
    title: '만 65세 이상 · 기초연금 수급 중',
    detail: '공익활동형, 역량활용, 공동체사업단, 취업알선형 모두 신청 가능합니다.',
  },
  {
    value: 'age_65_pension_no',
    title: '만 65세 이상 · 기초연금 미수급',
    detail: '노인역량활용(월 70만 원대), 공동체사업단, 취업알선형에 우선 추천해 드립니다.',
  },
  {
    value: 'age_60_64',
    title: '만 60세 ~ 64세',
    detail: '공동체사업단(실버카페 등)과 민간 취업알선형·시니어인턴십에 바로 참여할 수 있습니다.',
  },
];

const STYLE_OPTIONS: { value: ActivityStyle; title: string; detail: string }[] = [
  {
    value: 'outdoor_light',
    title: '가벼운 야외 · 산책형',
    detail: '스쿨존 안전지킴이, 천안천 환경 지킴이, 가스안전관리원 등 야외 활동',
  },
  {
    value: 'indoor_office',
    title: '차분한 실내 · 안내·행정형',
    detail: '시니어공공서비스지원단, 강사파견, 불당·성정 빌딩 시설관리 등 실내 중심 업무',
  },
  {
    value: 'care_social',
    title: '이웃 소통 · 돌봄형',
    detail: '독거어르신 노노케어, 보육시설·천안 도서관 서포터즈 등 사람과 소통하는 활동',
  },
  {
    value: 'craft_service',
    title: '손재주 · 매장·조리 운영형',
    detail: '남산의봄 실버카페, GS25 동행편의점, 너두나두 호두과자, 더찬, 별꽃공작소',
  },
];

const SCHEDULE_OPTIONS: { value: DesiredSchedule; title: string; detail: string }[] = [
  {
    value: 'light_30h',
    title: '가볍게 월 30시간 내외 (월 29만 원 활동비)',
    detail: '주 2~3회, 하루 3시간씩 무리 없이 건강과 소일거리를 챙기고 싶어요.',
  },
  {
    value: 'medium_60h',
    title: '여유롭게 월 60시간 내외 (월 65~90만 원대)',
    detail: '주 3~4회, 하루 3~4시간 일하며 생활비에 보탬이 되는 소득을 원해요.',
  },
  {
    value: 'full_120plus',
    title: '꾸준히 주 4~5일 근무 (월 110~210만 원 이상)',
    detail: '체력이 충분하고 4대 보험 적용 등 안정적인 월급을 받고 싶어요.',
  },
];

const EXPERIENCE_OPTIONS: ExperienceTag[] = [
  '경력 무관',
  '스마트폰·문서',
  '요리·바리스타',
  '교육·보육·돌봄',
  '시설·안전 관리',
  '운전 가능',
];

export function MatchingWizard({
  diagnosis,
  onChangeDiagnosis,
  hasCompleted,
  onComplete,
  onReset,
  savedIds,
  onToggleSave,
  onSelectJob,
  onApplyToCatalog,
}: MatchingWizardProps) {
  const [step, setStep] = useState<number>(1);

  const trackNameMap = Object.fromEntries(
    JOB_TRACKS.map((t) => [t.id, t.shortName])
  );

  const handleSelectExperience = (tag: ExperienceTag) => {
    if (tag === '경력 무관') {
      onChangeDiagnosis({ ...diagnosis, experiences: ['경력 무관'] });
      return;
    }
    const withoutNone = diagnosis.experiences.filter((e) => e !== '경력 무관');
    const exists = withoutNone.includes(tag);
    const updated = exists
      ? withoutNone.filter((e) => e !== tag)
      : [...withoutNone, tag];
    onChangeDiagnosis({
      ...diagnosis,
      experiences: updated.length > 0 ? updated : ['경력 무관'],
    });
  };

  const canProceed =
    (step === 1 && diagnosis.agePension !== null) ||
    (step === 2 && diagnosis.activityStyle !== null) ||
    (step === 3 && diagnosis.desiredSchedule !== null) ||
    step === 4;

  const handleNext = () => {
    if (!canProceed) return;
    if (step < 4) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  const handleRestart = () => {
    setStep(1);
    onReset();
  };

  const matchedResults: MatchedJobResult[] = hasCompleted
    ? evaluateSeniorJobs(SENIOR_JOBS, diagnosis)
    : [];
  const eligibleMatches = matchedResults.filter((m) => m.isEligible).slice(0, 4);

  return (
    <section
      id="diagnosis"
      className="py-16 sm:py-20 bg-white border-b border-slate-200"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <h2
            className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-3"
            style={{ textWrap: 'balance' }}
          >
            1분 맞춤 일자리 진단
          </h2>
          <p className="text-base text-slate-700 leading-relaxed">
            4가지 질문에만 답하시면 현재 연령과 기초연금 기준에 맞고, 체력과
            희망 시간에 어울리는 일자리를 바로 추려드립니다.
          </p>
        </div>

        {!hasCompleted ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-10">
            {/* Step Progress Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
              <div className="flex items-center gap-4">
                <span className="text-base font-bold text-teal-900 tabular-nums">
                  {step}단계 / 4단계
                </span>
                <span className="text-sm text-slate-600">
                  {step === 1 && '연령 및 기초연금 확인'}
                  {step === 2 && '선호 활동 형태 선택'}
                  {step === 3 && '희망 근무 시간 및 소득'}
                  {step === 4 && '거주 지역 및 보유 경험'}
                </span>
              </div>

              <div className="flex items-center gap-2" aria-label="진행 단계">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      if (num < step) setStep(num);
                    }}
                    disabled={num > step}
                    aria-label={`${num}단계로 이동`}
                    className={`h-2.5 rounded-full transition-all ${
                      num === step
                        ? 'w-10 bg-teal-800'
                        : num < step
                          ? 'w-6 bg-teal-600 cursor-pointer'
                          : 'w-6 bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Step 1: Age & Basic Pension */}
            {step === 1 && (
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  01. 현재 연령대와 기초연금 수급 여부를 선택해 주세요.
                </h3>
                <p className="text-base text-slate-600 mb-6">
                  노인일자리는 만 나이와 기초연금 수급 여부에 따라 신청 가능한 사업 유형이 나뉩니다.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {AGE_OPTIONS.map((opt) => {
                    const selected = diagnosis.agePension === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          onChangeDiagnosis({ ...diagnosis, agePension: opt.value });
                        }}
                        className={`text-left p-6 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                          selected
                            ? 'bg-white border-teal-800 ring-1 ring-teal-800'
                            : 'bg-white border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <span className="text-lg font-bold text-slate-900">
                            {opt.title}
                          </span>
                          {selected && (
                            <Check className="w-5 h-5 text-teal-800 shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {opt.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Activity Style */}
            {step === 2 && (
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  02. 어떤 환경에서 일하시는 것이 가장 편하신가요?
                </h3>
                <p className="text-base text-slate-600 mb-6">
                  평소 건강 상태와 좋아하시는 활동 방식을 한 가지 골라주세요.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {STYLE_OPTIONS.map((opt) => {
                    const selected = diagnosis.activityStyle === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          onChangeDiagnosis({ ...diagnosis, activityStyle: opt.value })
                        }
                        className={`text-left p-6 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                          selected
                            ? 'bg-white border-teal-800 ring-1 ring-teal-800'
                            : 'bg-white border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <span className="text-lg font-bold text-slate-900">
                            {opt.title}
                          </span>
                          {selected && (
                            <Check className="w-5 h-5 text-teal-800 shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {opt.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 3: Schedule & Income */}
            {step === 3 && (
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  03. 원하시는 근무 시간과 월 수입 수준을 알려주세요.
                </h3>
                <p className="text-base text-slate-600 mb-6">
                  무리하지 않는 선에서 원하시는 활동량에 맞는 일자리를 찾아드립니다.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {SCHEDULE_OPTIONS.map((opt) => {
                    const selected = diagnosis.desiredSchedule === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          onChangeDiagnosis({ ...diagnosis, desiredSchedule: opt.value })
                        }
                        className={`text-left p-6 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                          selected
                            ? 'bg-white border-teal-800 ring-1 ring-teal-800'
                            : 'bg-white border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <span className="text-lg font-bold text-slate-900 tabular-nums">
                            {opt.title}
                          </span>
                          {selected && (
                            <Check className="w-5 h-5 text-teal-800 shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {opt.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4: Region & Experience */}
            {step === 4 && (
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  04. 거주하시는 지역과 편하신 경험을 선택해 주세요.
                </h3>
                <p className="text-base text-slate-600 mb-6">
                  특별한 자격증이나 경력이 없으셔도 &ldquo;경력 무관&rdquo; 일자리가 많이 있습니다.
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5">
                    <label
                      htmlFor="wizard-region"
                      className="block text-base font-bold text-slate-900 mb-3"
                    >
                      천안 거주 권역 선택
                    </label>
                    <select
                      id="wizard-region"
                      value={diagnosis.region}
                      onChange={(e) =>
                        onChangeDiagnosis({
                          ...diagnosis,
                          region: e.target.value as RegionGroup,
                        })
                      }
                      className="w-full min-h-[48px] px-4 py-3 text-base bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
                    >
                      {REGIONS.map((reg) => (
                        <option key={reg} value={reg}>
                          {reg === '천안 전역' ? '천안 전역 전체 보기' : reg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lg:col-span-7">
                    <p className="text-base font-bold text-slate-900 mb-3">
                      가능하거나 익숙한 활동 (여러 개 선택 가능)
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {EXPERIENCE_OPTIONS.map((tag) => {
                        const active = diagnosis.experiences.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleSelectExperience(tag)}
                            aria-pressed={active}
                            className={`px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                              active
                                ? 'bg-teal-800 text-white border-teal-800'
                                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Wizard Navigation Footer */}
            <div className="mt-10 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-3 text-base font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  이전 단계
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={handleNext}
                disabled={!canProceed}
                className={`inline-flex items-center gap-2 px-7 py-3.5 text-base font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  canProceed
                    ? 'bg-teal-800 text-white hover:bg-teal-900 cursor-pointer'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span>{step < 4 ? '다음 단계로' : '내 맞춤 일자리 결과 보기'}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          /* Diagnosis Result View */
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
              <div className="max-w-3xl">
                <p className="text-sm font-semibold text-teal-800 mb-2">
                  맞춤 진단 완료 · 신청 가능 일자리 {matchedResults.filter((m) => m.isEligible).length}건 확인
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                  어르신께 가장 잘 맞는 노인일자리 추천 결과입니다
                </h3>
                <p className="text-base text-slate-700 leading-relaxed">
                  {getPolicyAdviceSummary(diagnosis)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  조건 다시 선택
                </button>
                <button
                  type="button"
                  onClick={onApplyToCatalog}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  전체 목록에서 더 비교하기
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {eligibleMatches.map((item, idx) => {
                const isSaved = savedIds.includes(item.job.id);
                return (
                  <article
                    key={item.job.id}
                    className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-sm text-slate-600 mb-2 tabular-nums">
                        추천 {idx + 1}순위
                        <span aria-hidden="true"> · </span>
                        {trackNameMap[item.job.trackId]}
                        <span aria-hidden="true"> · </span>
                        {item.job.region}
                      </p>

                      <h4 className="text-xl font-bold text-slate-900 mb-2">
                        {item.job.title}
                      </h4>

                      <p className="text-sm font-medium text-teal-800 mb-3">
                        {item.reasons.join(' · ')}
                      </p>

                      <p className="text-base text-slate-700 leading-relaxed mb-5">
                        {item.job.shortSummary}
                      </p>
                    </div>

                    <div>
                      <div className="grid grid-cols-2 gap-4 py-3.5 px-4 bg-slate-50 rounded-lg mb-5 tabular-nums">
                        <div>
                          <p className="text-xs text-slate-600 mb-0.5">월 예상 급여·활동비</p>
                          <p className="text-base font-bold text-slate-900">
                            {item.job.monthlyPayLabel}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-600 mb-0.5">근무 시간</p>
                          <p className="text-base font-bold text-slate-900">
                            월 {item.job.monthlyHours}시간
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectJob(item.job)}
                          className="flex-1 px-4 py-3 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          상세 내용 및 신청 서류 보기
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSave(item.job.id)}
                          aria-pressed={isSaved}
                          className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
          </div>
        )}
      </div>
    </section>
  );
}
