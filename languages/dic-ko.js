/* =====================================================
   推し活手帳
   ハングル辞書 dic-ko.js
===================================================== */
window.OSHI_DICTIONARIES =
    window.OSHI_DICTIONARIES || {};

window.OSHI_DICTIONARIES.ko = {

    /* =====================
       공통 / 메뉴
    ===================== */

    appTitle: "오시 활동 다이어리",
    home: "홈",
    planner: "하루 다이어리",
    calendar: "캘린더",
    oshi: "최애",
    money: "금전 관리",
    menu: "메뉴",
    save: "💾 저장",
    cancel: "취소",
    close: "닫기",
    edit: "편집",
    delete: "삭제",
    add: "추가",
    settings: "설정",

    /* =====================
       저장 용량 상태
    ===================== */

    storageTitle: "저장 용량 상태",
    storageChecking: "용량 정보를 확인하는 중...",
    storageUnavailable: "가져올 수 없습니다",
    storageSafe: "저장 공간이 충분합니다",
    storageWarning: "저장 공간이 부족해지고 있습니다",
    storageDanger: "저장 공간이 부족할 수 있습니다",
    storageUnknown: "저장 용량 상태를 확인할 수 없습니다",
    storageLocal: "localStorage",
    storageIndexedDB: "IndexedDB",
    storageDetails: "세부 정보 보기",
    storageNoData: "저장된 데이터가 없습니다.",
    storageMainBreakdown: "주요 데이터 세부 내역",
    storagePhotoVideo: "앱 사진 및 동영상 데이터",
    storageSavedCount: "저장 항목 수",
    storageEstimatedSize: "데이터 예상 크기",
    storageRemaining: "예상 잔여 용량",
    storageBrowserUsage: "브라우저 전체 사용량",
    storageAction: "확인이 필요한 항목",
    storageLastChecked: "마지막 확인",
    storageReadOnly: "이 기능은 확인 전용이며 저장 데이터를 변경하거나 삭제하지 않습니다.",

    storagePercentUsed: "사용 중",
    storageBrowserTotalUsage: "브라우저 전체 사용량",
    storageUsageLabel: "사용량",
    storageMaxCapacityLabel: "최대 용량 예상치",
    storageRemainingLabel: "예상 잔여 용량",
    storageBrowserUnavailable: "브라우저 전체 저장 용량 정보를 가져오지 못했습니다.",
    storageLocalMaxUnavailable: "브라우저에서 개별 최대 용량을 가져올 수 없습니다.",
    storageLocalDetails: "localStorage 세부 내역 보기",
    storageIndexedEstimate: "브라우저 전체 IndexedDB 사용량 예상치",
    storageMediaLabel: "앱 사진 및 동영상 데이터",
    storageIndexedMaxUnavailable: "개별 최대 용량을 가져오지 못할 수 있습니다.",
    storageIndexedDetails: "IndexedDB 세부 내역 보기",
    storageActionDanger: "브라우저 전체 저장 공간이 부족해질 수 있습니다. 저장 데이터를 정리하는 것을 고려해 주세요.",
    storageActionWarning: "브라우저 전체 저장 공간이 부족해지고 있습니다. 용량을 많이 사용하는 저장 데이터를 확인해 주세요.",
    storageActionSafe: "현재 브라우저 전체 저장 공간은 충분합니다.",
    storageActionUnknown: "용량 부족 여부를 판단할 수 없습니다. 각 저장 위치의 사용량을 확인해 주세요.",
    storageLastCheckedLabel: "마지막 확인",
    storageEstimateNote: "※ 용량은 브라우저가 제공하는 예상값입니다. 개별 저장 위치의 최대 용량은 가져오지 못할 수 있습니다.",

    /* =====================
       저장 용량 세부 내역
    ===================== */

    storageKeyMain: "앱 주요 데이터",
    storageKeyChildren: "가족 및 자녀 관련 데이터",
    storageKeyChildrenSelected: "선택된 가족 정보",
    storageKeyAnniversary: "기념일 색상 기록",
    storageKeyNotification: "알림 기록",
    storageKeyFavoriteMovie: "즐겨찾기 동영상 정렬 순서",
    storageKeyCalendarMovie: "캘린더 동영상 정렬 순서",
    storageKeyFavoritePhoto: "즐겨찾기 사진 정렬 순서",
    storageKeyCalendarPhoto: "캘린더 사진 정렬 순서",
    storageKeyTheme: "배경 테마",
    storageKeyLastPage: "마지막으로 연 페이지",
    storageKeyLastPlannerDate: "마지막으로 연 다이어리 날짜",
    storageItemDescription: "앱의 기능 및 화면 표시에 사용되는 저장 정보",
    storageDataEvents: "일정 및 스케줄",
    storageDataOshis: "최애 정보",
    storageDataOshiDetails: "최애 상세 정보",
    storageDataMoney: "가계 및 최애 활동 관련 금전",
    storageDataSettings: "앱 설정",
    storageDataFamilySchedule: "가족 스케줄",
    storageDataCategories: "일정 카테고리",
    storageDataTemplates: "준비물 템플릿",
    storageDataAnniversaries: "기념일 및 생일",
    storageDataHealth: "건강 관련 데이터",
    storageDataSports: "스포츠 관련 데이터",
    storageDataGames: "경기 관련 데이터",
    storageDataChildren: "가족 및 자녀 관련 데이터",
    storageNoSavedData: "저장된 데이터가 없습니다.",
    storageMainDataDescription: "주요 데이터에 포함된 저장 정보",
    storageMediaDatabaseDescription: "사진 및 동영상 등의 미디어 저장용 데이터베이스",
    storageIndexedStoreDescription: "IndexedDB 저장 영역",
    storageEstimateDisclaimer: "※ 데이터베이스 내부 값을 바탕으로 계산한 예상 크기입니다. 브라우저가 관리하는 실제 사용량과 다를 수 있습니다.",
    storageDatabaseListUnavailable: "이 브라우저에서는 데이터베이스 목록을 가져올 수 없습니다.",
    storageDatabaseNotFound: "사진 및 동영상용 데이터베이스를 찾을 수 없습니다.",
    storageDatabaseDetailsUnavailable: "IndexedDB 세부 정보를 가져오지 못했습니다.",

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
    lineDescription: "LINE 앱 내부에서는 저장 내용이나 업데이트 내용이 정상적으로 반영되지 않을 수 있습니다. 오시 활동 다이어리를 이용할 때는 외부 브라우저에서 열어 주세요.",
    openExternalBrowser: "외부 브라우저에서 열기",
    lineHelp: "버튼으로 열리지 않으면 LINE 메뉴에서 '브라우저에서 열기'를 선택해 주세요.",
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
    oshiEventGuide: "최애를 추가하면 일정과 연결할 수 있어요♡",
    startTime: "시작 시간",
    endTime: "종료 시간",
    repeat: "반복",
    repeatNone: "반복 없음",
    repeatDaily: "매일",
    repeatWeekly: "매주",
    repeatMonthly: "매월",
    repeatYearly: "매년",
    repeatInterval: "지정 간격",
    interval: "간격",
    unitDay: "일마다",
    unitWeek: "주마다",
    unitMonth: "개월마다",
    unitYear: "년마다",
    monthlyRule: "매월 지정",
    sameDate: "같은 날짜",
    nthWeekday: "몇 번째 요일",
    lastWeekday: "마지막 요일",
    whichWeek: "몇 주차",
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
    enterBelonging: "준비물 입력",
    addChecklistItem: "➕ 추가",

    /* =====================
       이벤트 상세 / 정렬
    ===================== */

    eventDetails: "이벤트 상세",
    notRegistered: "아직 등록되지 않았습니다",
    templateEditor: "준비물 템플릿",
    newFirst: "최신순",
    oldFirst: "오래된 순",
    favoriteNew: "즐겨찾기순 (최신순)",
    favoriteOld: "즐겨찾기순 (오래된 순)",
    freeOrder: "자유 정렬",
    photoSortClose: "닫기",

    mapUrlPlaceholder: "Google 지도 URL",
    ticketUrlPlaceholder: "티켓 URL",

    homeNextSchedule: "⏰ 다음 일정",
    homeTodaySchedule: "📅 오늘의 일정",
    homeUpcomingEvents: "📌 다가오는 이벤트",
    homeFavoritePhotos: "⭐ 즐겨찾기 사진",
    homePhotoCountUnit: "장",
    homeViewFavoritePhotos: "⭐ 즐겨찾기 사진 보기",

    favoritePhotosTitle: "⭐ 즐겨찾기 사진",
    favoritePhotosDescription: "즐겨찾기에 등록된 사진",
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

    plannerContinueFromPrevious: "🔁 전날부터 이어지는 일정",
    plannerContinueToNext: "🔁 다음 날 이후에도 이어지는 일정",
    plannerCrossesMidnight: "📅 자정을 넘기는 일정",
    plannerEdit: "✏️ 편집",
    plannerDelete: "🗑️ 삭제",
    plannerCancel: "✖️ 취소",
    plannerNow: "● 현재",

    /* =====================
       일정 공유 정보
    ===================== */

    plannerShareSent: "📤 공유 완료",
    plannerShareRecipients: "👥 공유 대상:",
    plannerShareDate: "🕒 공유 날짜 및 시간:",
    plannerShareReceived: "📥 공유 일정을 가져왔습니다",
    plannerShareSender: "👤 보낸 사람:",
    plannerShareReceivedDate: "🕒 받은 날짜 및 시간:",
    plannerShareUnknown: "알 수 없음",

    plannerDrawingPlaceholder: "여기에 손글씨 메모 추가",
    plannerNotePlaceholder: "여기에 메모 추가",

    /* =====================
       가족 스케줄
    ===================== */

    plannerFamilyPremiumOnly: "가족 스케줄은 프리미엄 이상 요금제에서 이용할 수 있습니다.",

    plannerFamilyInvalidDate: "날짜를 YYYY-MM-DD 형식으로 올바르게 입력해 주세요.",
    plannerFamilyInvalidTime: "시간을 HH:MM 형식으로 입력해 주세요.",
    plannerFamilyInvalidName: "지정된 글자 수 이내로 이름을 입력해 주세요.",
    plannerFamilyEndRepeatPrompt: "반복 일정을 종료할 날짜를 입력해 주세요.\n이 날짜 이전의 일정은 유지됩니다.",
    plannerFamilyMaxVisible: "동시에 표시할 수 있는 가족 구성원은 최대 4명입니다.\n먼저 다른 구성원의 표시를 OFF로 설정해 주세요.",
    plannerFamilyArchiveConfirm: "{name}님을 보관 처리할까요?\n\n일정, 반복 설정 및 예외는 삭제되지 않습니다.\n과거 일정은 해당 날짜를 열어 계속 확인할 수 있습니다.\n보관 목록에서 복원할 수도 있습니다.\n\n※ 보관 처리해도 등록 가능 인원은 늘어나지 않습니다.",
    plannerFamilyRestoreConfirm: "{name}님을 등록 상태로 복원할까요?\n이전 일정, 반복 설정 및 예외도 계속 이용할 수 있습니다.\n\n복원 후 표시 설정은 OFF입니다. 필요한 경우 ON으로 변경해 주세요.",
    plannerFamilyPermanentDeleteConfirm: "{name}님을 완전히 삭제할까요?\n\n삭제되는 데이터:\n・가족 구성원 정보\n・일회성 일정: {events}건\n・반복 일정: {rules}건\n・날짜별 예외: {exceptions}건\n\n이 작업은 취소할 수 없습니다.\n삭제한 데이터는 복원할 수 없습니다.\n\n보관 처리와 달리 관련 데이터도 모두 삭제됩니다.\n정말 완전히 삭제할까요?",
    plannerFamilyMemberScheduleTitle: "{name}님의 일정",
    plannerFamilyAddEvent: "일회성 일정 추가",
    plannerFamilyAddRule: "반복 일정 추가",
    plannerFamilyBackToSchedule: "스케줄 화면으로 돌아가기",

    plannerFamilyNoEvents: "등록된 일정이 없습니다.",
    plannerFamilyStart: "시작",
    plannerFamilyEnd: "종료",
    plannerFamilySingle: "일회성",
    plannerFamilyRecurring: "반복",
    plannerFamilyEdit: "편집",
    plannerFamilyDelete: "삭제",
    plannerFamilyEventCounts: "표시: 일회성 {events}/20건 · 반복 {rules}/10종류",

    plannerFamilyEditEventTitle: "일회성 일정 편집",
    plannerFamilyStartDate: "시작일",
    plannerFamilyStartTime: "시작 시간",
    plannerFamilyEndDate: "종료일",
    plannerFamilyEndTime: "종료 시간",
    plannerFamilyEventTitleLabel: "일정 이름 (1~5자)",
    plannerFamilyExamplePiano: "예: 피아노",
    plannerFamilyEnterValidStartEndDates: "시작일과 종료일을 올바르게 입력해 주세요.",
    plannerFamilyEndDateAfterStart: "종료일은 시작일과 같거나 그 이후여야 합니다.",
    plannerFamilyEnterValidTimes: "시작 및 종료 시간을 올바르게 입력해 주세요.",
    plannerFamilyEndAfterStart: "종료 날짜와 시간은 시작 날짜와 시간보다 늦어야 합니다.",
    plannerFamilyEventTitleLengthError: "일정 이름은 1~5자로 입력해 주세요.",
    plannerFamilyTimeOverlap: "해당 시간에는 다른 일정이 이미 등록되어 있습니다.",
    plannerFamilyDeleteEventConfirm: "\"{title}\" 일정을 삭제할까요?",

    plannerFamilyEditRuleTitle: "반복 일정 편집",
    plannerFamilyEffectiveFrom: "변경 적용 시작일",
    plannerFamilyRepeatEndDate: "반복 종료일",
    plannerFamilyRepeatWeekdays: "반복 요일",
    plannerFamilySelectChangedWeekdays: "변경할 요일을 선택해 주세요.",
    plannerFamilyInvalidEffectivePeriod: "변경 적용일과 종료일을 올바르게 입력해 주세요.",
    plannerFamilySelectAtLeastOneWeekday: "반복할 요일을 하나 이상 선택해 주세요.",
    plannerFamilyEndTimeAfterStart: "종료 시간은 시작 시간보다 늦어야 합니다.",
    plannerFamilyDeleteRuleConfirm: "\"{title}\" 반복 일정을 {date}부터 종료할까요?",

    /* =====================
       가족 스케줄: 추가 번역
    ===================== */

    plannerFamilyPermanentDeleteSuccess: "{name}님과 관련 데이터를 완전히 삭제했습니다.",
    plannerFamilySlotFreed: "등록 가능 인원이 1명 늘어났습니다.",
    plannerFamilyBulkDeleteButton: "🗑️ 기간을 지정하여 일괄 삭제",
    plannerFamilyClose: "닫기",
    plannerFamilyEventDetailTitle: "가족 일정",
    plannerFamilyArchivedLabel: " (보관됨)",
    plannerFamilyStartDatePrefix: "시작일:",
    plannerFamilyEndDatePrefix: "종료일:",
    plannerFamilyStartTimePrefix: "시작:",
    plannerFamilyEndTimePrefix: "종료:",
    plannerFamilyEditRecurringSettings: "반복 설정 변경",
    plannerFamilySkipThisOccurrence: "이 날짜만 취소",
    plannerFamilySkipOccurrenceConfirm: "{date}의 \"{title}\" 일정만 취소할까요?",
    plannerFamilyEndRecurringFromHere: "이 날짜 이후 반복 종료",
    plannerFamilyArchivedViewNote: "이 구성원은 보관 처리되어 과거 일정을 확인할 수 있습니다.",
    plannerFamilySave: "저장",
    plannerFamilyCancel: "취소",
    plannerFamilyWeekdaySun: "일",
    plannerFamilyWeekdayMon: "월",
    plannerFamilyWeekdayTue: "화",
    plannerFamilyWeekdayWed: "수",
    plannerFamilyWeekdayThu: "목",
    plannerFamilyWeekdayFri: "금",
    plannerFamilyWeekdaySat: "토",
    plannerFamilyActiveMemberCount: "등록 중: {active}명",
    plannerFamilyTotalMemberCount: "전체 등록: {total}/{max}명",
    plannerFamilyOverLimitWarning: "등록 인원이 8명을 초과했습니다. 기존 일정은 계속 이용할 수 있지만 새 가족 구성원을 추가할 수 없습니다. 등록 가능 인원을 확보하려면 보관이 아닌 완전 삭제가 필요합니다.",
    plannerFamilyNoActiveMembers: "등록 중인 가족 구성원이 없습니다.",
    plannerFamilyArchive: "보관",
    plannerFamilyPermanentDelete: "완전 삭제",
    plannerFamilyTurnDisplayOff: "표시 OFF",
    plannerFamilyTurnDisplayOn: "표시 ON",
    plannerFamilyArchiveHeading: "보관 목록 ({count}명)",
    plannerFamilyNoArchivedMembers: "보관된 구성원이 없습니다.",
    plannerFamilyArchiveDate: "보관 날짜:",
    plannerFamilyRestore: "↩️ 복원",
    plannerFamilyRestoreToActive: "등록 상태로 복원",
    plannerFamilyAddMemberLimitReached: "보관된 구성원을 포함하여 최대 8명까지 등록할 수 있습니다. 완전히 삭제하면 새로 등록할 수 있습니다.",
    plannerFamilyAddMember: "가족 추가",
    plannerFamilyManageTitle: "가족 관리",

    plannerFamilyManageDescription: "가족 이름, 아이콘 및 표시 설정을 관리할 수 있습니다. 보관된 구성원의 일정은 삭제되지 않습니다. 등록 가능 인원을 확보하려면 완전히 삭제해 주세요.",
    plannerFamilyMemberLimitReached: "보관된 구성원을 포함하여 가족 구성원은 최대 8명까지 등록할 수 있습니다.",
    plannerFamilyMemberLimitHint: "보관 처리해도 등록 가능 인원은 늘어나지 않습니다. 등록 가능 인원을 확보하려면 필요 없는 구성원을 완전히 삭제해 주세요.",
    plannerFamilyAddMemberTitle: "가족 추가",
    plannerFamilyEditMemberTitle: "가족 정보 편집",
    plannerFamilyNameLengthLabel: "이름 (1~3자)",
    plannerFamilyIconLabel: "아이콘",
    plannerFamilyExampleName: "예: 철수",
    plannerFamilyExampleGirl: "예: 👧",
    plannerFamilyNameLengthError: "이름은 1~3자로 입력해 주세요.",
    plannerFamilyIconRequired: "아이콘을 입력해 주세요.",
    plannerFamilyAddEventTitle: "{name}: 일정 추가",
    plannerFamilyAddRuleTitle: "{name}: 반복 일정",
    plannerFamilySelectMultipleWeekdays: "여러 요일을 선택할 수 있습니다.",
    plannerFamilyBulkDeleteTitle: "일정 일괄 삭제",
    plannerFamilyBulkDeleteWarning: "지정한 기간과 겹치는 일정이 대상입니다. 삭제 전에 대상 건수를 확인할 수 있습니다.",
    plannerFamilyDeleteFamilyLabel: "삭제할 가족 구성원",
    plannerFamilyAllActiveMembers: "등록 중인 모든 가족 구성원",
    plannerFamilyEventTypeLabel: "일정 종류",
    plannerFamilyBothEventTypes: "일회성 및 반복 일정 모두",
    plannerFamilySingleEventsOnly: "일회성 일정만",
    plannerFamilyRecurringEventsOnly: "반복 일정만",
    plannerFamilyBulkDeleteConfirmButton: "대상 확인 후 삭제",
    plannerFamilyInvalidDateRange: "기간을 올바르게 선택해 주세요.",
    plannerFamilyBulkDeleteCount: "대상: 일회성 {events}건 / 반복 {occurrences}회",
    plannerFamilyInvalidDateRangeAlert: "시작일과 종료일을 올바르게 선택해 주세요.",
    plannerFamilyNoMatchingEvents: "지정한 조건에 해당하는 일정이 없습니다.",
    plannerFamilyBulkDeleteReview: "삭제할 일정을 확인해 주세요.",
    plannerFamilyTargetNone: "대상 없음",
    plannerFamilyPeriodLabel: "기간:",
    plannerFamilySingleEventCount: "일회성 일정: {count}건",
    plannerFamilyRecurringOccurrenceCount: "반복 일정 발생 횟수: {count}회",
    plannerFamilyBulkDeleteRecurringNote: "반복 설정 자체는 유지되며 지정한 기간 내의 일정만 취소됩니다.",
    plannerFamilyBulkDeleteAskExecute: "이 내용으로 실행할까요?",
    plannerFamilyBulkDeleteComplete: "일괄 삭제가 완료되었습니다.",
    plannerFamilyBulkDeleteSingleResult: "일회성 일정: {count}건 삭제",
    plannerFamilyBulkDeleteRecurringResult: "반복 일정: {count}회 취소",
    plannerFamilyArchivedPastEvents: "보관된 구성원 및 과거 일정",
    plannerFamilyEventAriaLabel: "{title}, {date}, {start}~{end}",
    plannerFamilyEventTooltip: "{title} {start}~{end}",

    /* =====================
       하루 다이어리: 추가 / 공유 / 메모
    ===================== */

    plannerAddMenuTitle: "＋ 추가할 항목",
    plannerAddEvent: "📅 일정",
    plannerAddMemo: "📝 메모",
    plannerAddHandwriting: "✍️ 손글씨 메모",
    plannerAddSticker: "🎨 스티커",
    plannerAddPhoto: "📷 사진",

    plannerStickerTitle: "🎨 내 스티커",
    plannerStickerEmpty: "등록된 스티커가 없습니다",
    plannerStickerRegisterImage: "＋ 이미지 등록",
    plannerStickerSaveFailed: "스티커를 등록하지 못했습니다.",

    plannerShareImageTitle: "📤 일정 이미지 만들기",
    plannerShareIncludeFamily: "이미지에 가족 일정을 포함할까요?",
    plannerShareWithFamily: "👨‍👩‍👧 가족 일정 포함",
    plannerSharePersonalOnly: "🗓️ 개인 일정만",

    plannerPhotoAddTitle: "📷 사진 추가",
    plannerPhotoSelect: "📁 사진 선택",
    plannerPhotoCamera: "📷 카메라로 촬영",
    plannerPhotoDateMissing: "사진을 추가할 날짜를 확인할 수 없습니다.",
    plannerPhotoSaveFailed: "사진을 저장하지 못했습니다.",

    plannerNoteTextTitle: "📝 자유 메모",
    plannerNoteDrawingTitle: "✍️ 손글씨 메모",
    plannerNoteSelectEdit: "메모를 선택하세요. 다시 탭하면 편집할 수 있습니다.",
    plannerNoteResize: "메모 크기 변경",
    plannerNoteRotate: "메모 회전",
    plannerNoteDeleteConfirm: "이 메모를 삭제할까요?",
    plannerNoteNotFound: "편집할 메모를 찾을 수 없습니다.",
    plannerNoteRotateSaveFailed: "메모 회전을 저장하지 못했습니다.",
    plannerNoteResizeSaveFailed: "메모 크기를 저장하지 못했습니다.",
    plannerNoteSaveFailed: "메모를 저장하지 못했습니다.",

    /* =====================
       하루 다이어리: 공유 / 손글씨 도구
    ===================== */

    plannerShareModalMissing: "공유 설정 화면을 찾을 수 없습니다.",
    plannerShareFamilyLaneRequired: "이미지에 가족 일정을 포함하려면 먼저 하루 다이어리에서 가족 레인을 표시한 다음 다시 '공유'를 눌러 주세요.",
    plannerSharePersonalLaneRequired: "개인 일정만 이미지로 만들려면 먼저 하루 다이어리에서 가족 레인을 숨긴 다음 다시 '공유'를 눌러 주세요.",

    plannerDrawingTimelineMissing: "시간 축을 표시할 수 없습니다.",
    plannerDrawingDateMissing: "손글씨를 작성할 날짜를 확인할 수 없습니다.",

    plannerDrawingColor: "색상",
    plannerDrawingLineWidth: "선 굵기",
    plannerDrawingMedium: "중간",

    plannerDrawingClearAll: "전체 삭제",
    plannerDrawingClearConfirm: "그린 선을 모두 지울까요?",
    plannerDrawingExitConfirm: "저장하지 않고 종료할까요?",
    plannerDrawingNoStrokes: "선을 그린 후 저장해 주세요.",

    /* =====================
       공통 모달
    ===================== */

    numberInputTitle: "숫자 입력",
    commonConfirmCancel: "취소",
    commonConfirmOk: "확인",

    recurringDeleteTitle: "🔁 반복 일정 삭제",
    recurringDeleteOne: "이 날짜만 삭제",
    recurringDeleteAll: "반복 일정 모두 삭제",
    recurringDeleteCancel: "취소",

    plannerNoteTitle: "📝 자유 메모",
    plannerNoteContent: "메모 내용",
    plannerNoteFont: "글꼴",
    plannerNoteFontSans: "고딕체",
    plannerNoteFontSerif: "명조체",
    plannerNoteFontSystem: "시스템 기본",
    plannerNoteFontRounded: "둥근 고딕체",
    plannerNoteFontMono: "고정폭 글꼴",
    plannerNoteFontCursive: "손글씨체",
    plannerNoteFontFantasy: "장식 글꼴",

    plannerNoteTextColor: "글자 색상",
    plannerNoteBackgroundColor: "배경 색상",
    plannerNoteBorderColor: "테두리 색상",

    plannerNoteColorBlack: "검정",
    plannerNoteColorPink: "분홍",
    plannerNoteColorBlue: "파랑",
    plannerNoteColorGreen: "초록",
    plannerNoteColorPurple: "보라",
    plannerNoteColorOrange: "주황",
    plannerNoteColorWhite: "흰색",
    plannerNoteColorBrown: "갈색",
    plannerNoteColorLightBlue: "하늘색",
    plannerNoteColorIndigo: "남색",
    plannerNoteColorLime: "연두색",
    plannerNoteColorBlueGray: "청회색",

    plannerNoteColorLightPink: "연분홍",
    plannerNoteColorCream: "크림색",
    plannerNoteColorYellow: "노랑",
    plannerNoteColorLightGreen: "연한 초록",
    plannerNoteColorLightBlueBg: "연한 파랑",
    plannerNoteColorLightPurple: "연보라",
    plannerNoteColorSakura: "벚꽃색",
    plannerNoteColorSky: "하늘색",
    plannerNoteColorMint: "민트",
    plannerNoteColorLavender: "라벤더",
    plannerNoteColorLightOrange: "연한 주황",

    plannerNoteBorderGray: "회색",
    plannerNoteBorderDarkPink: "진한 분홍",
    plannerNoteBorderBrightBlue: "밝은 파랑",

    plannerNoteBorderStyle: "테두리 종류",
    plannerNoteBorderSolid: "실선",
    plannerNoteBorderDashed: "파선",
    plannerNoteBorderDotted: "점선",
    plannerNoteBorderThick: "굵은 테두리",
    plannerNoteBorderDouble: "이중선",
    plannerNoteBorderWavy: "물결선",
    plannerNoteBorderZigzag: "지그재그",
    plannerNoteBorderCloud: "구름 모양",

    plannerNotePreview: "미리 보기",
    plannerNotePreviewSample: "메모 예시 ♡",

    plannerDrawingPenColor: "펜 색상",
    plannerDrawingPenWidth: "펜 굵기",
    plannerDrawingThin: "얇게",
    plannerDrawingNormal: "보통",
    plannerDrawingThick: "굵게",
    plannerDrawingExtraThick: "아주 굵게",
    plannerDrawingPen: "펜",
    plannerDrawingEraser: "지우개",
    plannerDrawingUndo: "실행 취소",
    plannerDrawingRedo: "다시 실행",
    plannerDrawingClear: "전체 삭제",
    plannerDrawingCanvas: "손글씨 메모 그리기 영역",
    plannerDrawingHelp: "손가락이나 펜으로 자유롭게 쓸 수 있습니다.",

    plannerNoteSave: "💾 저장",
    plannerNoteCancel: "취소",
    numberInputCancel: "취소",
    numberInputReset: "초기화",
    numberInputSave: "저장",

    /* =====================
       캘린더
    ===================== */

    calendarTitle: "📅캘린더",
    calendarChildren: "어린이 캘린더",
    calendarHealth: "건강 관리",
    calendarSports: "스포츠 캘린더",
    calendarShare: "공유",
    calendarImport: "가져오기",
    calendarToday: "오늘",

    calendarSelectYearMonth: "📅 연도 및 월 선택",
    calendarYear: "년",
    calendarMonth: "월",
    calendarGoToMonth: "이 달로 이동",
    calendarYearMonth: "{year}년 {month}월",

    month1: "1월",
    month2: "2월",
    month3: "3월",
    month4: "4월",
    month5: "5월",
    month6: "6월",
    month7: "7월",
    month8: "8월",
    month9: "9월",
    month10: "10월",
    month11: "11월",
    month12: "12월",

    calendarAddEvent: "일정 추가",
    calendarEditEvent: "일정 편집",
    calendarCopyEvent: "일정 복사",
    calendarDeleteEvent: "일정 삭제",
    calendarClose: "닫기",

    calendarSelectEventsToDelete: "삭제할 일정 선택",
    calendarDelete: "삭제",
    calendarCancel: "취소",
    calendarSelectEvent: "일정 선택",
    calendarSelectEventsToCopy: "복사할 일정 선택",
    calendarCopy: "복사",

    /* =====================
       캘린더: 일정 공유
    ===================== */

    calendarShareTitle: "📤 일정 공유",
    calendarSharePeriod: "🗓 공유 기간",
    calendarNext1Month: "앞으로 1개월",
    calendarNext3Months: "앞으로 3개월",
    calendarNext6Months: "앞으로 6개월",
    calendarNext1Year: "앞으로 1년",
    calendarCustomPeriod: "기간 지정",
    calendarAllEvents: "모든 일정",
    calendarStartDate: "시작일",
    calendarEndDate: "종료일",
    calendarSharePeriodHelp1: "과거 일정은 기본적으로 표시하지 않고,",
    calendarSharePeriodHelp2: "앞으로의 일정을 중심으로 공유할 수 있습니다.",

    calendarShareCategory: "📂 공유할 카테고리",
    calendarAllCategories: "모든 카테고리",
    calendarShareEvents: "📅 공유할 일정",
    calendarSelectAll: "모두 선택",
    calendarNoShareEvents: "공유할 수 있는 일정이 없습니다",

    eventShareEmpty: "선택한 기간에 공유할 수 있는 일정이 없습니다.",
    calendarShareRecipients: "👥 공유 대상",
    calendarRecipientsHelp: "여러 명에게 보낼 경우 쉼표(,)로 구분해 입력해 주세요. 일본어 쉼표를 입력해도 자동으로 변환됩니다.",
    calendarRecipientsPlaceholder: "공유 대상 입력",

    calendarSender: "👤 보낸 사람",
    calendarSenderPlaceholder: "보낸 사람 이름 입력",
    calendarSenderHelp: "공유 기록에 저장됩니다.",

    calendarShareDateTime: "🕒 공유 날짜 및 시간",
    calendarAutoInput: "자동 입력",

    calendarShareSummary: "📋 공유 내용",
    calendarSelectEventsPrompt: "일정을 선택해 주세요",
    calendarExportAndShare: "내보내기 및 공유",

    calendarAboutSharing: "ℹ️ 공유 안내",
    calendarSharingNote1: "공유한 일정에는 공유 대상과 공유 날짜 및 시간이 기록됩니다.",
    calendarSharingNote2: "받은 사람이 일정을 가져오면 보낸 사람과 수신 날짜 및 시간도 기록됩니다.",
    calendarSharingNote3: "'앞으로 3개월'과 같은 기간을 지정하면 해당 기간의 일정만 공유할 수 있습니다.",

    /* =====================
       캘린더: 일정 가져오기
    ===================== */

    calendarImportTitle: "📥 일정 가져오기",
    calendarShareFile: "📂 공유 파일",
    calendarSelectJsonFile: "JSON 파일 선택",
    calendarImportFileHelp1: "'오시 활동 다이어리'에서 공유한",
    calendarImportFileHelp2: "파일을 선택해 주세요.",

    calendarShareInfo: "📋 공유 정보",
    calendarEventsToImport: "📅 가져올 일정",
    calendarImportSelectedEvents: "선택한 일정 가져오기",

    calendarAboutImport: "ℹ️ 일정 가져오기 안내",
    calendarImportNote1: "이미 등록된 일정은 자동으로 중복 확인됩니다.",
    calendarImportNote2: "이용 중인 요금제의 일정 상한을 초과하면 상한까지 가져옵니다.",
    calendarImportNote3: "가져오지 못한 일정은 요금제 변경 후 같은 공유 파일에서 다시 가져올 수 있습니다.",

    /* =====================
       캘린더: JavaScript 메시지
    ===================== */

    calendarImportPlanUnavailable: "요금제 정보를 확인할 수 없습니다.",
    calendarImportPremiumNotice: "🔒 <strong>일정 가져오기는 유료 요금제 전용 기능입니다.</strong><br>프리미엄 이상의 요금제에서 이용할 수 있습니다.",
    calendarImportPlanAvailable: "이 요금제에서 일정을 가져올 수 있습니다.",
    calendarImportFileReadError: "공유 파일을 읽을 수 없습니다.\n\n오시 활동 다이어리에서 만든 공유 파일인지 확인해 주세요.",
    calendarImportReadError: "파일을 읽을 수 없습니다.",
    calendarImportUnknown: "알 수 없음",
    calendarImportDefaultEvent: "일정",
    calendarImportDuplicateWarning: "⚠️ 이미 등록되어 있습니다",
    calendarImportCount: "{count}개의 일정을 가져옵니다",
    calendarImportNothingToImport: "가져올 일정이 없습니다.",
    calendarImportPremiumRequired: "🔒 일정 가져오기는 프리미엄 이상 요금제에서 이용할 수 있습니다.",
    calendarImportSelectRequired: "가져올 일정을 선택해 주세요.",
    calendarImportAlreadyRegistered: "선택한 일정은 이미 등록되어 있습니다.",
    calendarImportLimitReached: "{plan} 요금제의 일정 상한에 도달했습니다.\n\n현재 일정 수: {currentCount}건\n상한: {limit}건",
    calendarImportPartialResult: "상한에 도달하여 선택한 {originalSelectedCount}건 중 {importedCount}건만 가져왔습니다.\n\n현재 일정 수: {currentCount}건\n상한: {limit}건",
    calendarImportSuccess: "{count}건의 일정을 가져왔습니다.",


    eventShareSelectPrompt: "일정을 선택해 주세요.",
eventDefaultTitle: "일정",
eventShareSummaryCount: "{count}개의 일정을 공유합니다.",




    /* =====================
       기타
    ===================== */

    externalBrowserFailed: "외부 브라우저를 열 수 없습니다.\n\nLINE 메뉴에서 '브라우저에서 열기'를 선택해 주세요.",

};