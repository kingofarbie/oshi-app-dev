
/* =====================================================
   推し活手帳
   日本語辞書 dic-ja.js
===================================================== */

window.OSHI_DICTIONARIES =
    window.OSHI_DICTIONARIES || {};

window.OSHI_DICTIONARIES.ja = {

    /* =====================
       共通・メニュー
    ===================== */

    appTitle: "推し活日記",
    home: "ホーム",
    planner: "1日手帳",
    calendar: "カレンダー",
    oshi: "推し",
    money: "お金",
    menu: "メニュー",
    save: "💾 保存",
    cancel: "キャンセル",
    close: "閉じる",
    edit: "編集",
    delete: "削除",
    add: "追加",
    settings: "設定",

    /* =====================
       保存容量
    ===================== */

    storageTitle: "保存容量の状態",
    storageChecking: "容量情報を確認中...",
    storageUnavailable: "取得できません",
    storageSafe: "保存容量に余裕があります",
    storageWarning: "保存容量が少なくなっています",
    storageDanger: "保存容量が不足する可能性があります",
    storageUnknown: "保存容量の状態を判定できません",
    storageLocal: "localStorage",
    storageIndexedDB: "IndexedDB",
    storageDetails: "内訳を見る",
    storageNoData: "保存データはありません。",
    storageMainBreakdown: "メインデータの内訳",
    storagePhotoVideo: "アプリの写真・動画データ",
    storageSavedCount: "保存件数",
    storageEstimatedSize: "データの推定サイズ",
    storageRemaining: "残り容量の目安",
    storageBrowserUsage: "ブラウザ全体の使用量",
    storageAction: "対応が必要な場所",
    storageLastChecked: "最終確認",
    storageReadOnly: "この機能は確認専用で、保存データの変更・削除は行いません。",

    storagePercentUsed: "使用中",
    storageBrowserTotalUsage: "ブラウザ全体の使用量",
    storageUsageLabel: "使用量",
    storageMaxCapacityLabel: "最大容量の目安",
    storageRemainingLabel: "残り容量の目安",
    storageBrowserUnavailable: "ブラウザ全体の容量情報を取得できませんでした。",
    storageLocalMaxUnavailable: "個別の最大容量はブラウザから取得できません。",
    storageLocalDetails: "localStorageの内訳を見る",
    storageIndexedEstimate: "ブラウザ全体のIndexedDB使用量の目安",
    storageMediaLabel: "アプリの写真・動画データ",
    storageIndexedMaxUnavailable: "個別の最大容量は取得できない場合があります。",
    storageIndexedDetails: "IndexedDBの内訳を見る",
    storageActionDanger: "ブラウザ全体の保存容量が不足する可能性があります。保存データの整理を検討してください。",
    storageActionWarning: "ブラウザ全体の保存容量が少なくなっています。使用量の大きい保存データを確認してください。",
    storageActionSafe: "現在、ブラウザ全体の保存容量には余裕があります。",
    storageActionUnknown: "容量不足の判定はできません。各保存場所の使用量を確認してください。",
    storageLastCheckedLabel: "最終確認",
    storageEstimateNote: "※容量はブラウザによる推定値です。個別の保存場所の上限は取得できない場合があります。",

    /* =====================
       保存容量の内訳
    ===================== */

    storageKeyMain: "アプリのメインデータ",
    storageKeyChildren: "家族・子ども関連データ",
    storageKeyChildrenSelected: "選択中の家族情報",
    storageKeyAnniversary: "記念日カラー履歴",
    storageKeyNotification: "通知履歴",
    storageKeyFavoriteMovie: "お気に入り動画の並び順",
    storageKeyCalendarMovie: "カレンダー動画の並び順",
    storageKeyFavoritePhoto: "お気に入り写真の並び順",
    storageKeyCalendarPhoto: "カレンダー写真の並び順",
    storageKeyTheme: "背景テーマ",
    storageKeyLastPage: "最後に開いたページ",
    storageKeyLastPlannerDate: "最後に開いた手帳の日付",
    storageItemDescription: "アプリの動作や表示に使用する保存情報",
    storageDataEvents: "予定・スケジュール",
    storageDataOshis: "推し情報",
    storageDataOshiDetails: "推しの詳細情報",
    storageDataMoney: "家計・推し活のお金",
    storageDataSettings: "アプリ設定",
    storageDataFamilySchedule: "家族スケジュール",
    storageDataCategories: "予定カテゴリ",
    storageDataTemplates: "持ち物テンプレート",
    storageDataAnniversaries: "記念日・誕生日",
    storageDataHealth: "健康関連データ",
    storageDataSports: "スポーツ関連データ",
    storageDataGames: "試合関連データ",
    storageDataChildren: "家族・子ども関連データ",
    storageNoSavedData: "保存データはありません。",
    storageMainDataDescription: "メインデータ内の保存情報",
    storageMediaDatabaseDescription: "写真・動画などのメディア保存用データベース",
    storageIndexedStoreDescription: "IndexedDBの保存領域",
    storageEstimateDisclaimer: "※データベース内の値から算出した推定サイズです。ブラウザが管理する実際の使用量とは異なる場合があります。",
    storageDatabaseListUnavailable: "このブラウザではデータベース一覧を取得できません。",
    storageDatabaseNotFound: "写真・動画用データベースが見つかりません。",
    storageDatabaseDetailsUnavailable: "IndexedDBの詳細を取得できませんでした。",

    /* =====================
       ホーム画面
    ===================== */

    noMatchingEvents: "該当する予定はありません",
    noFavoritePhotos: "⭐ お気に入り写真はありません",
    noUpcomingEvents: "予定はありません",
    countdownDays: "あと {days}日",
    countdownHours: "あと {hours}時間 {minutes}分",
    countdownUntil: "{date}まで",

    /* =====================
       index.html 固定表示
    ===================== */

    lineTitle: "外部ブラウザで開いてください",
    lineDescription: "LINEアプリ内では、保存内容や更新内容が正常に反映されない場合があります。推し活手帳をご利用の際は、外部ブラウザで開いてください。",
    openExternalBrowser: "外部ブラウザで開く",
    lineHelp: "ボタンで開けない場合は、LINEのメニューから「ブラウザで開く」を選択してください。",
    languageSelect: "言語を選択",
    menuAria: "メニュー",

    /* =====================
       予定追加
    ===================== */

    eventAddTitle: "予定追加",
    eventCategory: "種類",
    eventTypeEvent: "イベント",
    eventTypeFestival: "フェス",
    eventTypeMatch: "試合",
    eventName: "イベント名",
    relatedOshi: "関連する推し",
    noOshiSelected: "推しを指定しない",
    oshiEventGuide: "推しを追加すると、予定と連携できるようになります♡",
    startTime: "開始時間",
    endTime: "終了時間",
    repeat: "繰り返し",
    repeatNone: "繰り返しなし",
    repeatDaily: "毎日",
    repeatWeekly: "毎週",
    repeatMonthly: "毎月",
    repeatYearly: "毎年",
    repeatInterval: "指定間隔",
    interval: "間隔",
    unitDay: "日ごと",
    unitWeek: "週ごと",
    unitMonth: "か月ごと",
    unitYear: "年ごと",
    monthlyRule: "毎月の指定",
    sameDate: "同じ日付",
    nthWeekday: "第○曜日",
    lastWeekday: "最終曜日",
    whichWeek: "何週目",
    week1: "第1",
    week2: "第2",
    week3: "第3",
    week4: "第4",
    weekLast: "最終",
    weekday: "曜日",
    sunday: "日曜日",
    monday: "月曜日",
    tuesday: "火曜日",
    wednesday: "水曜日",
    thursday: "木曜日",
    friday: "金曜日",
    saturday: "土曜日",
    repeatEndCondition: "終了条件",
    noEndDate: "終了日なし",
    untilDate: "指定日まで",
    untilCount: "指定回数まで",
    endDate: "終了日",
    repeatCount: "繰り返す回数",
    meetingTime: "待ち合わせ",
    place: "場所",
    companions: "同伴者",
    map: "地図",
    ticket: "チケット",
    template: "テンプレート",
    selectTemplate: "テンプレートを選択",
    checklist: "持ち物リスト",
    noChecklist: "持ち物はありません",
    enterBelonging: "持ち物を入力",
    addChecklistItem: "➕追加",

    /* =====================
       イベント詳細・並び替え
    ===================== */

    eventDetails: "イベント詳細",
    notRegistered: "まだ登録されていません",
    templateEditor: "持ち物テンプレート",
    newFirst: "新しい順",
    oldFirst: "古い順",
    favoriteNew: "お気に入り順（新しい順）",
    favoriteOld: "お気に入り順（古い順）",
    freeOrder: "自由",
    photoSortClose: "閉じる",

    // dic-ja.js
    mapUrlPlaceholder: "GoogleマップURL",
    ticketUrlPlaceholder: "チケットURL",



    homeNextSchedule: "⏰ 次の予定",
    homeTodaySchedule: "📅 本日の予定",
    homeUpcomingEvents: "📌 直近のイベント",
    homeFavoritePhotos: "⭐ お気に入り写真",
    homePhotoCountUnit: "枚",
    homeViewFavoritePhotos: "⭐ お気に入り写真を見る",


    favoritePhotosTitle: "⭐ お気に入り写真",
    favoritePhotosDescription: "お気に入りの写真",
    favoritePhotoAdd: "写真を追加",
    favoritePhotoDelete: "写真を削除",
    favoritePhotoShare: "写真を共有",
    favoritePhotoSort: "写真を並べ替え",

    /* =====================
       1日手帳
    ===================== */

    plannerTodayMemory: "📝 今日の思い出",
    plannerPhoto: "📷 写真",
    plannerMovie: "🎥 動画",
    plannerMemo: "📝 メモ",
    plannerExpense: "💰 支出",
    plannerRating: "⭐ 評価",
    plannerComment: "😊 今日の一言",
    plannerFamily: "👨‍👩‍👧 家族",
    plannerShare: "📤 共有",
    plannerAdd: "＋ 追加",
    plannerToday: "📅 今日",


    plannerContinueFromPrevious: "🔁 前日から継続中",
    plannerContinueToNext: "🔁 翌日以降も継続",
    plannerCrossesMidnight: "📅 日をまたぐ予定",
    plannerEdit: "✏️ 編集",
    plannerDelete: "🗑️ 削除",
    plannerCancel: "✖️ キャンセル",
    plannerNow: "● 現在",


    /* =====================
       予定の共有情報
    ===================== */

    plannerShareSent: "📤 共有済み",
    plannerShareRecipients: "👥 共有先：",
    plannerShareDate: "🕒 共有日時：",
    plannerShareReceived: "📥 共有予定を取り込みました",
    plannerShareSender: "👤 発信者：",
    plannerShareReceivedDate: "🕒 受信日時：",
    plannerShareUnknown: "不明",

    plannerDrawingPlaceholder: "ここに手書きメモを追加",
    plannerNotePlaceholder: "ここにメモを追加",


    /* =====================
       その他
    ===================== */

    externalBrowserFailed: "外部ブラウザを開けませんでした。\n\nLINEのメニューから「ブラウザで開く」を選択してください。"

};
