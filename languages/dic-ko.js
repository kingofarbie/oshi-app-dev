/* =====================================================
   推し活手帳
   ハングル辞書 dic-ko.js
===================================================== */

window.OSHI_DICTIONARIES =
    window.OSHI_DICTIONARIES || {};

window.OSHI_DICTIONARIES.ko = {

    /* =====================
       공통・메뉴
    ===================== */

    appTitle: "최애 활동 다이어리",
    home: "홈",
    planner: "하루 다이어리",
    calendar: "캘린더",
    oshi: "최애",
    money: "가계부",
    menu: "메뉴",
    save: "💾 저장",
    cancel: "취소",
    close: "닫기",
    edit: "수정",
    delete: "삭제",
    add: "추가",
    settings: "설정",

    /* =====================
       저장 용량
    ===================== */

    storageTitle: "저장 용량 상태",
    storageChecking: "용량 정보를 확인하는 중...",
    storageUnavailable: "가져올 수 없습니다",
    storageSafe: "저장 공간이 충분합니다",
    storageWarning: "저장 공간이 부족해지고 있습니다",
    storageDanger: "저장 공간이 부족할 수 있습니다",
    storageUnknown: "저장 공간 상태를 확인할 수 없습니다",
    storageLocal: "localStorage",
    storageIndexedDB: "IndexedDB",
    storageDetails: "세부 정보 보기",
    storageNoData: "저장된 데이터가 없습니다.",
    storageMainBreakdown: "메인 데이터 내역",
    storagePhotoVideo: "앱 사진・동영상 데이터",
    storageSavedCount: "저장 개수",
    storageEstimatedSize: "데이터 예상 크기",
    storageRemaining: "남은 용량 예상",
    storageBrowserUsage: "브라우저 전체 사용량",
    storageAction: "조치가 필요한 항목",
    storageLastChecked: "마지막 확인",
    storageReadOnly: "이 기능은 확인 전용이며 저장 데이터의 변경이나 삭제는 하지 않습니다.",

    storagePercentUsed: "사용 중",
    storageBrowserTotalUsage: "브라우저 전체 사용량",
    storageUsageLabel: "사용량",
    storageMaxCapacityLabel: "최대 용량 예상",
    storageRemainingLabel: "남은 용량 예상",
    storageBrowserUnavailable: "브라우저 전체 용량 정보를 가져오지 못했습니다.",
    storageLocalMaxUnavailable: "브라우저에서 개별 최대 용량을 가져올 수 없습니다.",
    storageLocalDetails: "localStorage 내역 보기",
    storageIndexedEstimate: "브라우저 전체 IndexedDB 사용량 예상",
    storageMediaLabel: "앱 사진・동영상 데이터",
    storageIndexedMaxUnavailable: "개별 최대 용량을 가져오지 못할 수 있습니다.",
    storageIndexedDetails: "IndexedDB 내역 보기",
    storageActionDanger: "브라우저 전체 저장 공간이 부족할 수 있습니다. 저장 데이터를 정리하는 것을 고려해 주세요.",
    storageActionWarning: "브라우저 전체 저장 공간이 부족해지고 있습니다. 사용량이 많은 저장 데이터를 확인해 주세요.",
    storageActionSafe: "현재 브라우저 전체 저장 공간은 충분합니다.",
    storageActionUnknown: "용량 부족 여부를 판단할 수 없습니다. 각 저장 위치의 사용량을 확인해 주세요.",
    storageLastCheckedLabel: "마지막 확인",
    storageEstimateNote: "※ 용량은 브라우저에서 추정한 값입니다. 개별 저장 위치의 한도는 가져오지 못할 수 있습니다.",

    /* =====================
       저장 용량 내역
    ===================== */

    storageKeyMain: "앱 메인 데이터",
    storageKeyChildren: "가족・자녀 관련 데이터",
    storageKeyChildrenSelected: "선택된 가족 정보",
    storageKeyAnniversary: "기념일 색상 기록",
    storageKeyNotification: "알림 기록",
    storageKeyFavoriteMovie: "즐겨찾기 동영상 정렬 순서",
    storageKeyCalendarMovie: "캘린더 동영상 정렬 순서",
    storageKeyFavoritePhoto: "즐겨찾기 사진 정렬 순서",
    storageKeyCalendarPhoto: "캘린더 사진 정렬 순서",
    storageKeyTheme: "배경 테마",
    storageKeyLastPage: "마지막으로 열었던 페이지",
    storageKeyLastPlannerDate: "마지막으로 열었던 다이어리 날짜",
    storageItemDescription: "앱 작동 및 표시에 사용하는 저장 정보",
    storageDataEvents: "일정・스케줄",
    storageDataOshis: "최애 정보",
    storageDataOshiDetails: "최애 상세 정보",
    storageDataMoney: "가계・최애 활동 지출",
    storageDataSettings: "앱 설정",
    storageDataFamilySchedule: "가족 일정",
    storageDataCategories: "일정 카테고리",
    storageDataTemplates: "준비물 템플릿",
    storageDataAnniversaries: "기념일・생일",
    storageDataHealth: "건강 관련 데이터",
    storageDataSports: "스포츠 관련 데이터",
    storageDataGames: "경기 관련 데이터",
    storageDataChildren: "가족・자녀 관련 데이터",
    storageNoSavedData: "저장된 데이터가 없습니다.",
    storageMainDataDescription: "메인 데이터에 저장된 정보",
    storageMediaDatabaseDescription: "사진・동영상 등의 미디어 저장용 데이터베이스",
    storageIndexedStoreDescription: "IndexedDB 저장 영역",
    storageEstimateDisclaimer: "※ 데이터베이스 내부의 값으로 계산한 예상 크기입니다. 브라우저가 관리하는 실제 사용량과 다를 수 있습니다.",
    storageDatabaseListUnavailable: "이 브라우저에서는 데이터베이스 목록을 가져올 수 없습니다.",
    storageDatabaseNotFound: "사진・동영상용 데이터베이스를 찾을 수 없습니다.",
    storageDatabaseDetailsUnavailable: "IndexedDB 상세 정보를 가져오지 못했습니다.",

    /* =====================
       홈 화면
    ===================== */

    noMatchingEvents: "해당하는 일정이 없습니다",
    noFavoritePhotos: "⭐ 즐겨찾기 사진이 없습니다",
    noUpcomingEvents: "예정된 일정이 없습니다",
    countdownDays: "{days}일 남음",
    countdownHours: "{hours}시간 {minutes}분 남음",
    countdownUntil: "{date}까지",

    /* =====================
       index.html 고정 표시
    ===================== */

    lineTitle: "외부 브라우저에서 열어 주세요",
    lineDescription: "LINE 앱 내에서는 저장 내용이나 업데이트 내용이 정상적으로 반영되지 않을 수 있습니다. 최애 활동 다이어리를 이용하실 때는 외부 브라우저에서 열어 주세요.",
    openExternalBrowser: "외부 브라우저에서 열기",
    lineHelp: "버튼으로 열리지 않는 경우 LINE 메뉴에서 '브라우저에서 열기'를 선택해 주세요.",
    languageSelect: "언어 선택",
    menuAria: "메뉴",

    /* =====================
       일정 추가
    ===================== */

    eventAddTitle: "일정 추가",
    eventCategory: "종류",
    eventTypeEvent: "이벤트",
    eventTypeFestival: "페스티벌",
    eventTypeMatch: "경기",
    eventName: "이벤트 이름",
    relatedOshi: "관련 최애",
    noOshiSelected: "최애 지정 안 함",
    oshiEventGuide: "최애를 추가하면 일정과 연동할 수 있어요♡",
    startTime: "시작 시간",
    endTime: "종료 시간",
    repeat: "반복",
    repeatNone: "반복 없음",
    repeatDaily: "매일",
    repeatWeekly: "매주",
    repeatMonthly: "매월",
    repeatYearly: "매년",
    repeatInterval: "간격 지정",
    interval: "간격",
    unitDay: "일마다",
    unitWeek: "주마다",
    unitMonth: "개월마다",
    unitYear: "년마다",
    monthlyRule: "매월 반복 설정",
    sameDate: "같은 날짜",
    nthWeekday: "몇 번째 요일",
    lastWeekday: "마지막 요일",
    whichWeek: "몇 주째",
    week1: "첫째",
    week2: "둘째",
    week3: "셋째",
    week4: "넷째",
    weekLast: "마지막",
    weekday: "요일",
    sunday: "일요일",
    monday: "월요일",
    tuesday: "화요일",
    wednesday: "수요일",
    thursday: "목요일",
    friday: "금요일",
    saturday: "토요일",
    repeatEndCondition: "반복 종료 조건",
    noEndDate: "종료일 없음",
    untilDate: "지정 날짜까지",
    untilCount: "지정 횟수까지",
    endDate: "종료일",
    repeatCount: "반복 횟수",
    meetingTime: "만나는 시간",
    place: "장소",
    companions: "동행자",
    map: "지도",
    ticket: "티켓",
    template: "템플릿",
    selectTemplate: "템플릿 선택",
    checklist: "준비물 목록",
    noChecklist: "준비물이 없습니다",
    enterBelonging: "준비물을 입력하세요",
    addChecklistItem: "➕ 추가",

    /* =====================
       이벤트 상세・정렬
    ===================== */

    eventDetails: "이벤트 상세",
    notRegistered: "아직 등록되지 않았습니다",
    templateEditor: "준비물 템플릿",
    newFirst: "최신순",
    oldFirst: "오래된 순",
    favoriteNew: "즐겨찾기순 (최신순)",
    favoriteOld: "즐겨찾기순 (오래된 순)",
    freeOrder: "직접 정렬",
    photoSortClose: "닫기",

    // dic-ko.js
    mapUrlPlaceholder: "Google 지도 URL",
    ticketUrlPlaceholder: "티켓 URL",

    homeNextSchedule: "⏰ 다음 일정",
    homeTodaySchedule: "📅 오늘의 일정",
    homeUpcomingEvents: "📌 다가오는 이벤트",
    homeFavoritePhotos: "⭐ 즐겨찾기 사진",
    homePhotoCountUnit: "장",
    homeViewFavoritePhotos: "⭐ 즐겨찾기 사진 보기",

    favoritePhotosTitle: "⭐ 즐겨찾기 사진",
    favoritePhotosDescription: "즐겨찾기 사진",
    favoritePhotoAdd: "사진 추가",
    favoritePhotoDelete: "사진 삭제",
    favoritePhotoShare: "사진 공유",
    favoritePhotoSort: "사진 정렬",

    /* =====================
       하루 다이어리
    ===================== */

    plannerTodayMemory: "📝 오늘의 추억",
    plannerPhoto: "📷 사진",
    plannerMovie: "🎥 동영상",
    plannerMemo: "📝 메모",
    plannerExpense: "💰 지출",
    plannerRating: "⭐ 평가",
    plannerComment: "😊 오늘의 한마디",
    plannerFamily: "👨‍👩‍👧 가족",
    plannerShare: "📤 공유",
    plannerAdd: "＋ 추가",
    plannerToday: "📅 오늘",

    plannerContinueFromPrevious: "🔁 전날부터 계속",
    plannerContinueToNext: "🔁 다음 날에도 계속",
    plannerCrossesMidnight: "📅 자정을 넘기는 일정",
    plannerEdit: "✏️ 수정",
    plannerDelete: "🗑️ 삭제",
    plannerCancel: "✖️ 취소",
    plannerNow: "● 현재",

    /* =====================
       일정 공유 정보
    ===================== */

    plannerShareSent: "📤 공유 완료",
    plannerShareRecipients: "👥 공유 대상:",
    plannerShareDate: "🕒 공유 날짜:",
    plannerShareReceived: "📥 공유 일정을 가져왔습니다",
    plannerShareSender: "👤 보낸 사람:",
    plannerShareReceivedDate: "🕒 받은 날짜:",
    plannerShareUnknown: "알 수 없음",

    plannerDrawingPlaceholder: "여기에 손글씨 메모 추가",
    plannerNotePlaceholder: "여기에 메모 추가",

    /* =====================
       기타
    ===================== */

    externalBrowserFailed: "외부 브라우저를 열 수 없습니다.\n\nLINE 메뉴에서 '브라우저에서 열기'를 선택해 주세요."

};