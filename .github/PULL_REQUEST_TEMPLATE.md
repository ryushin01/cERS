## 요약

<!-- 무엇을 왜 바꿨는지 1~3줄 -->

## 변경 내용

-

## 화면 변경 (UI를 바꿨을 때)

<!-- 전후 스크린샷. 의도한 변경이면 `pnpm test:visual:update`로 기준 이미지를 다시 만들어 함께 커밋 -->

## 확인

- [ ] `pnpm check` 통과(lint, 서식, 타입, 커버리지, 스토리 테스트, 빌드, 번들 크기, E2E, 시각 회귀, Lighthouse)
- [ ] 버그 수정이면 고치기 전에 실패하는 테스트를 함께 넣었습니다
- [ ] API를 바꿨다면 `docs/backend-api.md`를 고쳤습니다
- [ ] 기능·수정 PR이면 `package.json`의 `version`, README version 배지, `CHANGELOG.md`를 맞췄습니다
- [ ] 비밀값을 `NEXT_PUBLIC_*`에 넣거나 `.env*`를 커밋하지 않았고, 외부 스크립트·CDN을 새로 쓰지 않았습니다
- [ ] 접근성: 네이티브 요소 우선, 키보드 조작과 초점 표시, 조작 크기 24×24px 이상
