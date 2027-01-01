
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
    home: "Home",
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
       Storage Status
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
    storageDataMoney: "Household and Fan Activity Finances",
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
    favoritePhotoAdd: "Add Photo",
    favoritePhotoDelete: "Delete Photo",
    favoritePhotoShare: "Share Photo",
    favoritePhotoSort: "Reorder Photos",

    /* =====================
       Daily Planner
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

    plannerContinueFromPrevious: "🔁 Continues from Previous Day",
    plannerContinueToNext: "🔁 Continues to the Following Day",
    plannerCrossesMidnight: "📅 Overnight Event",
    plannerEdit: "✏️ Edit",
    plannerDelete: "🗑️ Delete",
    plannerCancel: "✖️ Cancel",
    plannerNow: "● Now",

    /* =====================
       Planner Sharing Information
    ===================== */

    plannerShareSent: "📤 Shared",
    plannerShareRecipients: "👥 Shared With:",
    plannerShareDate: "🕒 Shared At:",
    plannerShareReceived: "📥 Shared Schedule Imported",
    plannerShareSender: "👤 Sender:",
    plannerShareReceivedDate: "🕒 Received At:",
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
    plannerFamilyAddEvent: "Add One-Time Event",
    plannerFamilyAddRule: "Add Recurring Schedule",
    plannerFamilyBackToSchedule: "Back to Schedule",

    plannerFamilyNoEvents: "No schedules have been registered.",
    plannerFamilyStart: "Start",
    plannerFamilyEnd: "End",
    plannerFamilySingle: "One-Time",
    plannerFamilyRecurring: "Recurring",
    plannerFamilyEdit: "Edit",
    plannerFamilyDelete: "Delete",
    plannerFamilyEventCounts: "Showing: {events}/20 one-time events · {rules}/10 recurring schedules",

    plannerFamilyEditEventTitle: "Edit One-Time Event",
    plannerFamilyStartDate: "Start Date",
    plannerFamilyStartTime: "Start Time",
    plannerFamilyEndDate: "End Date",
    plannerFamilyEndTime: "End Time",
    plannerFamilyEventTitleLabel: "Event Name (1–5 characters)",
    plannerFamilyExamplePiano: "e.g. Piano",
    plannerFamilyEnterValidStartEndDates: "Please enter valid start and end dates.",
    plannerFamilyEndDateAfterStart: "The end date must be on or after the start date.",
    plannerFamilyEnterValidTimes: "Please enter valid start and end times.",
    plannerFamilyEndAfterStart: "The end date and time must be after the start date and time.",
    plannerFamilyEventTitleLengthError: "Enter an event name of 1–5 characters.",
    plannerFamilyTimeOverlap: "Another event is already scheduled during that time.",
    plannerFamilyDeleteEventConfirm: "Delete \"{title}\"?",

    plannerFamilyEditRuleTitle: "Edit Recurring Schedule",
    plannerFamilyEffectiveFrom: "Apply Changes From",
    plannerFamilyRepeatEndDate: "Repeat Until",
    plannerFamilyRepeatWeekdays: "Repeat On",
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
    plannerFamilyStartDatePrefix: "Start Date: ",
    plannerFamilyEndDatePrefix: "End Date: ",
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
    plannerFamilyTurnDisplayOff: "Turn Display OFF",
    plannerFamilyTurnDisplayOn: "Turn Display ON",
    plannerFamilyArchiveHeading: "Archived ({count})",
    plannerFamilyNoArchivedMembers: "There are no archived members.",
    plannerFamilyArchiveDate: "Archived On: ",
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
    plannerFamilyBothEventTypes: "One-Time and Recurring Events",
    plannerFamilySingleEventsOnly: "One-Time Events Only",
    plannerFamilyRecurringEventsOnly: "Recurring Events Only",
    plannerFamilyBulkDeleteConfirmButton: "Review and Delete",
    plannerFamilyInvalidDateRange: "Please select a valid date range.",
    plannerFamilyBulkDeleteCount: "Targets: {events} one-time events / {occurrences} recurring occurrences",
    plannerFamilyInvalidDateRangeAlert: "Please select valid start and end dates.",
    plannerFamilyNoMatchingEvents: "No events match the selected conditions.",
    plannerFamilyBulkDeleteReview: "Please review the events to be deleted.",
    plannerFamilyTargetNone: "None",
    plannerFamilyPeriodLabel: "Period: ",
    plannerFamilySingleEventCount: "One-Time Events: {count}",
    plannerFamilyRecurringOccurrenceCount: "Recurring Occurrences: {count}",
    plannerFamilyBulkDeleteRecurringNote: "The recurring rules themselves will remain. Only occurrences within the selected period will be skipped.",
    plannerFamilyBulkDeleteAskExecute: "Do you want to proceed?",
    plannerFamilyBulkDeleteComplete: "Bulk deletion completed.",
    plannerFamilyBulkDeleteSingleResult: "One-time events deleted: {count}",
    plannerFamilyBulkDeleteRecurringResult: "Recurring occurrences skipped: {count}",
    plannerFamilyArchivedPastEvents: "Archived and Past Events",
    plannerFamilyEventAriaLabel: "{title}, {date}, {start} to {end}",
    plannerFamilyEventTooltip: "{title} {start} to {end}",

    /* =====================
       Daily Planner: Add / Share / Notes
    ===================== */

    plannerAddMenuTitle: "＋ Add Item",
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
       Daily Planner: Sharing / Drawing Tools
    ===================== */

    plannerShareModalMissing: "The sharing settings window could not be found.",
    plannerShareFamilyLaneRequired: "To include family schedules in the image, first show the family lanes in the Daily Planner, then tap Share again.",
    plannerSharePersonalLaneRequired: "To create an image of your personal schedule only, first hide the family lanes in the Daily Planner, then tap Share again.",

    plannerDrawingTimelineMissing: "Unable to display the timeline.",
    plannerDrawingDateMissing: "Unable to determine the date for handwriting.",

    plannerDrawingColor: "Color",
    plannerDrawingLineWidth: "Line Width",
    plannerDrawingMedium: "Medium",

    plannerDrawingClearAll: "Clear All",
    plannerDrawingClearConfirm: "Clear all drawn lines?",
    plannerDrawingExitConfirm: "Exit without saving?",
    plannerDrawingNoStrokes: "Please draw something before saving.",

    /* =====================
       Common Modals
    ===================== */

    numberInputTitle: "Enter a Number",
    commonConfirmCancel: "Cancel",
    commonConfirmOk: "Confirm",

    recurringDeleteTitle: "🔁 Delete Recurring Event",
    recurringDeleteOne: "Delete This Day Only",
    recurringDeleteAll: "Delete All Recurring Events",
    recurringDeleteCancel: "Cancel",

    plannerNoteTitle: "📝 Free Note",
    plannerNoteContent: "Note Content",
    plannerNoteFont: "Font",
    plannerNoteFontSans: "Sans Serif",
    plannerNoteFontSerif: "Serif",
    plannerNoteFontSystem: "System Default",
    plannerNoteFontRounded: "Rounded Gothic",
    plannerNoteFontMono: "Monospace",
    plannerNoteFontCursive: "Handwritten Style",
    plannerNoteFontFantasy: "Decorative Font",

    plannerNoteTextColor: "Text Color",
    plannerNoteBackgroundColor: "Background Color",
    plannerNoteBorderColor: "Border Color",

    plannerNoteColorBlack: "Black",
    plannerNoteColorPink: "Pink",
    plannerNoteColorBlue: "Blue",
    plannerNoteColorGreen: "Green",
    plannerNoteColorPurple: "Purple",
    plannerNoteColorOrange: "Orange",
    plannerNoteColorWhite: "White",
    plannerNoteColorBrown: "Brown",
    plannerNoteColorLightBlue: "Light Blue",
    plannerNoteColorIndigo: "Indigo",
    plannerNoteColorLime: "Lime Green",
    plannerNoteColorBlueGray: "Blue Gray",

    plannerNoteColorLightPink: "Light Pink",
    plannerNoteColorCream: "Cream",
    plannerNoteColorYellow: "Yellow",
    plannerNoteColorLightGreen: "Light Green",
    plannerNoteColorLightBlueBg: "Light Blue",
    plannerNoteColorLightPurple: "Light Purple",
    plannerNoteColorSakura: "Cherry Blossom Pink",
    plannerNoteColorSky: "Sky Blue",
    plannerNoteColorMint: "Mint",
    plannerNoteColorLavender: "Lavender",
    plannerNoteColorLightOrange: "Light Orange",

    plannerNoteBorderGray: "Gray",
    plannerNoteBorderDarkPink: "Dark Pink",
    plannerNoteBorderBrightBlue: "Bright Blue",

    plannerNoteBorderStyle: "Border Style",
    plannerNoteBorderSolid: "Solid",
    plannerNoteBorderDashed: "Dashed",
    plannerNoteBorderDotted: "Dotted",
    plannerNoteBorderThick: "Thick Border",
    plannerNoteBorderDouble: "Double Line",
    plannerNoteBorderWavy: "Wavy",
    plannerNoteBorderZigzag: "Zigzag",
    plannerNoteBorderCloud: "Cloud",

    plannerNotePreview: "Preview",
    plannerNotePreviewSample: "Note Preview ♡",

    plannerDrawingPenColor: "Pen Color",
    plannerDrawingPenWidth: "Pen Width",
    plannerDrawingThin: "Thin",
    plannerDrawingNormal: "Normal",
    plannerDrawingThick: "Thick",
    plannerDrawingExtraThick: "Extra Thick",
    plannerDrawingPen: "Pen",
    plannerDrawingEraser: "Eraser",
    plannerDrawingUndo: "Undo",
    plannerDrawingRedo: "Redo",
    plannerDrawingClear: "Clear All",
    plannerDrawingCanvas: "Handwritten Note Drawing Area",
    plannerDrawingHelp: "Draw freely using your finger or a stylus.",

    plannerNoteSave: "💾 Save",
    plannerNoteCancel: "Cancel",
    numberInputCancel: "Cancel",
    numberInputReset: "Reset",
    numberInputSave: "Save",

    /* =====================
       Calendar
    ===================== */

    calendarTitle: "📅Calendar",
    calendarChildren: "Children's Calendar",
    calendarHealth: "Health Management",
    calendarSports: "Sports Calendar",
    calendarShare: "Share",
    calendarImport: "Import",
    calendarToday: "Today",

    calendarSelectYearMonth: "📅 Select Year and Month",
    calendarYear: "Year",
    calendarMonth: "Month",
    calendarGoToMonth: "Go to This Month",
    calendarYearMonth: "{month} {year}",

        month1: "January",
    month2: "February",
    month3: "March",
    month4: "April",
    month5: "May",
    month6: "June",
    month7: "July",
    month8: "August",
    month9: "September",
    month10: "October",
    month11: "November",
    month12: "December",

    calendarAddEvent: "Add Event",
    calendarEditEvent: "Edit Event",
    calendarCopyEvent: "Copy Event",
    calendarDeleteEvent: "Delete Event",
    calendarClose: "Close",

    calendarSelectEventsToDelete: "Select Events to Delete",
    calendarDelete: "Delete",
    calendarCancel: "Cancel",
    calendarSelectEvent: "Select an Event",
    calendarSelectEventsToCopy: "Select Events to Copy",
    calendarCopy: "Copy",

    /* =====================
       Calendar: Event Sharing
    ===================== */

    calendarShareTitle: "📤 Share Events",
    calendarSharePeriod: "🗓 Sharing Period",
    calendarNext1Month: "Next Month",
    calendarNext3Months: "Next 3 Months",
    calendarNext6Months: "Next 6 Months",
    calendarNext1Year: "Next Year",
    calendarCustomPeriod: "Select a Date Range",
    calendarAllEvents: "All Events",
    calendarStartDate: "Start Date",
    calendarEndDate: "End Date",
    calendarSharePeriodHelp1: "Past events are generally not displayed,",
    calendarSharePeriodHelp2: "so you can mainly share upcoming events.",

    calendarShareCategory: "📂 Categories to Share",
    calendarAllCategories: "All Categories",
    calendarShareEvents: "📅 Events to Share",
    calendarSelectAll: "Select All",
    calendarNoShareEvents: "There are no events available to share.",

    eventShareEmpty: "There are no events available to share within the selected period.",
    calendarShareRecipients: "👥 Recipients",
    calendarRecipientsHelp: "Separate multiple recipients with commas (,). Japanese commas will also be automatically converted.",
    calendarRecipientsPlaceholder: "Enter recipients",

    calendarSender: "👤 Sender",
    calendarSenderPlaceholder: "Enter sender name",
    calendarSenderHelp: "This information will be recorded in the sharing history.",

    calendarShareDateTime: "🕒 Sharing Date and Time",
    calendarAutoInput: "Auto Fill",

    calendarShareSummary: "📋 Sharing Summary",
    calendarSelectEventsPrompt: "Please select events.",
    calendarExportAndShare: "Export and Share",


    calendarAboutSharing: "ℹ️ About Sharing",
    calendarSharingNote1: "Shared events include the recipients and sharing date and time.",
    calendarSharingNote2: "When the recipient imports the events, the sender and reception date and time are also recorded.",
    calendarSharingNote3: "You can share only events within a selected period, such as the next 3 months.",

    /* =====================
       Calendar: Event Import
    ===================== */

    calendarImportTitle: "📥 Import Events",
    calendarShareFile: "📂 Shared File",
    calendarSelectJsonFile: "Select JSON File",
    calendarImportFileHelp1: "Select the file shared from",
    calendarImportFileHelp2: "Oshi Activity Diary.",

    calendarShareInfo: "📋 Sharing Information",
    calendarEventsToImport: "📅 Events to Import",
    calendarImportSelectedEvents: "Import Selected Events",

    calendarAboutImport: "ℹ️ About Importing Events",
    calendarImportNote1: "Events that are already registered will be checked for duplicates automatically.",
    calendarImportNote2: "If the number of events exceeds your plan's limit, events will be imported up to that limit.",
    calendarImportNote3: "Events that could not be imported can be imported again from the same shared file after changing your plan.",

    /* =====================
       Calendar: JavaScript Messages
    ===================== */

    calendarImportPlanUnavailable: "Unable to verify your plan information.",
    calendarImportPremiumNotice: "🔒 <strong>Event importing is available only on paid plans.</strong><br>Available with Premium or higher.",
    calendarImportPlanAvailable: "You can import events with this plan.",
    calendarImportFileReadError: "Unable to read the shared file.\n\nPlease make sure it is a sharing file created by Oshi Activity Diary.",
    calendarImportReadError: "Unable to read the file.",
    calendarImportUnknown: "Unknown",
    calendarImportDefaultEvent: "Event",
    calendarImportDuplicateWarning: "⚠️ Already Registered",
    calendarImportCount: "Import {count} events",
    calendarImportNothingToImport: "There are no events to import.",
    calendarImportPremiumRequired: "🔒 Event importing is available with Premium or higher.",
    calendarImportSelectRequired: "Please select the events to import.",
    calendarImportAlreadyRegistered: "All selected events are already registered.",
    calendarImportLimitReached: "You have reached the event limit for the {plan} plan.\n\nCurrent number of events: {currentCount}\nLimit: {limit}",
    calendarImportPartialResult: "The limit was reached, so only {importedCount} of {originalSelectedCount} selected events could be imported.\n\nCurrent number of events: {currentCount}\nLimit: {limit}",
    calendarImportSuccess: "Successfully imported {count} events.",


eventShareSelectPrompt: "Please select events.",
eventDefaultTitle: "Event",
eventShareSummaryCount: "Sharing {count} event(s).",




    /* =====================
       Other
    ===================== */

    externalBrowserFailed: "Could not open the external browser.\n\nPlease select 'Open in Browser' from the LINE menu.",

};
