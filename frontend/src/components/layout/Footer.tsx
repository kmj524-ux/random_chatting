/** Footer — Figma Footer/Footer 컴포넌트 */

import { ASSETS } from '../../constants/design';

const FOOTER_LINKS = [
  '서비스 소스코드',
  'AnA Github',
  '오픈소스 라이선스',
  '저작권 고지',
  '이용약관',
  '개인정보 처리방침',
];

const SOCIAL_ICONS = ['instagram', 'youtube', 'facebook', 'blog', 'apple', 'play'];

export function Footer() {
  return (
    <footer className="w-full border-t border-line-alternative mt-auto">
      <div className="max-w-container mx-auto px-5 pt-10 pb-6 flex flex-col gap-7">
        {/* Main */}
        <div className="flex flex-col gap-7">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex items-center gap-2">
              <img src={ASSETS.logoIcon} alt="" className="w-6 h-6 rounded-full" />
              <span className="font-bold text-sm">한울타리</span>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-[16px] text-label-normal">
              {FOOTER_LINKS.map((link, i) => (
                <span
                  key={link}
                  className={`cursor-pointer hover:opacity-70 ${
                    i === FOOTER_LINKS.length - 1 ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {link}
                </span>
              ))}
            </div>
          </div>
          <p className="text-[13px] text-label-alternative leading-relaxed">
            2026 AnA 소프트웨어 나눔 축제 진행용으로 만들어진 서비스로, 실제 운영되는 서비스가
            아니며, 작동되지 않는 기능이 있다면 이는 의도되었어요.
          </p>
        </div>

        {/* Sub */}
        <div className="flex flex-col gap-5">
          <div className="h-px bg-line-alternative" />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-[13px] text-label-alternative">
              © 2026 AnA 소프트웨어 나눔 축제
            </p>
            <div className="flex gap-4">
              {SOCIAL_ICONS.map((icon) => (
                <div
                  key={icon}
                  className="w-5 h-5 bg-label-alternative/30 rounded-sm cursor-pointer hover:opacity-70"
                  title={icon}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
