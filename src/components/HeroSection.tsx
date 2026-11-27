import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Bookmark, Phone, Square, Type, Volume2 } from 'lucide-react';
import { JobTrackId } from '../types/job';
import { isSpeechSupported, speakKorean, stopSpeaking } from '../utils/voiceGuide';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  largeText: boolean;
  onToggleLargeText: () => void;
  savedCount: number;
  onStartDiagnosis: () => void;
  onBrowseCatalog: () => void;
  onSelectTrack: (trackId: JobTrackId) => void;
  onOpenGuide: () => void;
  onOpenSaved: () => void;
}

const HERO_PHRASES: {
  label: string;
  trackId: JobTrackId | 'all';
  hint: string;
}[] = [
  {
    label: '맞춤 일자리',
    trackId: 'all',
    hint: '전체 일자리 목록으로 이동',
  },
  {
    label: '실버카페 일자리',
    trackId: 'market_business',
    hint: '공동체사업단 일자리 바로 보기',
  },
  {
    label: '안전지킴이 일자리',
    trackId: 'public_activity',
    hint: '노인공익활동 일자리 바로 보기',
  },
  {
    label: '서포터즈 일자리',
    trackId: 'social_service',
    hint: '노인역량활용 일자리 바로 보기',
  },
  {
    label: '취업연계 일자리',
    trackId: 'employment_placement',
    hint: '취업알선형 일자리 바로 보기',
  },
];

const HERO_VOICE_SCRIPT =
  '안녕하세요, 사회복지법인 중문복지재단 천안시시니어클럽 어르신 맞춤 일자리 안내입니다. 화면 아래쪽 1분 맞춤 일자리 진단에서 나이와 원하시는 활동 형태, 근무 시간을 고르시면 지금 신청할 수 있는 천안시시니어클럽 사업단을 바로 추천해 드립니다. 또한 일자리 찾기 화면에서 천안 거주 권역과 업무 유형, 근무 시간 버튼을 누르시면 딱 맞는 순서대로 일자리를 모아보실 수 있습니다. 글자가 작아 불편하시면 오른쪽 위 글자 크게 보기 버튼을 눌러 주세요.';

export function HeroSection({
  largeText,
  onToggleLargeText,
  savedCount,
  onStartDiagnosis,
  onBrowseCatalog,
  onSelectTrack,
  onOpenGuide,
  onOpenSaved,
}: HeroSectionProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isHeadlinePaused, setIsHeadlinePaused] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (isHeadlinePaused) return;
    const timer = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % HERO_PHRASES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isHeadlinePaused]);

  const activePhrase = HERO_PHRASES[phraseIndex];

  const handleHeadlinePhraseClick = () => {
    if (activePhrase.trackId === 'all') {
      onBrowseCatalog();
    } else {
      onSelectTrack(activePhrase.trackId);
    }
  };

  const handleToggleVoiceGuide = () => {
    setVoiceNotice(null);
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    if (!isSpeechSupported()) {
      setVoiceNotice('현재 브라우저에서는 음성 안내 기능을 지원하지 않습니다.');
      return;
    }

    const started = speakKorean(HERO_VOICE_SCRIPT, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => {
        setIsSpeaking(false);
        setVoiceNotice('음성 재생을 시작할 수 없습니다. 기기 음량을 확인해 주세요.');
      },
    });

    if (started) {
      setIsSpeaking(true);
    }
  };

  return (
    <section id="top" className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-12 sm:pt-8 sm:pb-16">
        {/* Accessibility & utility bar below header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-100">
          <div>
            <p className="text-sm text-slate-600">
              천안시시니어클럽 노인일자리 및 사회활동 지원사업 안내 · 만 60세 이상 맞춤 검색
            </p>
            {voiceNotice && (
              <p className="text-sm font-medium text-amber-800 mt-1" role="status">
                {voiceNotice}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenSaved}
              className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <Bookmark className="w-4 h-4" aria-hidden="true" />
              관심 목록 ({savedCount})
            </button>

            <button
              type="button"
              onClick={handleToggleVoiceGuide}
              aria-pressed={isSpeaking}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                isSpeaking
                  ? 'bg-teal-800 text-white border-teal-800'
                  : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {isSpeaking ? (
                <>
                  <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>음성 안내 멈춤</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>화면 안내 소리로 듣기</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleLargeText}
              aria-pressed={largeText}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                largeText
                  ? 'bg-teal-800 text-white border-teal-800'
                  : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Type className="w-4 h-4" aria-hidden="true" />
              {largeText ? '큰 글씨 켜짐 (기본 크기로)' : '글자 크게 보기'}
            </button>
          </div>
        </div>

        {/* 2-Column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h1
              className="font-display font-bold text-slate-900 tracking-tight leading-[1.35] mb-5 break-keep"
              style={{
                fontSize: 'clamp(1.85rem, 3.1vw, 2.75rem)',
              }}
              onMouseEnter={() => setIsHeadlinePaused(true)}
              onMouseLeave={() => setIsHeadlinePaused(false)}
              onFocus={() => setIsHeadlinePaused(true)}
              onBlur={() => setIsHeadlinePaused(false)}
            >
              <motion.button
                type="button"
                onClick={onOpenGuide}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.15 }}
                title="천안시시니어클럽 기관 및 방문 안내 보기"
                className="text-left text-slate-900 hover:text-teal-900 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded whitespace-nowrap block"
              >
                천안시시니어클럽
              </motion.button>

              <span className="block">
                <button
                  type="button"
                  onClick={handleHeadlinePhraseClick}
                  title={activePhrase.hint}
                  className="inline-flex items-baseline text-left text-teal-800 hover:text-teal-950 underline decoration-teal-700/60 hover:decoration-teal-900 underline-offset-8 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded whitespace-nowrap"
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activePhrase.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="inline-block"
                    >
                      {activePhrase.label}
                    </motion.span>
                  </AnimatePresence>
                </button>
                <span>,</span>
              </span>

              <motion.button
                type="button"
                onClick={onStartDiagnosis}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.15 }}
                title="1분 맞춤 일자리 진단으로 이동"
                className="text-left text-slate-900 hover:text-teal-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded whitespace-nowrap block"
              >
                1분 만에 찾아보세요
              </motion.button>
            </h1>

            {/* Quick interactive category switcher tied directly to the headline */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-6 text-sm text-slate-600">
              <span>분야 바로 선택:</span>
              {HERO_PHRASES.slice(1).map((item, idx) => {
                const selected = phraseIndex === idx + 1;
                return (
                  <button
                    key={item.trackId}
                    type="button"
                    onMouseEnter={() => {
                      setIsHeadlinePaused(true);
                      setPhraseIndex(idx + 1);
                    }}
                    onMouseLeave={() => setIsHeadlinePaused(false)}
                    onClick={() => {
                      setPhraseIndex(idx + 1);
                      if (item.trackId !== 'all') {
                        onSelectTrack(item.trackId);
                      }
                    }}
                    className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded py-0.5 ${
                      selected
                        ? 'font-bold text-teal-800 underline underline-offset-4'
                        : 'text-slate-600 hover:text-slate-900 hover:underline underline-offset-4'
                    }`}
                  >
                    {item.label.replace(' 일자리', '')}
                  </button>
                );
              })}
            </div>

            <p className="text-lg text-slate-700 leading-relaxed mb-8 max-w-xl">
              천안시 동남구·서북구 거주 어르신의 연령과 기초연금 여부, 원하시는
              근무 시간에 맞춰 공익활동, 가스안전·공공서비스 지원단, 남산의봄·GS25
              동행편의점 등 천안시시니어클럽 사업단을 알기 쉽게 골라드립니다.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onStartDiagnosis}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 text-base font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-700"
              >
                <span>맞춤 일자리 진단 시작</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onBrowseCatalog}
                className="px-4 py-3 text-base font-semibold text-slate-800 hover:text-teal-800 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-lg"
              >
                전체 일자리 18건 바로 보기
              </button>
            </div>

            <div className="mt-5 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3 text-sm sm:text-base">
              <span className="text-slate-600">전화로 바로 문의하시려면</span>
              <a
                href="tel:041-415-2090"
                className="inline-flex items-center gap-1.5 font-bold text-teal-900 hover:text-teal-700 hover:underline underline-offset-4 tabular-nums"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>천안시시니어클럽 일자리 상담 (041-415-2090)</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <ResilientImage
                src="/src/assets/images/hero_senior_community_1795753700137.jpg"
                alt="햇살이 들어오는 동네 도서관 카페에서 환하게 웃으며 함께 일하는 시니어 활동가 네 분"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column interactive KPI / Key Facts Strip */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="text-left p-3 -m-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <p className="text-sm text-slate-600 mb-1">공식 사업 유형</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              4가지 맞춤 트랙
            </p>
          </button>

          <button
            type="button"
            onClick={onBrowseCatalog}
            className="text-left p-3 -m-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <p className="text-sm text-slate-600 mb-1">월 활동비 및 급여</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              29만 ~ 210만 원
            </p>
          </button>

          <button
            type="button"
            onClick={onStartDiagnosis}
            className="text-left p-3 -m-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <p className="text-sm text-slate-600 mb-1">평균 근무 시간</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              주 2~5일 · 일 3시간+
            </p>
          </button>

          <button
            type="button"
            onClick={onStartDiagnosis}
            className="text-left p-3 -m-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <p className="text-sm text-slate-600 mb-1">참여 가능 연령</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              천안시 만 60세 이상
            </p>
          </button>
        </div>
      </div>
    </section>
  );
}
