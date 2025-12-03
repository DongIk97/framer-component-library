# 사용 가이드

## 설치

```bash
cd framer-component-library
pnpm install
```

## 빌드

모든 패키지 빌드:
```bash
pnpm build
```

특정 템플릿만 빌드:
```bash
cd packages/template-001
pnpm build
```

## Next.js에서 사용하기

### 1. 컴포넌트 사용

```tsx
// app/page.tsx
'use client'

import { Header, Footer, HomePage } from '@framer-library/template-001'
import '@framer-library/template-001/styles'

export default function Page() {
  return <HomePage />
}
```

### 2. 개별 컴포넌트 사용

```tsx
import { Button, Header, Footer } from '@framer-library/template-001'
import '@framer-library/template-001/styles'

export default function CustomPage() {
  return (
    <>
      <Header />
      <Button text="Click me" />
      <Footer />
    </>
  )
}
```

### 3. 페이지 컴포넌트 사용

```tsx
import { HomePage, WorksPage } from '@framer-library/template-001/pages'

// app/page.tsx
export default function Page() {
  return <HomePage />
}

// app/works/page.tsx
export default function WorksPage() {
  return <WorksPage />
}
```

## 패키지 구조

각 템플릿 패키지는 다음 구조를 가집니다:

```
@framer-library/template-001/
├── components/        # React 컴포넌트
├── code-components/  # TypeScript 코드 컴포넌트
├── pages/            # Next.js 페이지 컴포넌트
└── styles/           # 스타일 정보
```

## 새로운 템플릿 추가

1. `framer-templates/`에 새 템플릿 추가
2. 패키지 생성:
   ```bash
   node tools/create-template-package/src/index.js <template-number>
   ```
3. 페이지 생성:
   ```bash
   node tools/page-generator/src/index.js <template-number>
   ```

## 주의사항

- 모든 컴포넌트는 `unframer` 의존성을 필요로 합니다
- `unframer`는 peerDependency로 설정되어 있어 사용자가 설치해야 합니다
- 스타일 파일(`styles.css`)을 반드시 import해야 합니다

