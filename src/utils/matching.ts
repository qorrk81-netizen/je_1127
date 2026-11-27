import {
  ActivityStyle,
  DiagnosisInput,
  MatchedJobResult,
  RankedJobResult,
  ScheduleBand,
  SearchFilterState,
  SeniorJob,
} from '../types/job';

const ACTIVITY_LABELS: Record<ActivityStyle, string> = {
  outdoor_light: '가벼운 야외 활동',
  indoor_office: '차분한 실내·사무 활동',
  care_social: '이웃 소통·돌봄 활동',
  craft_service: '손재주·매장 운영',
};

const SCHEDULE_LABELS: Record<ScheduleBand, string> = {
  short_30: '주 2~3일 · 월 30시간 내외',
  medium_60: '주 3~4일 · 월 60시간 내외',
  regular_100plus: '주 4~5일 · 월 100시간 이상',
};

/**
 * Weighted Priority Search Filter Algorithm
 * - Region match: +40 (exact) / +25 (nationwide job)
 * - Work Category match: +35
 * - Schedule Band match: +25 (exact) / +10 (adjacent band)
 * - Keyword search match: filters non-matching text when searchQuery is present
 */
export function rankJobsByFilter(
  jobs: SeniorJob[],
  filter: SearchFilterState
): RankedJobResult[] {
  const query = filter.searchQuery.trim().toLowerCase();

  const activeCriteriaCount =
    (filter.region !== '천안 전역' ? 1 : 0) +
    (filter.workCategory !== '전체' ? 1 : 0) +
    (filter.scheduleBand !== '전체' ? 1 : 0);

  const filtered = jobs.filter((job) => {
    if (filter.trackId !== 'all' && job.trackId !== filter.trackId) {
      return false;
    }

    if (query) {
      const searchable = [
        job.title,
        job.shortSummary,
        job.region,
        job.workCategory,
        ...job.dailyTasks,
        ...job.experienceTags,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    if (filter.strictMatchOnly && activeCriteriaCount > 0) {
      const regionOk =
        filter.region === '천안 전역' ||
        job.region === '천안 전역' ||
        job.region === filter.region;
      const categoryOk =
        filter.workCategory === '전체' || job.workCategory === filter.workCategory;
      const scheduleOk =
        filter.scheduleBand === '전체' || job.scheduleBand === filter.scheduleBand;

      if (!regionOk || !categoryOk || !scheduleOk) {
        return false;
      }
    }

    return true;
  });

  const ranked: RankedJobResult[] = filtered.map((job) => {
    let priorityScore = 0;
    let matchedCriteriaCount = 0;
    const matchedReasons: string[] = [];

    // 1. Region weight (+40 exact, +25 Cheonan-wide)
    if (filter.region !== '천안 전역') {
      if (job.region === filter.region) {
        priorityScore += 40;
        matchedCriteriaCount += 1;
        matchedReasons.push(`${filter.region} 일치`);
      } else if (job.region === '천안 전역') {
        priorityScore += 25;
        matchedCriteriaCount += 1;
        matchedReasons.push('천안 전역 배치 가능');
      }
    }

    // 2. Work Category weight (+35)
    if (filter.workCategory !== '전체') {
      if (job.workCategory === filter.workCategory) {
        priorityScore += 35;
        matchedCriteriaCount += 1;
        matchedReasons.push(`${filter.workCategory} 업무 일치`);
      }
    }

    // 3. Schedule Band weight (+25 exact, +10 adjacent)
    if (filter.scheduleBand !== '전체') {
      if (job.scheduleBand === filter.scheduleBand) {
        priorityScore += 25;
        matchedCriteriaCount += 1;
        matchedReasons.push(`${SCHEDULE_LABELS[filter.scheduleBand]} 일치`);
      } else if (
        (filter.scheduleBand === 'short_30' && job.scheduleBand === 'medium_60') ||
        (filter.scheduleBand === 'medium_60' &&
          (job.scheduleBand === 'short_30' || job.scheduleBand === 'regular_100plus')) ||
        (filter.scheduleBand === 'regular_100plus' && job.scheduleBand === 'medium_60')
      ) {
        priorityScore += 10;
      }
    }

    let fitLabel: RankedJobResult['fitLabel'] = '전체 목록';
    if (activeCriteriaCount > 0) {
      if (matchedCriteriaCount === activeCriteriaCount) {
        fitLabel = '선택한 조건 모두 일치';
      } else if (matchedCriteriaCount >= 1) {
        fitLabel = '주요 조건 일치';
      } else {
        fitLabel = '함께 볼 만한 일자리';
      }
    }

    return {
      job,
      priorityScore,
      matchedCriteriaCount,
      activeCriteriaCount,
      fitLabel,
      matchedReasons,
    };
  });

  if (activeCriteriaCount > 0) {
    ranked.sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) {
        return b.priorityScore - a.priorityScore;
      }
      return b.matchedCriteriaCount - a.matchedCriteriaCount;
    });
  }

  return ranked;
}

export function evaluateSeniorJobs(
  jobs: SeniorJob[],
  input: DiagnosisInput
): MatchedJobResult[] {
  const results = jobs.map((job) => {
    let isEligible = true;
    let eligibilityNote = '신청 자격 충족';
    let score = 0;
    const reasons: string[] = [];

    if (input.agePension === 'age_60_64') {
      if (job.minAge === 65) {
        isEligible = false;
        eligibilityNote = '만 65세 이상부터 신청 가능';
      } else {
        score += 30;
        reasons.push('만 60~64세 신청 가능');
      }
    } else if (input.agePension === 'age_65_pension_no') {
      if (job.requiresBasicPension) {
        isEligible = false;
        eligibilityNote = '기초연금 수급자 전용 사업';
      } else {
        score += 30;
        reasons.push('기초연금 무관 · 자격 충족');
      }
    } else if (input.agePension === 'age_65_pension_yes') {
      score += 30;
      reasons.push(
        job.requiresBasicPension ? '기초연금 수급 우대·충족' : '만 65세 이상 자격 충족'
      );
    }

    if (input.activityStyle) {
      if (job.activityStyle === input.activityStyle) {
        score += 28;
        reasons.push(`${ACTIVITY_LABELS[input.activityStyle]} 일치`);
      } else if (
        (input.activityStyle === 'indoor_office' && job.intensity === '가벼움') ||
        (input.activityStyle === 'care_social' && job.activityStyle === 'indoor_office')
      ) {
        score += 10;
      }
    }

    if (input.desiredSchedule) {
      if (input.desiredSchedule === 'light_30h' && job.monthlyHours <= 35) {
        score += 25;
        reasons.push('월 30시간 내외 가벼운 근무');
      } else if (
        input.desiredSchedule === 'medium_60h' &&
        job.monthlyHours >= 45 &&
        job.monthlyHours <= 70
      ) {
        score += 25;
        reasons.push('월 60시간 내외 적정 소득');
      } else if (
        input.desiredSchedule === 'full_120plus' &&
        job.monthlyPayMinManwon >= 110
      ) {
        score += 25;
        reasons.push('월 110만 원 이상 안정 소득');
      } else if (input.desiredSchedule === 'medium_60h' && job.monthlyHours <= 35) {
        score += 8;
      }
    }

    if (input.region === '천안 전역' || job.region === '천안 전역') {
      score += 12;
      if (job.region === '천안 전역') {
        reasons.push('천안 전역 어디서나 신청 가능');
      }
    } else if (job.region === input.region) {
      score += 18;
      reasons.push(`${input.region} 우선 배치`);
    }

    const matchedExp = input.experiences.filter(
      (exp) => exp !== '경력 무관' && job.experienceTags.includes(exp)
    );
    if (matchedExp.length > 0) {
      score += matchedExp.length * 8;
      reasons.push(`보유 경험(${matchedExp[0]}) 활용`);
    } else if (job.experienceTags.includes('경력 무관')) {
      score += 5;
      if (reasons.length < 3) {
        reasons.push('경력 무관 · 초보 환영');
      }
    }

    return {
      job,
      isEligible,
      eligibilityNote,
      matchScore: isEligible ? score : score - 100,
      reasons: reasons.slice(0, 3),
    };
  });

  return results.sort((a, b) => {
    if (a.isEligible !== b.isEligible) {
      return a.isEligible ? -1 : 1;
    }
    return b.matchScore - a.matchScore;
  });
}

export function getPolicyAdviceSummary(input: DiagnosisInput): string {
  if (input.agePension === 'age_60_64') {
    return '만 60~64세 어르신은 실버카페·반찬공방 같은 공동체사업단과 민간 취업알선형·시니어인턴십에 바로 지원하실 수 있습니다. (공익활동형은 만 65세부터 가능)';
  }
  if (input.agePension === 'age_65_pension_no') {
    return '기초연금을 받지 않으시는 만 65세 이상 어르신께는 노인역량활용사업(월 70만 원대), 공동체사업단, 취업알선형을 추천합니다. 공익활동형은 기초연금 수급자 우선 배정입니다.';
  }
  if (input.agePension === 'age_65_pension_yes') {
    return '만 65세 이상 기초연금 수급자께서는 공익활동형부터 노인역량활용, 공동체사업단, 취업알선형까지 모든 유형의 노인일자리에 제한 없이 신청하실 수 있습니다.';
  }
  return '선택하신 조건에 맞춰 신청 가능 여부와 적합도가 높은 순서대로 정리해 드렸습니다.';
}
