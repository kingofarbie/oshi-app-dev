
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

    plannerFamilyPremiumOnly: "家族スケジュールはプレミアム以上で利用できます。",

    plannerFamilyInvalidDate: "日付は YYYY-MM-DD 形式で正しく入力してください。",
plannerFamilyInvalidTime: "時刻は HH:MM 形式で入力してください。",
plannerFamilyInvalidName: "名前を指定された文字数以内で入力してください。",
plannerFamilyEndRepeatPrompt: "繰り返しを終了する日付を入力してください。\nこの日より前の予定は保持されます。",
plannerFamilyMaxVisible: "同時に表示できる家族メンバーは4人までです。\n先に誰かの表示をOFFにしてください。",
plannerFamilyArchiveConfirm: "{name}をアーカイブしますか？\n\n予定・繰り返し設定・例外は削除されません。\n過去の予定は、該当日を開くと引き続き確認できます。\nアーカイブ一覧から復元することもできます。\n\n※アーカイブしても登録枠は空きません。",

plannerFamilyRestoreConfirm: "{name}を登録中に戻しますか？\n以前の予定・繰り返し設定・例外も引き続き利用できます。\n\n復元後の表示はOFFになります。必要に応じて表示をONにしてください。",
plannerFamilyPermanentDeleteConfirm: "「{name}」を完全に削除しますか？\n\n削除されるデータ：\n・家族メンバー情報\n・単発予定：{events}件\n・繰り返し予定：{rules}件\n・日別例外：{exceptions}件\n\nこの操作は取り消せません。\n削除したデータは復元できません。\n\nアーカイブとは異なり、関連データもすべて削除されます。\n本当に完全削除しますか？",
plannerFamilyMemberScheduleTitle: "{name}の予定",
plannerFamilyAddEvent: "単発予定を追加",
plannerFamilyAddRule: "繰り返し予定を追加",
plannerFamilyBackToSchedule: "スケジュール画面に戻る",

plannerFamilyNoEvents: "登録された予定はありません。",
plannerFamilyStart: "開始",
plannerFamilyEnd: "終了",
plannerFamilySingle: "単発",
plannerFamilyRecurring: "繰り返し",
plannerFamilyEdit: "編集",
plannerFamilyDelete: "削除",
plannerFamilyEventCounts: "表示：単発 {events}/20件・繰り返し {rules}/10種類",

    plannerFamilyEditEventTitle: "単発予定の編集",
    plannerFamilyStartDate: "開始日",
    plannerFamilyStartTime: "開始時刻",
    plannerFamilyEndDate: "終了日",
    plannerFamilyEndTime: "終了時刻",
    plannerFamilyEventTitleLabel: "予定名（1〜5文字）",
    plannerFamilyExamplePiano: "例：ピアノ",
    plannerFamilyEnterValidStartEndDates: "開始日と終了日を正しく入力してください。",
    plannerFamilyEndDateAfterStart: "終了日は開始日以降にしてください。",
    plannerFamilyEnterValidTimes: "開始・終了時刻を正しく入力してください。",
    plannerFamilyEndAfterStart: "終了日時は開始日時より後にしてください。",
    plannerFamilyEventTitleLengthError: "予定名は1〜5文字で入力してください。",
    plannerFamilyTimeOverlap: "その時間は別の予定が入っています。",
    plannerFamilyDeleteEventConfirm: "「{title}」を削除しますか？",

    plannerFamilyEditRuleTitle: "繰り返し予定の編集",
    plannerFamilyEffectiveFrom: "変更を適用する日",
    plannerFamilyRepeatEndDate: "繰り返し終了日",
    plannerFamilyRepeatWeekdays: "繰り返す曜日",
    plannerFamilySelectChangedWeekdays: "変更後の曜日を選択してください。",
    plannerFamilyInvalidEffectivePeriod: "変更適用日と終了日を正しく入力してください。",
    plannerFamilySelectAtLeastOneWeekday: "繰り返す曜日を1つ以上選んでください。",
    plannerFamilyEndTimeAfterStart: "終了時刻は開始時刻より後にしてください。",
    plannerFamilyDeleteRuleConfirm: "「{title}」の繰り返しを {date} から終了しますか？",


    /* =====================
   家族スケジュール：追加翻訳
===================== */

plannerFamilyPermanentDeleteSuccess: "{name}と関連データを完全に削除しました。",
plannerFamilySlotFreed: "登録枠が1人分空きました。",
plannerFamilyBulkDeleteButton: "🗑️ 期間を指定して一括削除",
plannerFamilyClose: "閉じる",
plannerFamilyEventDetailTitle: "家族の予定",
plannerFamilyArchivedLabel: "（アーカイブ済み）",
plannerFamilyStartDatePrefix: "開始日：",
plannerFamilyEndDatePrefix: "終了日：",
plannerFamilyStartTimePrefix: "開始：",
plannerFamilyEndTimePrefix: "終了：",
plannerFamilyEditRecurringSettings: "繰り返し設定を変更",
plannerFamilySkipThisOccurrence: "この日だけ取り消す",
plannerFamilySkipOccurrenceConfirm: "{date} の「{title}」だけを取り消しますか？",
plannerFamilyEndRecurringFromHere: "この日以降の繰り返しを終了",
plannerFamilyArchivedViewNote: "このメンバーはアーカイブ済みのため、過去の予定を閲覧できます。",
plannerFamilySave: "保存",
plannerFamilyCancel: "キャンセル",
plannerFamilyWeekdaySun: "日",
plannerFamilyWeekdayMon: "月",
plannerFamilyWeekdayTue: "火",
plannerFamilyWeekdayWed: "水",
plannerFamilyWeekdayThu: "木",
plannerFamilyWeekdayFri: "金",
plannerFamilyWeekdaySat: "土",
plannerFamilyActiveMemberCount: "登録中：{active}人",
plannerFamilyTotalMemberCount: "登録総数：{total}/{max}人",
plannerFamilyOverLimitWarning: "登録総数が8人を超えています。既存の予定はそのまま利用できますが、新しい家族メンバーは追加できません。登録枠を空けるには、アーカイブではなく完全削除が必要です。",
plannerFamilyNoActiveMembers: "登録中の家族メンバーはいません。",
plannerFamilyArchive: "アーカイブ",
plannerFamilyPermanentDelete: "完全削除",
plannerFamilyTurnDisplayOff: "表示をOFF",
plannerFamilyTurnDisplayOn: "表示をON",
plannerFamilyArchiveHeading: "アーカイブ（{count}人）",
plannerFamilyNoArchivedMembers: "アーカイブ済みのメンバーはいません。",
plannerFamilyArchiveDate: "アーカイブ日：",
plannerFamilyRestore: "↩️ 復元",
plannerFamilyRestoreToActive: "登録中に戻す",
plannerFamilyAddMemberLimitReached: "アーカイブ済みを含めて8人までです。完全削除すると登録できます。",
plannerFamilyAddMember: "家族を追加",
plannerFamilyManageTitle: "家族の管理",


plannerFamilyManageDescription: "家族の名前・アイコンと表示設定を管理できます。アーカイブしたメンバーの予定は削除されません。登録枠を空ける場合は完全削除してください。",
plannerFamilyMemberLimitReached: "家族メンバーはアーカイブ済みを含めて8人までです。",
plannerFamilyMemberLimitHint: "アーカイブしても登録枠は空きません。登録枠を空けるには、不要なメンバーを完全削除してください。",
plannerFamilyAddMemberTitle: "家族を追加",
plannerFamilyEditMemberTitle: "家族情報を編集",
plannerFamilyNameLengthLabel: "名前（1〜3文字）",
plannerFamilyIconLabel: "アイコン",
plannerFamilyExampleName: "例：太郎",
plannerFamilyExampleGirl: "例：👧",
plannerFamilyNameLengthError: "名前は1〜3文字で入力してください。",
plannerFamilyIconRequired: "アイコンを入力してください。",
plannerFamilyAddEventTitle: "{name}：予定追加",
plannerFamilyAddRuleTitle: "{name}：繰り返し予定",
plannerFamilySelectMultipleWeekdays: "複数の曜日を選択できます。",
plannerFamilyBulkDeleteTitle: "予定の一括削除",
plannerFamilyBulkDeleteWarning: "指定期間と重なる予定が対象です。削除前に対象件数を確認できます。",
plannerFamilyDeleteFamilyLabel: "削除する家族",
plannerFamilyAllActiveMembers: "登録中の家族全員",
plannerFamilyEventTypeLabel: "予定の種類",
plannerFamilyBothEventTypes: "単発・繰り返し両方",
plannerFamilySingleEventsOnly: "単発予定のみ",
plannerFamilyRecurringEventsOnly: "繰り返し予定のみ",
plannerFamilyBulkDeleteConfirmButton: "対象を確認して削除",
plannerFamilyInvalidDateRange: "期間を正しく選択してください。",
plannerFamilyBulkDeleteCount: "対象：単発 {events}件／繰り返し {occurrences}回",
plannerFamilyInvalidDateRangeAlert: "開始日と終了日を正しく選択してください。",
plannerFamilyNoMatchingEvents: "指定条件に該当する予定はありません。",
plannerFamilyBulkDeleteReview: "削除対象を確認してください。",
plannerFamilyTargetNone: "対象なし",
plannerFamilyPeriodLabel: "期間：",
plannerFamilySingleEventCount: "単発予定：{count}件",
plannerFamilyRecurringOccurrenceCount: "繰り返し予定の発生分：{count}回",
plannerFamilyBulkDeleteRecurringNote: "繰り返し設定そのものは残し、期間内の発生分だけを取り消します。",
plannerFamilyBulkDeleteAskExecute: "この内容で実行しますか？",
plannerFamilyBulkDeleteComplete: "一括削除処理が完了しました。",
plannerFamilyBulkDeleteSingleResult: "単発予定：{count}件を削除",
plannerFamilyBulkDeleteRecurringResult: "繰り返し予定：{count}回分を取り消し",
plannerFamilyArchivedPastEvents: "アーカイブ済み・過去の予定",
plannerFamilyEventAriaLabel: "{title}、{date}、{start}〜{end}",
plannerFamilyEventTooltip: "{title} {start}〜{end}",

    /* =====================
       1日手帳：追加・共有・メモ
    ===================== */

    plannerAddMenuTitle: "＋ 追加する内容",
    plannerAddEvent: "📅 予定",
    plannerAddMemo: "📝 メモ",
    plannerAddHandwriting: "✍️ 手書きメモ",
    plannerAddSticker: "🎨 スタンプ",
    plannerAddPhoto: "📷 写真",

    plannerStickerTitle: "🎨 マイスタンプ",
    plannerStickerEmpty: "登録したスタンプはありません",
    plannerStickerRegisterImage: "＋ 画像を登録",
    plannerStickerSaveFailed: "スタンプを登録できませんでした。",

    plannerShareImageTitle: "📤 予定画像を作成",
    plannerShareIncludeFamily: "画像に家族の予定を含めますか？",
    plannerShareWithFamily: "👨‍👩‍👧 家族の予定を含める",
    plannerSharePersonalOnly: "🗓️ 個人の予定だけ",

    plannerPhotoAddTitle: "📷 写真を追加",
    plannerPhotoSelect: "📁 写真を選ぶ",
    plannerPhotoCamera: "📷 カメラで撮る",
    plannerPhotoDateMissing: "写真を追加する日付を確認できません。",
    plannerPhotoSaveFailed: "写真を保存できませんでした。",

    plannerNoteTextTitle: "📝 自由メモ",
    plannerNoteDrawingTitle: "✍️ 手書きメモ",
    plannerNoteSelectEdit: "メモを選択。もう一度タップすると編集",
    plannerNoteResize: "メモのサイズを変更",
    plannerNoteRotate: "メモを回転",
    plannerNoteDeleteConfirm: "このメモを削除しますか？",
    plannerNoteNotFound: "編集するメモが見つかりませんでした。",
    plannerNoteRotateSaveFailed: "メモの回転を保存できませんでした。",
    plannerNoteResizeSaveFailed: "メモのサイズを保存できませんでした。",
    plannerNoteSaveFailed: "メモを保存できませんでした。",


        /* =====================
       1日手帳：共有・手書きツール
    ===================== */

    plannerShareModalMissing: "共有設定画面が見つかりません。",
    plannerShareFamilyLaneRequired: "家族の予定を画像に含めるには、先に1日手帳で家族レーンを表示してから、もう一度「共有」を押してください。",
    plannerSharePersonalLaneRequired: "個人の予定だけを画像にするには、先に1日手帳で家族レーンを非表示にしてから、もう一度「共有」を押してください。",

    plannerDrawingTimelineMissing: "時間軸を表示できませんでした。",
    plannerDrawingDateMissing: "手書きする日付を確認できませんでした。",


    plannerDrawingColor: "色",
    plannerDrawingLineWidth: "線の太さ",
    plannerDrawingMedium: "中",



    plannerDrawingClearAll: "全消去",
    plannerDrawingClearConfirm: "描いた線をすべて消しますか？",
    plannerDrawingExitConfirm: "保存せずに終了しますか？",
    plannerDrawingNoStrokes: "線を描いてから保存してください。",


        /* =====================
       共通モーダル
    ===================== */

    numberInputTitle: "数値を入力",
    commonConfirmCancel: "キャンセル",
    commonConfirmOk: "確認",

    recurringDeleteTitle: "🔁 繰り返し予定の削除",
    recurringDeleteOne: "この日だけ削除",
    recurringDeleteAll: "繰り返し予定をすべて削除",
    recurringDeleteCancel: "キャンセル",

    plannerNoteTitle: "📝 自由メモ",
    plannerNoteContent: "メモ内容",
    plannerNoteFont: "フォント",
    plannerNoteFontSans: "ゴシック体",
    plannerNoteFontSerif: "明朝体",
    plannerNoteFontSystem: "システム標準",
    plannerNoteFontRounded: "丸ゴシック風",
    plannerNoteFontMono: "等幅フォント",
    plannerNoteFontCursive: "手書き風",
    plannerNoteFontFantasy: "装飾フォント",

    plannerNoteTextColor: "文字色",
    plannerNoteBackgroundColor: "背景色",
    plannerNoteBorderColor: "枠線の色",

    plannerNoteColorBlack: "黒",
    plannerNoteColorPink: "ピンク",
    plannerNoteColorBlue: "青",
    plannerNoteColorGreen: "緑",
    plannerNoteColorPurple: "紫",
    plannerNoteColorOrange: "オレンジ",
    plannerNoteColorWhite: "白",
    plannerNoteColorBrown: "茶色",
    plannerNoteColorLightBlue: "水色",
    plannerNoteColorIndigo: "藍色",
    plannerNoteColorLime: "黄緑",
    plannerNoteColorBlueGray: "青灰色",

    plannerNoteColorLightPink: "薄いピンク",
    plannerNoteColorCream: "クリーム",
    plannerNoteColorYellow: "黄色",
    plannerNoteColorLightGreen: "薄い緑",
    plannerNoteColorLightBlueBg: "薄い青",
    plannerNoteColorLightPurple: "薄い紫",
    plannerNoteColorSakura: "桜色",
    plannerNoteColorSky: "空色",
    plannerNoteColorMint: "ミント",
    plannerNoteColorLavender: "ラベンダー",
    plannerNoteColorLightOrange: "薄いオレンジ",

    plannerNoteBorderGray: "グレー",
    plannerNoteBorderDarkPink: "濃いピンク",
    plannerNoteBorderBrightBlue: "明るい青",

    plannerNoteBorderStyle: "枠線の種類",
    plannerNoteBorderSolid: "通常",
    plannerNoteBorderDashed: "破線",
    plannerNoteBorderDotted: "点線",
    plannerNoteBorderThick: "太枠",
    plannerNoteBorderDouble: "二重線",
    plannerNoteBorderWavy: "波型",
    plannerNoteBorderZigzag: "ギザギザ",
    plannerNoteBorderCloud: "雲型",

    plannerNotePreview: "プレビュー",
    plannerNotePreviewSample: "メモの見本 ♡",

    plannerDrawingPenColor: "ペンの色",
    plannerDrawingPenWidth: "ペンの太さ",
    plannerDrawingThin: "細い",
    plannerDrawingNormal: "普通",
    plannerDrawingThick: "太い",
    plannerDrawingExtraThick: "極太",
    plannerDrawingPen: "ペン",
    plannerDrawingEraser: "消しゴム",
    plannerDrawingUndo: "戻す",
    plannerDrawingRedo: "やり直す",
    plannerDrawingClear: "全消去",
    plannerDrawingCanvas: "手書きメモの描画エリア",
    plannerDrawingHelp: "指やペンで自由に書けます。",

    plannerNoteSave: "💾 保存",
    plannerNoteCancel: "キャンセル",
    numberInputCancel: "キャンセル",
    numberInputReset: "リセット",
    numberInputSave: "保存",


        /* =====================
       カレンダー
    ===================== */

    calendarTitle: "📅カレンダー",
    calendarChildren: "こどもカレンダー",
    calendarHealth: "健康管理",
    calendarSports: "スポーツカレンダー",
    calendarShare: "共有",
    calendarImport: "取込",
    calendarToday: "今日",

    calendarSelectYearMonth: "📅 年月を選択",
    calendarYear: "年",
    calendarMonth: "月",
    calendarGoToMonth: "この月へ移動",
    calendarYearMonth: "{year}年 {month}月",

        month1: "1月",
    month2: "2月",
    month3: "3月",
    month4: "4月",
    month5: "5月",
    month6: "6月",
    month7: "7月",
    month8: "8月",
    month9: "9月",
    month10: "10月",
    month11: "11月",
    month12: "12月",

    calendarAddEvent: "予定追加",
    calendarEditEvent: "予定編集",
    calendarCopyEvent: "予定コピー",
    calendarDeleteEvent: "予定削除",
    calendarClose: "閉じる",

    calendarSelectEventsToDelete: "削除する予定を選択",
    calendarDelete: "削除",
    calendarCancel: "キャンセル",
    calendarSelectEvent: "予定を選択",
    calendarSelectEventsToCopy: "コピーする予定を選択",
    calendarCopy: "コピー",

    /* =====================
       カレンダー：予定共有
    ===================== */

    calendarShareTitle: "📤 予定を共有",
    calendarSharePeriod: "🗓 共有する期間",
    calendarNext1Month: "今後1か月",
    calendarNext3Months: "今後3か月",
    calendarNext6Months: "今後6か月",
    calendarNext1Year: "今後1年間",
    calendarCustomPeriod: "期間を指定",
    calendarAllEvents: "すべての予定",
    calendarStartDate: "開始日",
    calendarEndDate: "終了日",
    calendarSharePeriodHelp1: "過去の予定は基本的に表示せず、",
    calendarSharePeriodHelp2: "これからの予定を中心に共有できます。",

    calendarShareCategory: "📂 共有するカテゴリ",
    calendarAllCategories: "すべてのカテゴリ",
    calendarShareEvents: "📅 共有する予定",
    calendarSelectAll: "すべて選択",
    calendarNoShareEvents: "共有できる予定はありません",

    eventShareEmpty: "指定した期間に共有できる予定がありません",
    calendarShareRecipients: "👥 共有先",
    calendarRecipientsHelp: "複数人に送る場合は「,」で区切って入力してください。「、」で入力しても自動的に「,」へ変換します。",
    calendarRecipientsPlaceholder: "共有先を入力",

    calendarSender: "👤 発信者",
    calendarSenderPlaceholder: "発信者名を入力",
    calendarSenderHelp: "共有履歴に記録されます。",

    calendarShareDateTime: "🕒 共有日時",
    calendarAutoInput: "自動入力",

    calendarShareSummary: "📋 共有内容",
    calendarSelectEventsPrompt: "予定を選択してください",
    calendarExportAndShare: "エクスポートして共有",

    calendarAboutSharing: "ℹ️ 共有について",
    calendarSharingNote1: "共有した予定には、共有先と共有日時が記録されます。",
    calendarSharingNote2: "受け取った人が予定を取り込むと、発信者と受信日時も記録されます。",
    calendarSharingNote3: "「今後3か月」などの期間を指定すると、その期間内の予定だけを共有できます。",

    /* =====================
       カレンダー：予定取込
    ===================== */

    calendarImportTitle: "📥 予定を取り込む",
    calendarShareFile: "📂 共有ファイル",
    calendarSelectJsonFile: "JSONファイルを選択",
    calendarImportFileHelp1: "「推し活手帳」から共有された",
    calendarImportFileHelp2: "を選択してください。",

    calendarShareInfo: "📋 共有情報",
    calendarEventsToImport: "📅 取り込む予定",
    calendarImportSelectedEvents: "選択した予定を取り込む",

    calendarAboutImport: "ℹ️ 予定の取り込みについて",
    calendarImportNote1: "すでに登録されている予定は自動的に重複チェックされます。",
    calendarImportNote2: "契約プランの予定上限を超える場合は、上限まで取り込まれます。",
    calendarImportNote3: "取り込めなかった予定は、プラン変更後などに同じ共有ファイルから再度取り込むことができます。",


    /* =====================
       カレンダー：JavaScript用
    ===================== */

    calendarImportPlanUnavailable: "プラン情報を確認できません。",
    calendarImportPremiumNotice: "🔒 <strong>予定の取り込みは有料プラン限定です。</strong><br>プレミアム以上のプランで利用できます。",
    calendarImportPlanAvailable: "{plan}で予定を取り込めます。",
    calendarImportFileReadError: "共有ファイルを読み込めませんでした。\n\n推し活手帳から作成した共有ファイルか確認してください。",
    calendarImportReadError: "ファイルを読み込めませんでした。",
    calendarImportUnknown: "不明",
    calendarImportDefaultEvent: "予定",
    calendarImportDuplicateWarning: "⚠️ すでに登録されています",
    calendarImportCount: "{count}件の予定を取り込みます",
    calendarImportNothingToImport: "取り込む予定がありません。",
    calendarImportPremiumRequired: "🔒 予定の取り込みはプレミアム以上で利用できます。",
    calendarImportSelectRequired: "取り込む予定を選択してください。",
    calendarImportAlreadyRegistered: "選択した予定はすでに登録されています。",
    calendarImportLimitReached: "{plan}の予定上限に達しています。\n\n現在の予定数：{currentCount}件\n上限：{limit}件",
    calendarImportPartialResult: "上限に達したので、{originalSelectedCount}件中{importedCount}件しか読み込めませんでした。\n\n現在の予定数：{currentCount}件\n上限：{limit}件",
    calendarImportSuccess: "{count}件の予定を取り込みました。",
    

    eventShareSelectPrompt: "予定を選択してください",
eventDefaultTitle: "予定",
eventShareSummaryCount: "{count}件の予定を共有します。",


    /* =====================
       設定画面
    ===================== */

    settingsTitle: "設定",

    settingsPlan: "プラン",
    settingsDataReset: "🗑️ 全データリセット",
    settingsDataResetDescription: "推し活手帳の保存データを初期状態に戻します。",
    settingsDataResetNote: "※現在は第1段階のリセットです。",

    settingsBackgroundTheme: "背景テーマ",
    settingsCurrentTheme: "現在：",
    settingsThemeBasic: "⚪ Basic",
    settingsThemePink: "🩷 Pink",
    settingsThemeBlue: "💙 Blue",
    settingsThemePurple: "💜 Purple",
    settingsThemeGreen: "💚 Green",
    settingsThemeOrange: "🧡 Orange",
    settingsThemeLove: "💕 恋愛",
    settingsThemeSpace: "🌌 宇宙",
    settingsThemeDreamyStar: "🌌 ゆめかわ星空",

    settingsPageBackground: "🎨 ページ別背景デザイン",
    settingsPageBackgroundDescription: "ページごとに好きな背景を選べます。一括設定すると、5ページすべてに同じ背景が適用されます。",
    settingsPageHome: "🏠 ホーム",
    settingsPagePlanner: "📖 1日手帳",
    settingsPageCalendar: "🗓️ カレンダー",
    settingsPageOshi: "💖 推し",
    settingsPageMoney: "💰 お金",
    settingsBackgroundCurrentTheme: "現在のテーマ背景",
    settingsBackgroundPastel: "🌸 ゆめかわパステル",
    settingsBackgroundStarry: "🌌 星空ファンタジー",
    settingsBackgroundBotanical: "🌿 ボタニカル",
    settingsBackgroundPeach: "🍑 ピーチロマンス",
    settingsBackgroundAurora: "🌈 オーロラ",
    settingsBackgroundBulkTitle: "✨ 5ページまとめて一括設定",
    settingsBackgroundAllPages: "全ページに適用する背景",
    settingsBackgroundApplyAll: "5ページに一括適用",

    settingsAppTitle: "📖 アプリタイトル",
    settingsAppTitleDescription: "アプリに表示するタイトルを自由に設定できます。",
    settingsAppTitlePlaceholder: "例：推し活日記",
    settingsAppTitleSave: "💾 タイトルを保存",

    settingsHoliday: "📅 祝日設定",
    settingsHolidayDescription: "祝日を表示する国・地域を設定します",
    settingsHolidayCountry: "国・地域",
    settingsHolidayLoading: "国・地域を読み込み中...",

    settingsAnniversary: "🎂 記念日・誕生日",
    settingsAnniversaryDescription: "誕生日や記念日を登録できます。",
    settingsAnniversaryManage: "🎂 記念日・誕生日を管理",

    settingsNotification: "通知設定",
    settingsNotificationBefore: "📅 前日通知",
    settingsNotificationToday: "🔔 当日通知",
    settingsNotificationStart: "⏰ 開始前通知",
    settingsNotification5Minutes: "5分前",
    settingsNotification10Minutes: "10分前",
    settingsNotification15Minutes: "15分前",
    settingsNotification30Minutes: "30分前",
    settingsNotification1Hour: "1時間前",

    settingsFavoritePhoto: "⭐ お気に入り写真",
    settingsFavoritePhotoDescription: "ホームに表示するお気に入り写真を設定します。",
    settingsFavoritePhotoCount: "🖼 表示枚数",
    settingsFavoritePhotoUnit: "枚",
    settingsFavoritePhotoAll: "すべて",
    settingsFavoritePhotoInterval: "⏱ 1枚の表示時間",
    settingsFavoritePhoto3Seconds: "3秒",
    settingsFavoritePhoto5Seconds: "5秒",
    settingsFavoritePhoto7Seconds: "7秒",
    settingsFavoritePhoto10Seconds: "10秒",
    settingsFavoritePhotoFade: "✨ フェイドイン・アウト",

    settingsTemplate: "👜 持ち物テンプレート",
    settingsTemplateEmpty: "テンプレートはありません",
    settingsTemplateNamePlaceholder: "テンプレート名（例：ライブ）",
    settingsTemplateAdd: "➕ テンプレート追加",

    settingsCategory: "🏷 カテゴリ管理",
    settingsCategoryDescription: "予定を分類するカテゴリを管理できます",
    settingsCategoryEmpty: "現在カテゴリなし",
    settingsCategoryNamePlaceholder: "カテゴリ名（例：推し活、仕事、旅行）",
    settingsCategoryAdd: "➕ カテゴリ追加",
    settingsCategoryOther: "📌 その他",
    settingsCategoryOshi: "⭐ 推し",
    settingsCategoryMusicLive: "🎤 音楽・ライブ",
    settingsCategoryMusic: "🎵 音楽",
    settingsCategorySports: "⚽ スポーツ",
    settingsCategoryHospital: "🏥 病院",
    settingsCategoryWork: "💼 仕事",
    settingsCategoryTravel: "✈️ 旅行",
    settingsCategoryPresent: "🎁 プレゼント",
    settingsCategoryImportant: "❤️ 大切",
    settingsCategoryLove: "💕 恋愛",

    settingsCategoryColorPink: "🩷 ピンク",
    settingsCategoryColorBlue: "💙 ブルー",
    settingsCategoryColorGreen: "💚 グリーン",
    settingsCategoryColorPurple: "💜 パープル",
    settingsCategoryColorOrange: "🧡 オレンジ",

    settingsAppUpdate: "🔍 更新確認",
    settingsUpdateModalTitle: "🔄 アプリ更新",
    settingsUpdateStart: "🔄 更新する",
    settingsUpdateLater: "あとで",

    settingsStorageManagement: "💾 保存容量・データ管理",
    settingsStorageDescription: "アプリが使用している保存容量を確認できます。",
    settingsStorageChecking: "容量情報を確認中...",
    settingsStorageRefresh: "🔄 容量を再確認",
    settingsStorageNote: "※容量はブラウザによる推定値です。",

    settingsBackup: "💾 推し活・全般データバックアップ",
    settingsBackupDescription: "アプリのデータや写真・動画をZIPファイルとして保存します。",
    settingsBackupSave: "💾 バックアップを保存",
    settingsBackupImportTitle: "📦 バックアップの取り込み",
    settingsBackupImportDescription: "保存済みのバックアップZIPを選択して、アプリに取り込みます。",
    settingsBackupSelectFile: "📂 バックアップZIPを選択",
    settingsBackupInspectionTitle: "🔍 バックアップ検査結果",
    settingsBackupStartRestore: "🔐 保護バックアップを作成して取り込み",


        settingsFavoritePhotoCount1: "1枚",
    settingsFavoritePhotoCount2: "2枚",
    settingsFavoritePhotoCount3: "3枚",
    settingsFavoritePhotoCount4: "4枚",
    settingsFavoritePhotoCount5: "5枚",
    settingsFavoritePhotoCount6: "6枚",
    settingsFavoritePhotoCount7: "7枚",
    settingsFavoritePhotoCount8: "8枚",
    settingsFavoritePhotoCount9: "9枚",
    settingsFavoritePhotoCount10: "10枚",

    settingsNotificationOff: "OFF",
    settingsFavoritePhotoOn: "🟢 ON",

    /* =====================
       その他
    ===================== */

    externalBrowserFailed: "外部ブラウザを開けませんでした。\n\nLINEのメニューから「ブラウザで開く」を選択してください。"

};
