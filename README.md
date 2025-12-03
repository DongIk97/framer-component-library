# Framer Component Library

Framer 템플릿을 React 컴포넌트 라이브러리로 변환한 모노레포 프로젝트입니다.

## 구조

```
framer-component-library/
├── packages/          # 각 템플릿 패키지
├── apps/             # 개발/테스트 앱
├── tools/            # 빌드 도구 및 페이지 생성기
└── ...
```

## 설치

```bash
pnpm install
```

## 빌드

```bash
pnpm build
```

## 개발

```bash
pnpm dev
```

## 사용 방법

각 템플릿은 개별 npm 패키지로 제공됩니다:

```bash
pnpm add @framer-library/template-001
```

```tsx
import { Button, Header, Footer } from '@framer-library/template-001'
import '@framer-library/template-001/styles'

// 또는 페이지 컴포넌트 사용
import { HomePage } from '@framer-library/template-001/pages'
```

## 템플릿 목록

- template-001 ~ template-022 (총 22개)

