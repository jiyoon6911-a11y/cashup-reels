export interface ProductionStep {
  number: string;
  title: string;
  description: string;
}

export interface MemeEntry {
  id: 'village' | 'tone';
  number: string;
  title: string;
  origin: string;
  application: string;
}

export const CAMPAIGN_META = {
  collaboration: 'Kakao Bank × 나 혼자만 레벨업',
  productName: '나 혼자만 캐시업',
  referenceImage: '/assets/aistudio/image_fd04e70b.png',
  youtubeId: '8RnoD2gchbw',
  youtubeUrl: 'https://youtube.com/shorts/8RnoD2gchbw',
  prototypeUrl: 'https://cashup-sololevel.vercel.app/',
  notionUrl: 'https://app.notion.com/p/Kakao-Bank-42189483772d80029f6deea15862ce08?source=copy_link',
};

export const PLANNING_INTENT_TITLE = '나 혼자만 캐시업 홍보 릴스 기획 의도';

export const PLANNING_INTENT_PARAGRAPHS = [
  '금리 수치나 가입 절차를 정직하게 나열하는 전형적인 금융 상품 홍보 영상은 흥미를 끌기 어려워 숏폼 환경에서 쉽게 스와이프되기 일쑤다. 특히 26주라는 장기 납입 기간과 걷기 미션, 우대금리 조건을 일반적인 설명 방식으로 전달하면 소비자에게 ‘챙겨야 할 숙제가 많은 복잡한 상품’이라는 부담감을 줄 수 있다.',
  '‘정보의 직접 전달’이 아닌 ‘세계관 과몰입을 통한 자연스러운 규칙 학습’을 최우선 목표로 기획했다. 최신 밈 포맷을 활용해 시청자가 웃으며 영상을 끝까지 시청하는 동안 실제 적금의 핵심 메커니즘(주간 자동이체 납입, 일일 만보기 8,000보 달성, 초대 코드 기반 길드 우대금리 최대 연 7.0%, 미납 시 유예권 및 30초 페널티 미니게임 복구 시스템, 5주 단위 승급과 그림자 병사 영입)을 ‘이 마을의 생존 규칙’으로 자연스럽게 이해할 수 있도록 설계했다.',
];

export const PRODUCTION_STEPS: ProductionStep[] = [
  {
    number: '1.',
    title: '밈 기반 대본 작성',
    description:
      '「이 마을 이장은 ㅇㅇ임」 세계관과 「남자 5대 말투」를 바탕으로 상품 내용이 자연스럽게 녹아든 대본 작성',
  },
  {
    number: '2.',
    title: '클로드 영상 제작',
    description: '스킬업 워크플로우를 바탕으로 대본에 맞는 영상 소스 생성',
  },
  {
    number: '3.',
    title: 'ChatGPT × CapCut 편집',
    description:
      'ChatGPT에 CapCut 플러그인을 연결 후 영상 소스 + 자막 + 나레이션 + BGM 삽입 지시',
  },
];

export const MEME_ENTRIES: MemeEntry[] = [
  {
    id: 'village',
    number: '1.',
    title: '「이 마을 이장은 ㅇㅇ임」',
    origin:
      '2026년 11월 말 해외 틱톡 크리에이터(@larpniverse)의 로블록스 영상 내레이션 "In this town, everybody goes out partying except me. Huss, huss, huss..."와 리믹스 비트에서 출발한 한국판 로컬라이징 밈이다. 도입부의 "In this town~"이라는 구절이 한국 이용자들 사이에서 ‘이 마을에서는 ~함’이라는 기괴하고 부조리한 세계관 설정 자막으로 번안되며 폭발적인 인기를 얻었다. 최근에는 아이돌이나 밴드, 웹툰·애니메이션 등 다양한 팬덤에서 최애 캐릭터를 ‘마을 이장’으로 세우고 각 장르의 밈을 결합해 B급 마을 콩트처럼 엮어내는 영상이 유행 중이다.',
    application:
      '적금의 필수 조건과 미납 리스크를 기괴한 ‘마을의 규칙’으로 치환하고, 26주 완주 S급 성진우를 ‘이 마을 이장’으로 설정해 원작 세계관과 금융 상품 룰을 직관적으로 연결했다.',
  },
  {
    id: 'tone',
    number: '2.',
    title: '「남자 5대 말투」',
    origin:
      '2026년 하반기 숏폼과 게임·인터넷 방송 커뮤니티에서 크게 유행한 밈이다. 크리에이터 아미쇼의 콘텐츠에서 시작되어 게임 유행어와 결합했으며, 대화 도중 습관적으로 튀어나오는 특유의 억양과 추임새(“엄... 예?”, “아뇨아뇨아뇨”, “요이~”, “줴줴이야”)를 과장해 따라 하는 것이 특징이다.',
    application:
      '‘이 마을’ 세계관만 차용할 경우 자칫 설정 설명이 길어져 지루해질 수 있는 지점에 1020 세대에게 익숙한 반문과 추임새 넣었다. 이를 통해 시청자가 영상을 금융 상품 안내문’이 B급 병맛 릴스로 인식하도록 유도했다.',
  },
];
