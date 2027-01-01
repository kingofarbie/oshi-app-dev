
/* =====================================================
   推し活手帳
   英語辞書 dic-en.js
===================================================== */

window.OSHI_DICTIONARIES =
    window.OSHI_DICTIONARIES || {};

window.OSHI_DICTIONARIES.en = {

    /* =====================
       Common / Menu
    ===================== */

    appTitle: "Oshi Activity Diary",
    home: "HOME",
    planner: "Daily Planner",
    calendar: "Calendar",
    oshi: "Favorites",
    money: "Money",
    menu: "Menu",
    save: "💾 Save",
    cancel: "Cancel",
    close: "Close",
    edit: "Edit",
    delete: "Delete",
    add: "Add",
    settings: "Settings",

    /* =====================
       Storage
    ===================== */

    storageTitle: "Storage Status",
    storageChecking: "Checking storage information...",
    storageUnavailable: "Unavailable",
    storageSafe: "There is plenty of storage space available",
    storageWarning: "Storage space is running low",
    storageDanger: "Storage space may be insufficient",
    storageUnknown: "Unable to determine storage status",
    storageLocal: "localStorage",
    storageIndexedDB: "IndexedDB",
    storageDetails: "View Details",
    storageNoData: "There is no saved data.",
    storageMainBreakdown: "Main Data Breakdown",
    storagePhotoVideo: "App Photos and Videos",
    storageSavedCount: "Number of Items",
    storageEstimatedSize: "Estimated Data Size",
    storageRemaining: "Estimated Remaining Space",
    storageBrowserUsage: "Total Browser Usage",
    storageAction: "Area Requiring Attention",
    storageLastChecked: "Last Checked",
    storageReadOnly: "This feature is for viewing only. It does not modify or delete saved data.",

    storagePercentUsed: "In Use",
    storageBrowserTotalUsage: "Total Browser Usage",
    storageUsageLabel: "Usage",
    storageMaxCapacityLabel: "Estimated Maximum Capacity",
    storageRemainingLabel: "Estimated Remaining Space",
    storageBrowserUnavailable: "Unable to retrieve total browser storage information.",
    storageLocalMaxUnavailable: "The browser does not provide the individual maximum capacity.",
    storageLocalDetails: "View localStorage Details",
    storageIndexedEstimate: "Estimated Total Browser IndexedDB Usage",
    storageMediaLabel: "App Photos and Videos",
    storageIndexedMaxUnavailable: "The individual maximum capacity may not be available.",
    storageIndexedDetails: "View IndexedDB Details",
    storageActionDanger: "Browser storage may become insufficient. Consider organizing your saved data.",
    storageActionWarning: "Browser storage is running low. Check which saved data is using the most space.",
    storageActionSafe: "There is currently plenty of browser storage space available.",
    storageActionUnknown: "Unable to determine whether storage is insufficient. Check the usage of each storage area.",
    storageLastCheckedLabel: "Last Checked",
    storageEstimateNote: "*Storage values are estimates provided by the browser. The maximum capacity of individual storage areas may not be available.",

    /* =====================
       Storage Breakdown
    ===================== */

    storageKeyMain: "App Main Data",
    storageKeyChildren: "Family and Child Data",
    storageKeyChildrenSelected: "Selected Family Information",
    storageKeyAnniversary: "Anniversary Color History",
    storageKeyNotification: "Notification History",
    storageKeyFavoriteMovie: "Favorite Video Sort Order",
    storageKeyCalendarMovie: "Calendar Video Sort Order",
    storageKeyFavoritePhoto: "Favorite Photo Sort Order",
    storageKeyCalendarPhoto: "Calendar Photo Sort Order",
    storageKeyTheme: "Background Theme",
    storageKeyLastPage: "Last Opened Page",
    storageKeyLastPlannerDate: "Last Opened Planner Date",
    storageItemDescription: "Saved information used for app functions and display",
    storageDataEvents: "Events and Schedules",
    storageDataOshis: "Favorite Information",
    storageDataOshiDetails: "Favorite Details",
    storageDataMoney: "Household and Favorite Activity Finances",
    storageDataSettings: "App Settings",
    storageDataFamilySchedule: "Family Schedule",
    storageDataCategories: "Event Categories",
    storageDataTemplates: "Packing Templates",
    storageDataAnniversaries: "Anniversaries and Birthdays",
    storageDataHealth: "Health Information",
    storageDataSports: "Sports Information",
    storageDataGames: "Match Information",
    storageDataChildren: "Family and Child Data",
    storageNoSavedData: "There is no saved data.",
    storageMainDataDescription: "Saved information within the main data",
    storageMediaDatabaseDescription: "Database for storing media such as photos and videos",
    storageIndexedStoreDescription: "IndexedDB storage area",
    storageEstimateDisclaimer: "*Estimated size calculated from database values. It may differ from the actual usage managed by the browser.",
    storageDatabaseListUnavailable: "Unable to retrieve the database list in this browser.",
    storageDatabaseNotFound: "The photo and video database could not be found.",
    storageDatabaseDetailsUnavailable: "Unable to retrieve IndexedDB details.",

    /* =====================
       Home Screen
    ===================== */

    noMatchingEvents: "No matching events",
    noFavoritePhotos: "⭐ No favorite photos",
    noUpcomingEvents: "No upcoming events",
    countdownDays: "{days} days left",
    countdownHours: "{hours} hours {minutes} minutes left",
    countdownUntil: "Until {date}",

    /* =====================
       Fixed Text in index.html
    ===================== */

    lineTitle: "Please open in an external browser",
    lineDescription: "Saved data and updates may not be displayed correctly within the LINE app. Please open Oshi Activity Diary in an external browser.",
    openExternalBrowser: "Open in External Browser",
    lineHelp: "If the button does not work, select 'Open in Browser' from the LINE menu.",
    languageSelect: "Select Language",
    menuAria: "Menu",

    /* =====================
       Add Event
    ===================== */

    eventAddTitle: "Add Event",
    eventCategory: "Type",
    eventTypeEvent: "Event",
    eventTypeFestival: "Festival",
    eventTypeMatch: "Match",
    eventName: "Event Name",
    relatedOshi: "Related Favorite",
    noOshiSelected: "No favorite selected",
    oshiEventGuide: "Add a favorite to link it with your events ♡",
    startTime: "Start Time",
    endTime: "End Time",
    repeat: "Repeat",
    repeatNone: "Does Not Repeat",
    repeatDaily: "Daily",
    repeatWeekly: "Weekly",
    repeatMonthly: "Monthly",
    repeatYearly: "Yearly",
    repeatInterval: "Custom Interval",
    interval: "Interval",
    unitDay: "Days",
    unitWeek: "Weeks",
    unitMonth: "Months",
    unitYear: "Years",
    monthlyRule: "Monthly Pattern",
    sameDate: "Same Date",
    nthWeekday: "Nth Weekday",
    lastWeekday: "Last Weekday",
    whichWeek: "Which Week",
    week1: "1st",
    week2: "2nd",
    week3: "3rd",
    week4: "4th",
    weekLast: "Last",
    weekday: "Day of the Week",
    sunday: "Sunday",
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    repeatEndCondition: "Repeat End Condition",
    noEndDate: "No End Date",
    untilDate: "Until a Specific Date",
    untilCount: "Until a Specific Number of Times",
    endDate: "End Date",
    repeatCount: "Number of Repetitions",
    meetingTime: "Meeting Time",
    place: "Location",
    companions: "Companions",
    map: "Map",
    ticket: "Ticket",
    template: "Template",
    selectTemplate: "Select Template",
    checklist: "Packing List",
    noChecklist: "No items",
    enterBelonging: "Enter an item",
    addChecklistItem: "➕ Add",

    /* =====================
       Event Details / Sorting
    ===================== */

    eventDetails: "Event Details",
    notRegistered: "Not Registered Yet",
    templateEditor: "Packing Templates",
    newFirst: "Newest First",
    oldFirst: "Oldest First",
    favoriteNew: "Favorites (Newest First)",
    favoriteOld: "Favorites (Oldest First)",
    freeOrder: "Custom Order",
    photoSortClose: "Close",

    mapUrlPlaceholder: "Google Maps URL",
    ticketUrlPlaceholder: "Ticket URL",

    homeNextSchedule: "⏰ Next Schedule",
    homeTodaySchedule: "📅 Today's Schedule",
    homeUpcomingEvents: "📌 Upcoming Events",
    homeFavoritePhotos: "⭐ Favorite Photos",
    homePhotoCountUnit: "photos",
    homeViewFavoritePhotos: "⭐ View Favorite Photos",

    favoritePhotosTitle: "⭐ Favorite Photos",
    favoritePhotosDescription: "Your favorite photos",
    favoritePhotoAdd: "Add photo",
    favoritePhotoDelete: "Delete photo",
    favoritePhotoShare: "Share photo",
    favoritePhotoSort: "Reorder photos",

    /* =====================
       1日手帳
    ===================== */

    plannerTodayMemory: "📝 Today's Memories",
    plannerPhoto: "📷 Photos",
    plannerMovie: "🎥 Videos",
    plannerMemo: "📝 Notes",
    plannerExpense: "💰 Expenses",
    plannerRating: "⭐ Rating",
    plannerComment: "😊 Today's Comment",
    plannerFamily: "👨‍👩‍👧 Family",
    plannerShare: "📤 Share",
    plannerAdd: "＋ Add",
    plannerToday: "📅 Today",

    plannerContinueFromPrevious: "🔁 Continues from previous day",
    plannerContinueToNext: "🔁 Continues to next day",
    plannerCrossesMidnight: "📅 Overnight event",
    plannerEdit: "✏️ Edit",
    plannerDelete: "🗑️ Delete",
    plannerCancel: "✖️ Cancel",
    plannerNow: "● Now",

    /* =====================
       予定の共有情報
    ===================== */

    plannerShareSent: "📤 Shared",
    plannerShareRecipients: "👥 Shared with:",
    plannerShareDate: "🕒 Shared at:",
    plannerShareReceived: "📥 Shared event imported",
    plannerShareSender: "👤 Sender:",
    plannerShareReceivedDate: "🕒 Received at:",
    plannerShareUnknown: "Unknown",

    plannerDrawingPlaceholder: "Add a handwritten note here",
    plannerNotePlaceholder: "Add a note here",

    /* =====================
       Family Schedule
    ===================== */

    plannerFamilyPremiumOnly: "Family Schedule is available with Premium or higher.",

    plannerFamilyInvalidDate: "Please enter a valid date in YYYY-MM-DD format.",
    plannerFamilyInvalidTime: "Please enter the time in HH:MM format.",
    plannerFamilyInvalidName: "Please enter a name within the specified character limit.",
    plannerFamilyEndRepeatPrompt: "Enter the date to end the recurring schedule.\nEvents before this date will be kept.",
    plannerFamilyMaxVisible: "You can display up to 4 family members at the same time.\nPlease turn off another member first.",
    plannerFamilyArchiveConfirm: "Archive {name}?\n\nEvents, recurring schedules, and exceptions will not be deleted.\nPast events can still be viewed by opening the relevant date.\nYou can also restore this member from the archive list.\n\nArchiving does not free a registration slot.",

    plannerFamilyRestoreConfirm: "Restore {name} to the active list?\nPrevious events, recurring schedules, and exceptions will remain available.\n\nDisplay will be OFF after restoration. Turn it ON if needed.",
    plannerFamilyPermanentDeleteConfirm: "Permanently delete {name}?\n\nData to be deleted:\n・Family member information\n・One-time events: {events}\n・Recurring schedules: {rules}\n・Date-specific exceptions: {exceptions}\n\nThis action cannot be undone.\nDeleted data cannot be restored.\n\nUnlike archiving, all related data will also be deleted.\nAre you sure you want to permanently delete this member?",
    plannerFamilyMemberScheduleTitle: "Schedule for {name}",
    plannerFamilyAddEvent: "Add one-time event",
    plannerFamilyAddRule: "Add recurring schedule",
    plannerFamilyBackToSchedule: "Back to schedule",

    plannerFamilyNoEvents: "No schedules have been registered.",
    plannerFamilyStart: "Start",
    plannerFamilyEnd: "End",
    plannerFamilySingle: "One-time",
    plannerFamilyRecurring: "Recurring",
    plannerFamilyEdit: "Edit",
    plannerFamilyDelete: "Delete",
    plannerFamilyEventCounts: "Showing: {events}/20 one-time events · {rules}/10 recurring schedules",

    plannerFamilyEditEventTitle: "Edit one-time event",
    plannerFamilyStartDate: "Start date",
    plannerFamilyStartTime: "Start time",
    plannerFamilyEndDate: "End date",
    plannerFamilyEndTime: "End time",
    plannerFamilyEventTitleLabel: "Event name (1–5 characters)",
    plannerFamilyExamplePiano: "e.g. Piano",
    plannerFamilyEnterValidStartEndDates: "Please enter valid start and end dates.",
    plannerFamilyEndDateAfterStart: "The end date must be on or after the start date.",
    plannerFamilyEnterValidTimes: "Please enter valid start and end times.",
    plannerFamilyEndAfterStart: "The end date and time must be after the start date and time.",
    plannerFamilyEventTitleLengthError: "Enter an event name of 1–5 characters.",
    plannerFamilyTimeOverlap: "Another event is already scheduled during that time.",
    plannerFamilyDeleteEventConfirm: "Delete \"{title}\"?",

    plannerFamilyEditRuleTitle: "Edit recurring schedule",
    plannerFamilyEffectiveFrom: "Apply changes from",
    plannerFamilyRepeatEndDate: "Repeat until",
    plannerFamilyRepeatWeekdays: "Repeat on",
    plannerFamilySelectChangedWeekdays: "Select the weekdays for the updated schedule.",
    plannerFamilyInvalidEffectivePeriod: "Please enter a valid change start date and end date.",
    plannerFamilySelectAtLeastOneWeekday: "Select at least one weekday.",
    plannerFamilyEndTimeAfterStart: "The end time must be later than the start time.",
    plannerFamilyDeleteRuleConfirm: "End the recurring schedule \"{title}\" from {date}?",

    /* =====================
       Family Schedule: Additional Translations
    ===================== */

    plannerFamilyPermanentDeleteSuccess: "Permanently deleted {name} and related data.",
    plannerFamilySlotFreed: "One registration slot is now available.",
    plannerFamilyBulkDeleteButton: "🗑️ Bulk Delete by Date Range",
    plannerFamilyClose: "Close",
    plannerFamilyEventDetailTitle: "Family Event",
    plannerFamilyArchivedLabel: " (Archived)",
    plannerFamilyStartDatePrefix: "Start date: ",
    plannerFamilyEndDatePrefix: "End date: ",
    plannerFamilyStartTimePrefix: "Start: ",
    plannerFamilyEndTimePrefix: "End: ",
    plannerFamilyEditRecurringSettings: "Edit Recurrence Settings",
    plannerFamilySkipThisOccurrence: "Skip This Occurrence",
    plannerFamilySkipOccurrenceConfirm: "Skip only \"{title}\" on {date}?",
    plannerFamilyEndRecurringFromHere: "End Recurrence From This Date",
    plannerFamilyArchivedViewNote: "This member is archived, so past events are available for viewing.",
    plannerFamilySave: "Save",
    plannerFamilyCancel: "Cancel",
    plannerFamilyWeekdaySun: "Sun",
    plannerFamilyWeekdayMon: "Mon",
    plannerFamilyWeekdayTue: "Tue",
    plannerFamilyWeekdayWed: "Wed",
    plannerFamilyWeekdayThu: "Thu",
    plannerFamilyWeekdayFri: "Fri",
    plannerFamilyWeekdaySat: "Sat",
    plannerFamilyActiveMemberCount: "Active: {active}",
    plannerFamilyTotalMemberCount: "Total: {total}/{max}",
    plannerFamilyOverLimitWarning: "The total number of registered members exceeds 8. Existing events remain available, but you cannot add new family members. Permanently delete a member, rather than archiving them, to free a registration slot.",
    plannerFamilyNoActiveMembers: "There are no active family members.",
    plannerFamilyArchive: "Archive",
    plannerFamilyPermanentDelete: "Permanently Delete",
    plannerFamilyTurnDisplayOff: "Turn Display Off",
    plannerFamilyTurnDisplayOn: "Turn Display On",
    plannerFamilyArchiveHeading: "Archived ({count})",
    plannerFamilyNoArchivedMembers: "There are no archived members.",
    plannerFamilyArchiveDate: "Archived on: ",
    plannerFamilyRestore: "↩️ Restore",
    plannerFamilyRestoreToActive: "Restore to Active",
    plannerFamilyAddMemberLimitReached: "Up to 8 members, including archived members. Permanently delete a member to free a slot.",
    plannerFamilyAddMember: "Add Family Member",
    plannerFamilyManageTitle: "Manage Family",

    plannerFamilyManageDescription: "Manage family names, icons, and display settings. Events belonging to archived members are not deleted. Permanently delete a member to free a registration slot.",
    plannerFamilyMemberLimitReached: "You can register up to 8 family members, including archived members.",
    plannerFamilyMemberLimitHint: "Archiving does not free a registration slot. Permanently delete an unnecessary member to free a slot.",
    plannerFamilyAddMemberTitle: "Add Family Member",
    plannerFamilyEditMemberTitle: "Edit Family Information",
    plannerFamilyNameLengthLabel: "Name (1–3 characters)",
    plannerFamilyIconLabel: "Icon",
    plannerFamilyExampleName: "e.g. Alex",
    plannerFamilyExampleGirl: "e.g. 👧",
    plannerFamilyNameLengthError: "Enter a name containing 1–3 characters.",
    plannerFamilyIconRequired: "Please enter an icon.",
    plannerFamilyAddEventTitle: "{name}: Add Event",
    plannerFamilyAddRuleTitle: "{name}: Recurring Event",
    plannerFamilySelectMultipleWeekdays: "You can select multiple weekdays.",
    plannerFamilyBulkDeleteTitle: "Bulk Delete Events",
    plannerFamilyBulkDeleteWarning: "Events overlapping the selected date range will be targeted. You can review the number of events before deleting.",
    plannerFamilyDeleteFamilyLabel: "Family Members to Delete",
    plannerFamilyAllActiveMembers: "All Active Family Members",
    plannerFamilyEventTypeLabel: "Event Type",
    plannerFamilyBothEventTypes: "Single and Recurring Events",
    plannerFamilySingleEventsOnly: "Single Events Only",
    plannerFamilyRecurringEventsOnly: "Recurring Events Only",
    plannerFamilyBulkDeleteConfirmButton: "Review and Delete",
    plannerFamilyInvalidDateRange: "Please select a valid date range.",
    plannerFamilyBulkDeleteCount: "Targets: {events} single events / {occurrences} recurring occurrences",
    plannerFamilyInvalidDateRangeAlert: "Please select valid start and end dates.",
    plannerFamilyNoMatchingEvents: "No events match the selected conditions.",
    plannerFamilyBulkDeleteReview: "Please review the events to be deleted.",
    plannerFamilyTargetNone: "None",
    plannerFamilyPeriodLabel: "Period: ",
    plannerFamilySingleEventCount: "Single events: {count}",
    plannerFamilyRecurringOccurrenceCount: "Recurring occurrences: {count}",
    plannerFamilyBulkDeleteRecurringNote: "The recurring rules will remain. Only occurrences within the selected period will be skipped.",
    plannerFamilyBulkDeleteAskExecute: "Do you want to proceed?",
    plannerFamilyBulkDeleteComplete: "Bulk deletion completed.",
    plannerFamilyBulkDeleteSingleResult: "Single events deleted: {count}",
    plannerFamilyBulkDeleteRecurringResult: "Recurring occurrences skipped: {count}",
    plannerFamilyArchivedPastEvents: "Archived and Past Events",
    plannerFamilyEventAriaLabel: "{title}, {date}, {start} to {end}",
    plannerFamilyEventTooltip: "{title} {start} to {end}",

    /* =====================
       1日手帳：追加・共有・メモ
    ===================== */

    plannerAddMenuTitle: "＋ Add",
    plannerAddEvent: "📅 Event",
    plannerAddMemo: "📝 Note",
    plannerAddHandwriting: "✍️ Handwritten Note",
    plannerAddSticker: "🎨 Sticker",
    plannerAddPhoto: "📷 Photo",

    plannerStickerTitle: "🎨 My Stickers",
    plannerStickerEmpty: "No stickers have been registered.",
    plannerStickerRegisterImage: "＋ Register Image",
    plannerStickerSaveFailed: "Unable to register the sticker.",

    plannerShareImageTitle: "📤 Create Schedule Image",
    plannerShareIncludeFamily: "Would you like to include family schedules in the image?",
    plannerShareWithFamily: "👨‍👩‍👧 Include Family Schedules",
    plannerSharePersonalOnly: "🗓️ Personal Schedule Only",

    plannerPhotoAddTitle: "📷 Add Photo",
    plannerPhotoSelect: "📁 Select Photo",
    plannerPhotoCamera: "📷 Take Photo",
    plannerPhotoDateMissing: "Unable to determine the date for adding the photo.",
    plannerPhotoSaveFailed: "Unable to save the photo.",

    plannerNoteTextTitle: "📝 Free Note",
    plannerNoteDrawingTitle: "✍️ Handwritten Note",
    plannerNoteSelectEdit: "Select a note. Tap it again to edit.",
    plannerNoteResize: "Resize Note",
    plannerNoteRotate: "Rotate Note",
    plannerNoteDeleteConfirm: "Delete this note?",
    plannerNoteNotFound: "The note to edit could not be found.",
    plannerNoteRotateSaveFailed: "Unable to save the note rotation.",
    plannerNoteResizeSaveFailed: "Unable to save the note size.",
    plannerNoteSaveFailed: "Unable to save the note.",

    /* =====================
       1日手帳：共有・手書きツール
    ===================== */

    plannerShareModalMissing: "The sharing settings window could not be found.",
    plannerShareFamilyLaneRequired: "To include family schedules in the image, first show the family lanes in the Daily Planner, then tap Share again.",
    plannerSharePersonalLaneRequired: "To create an image of your personal schedule only, first hide the family lanes in the Daily Planner, then tap Share again.",

    plannerDrawingTimelineMissing: "Unable to display the timeline.",
    plannerDrawingDateMissing: "Unable to determine the date for handwriting.",

    plannerDrawingPen: "Pen",
    plannerDrawingEraser: "Eraser",
    plannerDrawingColor: "Color",
    plannerDrawingPenColor: "Pen Color",
    plannerDrawingLineWidth: "Line Width",
    plannerDrawingThin: "Thin",
    plannerDrawingMedium: "Medium",
    plannerDrawingThick: "Thick",
    plannerDrawingExtraThick: "Extra Thick",
    plannerDrawingUndo: "Undo",
    plannerDrawingRedo: "Redo",
    plannerDrawingClearAll: "Clear All",
    plannerDrawingClearConfirm: "Clear all drawn lines?",
    plannerDrawingExitConfirm: "Exit without saving?",
    plannerDrawingNoStrokes: "Please draw something before saving.",


    numberInputCancel: "Cancel",
    numberInputReset: "Reset",
    numberInputSave: "Save",


    /* =====================
       Other
    ===================== */

    externalBrowserFailed: "Could not open the external browser.\n\nPlease select 'Open in Browser' from the LINE menu."

};
