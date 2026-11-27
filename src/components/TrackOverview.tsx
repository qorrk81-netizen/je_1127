import { ArrowUpRight } from 'lucide-react';
import { JOB_TRACKS } from '../data/seniorJobs';
import { JobTrackId } from '../types/job';
import { ResilientImage } from './ResilientImage';

interface TrackOverviewProps {
  onSelectTrack: (trackId: JobTrackId) => void;
}

export function TrackOverview({ onSelectTrack }: TrackOverviewProps) {
  return (
    <section id="tracks" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-3"
              style={{ textWrap: 'balance' }}
            >
              노인일자리 4가지 유형 한눈에 보기
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">
              내 나이와 기초연금 수급 여부, 원하는 근무 시간에 따라 참여할 수 있는
              사업 유형이 달라집니다. 유형을 누르시면 해당 일자리를 바로 모아보실 수 있습니다.
            </p>
          </div>

          <a
            href="https://www.cascsniorclub.co.kr/cbu"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-teal-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <span>공식 홈페이지 사업단 안내</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {JOB_TRACKS.map((track) => (
            <article
              key={track.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                {track.imagePath ? (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                    <ResilientImage
                      src={track.imagePath}
                      alt={track.imageAlt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="px-6 pt-6 pb-2">
                    <p className="text-sm font-medium text-teal-800">
                      민간 기업 정규·단시간 취업 연계
                    </p>
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-baseline justify-between gap-4 mb-2">
                    <h3 className="text-xl font-bold text-slate-900">
                      {track.codeNumber}. {track.name}
                    </h3>
                    <span className="text-sm font-medium text-slate-600 shrink-0">
                      {track.legacyName}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 mb-4 tabular-nums">
                    {track.eligibilitySummary}
                    <span aria-hidden="true"> · </span>
                    {track.hoursSummary}
                    <span aria-hidden="true"> · </span>
                    <span className="font-semibold text-teal-900">{track.paySummary}</span>
                  </p>

                  <p className="text-base text-slate-700 leading-relaxed">
                    {track.description}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectTrack(track.id)}
                  className="inline-flex items-center gap-1.5 text-base font-semibold text-teal-800 hover:text-teal-950 hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded py-1"
                >
                  <span>{track.shortName} 일자리 모아보기</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
