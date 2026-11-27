export type JobTrackId =
  | 'public_activity'
  | 'social_service'
  | 'market_business'
  | 'employment_placement';

export type ActivityStyle = 'outdoor_light' | 'indoor_office' | 'care_social' | 'craft_service';

export type PhysicalIntensity = '가벼움' | '보통' | '활동적';

export type RegionGroup =
  | '천안 전역'
  | '동남구 도심 (사직·영성·신부·청당)'
  | '동남구 읍면 (목천·병천·풍세)'
  | '서북구 도심 (성정·두정·쌍용·백석)'
  | '서북구 북부 (불당·성거·성환·직산)';

export type AgePensionStatus =
  | 'age_60_64'
  | 'age_65_pension_yes'
  | 'age_65_pension_no';

export type DesiredSchedule = 'light_30h' | 'medium_60h' | 'full_120plus';

export type ExperienceTag =
  | '경력 무관'
  | '운전 가능'
  | '스마트폰·문서'
  | '요리·바리스타'
  | '교육·보육·돌봄'
  | '시설·안전 관리';

export interface JobTrackInfo {
  id: JobTrackId;
  codeNumber: string;
  name: string;
  shortName: string;
  legacyName: string;
  eligibilitySummary: string;
  hoursSummary: string;
  paySummary: string;
  description: string;
  imagePath?: string;
  imageAlt: string;
}

export type WorkCategory =
  | '봉사·돌봄'
  | '단순 노무'
  | '기술·경력 활용'
  | '매장·서비스';

export type ScheduleBand = 'short_30' | 'medium_60' | 'regular_100plus';

export interface SeniorJob {
  id: string;
  trackId: JobTrackId;
  workCategory: WorkCategory;
  scheduleBand: ScheduleBand;
  title: string;
  region: RegionGroup;
  minAge: 60 | 65;
  requiresBasicPension: boolean;
  monthlyPayLabel: string;
  monthlyPayMinManwon: number;
  monthlyHours: number;
  scheduleSummary: string;
  intensity: PhysicalIntensity;
  activityStyle: ActivityStyle;
  experienceTags: ExperienceTag[];
  shortSummary: string;
  dailyTasks: string[];
  eligibilityDetail: string;
  organizationTypes: string[];
  requiredDocuments: string[];
  applicationTip: string;
}

export interface DiagnosisInput {
  agePension: AgePensionStatus | null;
  activityStyle: ActivityStyle | null;
  desiredSchedule: DesiredSchedule | null;
  region: RegionGroup;
  experiences: ExperienceTag[];
}

export interface MatchedJobResult {
  job: SeniorJob;
  isEligible: boolean;
  eligibilityNote: string;
  matchScore: number;
  reasons: string[];
}

export interface SearchFilterState {
  region: RegionGroup;
  workCategory: WorkCategory | '전체';
  scheduleBand: ScheduleBand | '전체';
  trackId: JobTrackId | 'all';
  strictMatchOnly: boolean;
  searchQuery: string;
}

export interface RankedJobResult {
  job: SeniorJob;
  priorityScore: number;
  matchedCriteriaCount: number;
  activeCriteriaCount: number;
  fitLabel: '선택한 조건 모두 일치' | '주요 조건 일치' | '함께 볼 만한 일자리' | '전체 목록';
  matchedReasons: string[];
}
