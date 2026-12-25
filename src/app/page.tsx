import { getPrompts } from '@/lib/notion';
import { PromptCatalog } from '@/components/PromptCatalog';

// Cache with ISR (1 hour) so Notion is not queried on every request
export const revalidate = 3600;

const FAQ_ITEMS = [
  {
    question: '{{변수명}} 입력 필드는 어떻게 사용하나요?',
    answer:
      '카탈로그에서 프롬프트 카드를 클릭하면 좌측 입력 폼과 우측 실시간 프리뷰가 열립니다. {{변수명}} 또는 {{변수명, 예: 기본값}} 형태로 정의된 자리에 원하는 텍스트나 코드를 입력하면, 동일한 변수명이 본문 여러 곳에 있어도 실시간으로 함께 치환됩니다.',
  },
  {
    question: '카드의 원문 복사와 상세 화면의 완성본 복사는 무엇이 다른가요?',
    answer:
      '목록 카드 하단의 복사 버튼은 {{변수}} 기호가 그대로 남아 있는 원본 마크다운 템플릿을 복사합니다. 반면 상세 파싱 화면에서 변수를 채운 뒤 복사하면 모든 변수가 실제 입력값으로 치환된 최종 프롬프트가 클립보드에 복사됩니다.',
  },
  {
    question: '프롬프트 변수에 입력한 업무 내용이나 소스 코드가 서버에 저장되나요?',
    answer:
      '아니요. 변수 입력과 템플릿 치환 과정은 100% 사용자의 브라우저 메모리에서만 처리됩니다. 입력한 업무 문구, 고객 정보, 소스 코드는 WeDoDare 서버로 전송되거나 별도 데이터베이스에 저장되지 않습니다.',
  },
  {
    question: 'ChatGPT, Claude, Gemini 중 어떤 AI 모델에서 사용할 수 있나요?',
    answer:
      'Prompt Archive의 모든 템플릿은 제목, 목록, 코드 블록, 인용구 등 표준 마크다운 구조로 작성되어 ChatGPT, Claude, Gemini 등 주요 LLM 전반에서 그대로 붙여넣어 사용할 수 있습니다.',
  },
  {
    question: '특정 프롬프트만 팀원에게 링크로 공유할 수 있나요?',
    answer:
      '네. 목록 카드나 상세 화면 상단의 공유 아이콘을 클릭하면 해당 프롬프트의 고유 URL(/function/PromptArchive/prompt/[id])이 복사됩니다. 링크를 열면 해당 프롬프트의 인터랙티브 파싱 화면으로 바로 이동합니다.',
  },
  {
    question: 'Notion 데이터베이스에서 프롬프트를 수정했는데 바로 반영되지 않는 이유는 무엇인가요?',
    answer:
      'Notion API 호출 속도 제한을 방지하고 빠른 페이지 로딩을 유지하기 위해 1시간 주기 ISR(Incremental Static Regeneration) 캐싱을 적용하고 있습니다. 데이터베이스 변경 사항은 캐시 갱신 주기 이후 자동으로 동기화됩니다.',
  },
];

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Prompt Archive',
      url: 'https://www.wedodare.com/function/PromptArchive',
      applicationCategory: 'ProductivityApplication',
      operatingSystem: 'Any',
      inLanguage: 'ko',
      description:
        '검증된 AI 프롬프트 템플릿을 검색하고 {{변수}}를 실시간 입력·치환해 ChatGPT, Claude, Gemini에 바로 복사할 수 있는 Notion 기반 프롬프트 아카이브입니다.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      publisher: {
        '@type': 'Organization',
        '@id': 'https://www.wedodare.com/#organization',
        name: 'WeDoDare',
        url: 'https://www.wedodare.com',
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'WeDoDare',
          item: 'https://www.wedodare.com',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Prompt Archive',
          item: 'https://www.wedodare.com/function/PromptArchive',
        },
      ],
    },
  ],
};

export default async function Home() {
  const prompts = await getPrompts();

  return (
    <div className="w-full flex-grow flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <PromptCatalog initialPrompts={prompts} />

      {/* Server-rendered Technical Guide & FAQ Section */}
      <section className="w-full max-w-4xl mx-auto px-4 mt-12 border-t border-border/40 pt-12 pb-8 text-left space-y-10">
        <div className="space-y-2.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Prompt Archive 사용 가이드 및 프롬프트 설계 원칙
          </h2>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            인터랙티브 변수 파싱(&#123;&#123;변수&#125;&#125;) · Notion 기반 아카이빙 · 재사용 가능한 AI 워크플로우
          </p>
        </div>

        <div className="space-y-8 text-sm text-muted-foreground leading-relaxed">
          <div className="space-y-2.5">
            <h3 className="font-bold text-base text-foreground">
              1. 왜 프롬프트를 템플릿으로 구조화해 관리해야 할까?
            </h3>
            <p>
              ChatGPT, Claude, Gemini 같은 대규모 언어 모델(LLM)을 업무에 반복 활용할 때, 효과가 좋았던 프롬프트가 대화 기록이나 개인 메모장에 흩어져 있으면 매번 다시 찾고 조건을 고쳐 쓰는 데 불필요한 시간이 듭니다. 지시문 일부를 누락하면 같은 작업이라도 응답 품질이 크게 흔들립니다.
            </p>
            <p>
              <strong className="text-foreground">Prompt Archive</strong>는 검증된 프롬프트를 카테고리·키워드·즐겨찾기 기준으로 정리하고, 매번 바뀌는 입력값만 변수로 분리해 일관된 결과를 빠르게 재현하도록 돕는 인터랙티브 프롬프트 저장소입니다.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-base text-foreground">
              2. 인터랙티브 변수 파싱(&#123;&#123;변수&#125;&#125;) 기능 안내
            </h3>
            <p>
              목록에서 원하는 프롬프트 카드를 클릭하면 좌측 입력 폼과 우측 실시간 프리뷰가 나란히 열립니다. 템플릿 안에 정의된 변수 문법을 자동으로 인식해 복사 전 오류를 줄여 줍니다.
            </p>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead className="bg-muted/60 text-foreground">
                  <tr>
                    <th className="py-2.5 px-3.5 border-b border-border font-semibold">구문 / 기능</th>
                    <th className="py-2.5 px-3.5 border-b border-border font-semibold">동작 방식</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  <tr>
                    <td className="py-2.5 px-3.5 font-mono text-primary whitespace-nowrap">&#123;&#123;변수명&#125;&#125;</td>
                    <td className="py-2.5 px-3.5">단일 입력 필드를 생성하며, Enter로 줄바꿈을 넣으면 자동으로 멀티라인 텍스트 영역으로 확장됩니다.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-mono text-primary whitespace-nowrap">&#123;&#123;변수명, 예: 기본값&#125;&#125;</td>
                    <td className="py-2.5 px-3.5">초기 예시 기본값을 미리 채워 주며, 입력값을 비운 경우 원클릭으로 기본값을 다시 적용할 수 있습니다.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-foreground whitespace-nowrap">동일 변수 실시간 동기화</td>
                    <td className="py-2.5 px-3.5">본문 여러 곳에 같은 이름의 변수가 반복 등장해도 한 번만 입력하면 모든 위치에 동시에 반영됩니다.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-foreground whitespace-nowrap">코드 블록 변수 &amp; 스크롤 마커</td>
                    <td className="py-2.5 px-3.5">코드 블록 내부의 소스 코드 변수 입력을 지원하며, 우측 스크롤 마커로 긴 프롬프트 내 입력 위치를 바로 찾아갈 수 있습니다.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-bold text-base text-foreground">
              3. 할루시네이션을 줄이는 구조화 원칙과 실무 활용
            </h3>
            <p>
              아카이브에 수록된 프롬프트는 AI의 추측과 누락을 줄이기 위해{' '}
              <strong className="text-foreground">역할(Role) · 맥락(Context) · 제약 조건(Constraints) · 출력 형식(Output Format)</strong>을 명확히 구분합니다.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong className="text-foreground">개발 및 코드 리팩토링</strong>: 대상 코드와 리팩토링 목표·상태 관리 방식을 변수로 주입해 일관된 코드 리뷰와 개선안을 얻습니다.
              </li>
              <li>
                <strong className="text-foreground">비즈니스 문서·이메일·번역</strong>: 수신 대상, 톤앤매너, 핵심 전달 사항만 교체해 맥락에 맞는 자연스러운 문서를 작성합니다.
              </li>
              <li>
                <strong className="text-foreground">마케팅 카피 및 콘텐츠 기획</strong>: 타겟 고객, 제품 USP, 글자 수 제한을 입력해 구조화된 초안을 빠르게 생성합니다.
              </li>
            </ul>
            <p>
              AI가 출력한 마크다운 보고서나 LaTeX 수식 결과를 깔끔하게 확인하거나 링크로 공유해야 한다면 WeDoDare의{' '}
              <a
                href="/function/MarkdownWithFormulaRenderer"
                className="text-primary font-medium hover:underline"
              >
                Markdown with Formula Renderer
              </a>
              와 함께 활용하면 편리합니다.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-bold text-base text-foreground">
              4. Notion 연동 아키텍처와 클라이언트 개인정보 보호
            </h3>
            <p>
              각 프롬프트는 Notion 데이터베이스의 페이지 블록(제목, 목록, 체크리스트, 콜아웃, 코드 블록)을 표준 마크다운으로 변환해 제공됩니다. Notion API 호출 한도를 안정적으로 관리하기 위해 Next.js ISR(1시간 주기 정적 갱신) 캐싱을 적용했으며, 사용자가 파싱 화면에서 입력하는 모든 변수 값은 브라우저 메모리에서만 치환되어 외부 서버에 기록되지 않습니다.
            </p>
          </div>

          {/* FAQ Accordion */}
          <div className="space-y-4 pt-2">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
              자주 묻는 질문 (FAQ)
            </h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-xl border border-border bg-card/50 px-5 py-4 transition-colors open:bg-card"
                >
                  <summary className="cursor-pointer list-none font-semibold text-foreground flex items-center justify-between gap-4">
                    <span>{item.question}</span>
                    <span className="text-muted-foreground transition-transform group-open:rotate-45 text-lg leading-none shrink-0">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
