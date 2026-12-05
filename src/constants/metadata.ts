export const TITLE = "전자등기 관리 시스템";

export const DESCRIPTION =
  "금융기관과 관리자를 위한 부동산 전자등기 업무 데모입니다. 전자등기 의뢰, 법무대리인 배정, 처리 현황 조회, 공지 관리를 한 화면 흐름으로 체험해 볼 수 있습니다.";

/* 페이지 제목 템플릿. 페이지는 이름만 적고(`title: "의뢰목록"`) 뒤에 서비스 이름이 붙습니다. */
export const TITLE_TEMPLATE = `%s - ${TITLE}`;
export const ADMIN_TITLE_TEMPLATE = `%s - ${TITLE} 어드민`;

export const LOGIN_METADATA = {
  TITLE: "로그인",
  DESCRIPTION:
    "전자등기 관리 시스템 데모에 입장합니다. 사용자 유형(금융기관·관리자)을 고르고 로그인하면 의뢰·배정·공지 업무 화면을 둘러볼 수 있습니다.",
};

export const FAVICON = "/logo.svg";

export const OG_IMAGE = "/og_image.png";

/*
 * 공유 미리보기(OG) 이미지 등 절대 URL 생성 기준 주소. 다른 주소에 배포하면 NEXT_PUBLIC_SITE_URL로 지정합니다.
 * 기본값을 localhost로 두면 운영의 og:image가 localhost를 가리켜 메신저·SNS가 미리보기 그림을 받지 못하므로 운영 주소로 둡니다.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://ers-ryushin01.ryushin01.workers.dev";

export const FI_HOME_METADATA = {
  TITLE: "홈",
  DESCRIPTION: "금융기관 홈. 전자등기 진행 현황과 공지사항을 한눈에 확인합니다.",
};

export const FI_NOTICE_METADATA = {
  TITLE: "공지사항",
  DESCRIPTION: "금융기관에 전달되는 전자등기 업무 공지사항 목록과 내용을 확인합니다.",
};

export const FI_REQUEST_LIST_METADATA = {
  TITLE: "의뢰목록",
  DESCRIPTION: "금융기관이 요청한 전자등기 의뢰 목록을 조회합니다.",
};

export const FI_REQUEST_METADATA = {
  TITLE: "전자등기 의뢰",
  DESCRIPTION: "채무자·부동산 정보와 등기 서류를 입력해 전자등기를 의뢰합니다.",
};

export const FI_STATUS_INQUIRY_METADATA = {
  TITLE: "현황조회",
  DESCRIPTION: "전자등기 의뢰의 처리 상태를 조건별로 조회하고 엑셀로 내려받습니다.",
};

export const AD_ASSIGN_METADATA = {
  TITLE: "배정관리",
  DESCRIPTION: "전자등기 의뢰를 법무대리인에게 배정하고 일괄 배정합니다.",
};

export const AD_REGISTRATION_METADATA = {
  TITLE: "등기관리",
  DESCRIPTION: "접수된 전자등기의 처리 진행 상황을 관리합니다.",
};

export const AD_STATISTICS_METADATA = {
  TITLE: "통계",
  DESCRIPTION: "기간별 처리 건수·처리 시간·반려율 통계 페이지",
};

export const AD_AUDIT_METADATA = {
  TITLE: "감사기록",
  DESCRIPTION: "누가 언제 무엇을 바꿨는지 조회하는 감사기록 페이지",
};

export const AD_MEMBER_METADATA = {
  TITLE: "회원관리",
  DESCRIPTION: "금융기관과 법무대리인 회원을 조회하고 관리합니다.",
};

export const AD_NOTICE_METADATA = {
  TITLE: "공지관리",
  DESCRIPTION: "전자등기 업무 공지사항을 조회하고 관리합니다.",
};

export const AD_ASSIGN_CREATE_METADATA = {
  TITLE: "전자등기 신규등록",
  DESCRIPTION: "관리자가 전자등기 의뢰를 직접 신규 등록합니다.",
};

export const AD_ASSIGN_DETAIL_METADATA = {
  TITLE: "전자등기 배정",
  DESCRIPTION: "전자등기 의뢰 상세를 확인하고 법무대리인을 배정합니다.",
};

export const AD_REGISTRATION_ACCEPTANCE_METADATA = {
  TITLE: "등기접수증 승인",
  DESCRIPTION: "법무대리인이 올린 등기접수증을 검토해 승인하거나 반려합니다.",
};

export const AD_REGISTRATION_DETAIL_METADATA = {
  TITLE: "등기관리 상세",
  DESCRIPTION: "전자등기 의뢰의 상세 정보와 진행 이력을 확인합니다.",
};

export const AD_MEMBER_CREATE_METADATA = {
  TITLE: "회원 등록",
  DESCRIPTION: "새 회원을 등록합니다.",
};

export const AD_MEMBER_DETAIL_METADATA = {
  TITLE: "회원관리 상세",
  DESCRIPTION: "회원의 상세 정보를 확인하고 수정합니다.",
};

export const AD_NOTICE_CREATE_METADATA = {
  TITLE: "공지사항 등록",
  DESCRIPTION: "전자등기 업무 공지사항을 새로 등록합니다.",
};
