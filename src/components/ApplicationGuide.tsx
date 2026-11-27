import { useState } from 'react';
import { ChevronDown, ExternalLink, Phone } from 'lucide-react';
import { APPLICATION_STEPS, SENIOR_FAQS } from '../data/seniorJobs';

export function ApplicationGuide() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <>
      <section id="guide" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left: 3-Step Guide */}
            <div className="lg:col-span-5">
              <h2
                className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-3"
                style={{ textWrap: 'balance' }}
              >
                어디서, 어떻게 신청하나요?
              </h2>
              <p className="text-base text-slate-700 leading-relaxed mb-8">
                인터넷 사용이 어려우셔도 신분증과 주민등록등본을 가지고
                천안시시니어클럽 본관·별관에 방문하시면 친절하게 접수를 도와드립니다.
              </p>

              <div className="space-y-6">
                {APPLICATION_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="bg-white border border-slate-200 rounded-xl p-6"
                  >
                    <p className="text-sm font-bold text-teal-800 mb-1.5 tabular-nums">
                      {item.step}. {item.title}
                    </p>
                    <p className="text-base text-slate-700 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                    <Phone className="w-4 h-4 text-teal-800" aria-hidden="true" />
                    <span>천안시시니어클럽 방문 및 전화 문의</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed tabular-nums">
                    <strong className="text-slate-900">본 관:</strong> 천안시 동남구 천안천공원3길 27-20, 어르신일자리복지센터 2층 (
                    <a href="tel:041-415-2090" className="font-semibold text-teal-800 underline underline-offset-2">
                      041-415-2090
                    </a>
                    )
                    <br />
                    <strong className="text-slate-900">별 관:</strong> 천안시 동남구 충무로 418-1, 청솔빌딩 4층 (
                    <a href="tel:041-415-2000" className="font-semibold text-teal-800 underline underline-offset-2">
                      041-415-2000
                    </a>
                    )
                    <br />
                    <strong className="text-slate-900">운영시간:</strong> 평일 09:00 ~ 17:00 (점심시간 12:00 ~ 13:00 제외)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="tel:041-415-2090"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>천안시시니어클럽 일자리 상담 전화</span>
                  </a>

                  <a
                    href="https://www.cascsniorclub.co.kr/cbu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-teal-900 bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <span>공식 홈페이지 바로가기</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right: FAQ Accordion */}
            <div className="lg:col-span-7">
              <h2
                className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-3"
                style={{ textWrap: 'balance' }}
              >
                어르신들이 자주 묻는 질문
              </h2>
              <p className="text-base text-slate-700 leading-relaxed mb-8">
                기초연금 영향, 신청 연령, 건강보험 피부양자 기준 등 궁금하신 점을
                정리했습니다.
              </p>

              <div className="space-y-3">
                {SENIOR_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={faq.question}
                      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                      >
                        <span className="text-base sm:text-lg font-bold text-slate-900">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-slate-600 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-6 pt-1 text-base text-slate-700 leading-relaxed border-t border-slate-100">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-white py-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-6 text-sm text-slate-600">
          <div>
            <img
              src="/assets/aistudio/cheonan_logo_white.png"
              alt="사회복지법인 중문복지재단 천안시시니어클럽"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain mb-2"
            />
            <p>
              충청남도 천안시시니어클럽 노인일자리 및 사회활동 지원사업단 기준으로
              구성된 어르신 맞춤 일자리 탐색 도구입니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#diagnosis" className="hover:text-slate-900 hover:underline">
              맞춤 진단
            </a>
            <a href="#tracks" className="hover:text-slate-900 hover:underline">
              일자리 유형
            </a>
            <a href="#catalog" className="hover:text-slate-900 hover:underline">
              전체 일자리
            </a>
            <a href="#guide" className="hover:text-slate-900 hover:underline">
              신청 안내
            </a>
            <a
              href="https://www.cascsniorclub.co.kr/cbu"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-950 hover:underline"
            >
              <span>공식 홈페이지</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
