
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


    // dic-en.js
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
       Other
    ===================== */

    externalBrowserFailed: "Could not open the external browser.\n\nPlease select 'Open in Browser' from the LINE menu."

};
