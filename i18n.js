
/* =====================================================
   推し活手帳
   多言語システム i18n.js
   対応言語：10言語
===================================================== */

(function(){

"use strict";

const STORAGE_KEY = "oshi_app_language";
const DEFAULT_LANGUAGE = "ja";

/* =====================================================
   言語一覧
===================================================== */

const LANGUAGES = {

    ja: "日本語",
    en: "English",
    ko: "한국어",
    "zh-CN": "简体中文",
    "zh-TW": "繁體中文",
    es: "Español",
    fr: "Français",
    de: "Deutsch",
    "pt-BR": "Português",
    th: "ไทย"

};

/* =====================================================
   翻訳辞書
===================================================== */

const TRANSLATIONS = {

    ja: {
        appTitle: "推し活日記",
        home: "ホーム",
        planner: "1日手帳",
        calendar: "カレンダー",
        oshi: "推し",
        money: "お金",
        menu: "メニュー",
        save: "保存",
        cancel: "キャンセル",
        close: "閉じる",
        edit: "編集",
        delete: "削除",
        add: "追加",
        settings: "設定",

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
        storageEstimateNote: "※容量はブラウザによる推定値です。個別の保存場所の上限は取得できない場合があります。"
    },

    en: {
        appTitle: "My Fandom Diary",
        home: "Home",
        planner: "Daily Planner",
        calendar: "Calendar",
        oshi: "Favorites",
        money: "Money",
        menu: "Menu",
        save: "Save",
        cancel: "Cancel",
        close: "Close",
        edit: "Edit",
        delete: "Delete",
        add: "Add",
        settings: "Settings",

        storageTitle: "Storage Status",
        storageChecking: "Checking storage information...",
        storageUnavailable: "Unavailable",
        storageSafe: "There is plenty of storage space available",
        storageWarning: "Storage space is running low",
        storageDanger: "Storage space may be insufficient",
        storageUnknown: "Unable to determine storage status",
        storageLocal: "localStorage",
        storageIndexedDB: "IndexedDB",
        storageDetails: "View details",
        storageNoData: "No saved data.",
        storageMainBreakdown: "Main data breakdown",
        storagePhotoVideo: "App photos and videos",
        storageSavedCount: "Saved items",
        storageEstimatedSize: "Estimated data size",
        storageRemaining: "Estimated remaining space",
        storageBrowserUsage: "Total browser storage usage",
        storageAction: "Items requiring attention",
        storageLastChecked: "Last checked",
        storageReadOnly: "This feature is read-only and does not modify or delete saved data.",

        storagePercentUsed: "Used",
        storageBrowserTotalUsage: "Total browser storage usage",
        storageUsageLabel: "Usage",
        storageMaxCapacityLabel: "Estimated maximum capacity",
        storageRemainingLabel: "Estimated remaining space",
        storageBrowserUnavailable: "Unable to retrieve browser storage information.",
        storageLocalMaxUnavailable: "The browser does not provide individual storage limits.",
        storageLocalDetails: "View localStorage details",
        storageIndexedEstimate: "Estimated total IndexedDB usage in the browser",
        storageMediaLabel: "App photos and videos",
        storageIndexedMaxUnavailable: "Individual storage limits may not be available.",
        storageIndexedDetails: "View IndexedDB details",
        storageActionDanger: "Browser storage may be insufficient. Consider organizing your saved data.",
        storageActionWarning: "Browser storage is running low. Check which saved data uses the most space.",
        storageActionSafe: "There is currently plenty of browser storage space available.",
        storageActionUnknown: "Unable to determine whether storage is insufficient. Check the usage of each storage location.",
        storageLastCheckedLabel: "Last checked",
        storageEstimateNote: "※ Storage values are estimates provided by the browser. Individual storage limits may not be available."
    },

    ko: {
        appTitle: "나의 덕질 다이어리",
        home: "홈",
        planner: "하루 다이어리",
        calendar: "캘린더",
        oshi: "최애",
        money: "가계부",
        menu: "메뉴",
        save: "저장",
        cancel: "취소",
        close: "닫기",
        edit: "수정",
        delete: "삭제",
        add: "추가",
        settings: "설정",

        storageTitle: "저장 용량 상태",
        storageChecking: "저장 용량 정보를 확인하는 중...",
        storageUnavailable: "가져올 수 없습니다",
        storageSafe: "저장 공간이 충분합니다",
        storageWarning: "저장 공간이 부족해지고 있습니다",
        storageDanger: "저장 공간이 부족할 수 있습니다",
        storageUnknown: "저장 용량 상태를 확인할 수 없습니다",
        storageLocal: "localStorage",
        storageIndexedDB: "IndexedDB",
        storageDetails: "세부 정보 보기",
        storageNoData: "저장된 데이터가 없습니다.",
        storageMainBreakdown: "주요 데이터 내역",
        storagePhotoVideo: "앱 사진 및 동영상 데이터",
        storageSavedCount: "저장 항목 수",
        storageEstimatedSize: "데이터 예상 크기",
        storageRemaining: "남은 용량 예상",
        storageBrowserUsage: "브라우저 전체 사용량",
        storageAction: "확인이 필요한 항목",
        storageLastChecked: "마지막 확인",
        storageReadOnly: "이 기능은 확인 전용이며 저장 데이터를 변경하거나 삭제하지 않습니다.",

        storagePercentUsed: "사용 중",
        storageBrowserTotalUsage: "브라우저 전체 저장 공간 사용량",
        storageUsageLabel: "사용량",
        storageMaxCapacityLabel: "최대 용량 예상",
        storageRemainingLabel: "남은 용량 예상",
        storageBrowserUnavailable: "브라우저 저장 공간 정보를 가져올 수 없습니다.",
        storageLocalMaxUnavailable: "브라우저에서 개별 저장 공간의 한도를 제공하지 않습니다.",
        storageLocalDetails: "localStorage 세부 정보 보기",
        storageIndexedEstimate: "브라우저 전체 IndexedDB 사용량 예상",
        storageMediaLabel: "앱 사진 및 동영상 데이터",
        storageIndexedMaxUnavailable: "개별 저장 공간의 한도를 확인할 수 없는 경우가 있습니다.",
        storageIndexedDetails: "IndexedDB 세부 정보 보기",
        storageActionDanger: "브라우저 저장 공간이 부족할 수 있습니다. 저장된 데이터를 정리해 주세요.",
        storageActionWarning: "브라우저 저장 공간이 부족해지고 있습니다. 용량을 많이 사용하는 데이터를 확인해 주세요.",
        storageActionSafe: "현재 브라우저 저장 공간은 충분합니다.",
        storageActionUnknown: "저장 공간 부족 여부를 판단할 수 없습니다. 각 저장 위치의 사용량을 확인해 주세요.",
        storageLastCheckedLabel: "마지막 확인",
        storageEstimateNote: "※ 용량은 브라우저가 추정한 값입니다. 개별 저장 공간의 한도는 확인하지 못할 수 있습니다."
    },

    "zh-CN": {
        appTitle: "追星日记",
        home: "首页",
        planner: "每日手账",
        calendar: "日历",
        oshi: "我的本命",
        money: "财务",
        menu: "菜单",
        save: "保存",
        cancel: "取消",
        close: "关闭",
        edit: "编辑",
        delete: "删除",
        add: "添加",
        settings: "设置",

        storageTitle: "存储空间状态",
        storageChecking: "正在检查存储信息...",
        storageUnavailable: "无法获取",
        storageSafe: "存储空间充足",
        storageWarning: "存储空间不足",
        storageDanger: "存储空间可能不足",
        storageUnknown: "无法判断存储空间状态",
        storageLocal: "localStorage",
        storageIndexedDB: "IndexedDB",
        storageDetails: "查看详细信息",
        storageNoData: "没有保存的数据。",
        storageMainBreakdown: "主要数据明细",
        storagePhotoVideo: "应用照片和视频数据",
        storageSavedCount: "保存数量",
        storageEstimatedSize: "数据估算大小",
        storageRemaining: "预计剩余空间",
        storageBrowserUsage: "浏览器总使用量",
        storageAction: "需要处理的项目",
        storageLastChecked: "最后检查时间",
        storageReadOnly: "此功能仅用于查看，不会修改或删除保存的数据。",

        storagePercentUsed: "已使用",
        storageBrowserTotalUsage: "浏览器总存储使用量",
        storageUsageLabel: "使用量",
        storageMaxCapacityLabel: "预计最大容量",
        storageRemainingLabel: "预计剩余空间",
        storageBrowserUnavailable: "无法获取浏览器存储空间信息。",
        storageLocalMaxUnavailable: "浏览器无法提供各个存储位置的容量上限。",
        storageLocalDetails: "查看 localStorage 详细信息",
        storageIndexedEstimate: "浏览器整体 IndexedDB 使用量估算",
        storageMediaLabel: "应用照片和视频数据",
        storageIndexedMaxUnavailable: "可能无法获取各个存储位置的容量上限。",
        storageIndexedDetails: "查看 IndexedDB 详细信息",
        storageActionDanger: "浏览器存储空间可能不足。建议整理已保存的数据。",
        storageActionWarning: "浏览器存储空间正在减少。请检查占用空间较大的数据。",
        storageActionSafe: "目前浏览器存储空间充足。",
        storageActionUnknown: "无法判断存储空间是否不足。请检查各个存储位置的使用量。",
        storageLastCheckedLabel: "最后检查",
        storageEstimateNote: "※ 容量为浏览器估算值。可能无法获取各个存储位置的容量上限。"
    },

    "zh-TW": {
        appTitle: "追星日記",
        home: "首頁",
        planner: "每日手帳",
        calendar: "行事曆",
        oshi: "我的本命",
        money: "財務",
        menu: "選單",
        save: "儲存",
        cancel: "取消",
        close: "關閉",
        edit: "編輯",
        delete: "刪除",
        add: "新增",
        settings: "設定",

        storageTitle: "儲存空間狀態",
        storageChecking: "正在檢查儲存資訊...",
        storageUnavailable: "無法取得",
        storageSafe: "儲存空間充足",
        storageWarning: "儲存空間逐漸不足",
        storageDanger: "儲存空間可能不足",
        storageUnknown: "無法判斷儲存空間狀態",
        storageLocal: "localStorage",
        storageIndexedDB: "IndexedDB",
        storageDetails: "查看詳細資訊",
        storageNoData: "沒有儲存的資料。",
        storageMainBreakdown: "主要資料明細",
        storagePhotoVideo: "應用程式照片與影片資料",
        storageSavedCount: "儲存筆數",
        storageEstimatedSize: "資料預估大小",
        storageRemaining: "預估剩餘空間",
        storageBrowserUsage: "瀏覽器總使用量",
        storageAction: "需要處理的項目",
        storageLastChecked: "最後檢查時間",
        storageReadOnly: "此功能僅供查看，不會修改或刪除儲存資料。",

        storagePercentUsed: "已使用",
        storageBrowserTotalUsage: "瀏覽器總儲存空間使用量",
        storageUsageLabel: "使用量",
        storageMaxCapacityLabel: "預估最大容量",
        storageRemainingLabel: "預估剩餘空間",
        storageBrowserUnavailable: "無法取得瀏覽器儲存空間資訊。",
        storageLocalMaxUnavailable: "瀏覽器無法提供個別儲存位置的容量上限。",
        storageLocalDetails: "查看 localStorage 詳細資訊",
        storageIndexedEstimate: "瀏覽器整體 IndexedDB 使用量估算",
        storageMediaLabel: "應用程式照片與影片資料",
        storageIndexedMaxUnavailable: "可能無法取得個別儲存位置的容量上限。",
        storageIndexedDetails: "查看 IndexedDB 詳細資訊",
        storageActionDanger: "瀏覽器儲存空間可能不足。建議整理已儲存的資料。",
        storageActionWarning: "瀏覽器儲存空間逐漸不足。請檢查佔用空間較大的資料。",
        storageActionSafe: "目前瀏覽器儲存空間充足。",
        storageActionUnknown: "無法判斷儲存空間是否不足。請檢查各個儲存位置的使用量。",
        storageLastCheckedLabel: "最後確認",
        storageEstimateNote: "※ 容量為瀏覽器估算值。可能無法取得個別儲存位置的容量上限。"
    },

    es: {
        appTitle: "Mi diario de fans",
        home: "Inicio",
        planner: "Agenda diaria",
        calendar: "Calendario",
        oshi: "Favoritos",
        money: "Dinero",
        menu: "Menú",
        save: "Guardar",
        cancel: "Cancelar",
        close: "Cerrar",
        edit: "Editar",
        delete: "Eliminar",
        add: "Añadir",
        settings: "Configuración",

        storageTitle: "Estado del almacenamiento",
        storageChecking: "Comprobando la información de almacenamiento...",
        storageUnavailable: "No disponible",
        storageSafe: "Hay suficiente espacio de almacenamiento",
        storageWarning: "Queda poco espacio de almacenamiento",
        storageDanger: "El espacio de almacenamiento puede ser insuficiente",
        storageUnknown: "No se puede determinar el estado del almacenamiento",
        storageLocal: "localStorage",
        storageIndexedDB: "IndexedDB",
        storageDetails: "Ver detalles",
        storageNoData: "No hay datos guardados.",
        storageMainBreakdown: "Desglose de los datos principales",
        storagePhotoVideo: "Fotos y vídeos de la aplicación",
        storageSavedCount: "Elementos guardados",
        storageEstimatedSize: "Tamaño estimado de los datos",
        storageRemaining: "Espacio restante estimado",
        storageBrowserUsage: "Uso total del almacenamiento del navegador",
        storageAction: "Elementos que requieren atención",
        storageLastChecked: "Última comprobación",
        storageReadOnly: "Esta función es solo de consulta y no modifica ni elimina los datos guardados.",

        storagePercentUsed: "utilizado",
        storageBrowserTotalUsage: "Uso total del almacenamiento del navegador",
        storageUsageLabel: "Uso",
        storageMaxCapacityLabel: "Capacidad máxima estimada",
        storageRemainingLabel: "Espacio restante estimado",
        storageBrowserUnavailable: "No se pudo obtener la información de almacenamiento del navegador.",
        storageLocalMaxUnavailable: "El navegador no proporciona límites individuales de almacenamiento.",
        storageLocalDetails: "Ver detalles de localStorage",
        storageIndexedEstimate: "Uso total estimado de IndexedDB en el navegador",
        storageMediaLabel: "Fotos y vídeos de la aplicación",
        storageIndexedMaxUnavailable: "Es posible que no se puedan obtener los límites individuales.",
        storageIndexedDetails: "Ver detalles de IndexedDB",
        storageActionDanger: "El almacenamiento del navegador puede ser insuficiente. Considera organizar los datos guardados.",
        storageActionWarning: "Queda poco espacio en el navegador. Comprueba qué datos ocupan más espacio.",
        storageActionSafe: "Actualmente hay suficiente espacio de almacenamiento en el navegador.",
        storageActionUnknown: "No se puede determinar si falta espacio. Comprueba el uso de cada ubicación de almacenamiento.",
        storageLastCheckedLabel: "Última comprobación",
        storageEstimateNote: "※ Los valores son estimaciones del navegador. Es posible que no se puedan obtener los límites individuales."
    },

    fr: {
        appTitle: "Mon journal de fan",
        home: "Accueil",
        planner: "Agenda quotidien",
        calendar: "Calendrier",
        oshi: "Favoris",
        money: "Budget",
        menu: "Menu",
        save: "Enregistrer",
        cancel: "Annuler",
        close: "Fermer",
        edit: "Modifier",
        delete: "Supprimer",
        add: "Ajouter",
        settings: "Paramètres",

        storageTitle: "État du stockage",
        storageChecking: "Vérification des informations de stockage...",
        storageUnavailable: "Indisponible",
        storageSafe: "L'espace de stockage est suffisant",
        storageWarning: "L'espace de stockage commence à manquer",
        storageDanger: "L'espace de stockage pourrait être insuffisant",
        storageUnknown: "Impossible de déterminer l'état du stockage",
        storageLocal: "localStorage",
        storageIndexedDB: "IndexedDB",
        storageDetails: "Voir les détails",
        storageNoData: "Aucune donnée enregistrée.",
        storageMainBreakdown: "Détail des données principales",
        storagePhotoVideo: "Photos et vidéos de l'application",
        storageSavedCount: "Éléments enregistrés",
        storageEstimatedSize: "Taille estimée des données",
        storageRemaining: "Espace restant estimé",
        storageBrowserUsage: "Utilisation totale du stockage du navigateur",
        storageAction: "Éléments nécessitant une attention",
        storageLastChecked: "Dernière vérification",
        storageReadOnly: "Cette fonction est en lecture seule et ne modifie ni ne supprime les données enregistrées.",

        storagePercentUsed: "utilisé",
        storageBrowserTotalUsage: "Utilisation totale du stockage du navigateur",
        storageUsageLabel: "Utilisation",
        storageMaxCapacityLabel: "Capacité maximale estimée",
        storageRemainingLabel: "Espace restant estimé",
        storageBrowserUnavailable: "Impossible d'obtenir les informations de stockage du navigateur.",
        storageLocalMaxUnavailable: "Le navigateur ne fournit pas les limites individuelles de stockage.",
        storageLocalDetails: "Voir les détails de localStorage",
        storageIndexedEstimate: "Utilisation totale estimée d'IndexedDB dans le navigateur",
        storageMediaLabel: "Photos et vidéos de l'application",
        storageIndexedMaxUnavailable: "Les limites individuelles de stockage peuvent être indisponibles.",
        storageIndexedDetails: "Voir les détails d'IndexedDB",
        storageActionDanger: "L'espace de stockage du navigateur pourrait être insuffisant. Pensez à organiser les données enregistrées.",
        storageActionWarning: "L'espace de stockage du navigateur diminue. Vérifiez les données qui occupent le plus d'espace.",
        storageActionSafe: "L'espace de stockage du navigateur est actuellement suffisant.",
        storageActionUnknown: "Impossible de déterminer si l'espace est insuffisant. Vérifiez l'utilisation de chaque emplacement de stockage.",
        storageLastCheckedLabel: "Dernière vérification",
        storageEstimateNote: "※ Les capacités sont estimées par le navigateur. Les limites individuelles peuvent être indisponibles."
    },

    de: {
        appTitle: "Mein Fan-Tagebuch",
        home: "Startseite",
        planner: "Tagesplaner",
        calendar: "Kalender",
        oshi: "Favoriten",
        money: "Finanzen",
        menu: "Menü",
        save: "Speichern",
        cancel: "Abbrechen",
        close: "Schließen",
        edit: "Bearbeiten",
        delete: "Löschen",
        add: "Hinzufügen",
        settings: "Einstellungen",

        storageTitle: "Speicherstatus",
        storageChecking: "Speicherinformationen werden überprüft...",
        storageUnavailable: "Nicht verfügbar",
        storageSafe: "Es ist ausreichend Speicherplatz vorhanden",
        storageWarning: "Der Speicherplatz wird knapp",
        storageDanger: "Der Speicherplatz könnte nicht ausreichen",
        storageUnknown: "Der Speicherstatus kann nicht bestimmt werden",
        storageLocal: "localStorage",
        storageIndexedDB: "IndexedDB",
        storageDetails: "Details anzeigen",
        storageNoData: "Keine gespeicherten Daten.",
        storageMainBreakdown: "Übersicht der Hauptdaten",
        storagePhotoVideo: "App-Fotos und Videos",
        storageSavedCount: "Gespeicherte Elemente",
        storageEstimatedSize: "Geschätzte Datengröße",
        storageRemaining: "Geschätzter verbleibender Speicherplatz",
        storageBrowserUsage: "Gesamte Speichernutzung des Browsers",
        storageAction: "Elemente mit Handlungsbedarf",
        storageLastChecked: "Zuletzt überprüft",
        storageReadOnly: "Diese Funktion dient nur zur Anzeige und ändert oder löscht keine gespeicherten Daten.",

        storagePercentUsed: "genutzt",
        storageBrowserTotalUsage: "Gesamte Speichernutzung des Browsers",
        storageUsageLabel: "Nutzung",
        storageMaxCapacityLabel: "Geschätzte maximale Kapazität",
        storageRemainingLabel: "Geschätzter verbleibender Speicherplatz",
        storageBrowserUnavailable: "Browser-Speicherinformationen konnten nicht abgerufen werden.",
        storageLocalMaxUnavailable: "Der Browser stellt keine individuellen Speicherlimits bereit.",
        storageLocalDetails: "localStorage-Details anzeigen",
        storageIndexedEstimate: "Geschätzte gesamte IndexedDB-Nutzung im Browser",
        storageMediaLabel: "App-Fotos und Videos",
        storageIndexedMaxUnavailable: "Individuelle Speicherlimits sind möglicherweise nicht verfügbar.",
        storageIndexedDetails: "IndexedDB-Details anzeigen",
        storageActionDanger: "Der Browserspeicher könnte nicht ausreichen. Organisiere gegebenenfalls deine gespeicherten Daten.",
        storageActionWarning: "Der Browserspeicher wird knapp. Prüfe, welche Daten besonders viel Speicherplatz belegen.",
        storageActionSafe: "Der Browserspeicher ist derzeit ausreichend.",
        storageActionUnknown: "Der verfügbare Speicherplatz kann nicht beurteilt werden. Prüfe die Nutzung der einzelnen Speicherorte.",
        storageLastCheckedLabel: "Zuletzt überprüft",
        storageEstimateNote: "※ Die Speicherwerte sind Schätzungen des Browsers. Individuelle Speicherlimits sind möglicherweise nicht verfügbar."
    },

    "pt-BR": {
        appTitle: "Meu diário de fã",
        home: "Início",
        planner: "Agenda diária",
        calendar: "Calendário",
        oshi: "Favoritos",
        money: "Finanças",
        menu: "Menu",
        save: "Salvar",
        cancel: "Cancelar",
        close: "Fechar",
        edit: "Editar",
        delete: "Excluir",
        add: "Adicionar",
        settings: "Configurações",

        storageTitle: "Status do armazenamento",
        storageChecking: "Verificando informações de armazenamento...",
        storageUnavailable: "Indisponível",
        storageSafe: "Há espaço de armazenamento suficiente",
        storageWarning: "O espaço de armazenamento está ficando limitado",
        storageDanger: "O espaço de armazenamento pode ser insuficiente",
        storageUnknown: "Não foi possível determinar o status do armazenamento",
        storageLocal: "localStorage",
        storageIndexedDB: "IndexedDB",
        storageDetails: "Ver detalhes",
        storageNoData: "Não há dados salvos.",
        storageMainBreakdown: "Detalhamento dos dados principais",
        storagePhotoVideo: "Fotos e vídeos do aplicativo",
        storageSavedCount: "Itens salvos",
        storageEstimatedSize: "Tamanho estimado dos dados",
        storageRemaining: "Espaço restante estimado",
        storageBrowserUsage: "Uso total do armazenamento do navegador",
        storageAction: "Itens que precisam de atenção",
        storageLastChecked: "Última verificação",
        storageReadOnly: "Este recurso é somente para consulta e não modifica nem exclui os dados salvos.",

        storagePercentUsed: "utilizado",
        storageBrowserTotalUsage: "Uso total do armazenamento do navegador",
        storageUsageLabel: "Uso",
        storageMaxCapacityLabel: "Capacidade máxima estimada",
        storageRemainingLabel: "Espaço restante estimado",
        storageBrowserUnavailable: "Não foi possível obter as informações de armazenamento do navegador.",
        storageLocalMaxUnavailable: "O navegador não fornece limites individuais de armazenamento.",
        storageLocalDetails: "Ver detalhes do localStorage",
        storageIndexedEstimate: "Uso total estimado do IndexedDB no navegador",
        storageMediaLabel: "Fotos e vídeos do aplicativo",
        storageIndexedMaxUnavailable: "Os limites individuais de armazenamento podem não estar disponíveis.",
        storageIndexedDetails: "Ver detalhes do IndexedDB",
        storageActionDanger: "O armazenamento do navegador pode ser insuficiente. Considere organizar os dados salvos.",
        storageActionWarning: "O espaço de armazenamento do navegador está diminuindo. Verifique quais dados ocupam mais espaço.",
        storageActionSafe: "Atualmente há espaço de armazenamento suficiente no navegador.",
        storageActionUnknown: "Não foi possível determinar se o espaço é insuficiente. Verifique o uso de cada local de armazenamento.",
        storageLastCheckedLabel: "Última verificação",
        storageEstimateNote: "※ Os valores são estimativas do navegador. Os limites individuais podem não estar disponíveis."
    },

    th: {
        appTitle: "ไดอารี่แฟนคลับ",
        home: "หน้าหลัก",
        planner: "แพลนเนอร์รายวัน",
        calendar: "ปฏิทิน",
        oshi: "คนโปรด",
        money: "การเงิน",
        menu: "เมนู",
        save: "บันทึก",
        cancel: "ยกเลิก",
        close: "ปิด",
        edit: "แก้ไข",
        delete: "ลบ",
        add: "เพิ่ม",
        settings: "ตั้งค่า",

        storageTitle: "สถานะพื้นที่จัดเก็บข้อมูล",
        storageChecking: "กำลังตรวจสอบข้อมูลพื้นที่จัดเก็บ...",
        storageUnavailable: "ไม่สามารถเรียกดูได้",
        storageSafe: "มีพื้นที่จัดเก็บข้อมูลเพียงพอ",
        storageWarning: "พื้นที่จัดเก็บข้อมูลใกล้เต็ม",
        storageDanger: "พื้นที่จัดเก็บข้อมูลอาจไม่เพียงพอ",
        storageUnknown: "ไม่สามารถตรวจสอบสถานะพื้นที่จัดเก็บได้",
        storageLocal: "localStorage",
        storageIndexedDB: "IndexedDB",
        storageDetails: "ดูรายละเอียด",
        storageNoData: "ไม่มีข้อมูลที่บันทึกไว้",
        storageMainBreakdown: "รายละเอียดข้อมูลหลัก",
        storagePhotoVideo: "ข้อมูลรูปภาพและวิดีโอของแอป",
        storageSavedCount: "จำนวนรายการที่บันทึก",
        storageEstimatedSize: "ขนาดข้อมูลโดยประมาณ",
        storageRemaining: "พื้นที่คงเหลือโดยประมาณ",
        storageBrowserUsage: "การใช้งานพื้นที่จัดเก็บทั้งหมดของเบราว์เซอร์",
        storageAction: "รายการที่ต้องตรวจสอบ",
        storageLastChecked: "ตรวจสอบล่าสุด",
        storageReadOnly: "ฟังก์ชันนี้ใช้สำหรับตรวจสอบเท่านั้น และจะไม่แก้ไขหรือลบข้อมูลที่บันทึกไว้",

        storagePercentUsed: "ใช้งานแล้ว",
        storageBrowserTotalUsage: "การใช้พื้นที่จัดเก็บทั้งหมดของเบราว์เซอร์",
        storageUsageLabel: "การใช้งาน",
        storageMaxCapacityLabel: "ความจุสูงสุดโดยประมาณ",
        storageRemainingLabel: "พื้นที่คงเหลือโดยประมาณ",
        storageBrowserUnavailable: "ไม่สามารถเรียกดูข้อมูลพื้นที่จัดเก็บของเบราว์เซอร์ได้",
        storageLocalMaxUnavailable: "เบราว์เซอร์ไม่สามารถระบุขีดจำกัดพื้นที่จัดเก็บแต่ละส่วนได้",
        storageLocalDetails: "ดูรายละเอียด localStorage",
        storageIndexedEstimate: "ปริมาณการใช้งาน IndexedDB ทั้งหมดของเบราว์เซอร์โดยประมาณ",
        storageMediaLabel: "ข้อมูลรูปภาพและวิดีโอของแอป",
        storageIndexedMaxUnavailable: "อาจไม่สามารถเรียกดูขีดจำกัดพื้นที่จัดเก็บแต่ละส่วนได้",
        storageIndexedDetails: "ดูรายละเอียด IndexedDB",
        storageActionDanger: "พื้นที่จัดเก็บของเบราว์เซอร์อาจไม่เพียงพอ โปรดพิจารณาจัดระเบียบข้อมูลที่บันทึกไว้",
        storageActionWarning: "พื้นที่จัดเก็บของเบราว์เซอร์ใกล้เต็ม โปรดตรวจสอบข้อมูลที่ใช้พื้นที่มาก",
        storageActionSafe: "ขณะนี้มีพื้นที่จัดเก็บของเบราว์เซอร์เพียงพอ",
        storageActionUnknown: "ไม่สามารถประเมินได้ว่าพื้นที่จัดเก็บไม่เพียงพอหรือไม่ โปรดตรวจสอบการใช้งานของแต่ละตำแหน่งจัดเก็บ",
        storageLastCheckedLabel: "ตรวจสอบล่าสุด",
        storageEstimateNote: "※ ข้อมูลพื้นที่จัดเก็บเป็นค่าประมาณจากเบราว์เซอร์ อาจไม่สามารถระบุขีดจำกัดของแต่ละส่วนได้"
    }

};




const homeTranslations = {
    ja: {
        noMatchingEvents: "該当する予定はありません",
        noFavoritePhotos: "⭐ お気に入り写真はありません",
        noUpcomingEvents: "予定はありません",
        countdownDays: "あと {days}日",
        countdownHours: "あと {hours}時間 {minutes}分",
        countdownUntil: "{date}まで"
    },
    en: {
        noMatchingEvents: "No matching events",
        noFavoritePhotos: "⭐ No favorite photos",
        noUpcomingEvents: "No upcoming events",
        countdownDays: "{days} days left",
        countdownHours: "{hours} hours {minutes} minutes left",
        countdownUntil: "Until {date}"
    },
    ko: {
        noMatchingEvents: "해당하는 일정이 없습니다",
        noFavoritePhotos: "⭐ 즐겨찾는 사진이 없습니다",
        noUpcomingEvents: "예정된 일정이 없습니다",
        countdownDays: "{days}일 남음",
        countdownHours: "{hours}시간 {minutes}분 남음",
        countdownUntil: "{date}까지"
    },
    "zh-CN": {
        noMatchingEvents: "没有符合条件的日程",
        noFavoritePhotos: "⭐ 没有收藏的照片",
        noUpcomingEvents: "没有即将到来的日程",
        countdownDays: "还有{days}天",
        countdownHours: "还有{hours}小时{minutes}分钟",
        countdownUntil: "截止至{date}"
    },
    "zh-TW": {
        noMatchingEvents: "沒有符合條件的行程",
        noFavoritePhotos: "⭐ 沒有收藏的照片",
        noUpcomingEvents: "沒有即將到來的行程",
        countdownDays: "還有{days}天",
        countdownHours: "還有{hours}小時{minutes}分鐘",
        countdownUntil: "直到{date}"
    },
    es: {
        noMatchingEvents: "No hay eventos coincidentes",
        noFavoritePhotos: "⭐ No hay fotos favoritas",
        noUpcomingEvents: "No hay próximos eventos",
        countdownDays: "Faltan {days} días",
        countdownHours: "Faltan {hours} horas y {minutes} minutos",
        countdownUntil: "Hasta {date}"
    },
    fr: {
        noMatchingEvents: "Aucun événement correspondant",
        noFavoritePhotos: "⭐ Aucune photo favorite",
        noUpcomingEvents: "Aucun événement à venir",
        countdownDays: "Dans {days} jours",
        countdownHours: "Dans {hours} heures et {minutes} minutes",
        countdownUntil: "Jusqu'au {date}"
    },
    de: {
        noMatchingEvents: "Keine passenden Termine",
        noFavoritePhotos: "⭐ Keine Lieblingsfotos",
        noUpcomingEvents: "Keine bevorstehenden Termine",
        countdownDays: "Noch {days} Tage",
        countdownHours: "Noch {hours} Stunden und {minutes} Minuten",
        countdownUntil: "Bis {date}"
    },
    "pt-BR": {
        noMatchingEvents: "Nenhum evento correspondente",
        noFavoritePhotos: "⭐ Nenhuma foto favorita",
        noUpcomingEvents: "Nenhum evento próximo",
        countdownDays: "Faltam {days} dias",
        countdownHours: "Faltam {hours} horas e {minutes} minutos",
        countdownUntil: "Até {date}"
    },
    th: {
        noMatchingEvents: "ไม่มีกำหนดการที่ตรงกัน",
        noFavoritePhotos: "⭐ ไม่มีรูปภาพโปรด",
        noUpcomingEvents: "ไม่มีกำหนดการที่กำลังจะมาถึง",
        countdownDays: "อีก {days} วัน",
        countdownHours: "อีก {hours} ชั่วโมง {minutes} นาที",
        countdownUntil: "ถึง {date}"
    }
};

Object.keys(homeTranslations).forEach(language => {

    const dictionary =
        window.OSHI_DICTIONARIES[language];

    if(!dictionary){
        return;
    }

    Object.assign(
        dictionary,
        homeTranslations[language]
    );

});



/* =====================================================
   保存容量画面・追加翻訳
===================================================== */

const STORAGE_CAPACITY_TRANSLATIONS = {

    ja: {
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
        storageMainBreakdown: "メインデータの内訳",
        storageMainDataDescription: "メインデータ内の保存情報",
        storageMediaDatabaseDescription: "写真・動画などのメディア保存用データベース",
        storageSavedCount: "保存件数",
        storageEstimatedSize: "データの推定サイズ",
        storageIndexedStoreDescription: "IndexedDBの保存領域",
        storageEstimateDisclaimer: "※データベース内の値から算出した推定サイズです。ブラウザが管理する実際の使用量とは異なる場合があります。",
        storageDatabaseListUnavailable: "このブラウザではデータベース一覧を取得できません。",
        storageDatabaseNotFound: "写真・動画用データベースが見つかりません。",
        storageDatabaseDetailsUnavailable: "IndexedDBの詳細を取得できませんでした。"
    },

    en: {
        storageKeyMain: "Main app data",
        storageKeyChildren: "Family and children data",
        storageKeyChildrenSelected: "Selected family information",
        storageKeyAnniversary: "Anniversary color history",
        storageKeyNotification: "Notification history",
        storageKeyFavoriteMovie: "Favorite video sort order",
        storageKeyCalendarMovie: "Calendar video sort order",
        storageKeyFavoritePhoto: "Favorite photo sort order",
        storageKeyCalendarPhoto: "Calendar photo sort order",
        storageKeyTheme: "Background theme",
        storageKeyLastPage: "Last opened page",
        storageKeyLastPlannerDate: "Last opened planner date",
        storageItemDescription: "Saved information used by the app",
        storageDataEvents: "Events and schedules",
        storageDataOshis: "Favorites",
        storageDataOshiDetails: "Favorite details",
        storageDataMoney: "Household and fan activity finances",
        storageDataSettings: "App settings",
        storageDataFamilySchedule: "Family schedule",
        storageDataCategories: "Event categories",
        storageDataTemplates: "Packing templates",
        storageDataAnniversaries: "Anniversaries and birthdays",
        storageDataHealth: "Health data",
        storageDataSports: "Sports data",
        storageDataGames: "Match data",
        storageDataChildren: "Family and children data",
        storageNoSavedData: "No saved data.",
        storageMainBreakdown: "Main data breakdown",
        storageMainDataDescription: "Data saved within the main app data",
        storageMediaDatabaseDescription: "Database for photos, videos, and other media",
        storageSavedCount: "Items saved",
        storageEstimatedSize: "Estimated data size",
        storageIndexedStoreDescription: "IndexedDB storage",
        storageEstimateDisclaimer: "This is an estimated size based on database contents. It may differ from the actual usage reported by the browser.",
        storageDatabaseListUnavailable: "This browser cannot retrieve the database list.",
        storageDatabaseNotFound: "The photo and video database was not found.",
        storageDatabaseDetailsUnavailable: "Could not retrieve IndexedDB details."
    },

    ko: {
        storageKeyMain: "앱 주요 데이터",
        storageKeyChildren: "가족 및 자녀 데이터",
        storageKeyChildrenSelected: "선택된 가족 정보",
        storageKeyAnniversary: "기념일 색상 기록",
        storageKeyNotification: "알림 기록",
        storageKeyFavoriteMovie: "즐겨찾는 동영상 정렬 순서",
        storageKeyCalendarMovie: "캘린더 동영상 정렬 순서",
        storageKeyFavoritePhoto: "즐겨찾는 사진 정렬 순서",
        storageKeyCalendarPhoto: "캘린더 사진 정렬 순서",
        storageKeyTheme: "배경 테마",
        storageKeyLastPage: "마지막으로 연 페이지",
        storageKeyLastPlannerDate: "마지막으로 연 다이어리 날짜",
        storageItemDescription: "앱 기능과 표시에 사용되는 저장 정보",
        storageDataEvents: "일정 및 스케줄",
        storageDataOshis: "최애 정보",
        storageDataOshiDetails: "최애 상세 정보",
        storageDataMoney: "가계 및 팬 활동 비용",
        storageDataSettings: "앱 설정",
        storageDataFamilySchedule: "가족 일정",
        storageDataCategories: "일정 카테고리",
        storageDataTemplates: "준비물 템플릿",
        storageDataAnniversaries: "기념일 및 생일",
        storageDataHealth: "건강 관련 데이터",
        storageDataSports: "스포츠 관련 데이터",
        storageDataGames: "경기 관련 데이터",
        storageDataChildren: "가족 및 자녀 데이터",
        storageNoSavedData: "저장된 데이터가 없습니다.",
        storageMainBreakdown: "주요 데이터 내역",
        storageMainDataDescription: "주요 앱 데이터에 저장된 정보",
        storageMediaDatabaseDescription: "사진, 동영상 등 미디어 저장용 데이터베이스",
        storageSavedCount: "저장 개수",
        storageEstimatedSize: "데이터 예상 크기",
        storageIndexedStoreDescription: "IndexedDB 저장 영역",
        storageEstimateDisclaimer: "데이터베이스 내용을 바탕으로 계산한 예상 크기입니다. 브라우저가 관리하는 실제 사용량과 다를 수 있습니다.",
        storageDatabaseListUnavailable: "이 브라우저에서는 데이터베이스 목록을 가져올 수 없습니다.",
        storageDatabaseNotFound: "사진 및 동영상 데이터베이스를 찾을 수 없습니다.",
        storageDatabaseDetailsUnavailable: "IndexedDB 세부 정보를 가져오지 못했습니다."
    },

    "zh-CN": {
        storageKeyMain: "应用主要数据",
        storageKeyChildren: "家庭和儿童相关数据",
        storageKeyChildrenSelected: "当前选中的家庭信息",
        storageKeyAnniversary: "纪念日颜色记录",
        storageKeyNotification: "通知记录",
        storageKeyFavoriteMovie: "收藏视频排序",
        storageKeyCalendarMovie: "日历视频排序",
        storageKeyFavoritePhoto: "收藏照片排序",
        storageKeyCalendarPhoto: "日历照片排序",
        storageKeyTheme: "背景主题",
        storageKeyLastPage: "上次打开的页面",
        storageKeyLastPlannerDate: "上次打开的手账日期",
        storageItemDescription: "应用功能和显示所使用的保存信息",
        storageDataEvents: "日程安排",
        storageDataOshis: "喜爱对象信息",
        storageDataOshiDetails: "喜爱对象详细信息",
        storageDataMoney: "家庭及应援活动收支",
        storageDataSettings: "应用设置",
        storageDataFamilySchedule: "家庭日程",
        storageDataCategories: "日程分类",
        storageDataTemplates: "物品清单模板",
        storageDataAnniversaries: "纪念日和生日",
        storageDataHealth: "健康相关数据",
        storageDataSports: "体育相关数据",
        storageDataGames: "比赛相关数据",
        storageDataChildren: "家庭和儿童相关数据",
        storageNoSavedData: "没有保存的数据。",
        storageMainBreakdown: "主要数据明细",
        storageMainDataDescription: "应用主要数据中的保存信息",
        storageMediaDatabaseDescription: "用于保存照片、视频等媒体的数据库",
        storageSavedCount: "保存数量",
        storageEstimatedSize: "数据估算大小",
        storageIndexedStoreDescription: "IndexedDB 存储区域",
        storageEstimateDisclaimer: "※根据数据库内容估算的大小，可能与浏览器管理的实际使用量不同。",
        storageDatabaseListUnavailable: "此浏览器无法获取数据库列表。",
        storageDatabaseNotFound: "未找到照片和视频数据库。",
        storageDatabaseDetailsUnavailable: "无法获取 IndexedDB 详细信息。"
    },

    "zh-TW": {
        storageKeyMain: "應用程式主要資料",
        storageKeyChildren: "家庭與兒童相關資料",
        storageKeyChildrenSelected: "目前選取的家庭資訊",
        storageKeyAnniversary: "紀念日顏色紀錄",
        storageKeyNotification: "通知紀錄",
        storageKeyFavoriteMovie: "收藏影片排序",
        storageKeyCalendarMovie: "行事曆影片排序",
        storageKeyFavoritePhoto: "收藏照片排序",
        storageKeyCalendarPhoto: "行事曆照片排序",
        storageKeyTheme: "背景主題",
        storageKeyLastPage: "上次開啟的頁面",
        storageKeyLastPlannerDate: "上次開啟的手帳日期",
        storageItemDescription: "應用程式功能與顯示所使用的儲存資訊",
        storageDataEvents: "行程與排程",
        storageDataOshis: "喜愛對象資訊",
        storageDataOshiDetails: "喜愛對象詳細資訊",
        storageDataMoney: "家庭與應援活動收支",
        storageDataSettings: "應用程式設定",
        storageDataFamilySchedule: "家庭行程",
        storageDataCategories: "行程分類",
        storageDataTemplates: "物品清單範本",
        storageDataAnniversaries: "紀念日與生日",
        storageDataHealth: "健康相關資料",
        storageDataSports: "運動相關資料",
        storageDataGames: "比賽相關資料",
        storageDataChildren: "家庭與兒童相關資料",
        storageNoSavedData: "沒有已儲存的資料。",
        storageMainBreakdown: "主要資料明細",
        storageMainDataDescription: "應用程式主要資料中的儲存資訊",
        storageMediaDatabaseDescription: "用於儲存照片、影片等媒體的資料庫",
        storageSavedCount: "儲存筆數",
        storageEstimatedSize: "資料預估大小",
        storageIndexedStoreDescription: "IndexedDB 儲存區域",
        storageEstimateDisclaimer: "※依據資料庫內容估算的大小，可能與瀏覽器管理的實際使用量不同。",
        storageDatabaseListUnavailable: "此瀏覽器無法取得資料庫清單。",
        storageDatabaseNotFound: "找不到照片與影片資料庫。",
        storageDatabaseDetailsUnavailable: "無法取得 IndexedDB 詳細資訊。"
    },

    es: {
        storageKeyMain: "Datos principales de la aplicación",
        storageKeyChildren: "Datos de familia e hijos",
        storageKeyChildrenSelected: "Información de la familia seleccionada",
        storageKeyAnniversary: "Historial de colores de aniversarios",
        storageKeyNotification: "Historial de notificaciones",
        storageKeyFavoriteMovie: "Orden de videos favoritos",
        storageKeyCalendarMovie: "Orden de videos del calendario",
        storageKeyFavoritePhoto: "Orden de fotos favoritas",
        storageKeyCalendarPhoto: "Orden de fotos del calendario",
        storageKeyTheme: "Tema de fondo",
        storageKeyLastPage: "Última página abierta",
        storageKeyLastPlannerDate: "Última fecha abierta del planificador",
        storageItemDescription: "Información guardada utilizada por la aplicación",
        storageDataEvents: "Eventos y horarios",
        storageDataOshis: "Información de favoritos",
        storageDataOshiDetails: "Detalles de favoritos",
        storageDataMoney: "Finanzas del hogar y actividades de fans",
        storageDataSettings: "Configuración de la aplicación",
        storageDataFamilySchedule: "Agenda familiar",
        storageDataCategories: "Categorías de eventos",
        storageDataTemplates: "Plantillas de equipaje",
        storageDataAnniversaries: "Aniversarios y cumpleaños",
        storageDataHealth: "Datos de salud",
        storageDataSports: "Datos deportivos",
        storageDataGames: "Datos de partidos",
        storageDataChildren: "Datos de familia e hijos",
        storageNoSavedData: "No hay datos guardados.",
        storageMainBreakdown: "Desglose de datos principales",
        storageMainDataDescription: "Información guardada en los datos principales",
        storageMediaDatabaseDescription: "Base de datos para fotos, videos y otros archivos multimedia",
        storageSavedCount: "Cantidad guardada",
        storageEstimatedSize: "Tamaño estimado de los datos",
        storageIndexedStoreDescription: "Almacenamiento de IndexedDB",
        storageEstimateDisclaimer: "El tamaño es una estimación basada en el contenido de la base de datos y puede diferir del uso real indicado por el navegador.",
        storageDatabaseListUnavailable: "Este navegador no puede obtener la lista de bases de datos.",
        storageDatabaseNotFound: "No se encontró la base de datos de fotos y videos.",
        storageDatabaseDetailsUnavailable: "No se pudieron obtener los detalles de IndexedDB."
    },

    fr: {
        storageKeyMain: "Données principales de l’application",
        storageKeyChildren: "Données familiales et des enfants",
        storageKeyChildrenSelected: "Informations sur la famille sélectionnée",
        storageKeyAnniversary: "Historique des couleurs des anniversaires",
        storageKeyNotification: "Historique des notifications",
        storageKeyFavoriteMovie: "Tri des vidéos favorites",
        storageKeyCalendarMovie: "Tri des vidéos du calendrier",
        storageKeyFavoritePhoto: "Tri des photos favorites",
        storageKeyCalendarPhoto: "Tri des photos du calendrier",
        storageKeyTheme: "Thème d’arrière-plan",
        storageKeyLastPage: "Dernière page ouverte",
        storageKeyLastPlannerDate: "Dernière date ouverte du planning",
        storageItemDescription: "Informations enregistrées utilisées par l’application",
        storageDataEvents: "Événements et planning",
        storageDataOshis: "Informations sur les favoris",
        storageDataOshiDetails: "Détails des favoris",
        storageDataMoney: "Finances du foyer et des activités de fans",
        storageDataSettings: "Paramètres de l’application",
        storageDataFamilySchedule: "Planning familial",
        storageDataCategories: "Catégories d’événements",
        storageDataTemplates: "Modèles de liste d’affaires",
        storageDataAnniversaries: "Anniversaires et dates spéciales",
        storageDataHealth: "Données de santé",
        storageDataSports: "Données sportives",
        storageDataGames: "Données des matchs",
        storageDataChildren: "Données familiales et des enfants",
        storageNoSavedData: "Aucune donnée enregistrée.",
        storageMainBreakdown: "Détail des données principales",
        storageMainDataDescription: "Informations enregistrées dans les données principales",
        storageMediaDatabaseDescription: "Base de données pour les photos, vidéos et autres médias",
        storageSavedCount: "Nombre d’éléments enregistrés",
        storageEstimatedSize: "Taille estimée des données",
        storageIndexedStoreDescription: "Espace de stockage IndexedDB",
        storageEstimateDisclaimer: "La taille est estimée à partir du contenu de la base de données et peut différer de l’utilisation réelle indiquée par le navigateur.",
        storageDatabaseListUnavailable: "Ce navigateur ne peut pas récupérer la liste des bases de données.",
        storageDatabaseNotFound: "La base de données des photos et vidéos est introuvable.",
        storageDatabaseDetailsUnavailable: "Impossible de récupérer les détails d’IndexedDB."
    },

    de: {
        storageKeyMain: "Hauptdaten der App",
        storageKeyChildren: "Familien- und Kinderdaten",
        storageKeyChildrenSelected: "Ausgewählte Familieninformationen",
        storageKeyAnniversary: "Farbverlauf der Jahrestage",
        storageKeyNotification: "Benachrichtigungsverlauf",
        storageKeyFavoriteMovie: "Sortierung bevorzugter Videos",
        storageKeyCalendarMovie: "Sortierung der Kalendervideos",
        storageKeyFavoritePhoto: "Sortierung bevorzugter Fotos",
        storageKeyCalendarPhoto: "Sortierung der Kalenderfotos",
        storageKeyTheme: "Hintergrunddesign",
        storageKeyLastPage: "Zuletzt geöffnete Seite",
        storageKeyLastPlannerDate: "Zuletzt geöffnetes Planungsdatum",
        storageItemDescription: "Von der App verwendete gespeicherte Informationen",
        storageDataEvents: "Termine und Zeitpläne",
        storageDataOshis: "Favoriteninformationen",
        storageDataOshiDetails: "Details zu Favoriten",
        storageDataMoney: "Haushalts- und Fanaktivitätsfinanzen",
        storageDataSettings: "App-Einstellungen",
        storageDataFamilySchedule: "Familienzeitplan",
        storageDataCategories: "Terminkategorien",
        storageDataTemplates: "Packlisten-Vorlagen",
        storageDataAnniversaries: "Jahrestage und Geburtstage",
        storageDataHealth: "Gesundheitsdaten",
        storageDataSports: "Sportdaten",
        storageDataGames: "Spieldaten",
        storageDataChildren: "Familien- und Kinderdaten",
        storageNoSavedData: "Keine Daten gespeichert.",
        storageMainBreakdown: "Übersicht der Hauptdaten",
        storageMainDataDescription: "In den Hauptdaten gespeicherte Informationen",
        storageMediaDatabaseDescription: "Datenbank für Fotos, Videos und andere Medien",
        storageSavedCount: "Gespeicherte Anzahl",
        storageEstimatedSize: "Geschätzte Datengröße",
        storageIndexedStoreDescription: "IndexedDB-Speicherbereich",
        storageEstimateDisclaimer: "Die Größe ist anhand der Datenbankinhalte geschätzt und kann von der tatsächlichen Browsernutzung abweichen.",
        storageDatabaseListUnavailable: "Die Datenbankliste kann in diesem Browser nicht abgerufen werden.",
        storageDatabaseNotFound: "Die Foto- und Videodatenbank wurde nicht gefunden.",
        storageDatabaseDetailsUnavailable: "IndexedDB-Details konnten nicht abgerufen werden."
    },

    "pt-BR": {
        storageKeyMain: "Dados principais do aplicativo",
        storageKeyChildren: "Dados da família e das crianças",
        storageKeyChildrenSelected: "Informações da família selecionada",
        storageKeyAnniversary: "Histórico de cores de aniversários",
        storageKeyNotification: "Histórico de notificações",
        storageKeyFavoriteMovie: "Ordem dos vídeos favoritos",
        storageKeyCalendarMovie: "Ordem dos vídeos do calendário",
        storageKeyFavoritePhoto: "Ordem das fotos favoritas",
        storageKeyCalendarPhoto: "Ordem das fotos do calendário",
        storageKeyTheme: "Tema de fundo",
        storageKeyLastPage: "Última página aberta",
        storageKeyLastPlannerDate: "Última data aberta do planner",
        storageItemDescription: "Informações salvas utilizadas pelo aplicativo",
        storageDataEvents: "Eventos e agendamentos",
        storageDataOshis: "Informações dos favoritos",
        storageDataOshiDetails: "Detalhes dos favoritos",
        storageDataMoney: "Finanças da casa e das atividades de fã",
        storageDataSettings: "Configurações do aplicativo",
        storageDataFamilySchedule: "Agenda familiar",
        storageDataCategories: "Categorias de eventos",
        storageDataTemplates: "Modelos de lista de itens",
        storageDataAnniversaries: "Aniversários e datas especiais",
        storageDataHealth: "Dados de saúde",
        storageDataSports: "Dados esportivos",
        storageDataGames: "Dados de partidas",
        storageDataChildren: "Dados da família e das crianças",
        storageNoSavedData: "Não há dados salvos.",
        storageMainBreakdown: "Detalhamento dos dados principais",
        storageMainDataDescription: "Informações salvas nos dados principais",
        storageMediaDatabaseDescription: "Banco de dados para fotos, vídeos e outras mídias",
        storageSavedCount: "Quantidade salva",
        storageEstimatedSize: "Tamanho estimado dos dados",
        storageIndexedStoreDescription: "Área de armazenamento do IndexedDB",
        storageEstimateDisclaimer: "O tamanho é uma estimativa baseada no conteúdo do banco de dados e pode ser diferente do uso real informado pelo navegador.",
        storageDatabaseListUnavailable: "Este navegador não consegue obter a lista de bancos de dados.",
        storageDatabaseNotFound: "O banco de dados de fotos e vídeos não foi encontrado.",
        storageDatabaseDetailsUnavailable: "Não foi possível obter os detalhes do IndexedDB."
    },

    th: {
        storageKeyMain: "ข้อมูลหลักของแอป",
        storageKeyChildren: "ข้อมูลครอบครัวและเด็ก",
        storageKeyChildrenSelected: "ข้อมูลครอบครัวที่เลือกอยู่",
        storageKeyAnniversary: "ประวัติสีวันครบรอบ",
        storageKeyNotification: "ประวัติการแจ้งเตือน",
        storageKeyFavoriteMovie: "ลำดับวิดีโอโปรด",
        storageKeyCalendarMovie: "ลำดับวิดีโอในปฏิทิน",
        storageKeyFavoritePhoto: "ลำดับรูปภาพโปรด",
        storageKeyCalendarPhoto: "ลำดับรูปภาพในปฏิทิน",
        storageKeyTheme: "ธีมพื้นหลัง",
        storageKeyLastPage: "หน้าที่เปิดล่าสุด",
        storageKeyLastPlannerDate: "วันที่เปิดในสมุดบันทึกล่าสุด",
        storageItemDescription: "ข้อมูลที่แอปบันทึกไว้เพื่อใช้ในการทำงานและแสดงผล",
        storageDataEvents: "กิจกรรมและตารางเวลา",
        storageDataOshis: "ข้อมูลสิ่งที่ชื่นชอบ",
        storageDataOshiDetails: "รายละเอียดสิ่งที่ชื่นชอบ",
        storageDataMoney: "การเงินในครัวเรือนและกิจกรรมแฟนคลับ",
        storageDataSettings: "การตั้งค่าแอป",
        storageDataFamilySchedule: "ตารางเวลาครอบครัว",
        storageDataCategories: "หมวดหมู่กิจกรรม",
        storageDataTemplates: "เทมเพลตรายการสิ่งของ",
        storageDataAnniversaries: "วันครบรอบและวันเกิด",
        storageDataHealth: "ข้อมูลสุขภาพ",
        storageDataSports: "ข้อมูลกีฬา",
        storageDataGames: "ข้อมูลการแข่งขัน",
        storageDataChildren: "ข้อมูลครอบครัวและเด็ก",
        storageNoSavedData: "ไม่มีข้อมูลที่บันทึกไว้",
        storageMainBreakdown: "รายละเอียดข้อมูลหลัก",
        storageMainDataDescription: "ข้อมูลที่บันทึกไว้ในข้อมูลหลักของแอป",
        storageMediaDatabaseDescription: "ฐานข้อมูลสำหรับจัดเก็บรูปภาพ วิดีโอ และสื่ออื่น ๆ",
        storageSavedCount: "จำนวนที่บันทึก",
        storageEstimatedSize: "ขนาดข้อมูลโดยประมาณ",
        storageIndexedStoreDescription: "พื้นที่จัดเก็บ IndexedDB",
        storageEstimateDisclaimer: "ขนาดนี้เป็นค่าประมาณจากข้อมูลในฐานข้อมูล ซึ่งอาจแตกต่างจากปริมาณการใช้งานจริงที่เบราว์เซอร์รายงาน",
        storageDatabaseListUnavailable: "เบราว์เซอร์นี้ไม่สามารถเรียกรายการฐานข้อมูลได้",
        storageDatabaseNotFound: "ไม่พบฐานข้อมูลรูปภาพและวิดีโอ",
        storageDatabaseDetailsUnavailable: "ไม่สามารถเรียกรายละเอียด IndexedDB ได้"
    }

};


Object.keys(STORAGE_CAPACITY_TRANSLATIONS).forEach(language => {

    window.OSHI_DICTIONARIES[language] =
        window.OSHI_DICTIONARIES[language] || {};

    Object.assign(
        window.OSHI_DICTIONARIES[language],
        STORAGE_CAPACITY_TRANSLATIONS[language]
    );

});


/* =====================================================
   index.html 固定表示・追加翻訳
===================================================== */

const INDEX_TRANSLATIONS = {

    ja: {
        lineTitle: "外部ブラウザで開いてください",
        lineDescription: "LINEアプリ内では、保存内容や更新内容が正常に反映されない場合があります。推し活手帳をご利用の際は、外部ブラウザで開いてください。",
        openExternalBrowser: "外部ブラウザで開く",
        lineHelp: "ボタンで開けない場合は、LINEのメニューから「ブラウザで開く」を選択してください。",
        languageSelect: "言語を選択",
        menuAria: "メニュー",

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
        save: "💾 保存",
        cancel: "キャンセル",

        eventDetails: "イベント詳細",
        notRegistered: "まだ登録されていません",
        templateEditor: "持ち物テンプレート",
        close: "閉じる",
        newFirst: "新しい順",
        oldFirst: "古い順",
        favoriteNew: "お気に入り順（新しい順）",
        favoriteOld: "お気に入り順（古い順）",
        freeOrder: "自由",
        photoSortClose: "閉じる",
        externalBrowserFailed: "外部ブラウザを開けませんでした。\n\nLINEのメニューから「ブラウザで開く」を選択してください。"
    },

    en: {
        lineTitle: "Please open in an external browser",
        lineDescription: "Saved and updated content may not display correctly inside the LINE app. Please open an external browser to use My Fandom Diary.",
        openExternalBrowser: "Open in external browser",
        lineHelp: "If the button does not work, select “Open in Browser” from the LINE menu.",
        languageSelect: "Select language",
        menuAria: "Menu",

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
        repeatNone: "Does not repeat",
        repeatDaily: "Daily",
        repeatWeekly: "Weekly",
        repeatMonthly: "Monthly",
        repeatYearly: "Yearly",
        repeatInterval: "Custom interval",
        interval: "Interval",
        unitDay: "days",
        unitWeek: "weeks",
        unitMonth: "months",
        unitYear: "years",
        monthlyRule: "Monthly setting",
        sameDate: "Same date",
        nthWeekday: "Nth weekday",
        lastWeekday: "Last weekday",
        whichWeek: "Week",
        week1: "1st",
        week2: "2nd",
        week3: "3rd",
        week4: "4th",
        weekLast: "Last",
        weekday: "Weekday",
        sunday: "Sunday",
        monday: "Monday",
        tuesday: "Tuesday",
        wednesday: "Wednesday",
        thursday: "Thursday",
        friday: "Friday",
        saturday: "Saturday",
        repeatEndCondition: "End condition",
        noEndDate: "No end date",
        untilDate: "Until a specified date",
        untilCount: "After a specified number of times",
        endDate: "End Date",
        repeatCount: "Number of repetitions",
        meetingTime: "Meeting Time",
        place: "Location",
        companions: "Companions",
        map: "Map",
        ticket: "Ticket",
        template: "Template",
        selectTemplate: "Select a template",
        checklist: "Packing List",
        noChecklist: "No items added",
        enterBelonging: "Enter an item",
        addChecklistItem: "➕ Add",
        save: "💾 Save",
        cancel: "Cancel",

        eventDetails: "Event Details",
        notRegistered: "Not registered yet",
        templateEditor: "Packing List Template",
        close: "Close",
        newFirst: "Newest first",
        oldFirst: "Oldest first",
        favoriteNew: "Favorites (newest first)",
        favoriteOld: "Favorites (oldest first)",
        freeOrder: "Custom order",
        photoSortClose: "Close",
        externalBrowserFailed: "Could not open an external browser.\n\nSelect “Open in Browser” from the LINE menu."
    },

    ko: {
        lineTitle: "외부 브라우저에서 열어 주세요",
        lineDescription: "LINE 앱 내에서는 저장 및 업데이트 내용이 정상적으로 반영되지 않을 수 있습니다. 외부 브라우저에서 이용해 주세요.",
        openExternalBrowser: "외부 브라우저에서 열기",
        lineHelp: "버튼이 작동하지 않으면 LINE 메뉴에서 '브라우저로 열기'를 선택해 주세요.",
        languageSelect: "언어 선택",
        menuAria: "메뉴",

        eventAddTitle: "일정 추가",
        eventCategory: "종류",
        eventTypeEvent: "이벤트",
        eventTypeFestival: "페스티벌",
        eventTypeMatch: "경기",
        eventName: "이벤트 이름",
        relatedOshi: "관련 최애",
        noOshiSelected: "최애 지정 안 함",
        oshiEventGuide: "최애를 추가하면 일정과 연결할 수 있습니다 ♡",
        startTime: "시작 시간",
        endTime: "종료 시간",
        repeat: "반복",
        repeatNone: "반복 안 함",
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
        monthlyRule: "매월 설정",
        sameDate: "같은 날짜",
        nthWeekday: "몇 번째 요일",
        lastWeekday: "마지막 요일",
        whichWeek: "몇 번째 주",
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
        repeatEndCondition: "종료 조건",
        noEndDate: "종료일 없음",
        untilDate: "지정일까지",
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
        save: "💾 저장",
        cancel: "취소",

        eventDetails: "이벤트 상세",
        notRegistered: "아직 등록되지 않았습니다",
        templateEditor: "준비물 템플릿",
        close: "닫기",
        newFirst: "최신순",
        oldFirst: "오래된순",
        favoriteNew: "즐겨찾기순 (최신순)",
        favoriteOld: "즐겨찾기순 (오래된순)",
        freeOrder: "자유 정렬",
        photoSortClose: "닫기",
        externalBrowserFailed: "외부 브라우저를 열 수 없습니다.\n\nLINE 메뉴에서 '브라우저로 열기'를 선택해 주세요."
    },

    "zh-CN": {
        lineTitle: "请在外部浏览器中打开",
        lineDescription: "在 LINE 应用内，保存和更新的内容可能无法正常显示。请使用外部浏览器打开追星日记。",
        openExternalBrowser: "在外部浏览器中打开",
        lineHelp: "如果按钮无法打开，请从 LINE 菜单中选择“在浏览器中打开”。",
        languageSelect: "选择语言",
        menuAria: "菜单",

        eventAddTitle: "添加日程",
        eventCategory: "类型",
        eventTypeEvent: "活动",
        eventTypeFestival: "音乐节",
        eventTypeMatch: "比赛",
        eventName: "活动名称",
        relatedOshi: "相关本命",
        noOshiSelected: "不指定本命",
        oshiEventGuide: "添加本命后，即可与日程关联 ♡",
        startTime: "开始时间",
        endTime: "结束时间",
        repeat: "重复",
        repeatNone: "不重复",
        repeatDaily: "每天",
        repeatWeekly: "每周",
        repeatMonthly: "每月",
        repeatYearly: "每年",
        repeatInterval: "指定间隔",
        interval: "间隔",
        unitDay: "天",
        unitWeek: "周",
        unitMonth: "个月",
        unitYear: "年",
        monthlyRule: "每月设置",
        sameDate: "同一日期",
        nthWeekday: "第几个星期几",
        lastWeekday: "最后一个星期几",
        whichWeek: "第几周",
        week1: "第1",
        week2: "第2",
        week3: "第3",
        week4: "第4",
        weekLast: "最后",
        weekday: "星期",
        sunday: "星期日",
        monday: "星期一",
        tuesday: "星期二",
        wednesday: "星期三",
        thursday: "星期四",
        friday: "星期五",
        saturday: "星期六",
        repeatEndCondition: "结束条件",
        noEndDate: "无结束日期",
        untilDate: "直到指定日期",
        untilCount: "重复指定次数",
        endDate: "结束日期",
        repeatCount: "重复次数",
        meetingTime: "集合时间",
        place: "地点",
        companions: "同行者",
        map: "地图",
        ticket: "门票",
        template: "模板",
        selectTemplate: "选择模板",
        checklist: "携带物品清单",
        noChecklist: "没有物品",
        enterBelonging: "输入物品",
        addChecklistItem: "➕ 添加",
        save: "💾 保存",
        cancel: "取消",

        eventDetails: "活动详情",
        notRegistered: "尚未登记",
        templateEditor: "物品清单模板",
        close: "关闭",
        newFirst: "最新优先",
        oldFirst: "最旧优先",
        favoriteNew: "收藏优先（最新）",
        favoriteOld: "收藏优先（最旧）",
        freeOrder: "自由排序",
        photoSortClose: "关闭",
        externalBrowserFailed: "无法打开外部浏览器。\n\n请从 LINE 菜单中选择“在浏览器中打开”。"
    },

    "zh-TW": {
        lineTitle: "請在外部瀏覽器中開啟",
        lineDescription: "在 LINE 應用程式內，儲存與更新的內容可能無法正常顯示。請使用外部瀏覽器開啟追星日記。",
        openExternalBrowser: "在外部瀏覽器中開啟",
        lineHelp: "如果按鈕無法開啟，請從 LINE 選單中選擇「以瀏覽器開啟」。",
        languageSelect: "選擇語言",
        menuAria: "選單",

        eventAddTitle: "新增行程",
        eventCategory: "類型",
        eventTypeEvent: "活動",
        eventTypeFestival: "音樂祭",
        eventTypeMatch: "比賽",
        eventName: "活動名稱",
        relatedOshi: "相關本命",
        noOshiSelected: "不指定本命",
        oshiEventGuide: "新增本命後，即可與行程連結 ♡",
        startTime: "開始時間",
        endTime: "結束時間",
        repeat: "重複",
        repeatNone: "不重複",
        repeatDaily: "每天",
        repeatWeekly: "每週",
        repeatMonthly: "每月",
        repeatYearly: "每年",
        repeatInterval: "指定間隔",
        interval: "間隔",
        unitDay: "天",
        unitWeek: "週",
        unitMonth: "個月",
        unitYear: "年",
        monthlyRule: "每月設定",
        sameDate: "同一日期",
        nthWeekday: "第幾個星期幾",
        lastWeekday: "最後一個星期幾",
        whichWeek: "第幾週",
        week1: "第1",
        week2: "第2",
        week3: "第3",
        week4: "第4",
        weekLast: "最後",
        weekday: "星期",
        sunday: "星期日",
        monday: "星期一",
        tuesday: "星期二",
        wednesday: "星期三",
        thursday: "星期四",
        friday: "星期五",
        saturday: "星期六",
        repeatEndCondition: "結束條件",
        noEndDate: "無結束日期",
        untilDate: "直到指定日期",
        untilCount: "重複指定次數",
        endDate: "結束日期",
        repeatCount: "重複次數",
        meetingTime: "集合時間",
        place: "地點",
        companions: "同行者",
        map: "地圖",
        ticket: "門票",
        template: "範本",
        selectTemplate: "選擇範本",
        checklist: "攜帶物品清單",
        noChecklist: "沒有物品",
        enterBelonging: "輸入物品",
        addChecklistItem: "➕ 新增",
        save: "💾 儲存",
        cancel: "取消",

        eventDetails: "活動詳情",
        notRegistered: "尚未登記",
        templateEditor: "物品清單範本",
        close: "關閉",
        newFirst: "最新優先",
        oldFirst: "最舊優先",
        favoriteNew: "收藏優先（最新）",
        favoriteOld: "收藏優先（最舊）",
        freeOrder: "自由排序",
        photoSortClose: "關閉",
        externalBrowserFailed: "無法開啟外部瀏覽器。\n\n請從 LINE 選單中選擇「以瀏覽器開啟」。"
    },

    es: {
        lineTitle: "Abre la aplicación en un navegador externo",
        lineDescription: "Es posible que el contenido guardado y actualizado no se muestre correctamente dentro de LINE. Abre Mi diario de fans en un navegador externo.",
        openExternalBrowser: "Abrir en navegador externo",
        lineHelp: "Si el botón no funciona, selecciona «Abrir en el navegador» en el menú de LINE.",
        languageSelect: "Seleccionar idioma",
        menuAria: "Menú",

        eventAddTitle: "Añadir evento",
        eventCategory: "Tipo",
        eventTypeEvent: "Evento",
        eventTypeFestival: "Festival",
        eventTypeMatch: "Partido",
        eventName: "Nombre del evento",
        relatedOshi: "Favorito relacionado",
        noOshiSelected: "Sin favorito",
        oshiEventGuide: "Añade un favorito para vincularlo con tus eventos ♡",
        startTime: "Hora de inicio",
        endTime: "Hora de finalización",
        repeat: "Repetir",
        repeatNone: "No repetir",
        repeatDaily: "Cada día",
        repeatWeekly: "Cada semana",
        repeatMonthly: "Cada mes",
        repeatYearly: "Cada año",
        repeatInterval: "Intervalo personalizado",
        interval: "Intervalo",
        unitDay: "días",
        unitWeek: "semanas",
        unitMonth: "meses",
        unitYear: "años",
        monthlyRule: "Configuración mensual",
        sameDate: "Mismo día",
        nthWeekday: "Día de la semana ordinal",
        lastWeekday: "Último día de la semana",
        whichWeek: "Semana",
        week1: "Primera",
        week2: "Segunda",
        week3: "Tercera",
        week4: "Cuarta",
        weekLast: "Última",
        weekday: "Día de la semana",
        sunday: "Domingo",
        monday: "Lunes",
        tuesday: "Martes",
        wednesday: "Miércoles",
        thursday: "Jueves",
        friday: "Viernes",
        saturday: "Sábado",
        repeatEndCondition: "Condición de finalización",
        noEndDate: "Sin fecha de finalización",
        untilDate: "Hasta una fecha determinada",
        untilCount: "Número de repeticiones",
        endDate: "Fecha de finalización",
        repeatCount: "Número de veces",
        meetingTime: "Hora de encuentro",
        place: "Lugar",
        companions: "Acompañantes",
        map: "Mapa",
        ticket: "Entrada",
        template: "Plantilla",
        selectTemplate: "Seleccionar plantilla",
        checklist: "Lista de cosas para llevar",
        noChecklist: "No hay artículos",
        enterBelonging: "Introduce un artículo",
        addChecklistItem: "➕ Añadir",
        save: "💾 Guardar",
        cancel: "Cancelar",

        eventDetails: "Detalles del evento",
        notRegistered: "Todavía no hay registros",
        templateEditor: "Plantilla de lista de cosas",
        close: "Cerrar",
        newFirst: "Más recientes primero",
        oldFirst: "Más antiguos primero",
        favoriteNew: "Favoritos (más recientes)",
        favoriteOld: "Favoritos (más antiguos)",
        freeOrder: "Orden personalizado",
        photoSortClose: "Cerrar",
        externalBrowserFailed: "No se pudo abrir un navegador externo.\n\nSelecciona «Abrir en el navegador» en el menú de LINE."
    },

    fr: {
        lineTitle: "Veuillez ouvrir dans un navigateur externe",
        lineDescription: "Le contenu enregistré ou mis à jour peut ne pas s'afficher correctement dans LINE. Veuillez ouvrir Mon journal de fan dans un navigateur externe.",
        openExternalBrowser: "Ouvrir dans un navigateur externe",
        lineHelp: "Si le bouton ne fonctionne pas, sélectionnez « Ouvrir dans le navigateur » dans le menu LINE.",
        languageSelect: "Choisir la langue",
        menuAria: "Menu",

        eventAddTitle: "Ajouter un événement",
        eventCategory: "Type",
        eventTypeEvent: "Événement",
        eventTypeFestival: "Festival",
        eventTypeMatch: "Match",
        eventName: "Nom de l'événement",
        relatedOshi: "Favori associé",
        noOshiSelected: "Aucun favori sélectionné",
        oshiEventGuide: "Ajoutez un favori pour le lier à vos événements ♡",
        startTime: "Heure de début",
        endTime: "Heure de fin",
        repeat: "Répétition",
        repeatNone: "Aucune répétition",
        repeatDaily: "Tous les jours",
        repeatWeekly: "Toutes les semaines",
        repeatMonthly: "Tous les mois",
        repeatYearly: "Tous les ans",
        repeatInterval: "Intervalle personnalisé",
        interval: "Intervalle",
        unitDay: "jours",
        unitWeek: "semaines",
        unitMonth: "mois",
        unitYear: "ans",
        monthlyRule: "Paramètre mensuel",
        sameDate: "Même date",
        nthWeekday: "Jour de semaine ordinal",
        lastWeekday: "Dernier jour de semaine",
        whichWeek: "Semaine",
        week1: "1er",
        week2: "2e",
        week3: "3e",
        week4: "4e",
        weekLast: "Dernier",
        weekday: "Jour de la semaine",
        sunday: "Dimanche",
        monday: "Lundi",
        tuesday: "Mardi",
        wednesday: "Mercredi",
        thursday: "Jeudi",
        friday: "Vendredi",
        saturday: "Samedi",
        repeatEndCondition: "Condition de fin",
        noEndDate: "Sans date de fin",
        untilDate: "Jusqu'à une date donnée",
        untilCount: "Après un nombre défini de répétitions",
        endDate: "Date de fin",
        repeatCount: "Nombre de répétitions",
        meetingTime: "Heure du rendez-vous",
        place: "Lieu",
        companions: "Accompagnants",
        map: "Carte",
        ticket: "Billet",
        template: "Modèle",
        selectTemplate: "Choisir un modèle",
        checklist: "Liste des affaires à emporter",
        noChecklist: "Aucun article",
        enterBelonging: "Saisir un article",
        addChecklistItem: "➕ Ajouter",
        save: "💾 Enregistrer",
        cancel: "Annuler",

        eventDetails: "Détails de l'événement",
        notRegistered: "Pas encore enregistré",
        templateEditor: "Modèle de liste d'affaires",
        close: "Fermer",
        newFirst: "Plus récents d'abord",
        oldFirst: "Plus anciens d'abord",
        favoriteNew: "Favoris (plus récents)",
        favoriteOld: "Favoris (plus anciens)",
        freeOrder: "Ordre personnalisé",
        photoSortClose: "Fermer",
        externalBrowserFailed: "Impossible d'ouvrir un navigateur externe.\n\nSélectionnez « Ouvrir dans le navigateur » dans le menu LINE."
    },

    de: {
        lineTitle: "Bitte in einem externen Browser öffnen",
        lineDescription: "Gespeicherte und aktualisierte Inhalte werden möglicherweise innerhalb von LINE nicht richtig angezeigt. Bitte öffne Mein Fan-Tagebuch in einem externen Browser.",
        openExternalBrowser: "In externem Browser öffnen",
        lineHelp: "Wenn die Schaltfläche nicht funktioniert, wähle im LINE-Menü „Im Browser öffnen“.",
        languageSelect: "Sprache auswählen",
        menuAria: "Menü",

        eventAddTitle: "Termin hinzufügen",
        eventCategory: "Typ",
        eventTypeEvent: "Veranstaltung",
        eventTypeFestival: "Festival",
        eventTypeMatch: "Spiel",
        eventName: "Name der Veranstaltung",
        relatedOshi: "Zugehöriger Favorit",
        noOshiSelected: "Kein Favorit ausgewählt",
        oshiEventGuide: "Füge einen Favoriten hinzu, um ihn mit Terminen zu verknüpfen ♡",
        startTime: "Startzeit",
        endTime: "Endzeit",
        repeat: "Wiederholen",
        repeatNone: "Keine Wiederholung",
        repeatDaily: "Täglich",
        repeatWeekly: "Wöchentlich",
        repeatMonthly: "Monatlich",
        repeatYearly: "Jährlich",
        repeatInterval: "Benutzerdefiniertes Intervall",
        interval: "Intervall",
        unitDay: "Tage",
        unitWeek: "Wochen",
        unitMonth: "Monate",
        unitYear: "Jahre",
        monthlyRule: "Monatliche Einstellung",
        sameDate: "Gleiches Datum",
        nthWeekday: "Wochentag im Monat",
        lastWeekday: "Letzter Wochentag",
        whichWeek: "Woche",
        week1: "1.",
        week2: "2.",
        week3: "3.",
        week4: "4.",
        weekLast: "Letzter",
        weekday: "Wochentag",
        sunday: "Sonntag",
        monday: "Montag",
        tuesday: "Dienstag",
        wednesday: "Mittwoch",
        thursday: "Donnerstag",
        friday: "Freitag",
        saturday: "Samstag",
        repeatEndCondition: "Endbedingung",
        noEndDate: "Kein Enddatum",
        untilDate: "Bis zu einem bestimmten Datum",
        untilCount: "Nach einer bestimmten Anzahl",
        endDate: "Enddatum",
        repeatCount: "Anzahl der Wiederholungen",
        meetingTime: "Treffzeit",
        place: "Ort",
        companions: "Begleitpersonen",
        map: "Karte",
        ticket: "Ticket",
        template: "Vorlage",
        selectTemplate: "Vorlage auswählen",
        checklist: "Packliste",
        noChecklist: "Keine Gegenstände vorhanden",
        enterBelonging: "Gegenstand eingeben",
        addChecklistItem: "➕ Hinzufügen",
        save: "💾 Speichern",
        cancel: "Abbrechen",

        eventDetails: "Veranstaltungsdetails",
        notRegistered: "Noch nicht registriert",
        templateEditor: "Packlistenvorlage",
        close: "Schließen",
        newFirst: "Neueste zuerst",
        oldFirst: "Älteste zuerst",
        favoriteNew: "Favoriten (neueste zuerst)",
        favoriteOld: "Favoriten (älteste zuerst)",
        freeOrder: "Eigene Reihenfolge",
        photoSortClose: "Schließen",
        externalBrowserFailed: "Der externe Browser konnte nicht geöffnet werden.\n\nWähle im LINE-Menü „Im Browser öffnen“."
    },

    "pt-BR": {
        lineTitle: "Abra em um navegador externo",
        lineDescription: "O conteúdo salvo e atualizado pode não ser exibido corretamente dentro do LINE. Abra Meu diário de fã em um navegador externo.",
        openExternalBrowser: "Abrir em navegador externo",
        lineHelp: "Se o botão não funcionar, selecione “Abrir no navegador” no menu do LINE.",
        languageSelect: "Selecionar idioma",
        menuAria: "Menu",

        eventAddTitle: "Adicionar evento",
        eventCategory: "Tipo",
        eventTypeEvent: "Evento",
        eventTypeFestival: "Festival",
        eventTypeMatch: "Partida",
        eventName: "Nome do evento",
        relatedOshi: "Favorito relacionado",
        noOshiSelected: "Nenhum favorito selecionado",
        oshiEventGuide: "Adicione um favorito para vinculá-lo aos seus eventos ♡",
        startTime: "Horário de início",
        endTime: "Horário de término",
        repeat: "Repetir",
        repeatNone: "Não repetir",
        repeatDaily: "Todos os dias",
        repeatWeekly: "Toda semana",
        repeatMonthly: "Todo mês",
        repeatYearly: "Todo ano",
        repeatInterval: "Intervalo personalizado",
        interval: "Intervalo",
        unitDay: "dias",
        unitWeek: "semanas",
        unitMonth: "meses",
        unitYear: "anos",
        monthlyRule: "Configuração mensal",
        sameDate: "Mesmo dia",
        nthWeekday: "Dia da semana ordinal",
        lastWeekday: "Último dia da semana",
        whichWeek: "Semana",
        week1: "1º",
        week2: "2º",
        week3: "3º",
        week4: "4º",
        weekLast: "Último",
        weekday: "Dia da semana",
        sunday: "Domingo",
        monday: "Segunda-feira",
        tuesday: "Terça-feira",
        wednesday: "Quarta-feira",
        thursday: "Quinta-feira",
        friday: "Sexta-feira",
        saturday: "Sábado",
        repeatEndCondition: "Condição de término",
        noEndDate: "Sem data de término",
        untilDate: "Até uma data específica",
        untilCount: "Até um número específico de vezes",
        endDate: "Data de término",
        repeatCount: "Número de repetições",
        meetingTime: "Horário do encontro",
        place: "Local",
        companions: "Acompanhantes",
        map: "Mapa",
        ticket: "Ingresso",
        template: "Modelo",
        selectTemplate: "Selecionar modelo",
        checklist: "Lista de itens para levar",
        noChecklist: "Nenhum item",
        enterBelonging: "Digite um item",
        addChecklistItem: "➕ Adicionar",
        save: "💾 Salvar",
        cancel: "Cancelar",

        eventDetails: "Detalhes do evento",
        notRegistered: "Ainda não registrado",
        templateEditor: "Modelo da lista de itens",
        close: "Fechar",
        newFirst: "Mais recentes primeiro",
        oldFirst: "Mais antigos primeiro",
        favoriteNew: "Favoritos (mais recentes)",
        favoriteOld: "Favoritos (mais antigos)",
        freeOrder: "Ordem personalizada",
        photoSortClose: "Fechar",
        externalBrowserFailed: "Não foi possível abrir um navegador externo.\n\nSelecione “Abrir no navegador” no menu do LINE."
    },

    th: {
        lineTitle: "กรุณาเปิดด้วยเบราว์เซอร์ภายนอก",
        lineDescription: "เนื้อหาที่บันทึกหรืออัปเดตอาจแสดงผลไม่ถูกต้องภายในแอป LINE กรุณาเปิดไดอารี่แฟนคลับด้วยเบราว์เซอร์ภายนอก",
        openExternalBrowser: "เปิดด้วยเบราว์เซอร์ภายนอก",
        lineHelp: "หากปุ่มไม่ทำงาน ให้เลือก “เปิดในเบราว์เซอร์” จากเมนู LINE",
        languageSelect: "เลือกภาษา",
        menuAria: "เมนู",

        eventAddTitle: "เพิ่มกำหนดการ",
        eventCategory: "ประเภท",
        eventTypeEvent: "กิจกรรม",
        eventTypeFestival: "เทศกาล",
        eventTypeMatch: "การแข่งขัน",
        eventName: "ชื่อกิจกรรม",
        relatedOshi: "สิ่งที่ชื่นชอบที่เกี่ยวข้อง",
        noOshiSelected: "ไม่ระบุสิ่งที่ชื่นชอบ",
        oshiEventGuide: "เพิ่มสิ่งที่ชื่นชอบเพื่อเชื่อมโยงกับกำหนดการ ♡",
        startTime: "เวลาเริ่มต้น",
        endTime: "เวลาสิ้นสุด",
        repeat: "ทำซ้ำ",
        repeatNone: "ไม่ทำซ้ำ",
        repeatDaily: "ทุกวัน",
        repeatWeekly: "ทุกสัปดาห์",
        repeatMonthly: "ทุกเดือน",
        repeatYearly: "ทุกปี",
        repeatInterval: "ช่วงเวลาที่กำหนด",
        interval: "ช่วงเวลา",
        unitDay: "วัน",
        unitWeek: "สัปดาห์",
        unitMonth: "เดือน",
        unitYear: "ปี",
        monthlyRule: "การตั้งค่ารายเดือน",
        sameDate: "วันที่เดิม",
        nthWeekday: "วันในสัปดาห์ลำดับที่",
        lastWeekday: "วันในสัปดาห์สุดท้าย",
        whichWeek: "สัปดาห์ที่",
        week1: "ที่ 1",
        week2: "ที่ 2",
        week3: "ที่ 3",
        week4: "ที่ 4",
        weekLast: "สุดท้าย",
        weekday: "วันในสัปดาห์",
        sunday: "วันอาทิตย์",
        monday: "วันจันทร์",
        tuesday: "วันอังคาร",
        wednesday: "วันพุธ",
        thursday: "วันพฤหัสบดี",
        friday: "วันศุกร์",
        saturday: "วันเสาร์",
        repeatEndCondition: "เงื่อนไขสิ้นสุด",
        noEndDate: "ไม่มีวันสิ้นสุด",
        untilDate: "จนถึงวันที่กำหนด",
        untilCount: "ครบจำนวนครั้งที่กำหนด",
        endDate: "วันที่สิ้นสุด",
        repeatCount: "จำนวนครั้งที่ทำซ้ำ",
        meetingTime: "เวลานัดพบ",
        place: "สถานที่",
        companions: "ผู้ร่วมเดินทาง",
        map: "แผนที่",
        ticket: "ตั๋ว",
        template: "เทมเพลต",
        selectTemplate: "เลือกเทมเพลต",
        checklist: "รายการสิ่งของที่ต้องนำไป",
        noChecklist: "ไม่มีสิ่งของ",
        enterBelonging: "กรอกสิ่งของ",
        addChecklistItem: "➕ เพิ่ม",
        save: "💾 บันทึก",
        cancel: "ยกเลิก",

        eventDetails: "รายละเอียดกิจกรรม",
        notRegistered: "ยังไม่ได้ลงทะเบียน",
        templateEditor: "เทมเพลตรายการสิ่งของ",
        close: "ปิด",
        newFirst: "ใหม่ล่าสุดก่อน",
        oldFirst: "เก่าที่สุดก่อน",
        favoriteNew: "รายการโปรด (ใหม่ล่าสุด)",
        favoriteOld: "รายการโปรด (เก่าที่สุด)",
        freeOrder: "เรียงลำดับเอง",
        photoSortClose: "ปิด",
        externalBrowserFailed: "ไม่สามารถเปิดเบราว์เซอร์ภายนอกได้\n\nกรุณาเลือก “เปิดในเบราว์เซอร์” จากเมนู LINE"
    }

};


Object.keys(INDEX_TRANSLATIONS).forEach(language => {

    window.OSHI_DICTIONARIES[language] =
        window.OSHI_DICTIONARIES[language] || {};

    Object.assign(
        window.OSHI_DICTIONARIES[language],
        INDEX_TRANSLATIONS[language]
    );

});


/* =====================================================
   言語コードの正規化
===================================================== */

function normalizeLanguage(code){

    if(!code) return DEFAULT_LANGUAGE;

    const value = String(code).toLowerCase();

    if(value === "zh-cn" || value === "zh-sg"){
        return "zh-CN";
    }

    if(value === "zh-tw" || value === "zh-hk"){
        return "zh-TW";
    }

    if(value.startsWith("pt")){
        return "pt-BR";
    }

    const shortCode = value.split("-")[0];

    return LANGUAGES[shortCode]
        ? shortCode
        : DEFAULT_LANGUAGE;
}

/* =====================================================
   初期言語
===================================================== */

function getInitialLanguage(){

    try {

        const saved = localStorage.getItem(STORAGE_KEY);

        if(saved && LANGUAGES[saved]){
            return saved;
        }

    } catch(e) {}

    const browserLanguage =
        navigator.languages?.[0] ||
        navigator.language ||
        DEFAULT_LANGUAGE;

    return normalizeLanguage(browserLanguage);
}

/* =====================================================
   現在の言語
===================================================== */

let currentLanguage = getInitialLanguage();

/* =====================================================
   翻訳取得
===================================================== */

function t(key){

    const current =
        window.OSHI_DICTIONARIES[currentLanguage];

    if(current && current[key] !== undefined){
        return current[key];
    }

    return window.OSHI_DICTIONARIES.ja[key] ?? key;
}


/* =====================================================
   HTML翻訳
===================================================== */

function translatePage(){

    const dictionary =
    window.OSHI_DICTIONARIES[currentLanguage];

    document.querySelectorAll("[data-i18n]")
        .forEach(element => {

            const key =
                element.getAttribute("data-i18n");

            const value =
                dictionary[key] ??
                window.OSHI_DICTIONARIES.ja[key]

            if(value !== undefined){
                element.textContent = value;
            }

        });


            // placeholder の翻訳
    document.querySelectorAll("[data-i18n-placeholder]")
        .forEach(element => {

            const key =
                element.getAttribute("data-i18n-placeholder");

            const value =
                dictionary[key] ??
                window.OSHI_DICTIONARIES.ja[key]

            if(value !== undefined){
                element.placeholder = value;
            }

        });

    // aria-label の翻訳
    document.querySelectorAll("[data-i18n-aria-label]")
        .forEach(element => {

            const key =
                element.getAttribute("data-i18n-aria-label");

            const value =
                dictionary[key] ??
                window.OSHI_DICTIONARIES.ja[key]

            if(value !== undefined){
                element.setAttribute("aria-label", value);
            }

        });

    // title 属性の翻訳
    document.querySelectorAll("[data-i18n-title]")
        .forEach(element => {

            const key =
                element.getAttribute("data-i18n-title");

            const value =
                dictionary[key] ??
                window.OSHI_DICTIONARIES.ja[key]

            if(value !== undefined){
                element.setAttribute("title", value);
            }

        });



    document.documentElement.lang =
        currentLanguage;



const title = document.getElementById("app-title");

if(title){

    let customTitle = "";

    try{

        const raw =
            localStorage.getItem("oshi_app_data");

        if(raw){

            const data = JSON.parse(raw);

            customTitle =
                data?.settings?.appTitle || "";

        }

    }catch(error){

        console.warn(
            "カスタムタイトルの読み込みに失敗しました",
            error
        );

    }

    title.textContent =
        customTitle || t("appTitle");

}




    const select =
        document.getElementById("languageSelect");

    if(select){
        select.value = currentLanguage;
    }


        // 現在の言語に合わせて国旗を更新
    const flags = {
        ja: "🇯🇵",
        en: "🇺🇸",
        ko: "🇰🇷",
        "zh-CN": "🇨🇳",
        "zh-TW": "🇹🇼",
        es: "🇪🇸",
        fr: "🇫🇷",
        de: "🇩🇪",
        "pt-BR": "🇧🇷",
        th: "🇹🇭"
    };

    const flagButton =
        document.getElementById("languageFlagButton");

    if(flagButton){
        flagButton.textContent =
            flags[currentLanguage] || "🇯🇵";
    }




}

/* =====================================================
   言語切り替え
===================================================== */

function changeLanguage(language){

    if(!LANGUAGES[language]){
        language = DEFAULT_LANGUAGE;
    }

    currentLanguage = language;

    try {
        localStorage.setItem(
            STORAGE_KEY,
            currentLanguage
        );
    } catch(e) {}

    // 国旗を更新
    const flags = {
        ja: "🇯🇵",
        en: "🇺🇸",
        ko: "🇰🇷",
        "zh-CN": "🇨🇳",
        "zh-TW": "🇹🇼",
        es: "🇪🇸",
        fr: "🇫🇷",
        de: "🇩🇪",
        "pt-BR": "🇧🇷",
        th: "🇹🇭"
    };

    const flagButton =
        document.getElementById("languageFlagButton");

    if(flagButton){
        flagButton.textContent =
            flags[currentLanguage] || "🇯🇵";
    }


    translatePage();

    window.dispatchEvent(
        new CustomEvent("languageChanged", {
            detail: {
                language: currentLanguage
            }
        })
    );

}


/* =====================================================
   外部公開
===================================================== */

window.I18n = {

    t,
    changeLanguage,
    translatePage,

    getLanguage(){
        return currentLanguage;
    },

    getLanguages(){
        return {...LANGUAGES};
    }

};

window.changeLanguage = changeLanguage;


window.toggleLanguageList = function(){

    const select =
        document.getElementById("languageSelect");

    if(!select) return;

    select.style.display =
        select.style.display === "block"
            ? "none"
            : "block";

};


/* =====================================================
   起動
===================================================== */

if(document.readyState === "loading"){

    document.addEventListener(
        "DOMContentLoaded",
        translatePage,
        {once:true}
    );

}else{

    translatePage();

}

})();
