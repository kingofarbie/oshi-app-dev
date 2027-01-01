/* =====================================================
   👨‍👩‍👧 家族スケジュール
   planner-family.js

   ・登録総数最大8人（アーカイブ済みを含む）
   ・同時表示できる家族メンバー最大4人
   ・アーカイブによる安全なメンバー整理
   ・アーカイブしたメンバーの過去予定を保持
   ・アーカイブから復元可能
   ・完全削除でメンバーと関連データを削除
   ・既存データが8人を超えていても表示・操作可能
   ・プレミアム / VIP 限定
   ・単発予定、繰り返し予定、日別例外を分離保存
   ・繰り返し予定の変更は指定日以降に適用
   ・個人予定の編集処理には干渉しない
===================================================== */

const PLANNER_FAMILY_MAX_MEMBERS = 8;
const PLANNER_FAMILY_MAX_VISIBLE_MEMBERS = 4;
const PLANNER_FAMILY_DESKTOP_LANE = 54;
const PLANNER_FAMILY_MOBILE_LANE = 46;
const PLANNER_FAMILY_MINUTES_PER_HOUR = 60;
const PLANNER_FAMILY_PIXELS_PER_30_MINUTES = 40;
const PLANNER_FAMILY_TOP_OFFSET = 15;

/* =====================================================
   共通処理
===================================================== */

function plannerFamilyIsAllowed() {
    const data = db.load();
    const plan = data.settings?.plan || "free";
    return plan === "premium" || plan === "vip";
}

function plannerFamilyEnsureData(data) {
    if (!data.familySchedule || typeof data.familySchedule !== "object") {
        data.familySchedule = {};
    }

    const family = data.familySchedule;

    if (!Array.isArray(family.members)) family.members = [];
    if (!Array.isArray(family.events)) family.events = [];
    if (!Array.isArray(family.rules)) family.rules = [];
    if (!Array.isArray(family.exceptions)) family.exceptions = [];

    return family;
}

/* アーカイブ済みを含む登録総数 */
function plannerFamilyGetTotalCount(family) {
    return family.members.length;
}

/* アーカイブされていないメンバー */
function plannerFamilyGetActiveMembers(family) {
    return family.members.filter(member => !member.archived);
}

function plannerFamilyGetActiveCount(family) {
    return plannerFamilyGetActiveMembers(family).length;
}

/* 登録総数が8人を超えているか */
function plannerFamilyIsOverLimit(family) {
    return plannerFamilyGetTotalCount(family) >
        PLANNER_FAMILY_MAX_MEMBERS;
}

/* 新規登録できるか */
function plannerFamilyCanAddMember(family) {
    return plannerFamilyGetTotalCount(family) <
        PLANNER_FAMILY_MAX_MEMBERS;
}

/*
 * 既存データが8人を超えていても、
 * 閲覧・編集・予定登録などの操作は停止しない。
 */
function plannerFamilyCanOperate() {
    if (!plannerFamilyIsAllowed()) {
        alert(I18n.t("plannerFamilyPremiumOnly"));
        return false;
    }

    return true;
}

function plannerFamilyNewId() {
    return "family-" +
        Date.now().toString(36) + "-" +
        Math.random().toString(36).slice(2, 9);
}

function plannerFamilyDateIsValid(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
}

function plannerFamilyTimeIsValid(value) {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value || "");
}

function plannerFamilyAddDays(dateString, amount) {
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    date.setUTCDate(date.getUTCDate() + amount);

    return [
        date.getUTCFullYear(),
        String(date.getUTCMonth() + 1).padStart(2, "0"),
        String(date.getUTCDate()).padStart(2, "0")
    ].join("-");
}

function plannerFamilyWeekday(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

function plannerFamilyToday() {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
}

function plannerFamilyAskDate(message, defaultValue) {
    const value = prompt(message, defaultValue || "");

    if (value === null) return null;

    const result = value.trim();

    if (!plannerFamilyDateIsValid(result)) {
        alert(I18n.t("plannerFamilyInvalidDate"));
        return undefined;
    }

    return result;
}


function plannerFamilyAskTime(message, defaultValue) {
    const value = prompt(message, defaultValue || "09:00");

    if (value === null) return null;

    const result = value.trim();

    if (!plannerFamilyTimeIsValid(result)) {
        alert(I18n.t("plannerFamilyInvalidTime"));
        return undefined;
    }

    return result;
}



function plannerFamilyAskTitle(message, defaultValue, maxLength = 5) {
    const value = prompt(message, defaultValue || "");

    if (value === null) return null;

    const result = value.trim();

    if (!result || [...result].length > maxLength) {
        alert(I18n.t("plannerFamilyInvalidName"));
        return undefined;
    }

    return result;
}



function plannerFamilyGetSelectedDate() {
    if (
        typeof selectedCalendarDate !== "undefined" &&
        plannerFamilyDateIsValid(selectedCalendarDate)
    ) {
        return selectedCalendarDate;
    }

    const stored = localStorage.getItem("oshi_last_planner_date");

    if (plannerFamilyDateIsValid(stored)) return stored;

    return plannerFamilyToday();
}

function plannerFamilyGetMember(memberId) {
    const data = db.load();
    const family = plannerFamilyEnsureData(data);

    return family.members.find(member => member.id === memberId) || null;
}

function plannerFamilySave(data) {
    db.save(data);
}

/* アーカイブ日を取得。古いバックアップには今日を使用 */
function plannerFamilyGetArchiveDate(member) {
    if (plannerFamilyDateIsValid(member.archivedAtDate)) {
        return member.archivedAtDate;
    }

    return plannerFamilyToday();
}

/* アーカイブしたメンバーに指定日の予定があるか */
function plannerFamilyArchivedHasEvents(memberId, date, family) {
    const archiveMember = family.members.find(
        member => member.id === memberId
    );

    if (!archiveMember || !archiveMember.archived) return false;

    const archiveDate = plannerFamilyGetArchiveDate(archiveMember);

    if (date > archiveDate) return false;

    const hasSingleEvent = family.events.some(event => {
        if (event.memberId !== memberId) return false;

        const startDate = event.startDate || event.date;
        let endDate = event.endDate;

        if (!plannerFamilyDateIsValid(endDate)) {
            endDate = plannerFamilyAddDays(
                startDate,
                event.endTime <= event.startTime ? 1 : 0
            );
        }

        return (
            plannerFamilyDateIsValid(startDate) &&
            date >= startDate &&
            date <= endDate
        );
    });

    if (hasSingleEvent) return true;

    return family.rules.some(rule => {
        if (rule.memberId !== memberId) return false;

        const crossesMidnight = rule.endTime <= rule.startTime;
        const previousDate = plannerFamilyAddDays(date, -1);

        const datesToCheck = crossesMidnight
            ? [date, previousDate]
            : [date];

        return datesToCheck.some(occurrenceDate => {
            if (
                occurrenceDate < rule.startDate ||
                occurrenceDate > rule.endDate
            ) {
                return false;
            }

            if (
                !Array.isArray(rule.weekdays) ||
                !rule.weekdays.includes(
                    plannerFamilyWeekday(occurrenceDate)
                )
            ) {
                return false;
            }

            return !family.exceptions.some(exception =>
                exception.ruleId === rule.id &&
                exception.date === occurrenceDate &&
                exception.action === "skip"
            );
        });
    });
}

function plannerFamilyHasOverlap(
    family,
    memberId,
    startDate,
    startTime,
    endDate,
    endTime,
    excludeEventId = null
) {
    function toMinutes(time) {
        const parts = String(time || "").split(":").map(Number);

        if (
            parts.length !== 2 ||
            !Number.isInteger(parts[0]) ||
            !Number.isInteger(parts[1]) ||
            parts[0] < 0 ||
            parts[0] > 23 ||
            parts[1] < 0 ||
            parts[1] > 59
        ) {
            return null;
        }

        return parts[0] * 60 + parts[1];
    }

    function toDateTime(date, time) {
        if (!plannerFamilyDateIsValid(date)) return null;

        const minutes = toMinutes(time);
        if (minutes === null) return null;

        return Date.parse(`${date}T00:00:00Z`) / 60000 + minutes;
    }

    const newStart = toDateTime(startDate, startTime);
    const newEnd = toDateTime(endDate, endTime);

    if (
        newStart === null ||
        newEnd === null ||
        newEnd <= newStart
    ) {
        return false;
    }

    return family.events.some(event => {
        if (event.memberId !== memberId) return false;
        if (excludeEventId && event.id === excludeEventId) return false;

        const existingStartDate = event.startDate || event.date;
        let existingEndDate = event.endDate;

        if (!plannerFamilyDateIsValid(existingEndDate)) {
            existingEndDate = plannerFamilyAddDays(
                existingStartDate,
                event.endTime <= event.startTime ? 1 : 0
            );
        }

        const existingStart = toDateTime(
            existingStartDate,
            event.startTime
        );

        const existingEnd = toDateTime(
            existingEndDate,
            event.endTime
        );

        if (
            existingStart === null ||
            existingEnd === null ||
            existingEnd <= existingStart
        ) {
            return false;
        }

        return newStart < existingEnd && newEnd > existingStart;
    });
}

/* =====================================================
   画面共通
===================================================== */

function plannerFamilyCreateScreen(id, zIndex) {
    let screen = document.getElementById(id);

    if (screen) return screen;

    screen = document.createElement("section");
    screen.id = id;
    screen.className = "planner-family-screen";
    screen.style.zIndex = String(zIndex);
    screen.setAttribute("role", "dialog");
    screen.setAttribute("aria-modal", "true");

    document.body.appendChild(screen);

    return screen;
}

function plannerFamilyMakeButton(label, handler, className = "") {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;

    if (className) button.className = className;

    button.addEventListener("click", handler);

    return button;
}

function plannerFamilyMakeHeader(backLabel, backHandler, title) {
    const header = document.createElement("div");
    header.className = "planner-family-header";

    header.appendChild(
        plannerFamilyMakeButton(backLabel, backHandler)
    );

    const heading = document.createElement("h2");
    heading.textContent = title;

    header.appendChild(heading);

    return header;
}

/* =====================================================
   家族管理画面
===================================================== */

function closePlannerFamily() {
    const screen = document.getElementById("plannerFamilyScreen");

    if (screen) screen.style.display = "none";
}

/* 表示ONは最大4人まで */
function plannerFamilyToggleMember(memberId) {
    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const member = family.members.find(item => item.id === memberId);

    if (!member || member.archived) return;

    if (!member.enabled) {
        const visibleCount = plannerFamilyGetActiveMembers(family)
            .filter(item => item.enabled).length;

        if (visibleCount >= PLANNER_FAMILY_MAX_VISIBLE_MEMBERS) {
            alert(I18n.t("plannerFamilyMaxVisible"));
            return;
        }
    }

    member.enabled = !member.enabled;

    plannerFamilySave(data);
    plannerFamilyRenderMembers();
    plannerFamilyRenderLanes();
}

/*
 * アーカイブ。
 * events / rules / exceptions は一切変更しない。
 * アーカイブしても登録枠は空かない。
 */
function plannerFamilyDeleteMember(memberId) {
    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const member = family.members.find(item => item.id === memberId);

    if (!member || member.archived) return;

    if (!confirm(
        I18n.t("plannerFamilyArchiveConfirm")
            .replace("{name}", member.name)
    )) {
        return;
    }

    member.archived = true;
    member.archivedAtDate = plannerFamilyToday();
    member.enabled = false;

    plannerFamilySave(data);
    plannerFamilyRenderMembers();
    plannerFamilyRenderLanes();

    const screen = document.getElementById("plannerFamilyMemberScreen");

    if (screen && screen.dataset.memberId === memberId) {
        screen.style.display = "none";
    }
}

/*
 * 完全削除。
 * 対象メンバーの単発予定・繰り返し予定・例外を削除する。
 * 他のメンバーのデータには触れない。
 */
function plannerFamilyPermanentDeleteMember(memberId) {
    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const member = family.members.find(item => item.id === memberId);

    if (!member) return;

    const memberEvents = family.events.filter(
        event => event.memberId === memberId
    );

    const memberRules = family.rules.filter(
        rule => rule.memberId === memberId
    );

    const ruleIds = new Set(
        memberRules.map(rule => rule.id)
    );

    const memberExceptions = family.exceptions.filter(exception =>
        exception.memberId === memberId ||
        ruleIds.has(exception.ruleId)
    );

    const message =
        I18n.t("plannerFamilyPermanentDeleteConfirm")
            .replace("{name}", member.name)
            .replace("{events}", String(memberEvents.length))
            .replace("{rules}", String(memberRules.length))
            .replace("{exceptions}", String(memberExceptions.length));

    if (!confirm(message)) return;


    family.events = family.events.filter(
        event => event.memberId !== memberId
    );

    family.rules = family.rules.filter(
        rule => rule.memberId !== memberId
    );

    family.exceptions = family.exceptions.filter(exception =>
        exception.memberId !== memberId &&
        !ruleIds.has(exception.ruleId)
    );

    family.members = family.members.filter(
        item => item.id !== memberId
    );

    plannerFamilySave(data);

    const memberScreen =
        document.getElementById("plannerFamilyMemberScreen");

    if (memberScreen && memberScreen.dataset.memberId === memberId) {
        memberScreen.style.display = "none";
    }

    const detailScreen =
        document.getElementById("plannerFamilyDetailScreen");

    if (detailScreen) {
        detailScreen.style.display = "none";
    }

    plannerFamilyRenderMembers();
    plannerFamilyRenderLanes();

    alert(
        I18n.t("plannerFamilyPermanentDeleteSuccess")
            .replace("{name}", member.name) +
        "\n" +
        I18n.t("plannerFamilySlotFreed")
    );
}

/* アーカイブしたメンバーを復元 */
function plannerFamilyRestoreMember(memberId) {
    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const member = family.members.find(item => item.id === memberId);

    if (!member || !member.archived) return;

    if (!confirm(
        I18n.t("plannerFamilyRestoreConfirm")
            .replace("{name}", member.name)
    )) {
        return;
    }

    delete member.archived;
    delete member.archivedAtDate;

    /* 復元時は表示OFF。表示人数4人の上限を守る */
    member.enabled = false;

    plannerFamilySave(data);
    plannerFamilyRenderMembers();
    plannerFamilyRenderLanes();
}

/* =====================================================
   家族メンバー別の予定管理画面
===================================================== */

function plannerFamilyOpenMember(memberId) {
    if (!plannerFamilyCanOperate()) return;

    const member = plannerFamilyGetMember(memberId);

    if (!member || member.archived) return;

    const screen = plannerFamilyCreateScreen(
        "plannerFamilyMemberScreen",
        10001
    );

    screen.dataset.memberId = memberId;
    screen.replaceChildren();

    const header = document.createElement("div");
    header.className = "planner-family-header";
    header.style.display = "flex";
    header.style.alignItems = "center";
    header.style.justifyContent = "space-between";
    header.style.width = "100%";
    header.style.boxSizing = "border-box";
    header.style.gap = "8px";

    const heading = document.createElement("h2");
    heading.textContent =
        `${member.icon || "🧒"} ` +
        I18n.t("plannerFamilyMemberScheduleTitle")
        .replace("{name}", member.name);    
    heading.style.margin = "0";
    heading.style.flex = "1";
    heading.style.minWidth = "0";

    const actions = document.createElement("div");
    actions.style.display = "flex";
    actions.style.alignItems = "center";
    actions.style.gap = "8px";
    actions.style.flexShrink = "0";

    const addEventButton = plannerFamilyMakeButton(
        "＋",
        () => plannerFamilyAddEvent(memberId)
    );
    addEventButton.title = I18n.t("plannerFamilyAddEvent");
    addEventButton.setAttribute("aria-label", I18n.t("plannerFamilyAddEvent"));

    const addRuleButton = plannerFamilyMakeButton(
        "🔁",
        () => plannerFamilyAddRule(memberId)
    );
    addRuleButton.title = I18n.t("plannerFamilyAddRule");
    addRuleButton.setAttribute("aria-label", I18n.t("plannerFamilyAddRule"));

    const closeButton = plannerFamilyMakeButton(
        "✕",
        plannerFamilyCloseMember,
        "planner-family-modal-close"
    );
    closeButton.title = I18n.t("plannerFamilyBackToSchedule");
    closeButton.setAttribute("aria-label", I18n.t("plannerFamilyBackToSchedule"));

    actions.append(addEventButton, addRuleButton, closeButton);
    header.append(heading, actions);
    screen.appendChild(header);

    const list = document.createElement("div");
    list.id = "plannerFamilyMemberEvents";
    screen.appendChild(list);

    const bulkDeleteButton = plannerFamilyMakeButton(
        I18n.t("plannerFamilyBulkDeleteButton"),
        plannerFamilyOpenBulkDelete
    );    

    bulkDeleteButton.className = "planner-family-bulk-delete-button";
    screen.appendChild(bulkDeleteButton);

    screen.style.display = "block";

    plannerFamilyRenderEvents(memberId);
}

function plannerFamilyCloseMember() {
    const screen = document.getElementById("plannerFamilyMemberScreen");

    if (screen) screen.style.display = "none";
}


function plannerFamilyRenderEvents(memberId) {
    const screen = document.getElementById("plannerFamilyMemberScreen");
    const list = document.getElementById("plannerFamilyMemberEvents");

    if (!screen || !list) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const member = family.members.find(item => item.id === memberId);

    if (!member || member.archived) return;

    const events = family.events
        .filter(event => event.memberId === memberId)
        .sort((a, b) => {
            const dateA = a.startDate || a.date || "";
            const dateB = b.startDate || b.date || "";
            const dateOrder = String(dateB).localeCompare(String(dateA));

            return dateOrder ||
                String(b.startTime || "").localeCompare(String(a.startTime || ""));
        })
        .slice(0, 20)
        .map(event => {
            const startDate = event.startDate || event.date || "";
            let endDate = event.endDate || "";

            if (!plannerFamilyDateIsValid(endDate)) {
                endDate = plannerFamilyAddDays(
                    startDate,
                    event.endTime <= event.startTime ? 1 : 0
                );
            }

            return {
                date: startDate,
                endDate,
                title: event.title,
                startTime: event.startTime,
                endTime: event.endTime,
                kind: "単発",
                eventId: event.id,
                sortDate: startDate
            };
        });

    const rules = family.rules
        .filter(rule => rule.memberId === memberId)
        .sort((a, b) => {
            const dateOrder = String(b.startDate).localeCompare(String(a.startDate));
            return dateOrder ||
                String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
        })
        .slice(0, 10)
        .map(rule => ({
            date: `${rule.startDate} ～ ${rule.endDate}`,
            endDate: "",
            title: rule.title,
            startTime: rule.startTime,
            endTime: rule.endTime,
            kind: "繰り返し",
            ruleId: rule.id,
            weekdays: rule.weekdays,
            sortDate: rule.startDate
        }));

    const all = [...events, ...rules].sort((a, b) =>
        String(b.sortDate).localeCompare(String(a.sortDate))
    );

    list.replaceChildren();

    if (all.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = I18n.t("plannerFamilyNoEvents");
        list.appendChild(empty);
        return;
    }

    all.forEach(event => {
        const row = document.createElement("div");
        row.className = "planner-family-member";

        const details = document.createElement("div");
        details.className = "planner-family-event-details";

        const title = document.createElement("strong");
        title.textContent = event.title;

        const time = document.createElement("div");

        if (event.kind === "単発") {
            time.textContent =
                `${I18n.t("plannerFamilyStart")} ${event.date} ${event.startTime}　` +
                `${I18n.t("plannerFamilyEnd")} ${event.endDate} ${event.endTime}`;
        } else {
            time.textContent =
                `${event.date}　${event.startTime}〜${event.endTime}`;
        }

        const kind = document.createElement("small");
        kind.textContent = event.kind === "単発"
            ? I18n.t("plannerFamilySingle")
            : I18n.t("plannerFamilyRecurring");

        details.append(title, time, kind);

        const actions = document.createElement("div");
        actions.className = "planner-family-member-actions";

        const edit = plannerFamilyMakeButton(
            "✏️",
            () => {
                if (!plannerFamilyCanOperate()) return;

                if (event.kind === "単発") {
                    plannerFamilyEditEvent(event.eventId);
                } else {
                    plannerFamilyEditRule(event.ruleId);
                }
            },
            "planner-family-icon-button"
        );

        edit.title = I18n.t("plannerFamilyEdit");
        edit.setAttribute("aria-label", I18n.t("plannerFamilyEdit"));

        const remove = plannerFamilyMakeButton(
            "🗑️",
            () => {
                if (!plannerFamilyCanOperate()) return;

                if (event.kind === "単発") {
                    plannerFamilyDeleteEvent(event.eventId);
                } else {
                    plannerFamilyDeleteRule(event.ruleId);
                }
            },
            "planner-family-icon-button"
        );

        remove.title = I18n.t("plannerFamilyDelete");
        remove.setAttribute("aria-label", I18n.t("plannerFamilyDelete"));

        actions.append(edit, remove);
        row.append(details, actions);
        list.appendChild(row);
    });

    const counts = document.createElement("small");
    counts.className = "planner-family-event-history-note";
    counts.textContent =
        I18n.t("plannerFamilyEventCounts")
            .replace("{events}", String(events.length))
            .replace("{rules}", String(rules.length));

    list.appendChild(counts);
}

/* =====================================================
   単発予定
===================================================== */

function plannerFamilyEditEvent(eventId) {
    if (!plannerFamilyCanOperate()) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const event = family.events.find(item => item.id === eventId);

    if (!event) return;

    const member = family.members.find(
        item => item.id === event.memberId
    );
    if (!member || member.archived) return;

    const startDateDefault = event.startDate || event.date || "";
    let endDateDefault = event.endDate || "";

    if (!plannerFamilyDateIsValid(endDateDefault)) {
        endDateDefault = plannerFamilyAddDays(
            startDateDefault,
            event.endTime <= event.startTime ? 1 : 0
        );
    }

    plannerFamilyOpenFormModal({
        title: I18n.t("plannerFamilyEditEventTitle"),
        fields: [
            {
                name: "startDate",
                label: I18n.t("plannerFamilyStartDate"),
                type: "date",
                value: startDateDefault
            },
            {
                name: "startTime",
                label: I18n.t("plannerFamilyStartTime"),
                type: "time",
                value: event.startTime
            },
            {
                name: "endDate",
                label: I18n.t("plannerFamilyEndDate"),
                type: "date",
                value: endDateDefault
            },
            {
                name: "endTime",
                label: I18n.t("plannerFamilyEndTime"),
                type: "time",
                value: event.endTime
            },
            {
                name: "title",
                label: I18n.t("plannerFamilyEventTitleLabel"),
                type: "text",
                maxLength: 5,
                value: event.title || "",
                placeholder: I18n.t("plannerFamilyExamplePiano")
            }
        ],

        onSubmit(values) {
            if (!plannerFamilyCanOperate()) return false;

            if (
                !plannerFamilyDateIsValid(values.startDate) ||
                !plannerFamilyDateIsValid(values.endDate)
            ) {
                alert(I18n.t("plannerFamilyEnterValidStartEndDates"));
                return false;
            }

            if (values.endDate < values.startDate) {
                alert(I18n.t("plannerFamilyEndDateAfterStart"));
                return false;
            }

            if (
                !plannerFamilyTimeIsValid(values.startTime) ||
                !plannerFamilyTimeIsValid(values.endTime)
            ) {
                alert(I18n.t("plannerFamilyEnterValidTimes"));
                return false;
            }

            if (
                values.endDate === values.startDate &&
                values.endTime <= values.startTime
            ) {
                alert(I18n.t("plannerFamilyEndAfterStart"));
                return false;
            }

            if (
                !values.title ||
                [...values.title].length < 1 ||
                [...values.title].length > 5
            ) {
                alert(I18n.t("plannerFamilyEventTitleLengthError"));
                return false;
            }

            if (
                plannerFamilyHasOverlap(
                    family,
                    event.memberId,
                    values.startDate,
                    values.startTime,
                    values.endDate,
                    values.endTime,
                    event.id
                )
            ) {
                alert(I18n.t("plannerFamilyTimeOverlap"));
                return false;
            }

            event.startDate = values.startDate;
            event.startTime = values.startTime;
            event.endDate = values.endDate;
            event.endTime = values.endTime;
            event.title = values.title;
            event.date = values.startDate;

            plannerFamilySave(data);
            plannerFamilyRenderEvents(event.memberId);
            plannerFamilyRenderLanes();

            return true;
        }
    });
}

function plannerFamilyDeleteEvent(eventId) {
    if (!plannerFamilyCanOperate()) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const event = family.events.find(item => item.id === eventId);

    if (!event) return;

    const member = family.members.find(
        item => item.id === event.memberId
    );
    if (!member || member.archived) return;

    if (!confirm(
        I18n.t("plannerFamilyDeleteEventConfirm")
            .replace("{title}", event.title)
    )) {
        return;
    }

    family.events = family.events.filter(item => item.id !== eventId);

    plannerFamilySave(data);
    plannerFamilyRenderEvents(event.memberId);
    plannerFamilyRenderLanes();
}

/* =====================================================
   繰り返し予定
===================================================== */

function plannerFamilyEditRule(ruleId) {
    if (!plannerFamilyCanOperate()) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const rule = family.rules.find(item => item.id === ruleId);

    if (!rule) return;

    const member = family.members.find(
        item => item.id === rule.memberId
    );
    if (!member || member.archived) return;

    const today = plannerFamilyToday();

    plannerFamilyOpenFormModal({
        title: I18n.t("plannerFamilyEditRuleTitle"),
        fields: [
            {
                name: "title",
                label: I18n.t("plannerFamilyEventTitleLabel"),
                type: "text",
                maxLength: 5,
                value: rule.title || "",
                placeholder: I18n.t("plannerFamilyExamplePiano")
            },
            {
                name: "effectiveFrom",
                label: I18n.t("plannerFamilyEffectiveFrom"),
                type: "date",
                value: today < rule.startDate ? rule.startDate : today
            },
            {
                name: "startTime",
                label: I18n.t("plannerFamilyStartTime"),
                type: "time",
                value: rule.startTime
            },
            {
                name: "endDate",
                label: I18n.t("plannerFamilyRepeatEndDate"),
                type: "date",
                value: rule.endDate
            },
            {
                name: "endTime",
                label: I18n.t("plannerFamilyEndTime"),
                type: "time",
                value: rule.endTime
            },
            {
                name: "weekdays",
                label: I18n.t("plannerFamilyRepeatWeekdays"),
                type: "checkboxes",
                value: Array.isArray(rule.weekdays)
                    ? [...rule.weekdays]
                    : [],
                help: I18n.t("plannerFamilySelectChangedWeekdays")
            }
        ],

        onSubmit(values) {
            if (!plannerFamilyCanOperate()) return false;

            if (
                !plannerFamilyDateIsValid(values.effectiveFrom) ||
                !plannerFamilyDateIsValid(values.endDate) ||
                values.endDate < values.effectiveFrom
            ) {
                alert(I18n.t("plannerFamilyInvalidEffectivePeriod"));
                return false;
            }

            if (!Array.isArray(values.weekdays) || !values.weekdays.length) {
                alert(I18n.t("plannerFamilySelectAtLeastOneWeekday"));
                return false;
            }

            if (
                !values.title ||
                [...values.title].length < 1 ||
                [...values.title].length > 5
            ) {
                alert(I18n.t("plannerFamilyEventTitleLengthError"));
                return false;
            }

            if (
                !plannerFamilyTimeIsValid(values.startTime) ||
                !plannerFamilyTimeIsValid(values.endTime) ||
                values.endTime <= values.startTime
            ) {
                alert(I18n.t("plannerFamilyEndTimeAfterStart"));
                return false;
            }

            let date = values.effectiveFrom;
            let hasOverlap = false;

            while (date <= values.endDate && !hasOverlap) {
                if (values.weekdays.includes(plannerFamilyWeekday(date))) {
                    const newStart = Date.parse(
                        `${date}T${values.startTime}:00Z`
                    );
                    const newEnd = Date.parse(
                        `${date}T${values.endTime}:00Z`
                    );

                    hasOverlap = family.events.some(event => {
                        if (event.memberId !== rule.memberId) return false;

                        const eventStartDate = event.startDate || event.date;
                        let eventEndDate = event.endDate;

                        if (!plannerFamilyDateIsValid(eventEndDate)) {
                            eventEndDate = plannerFamilyAddDays(
                                eventStartDate,
                                event.endTime <= event.startTime ? 1 : 0
                            );
                        }

                        const eventStart = Date.parse(
                            `${eventStartDate}T${event.startTime}:00Z`
                        );
                        const eventEnd = Date.parse(
                            `${eventEndDate}T${event.endTime}:00Z`
                        );

                        return (
                            Number.isFinite(newStart) &&
                            Number.isFinite(newEnd) &&
                            Number.isFinite(eventStart) &&
                            Number.isFinite(eventEnd) &&
                            newStart < eventEnd &&
                            newEnd > eventStart
                        );
                    });

                    if (!hasOverlap) {
                        hasOverlap = family.rules.some(otherRule => {
                            if (otherRule.id === rule.id) return false;
                            if (otherRule.memberId !== rule.memberId) return false;

                            if (
                                date < otherRule.startDate ||
                                date > otherRule.endDate
                            ) {
                                return false;
                            }

                            if (
                                !Array.isArray(otherRule.weekdays) ||
                                !otherRule.weekdays.includes(
                                    plannerFamilyWeekday(date)
                                )
                            ) {
                                return false;
                            }

                            const otherStart = Date.parse(
                                `${date}T${otherRule.startTime}:00Z`
                            );
                            const otherEnd = Date.parse(
                                `${date}T${otherRule.endTime}:00Z`
                            );

                            return (
                                Number.isFinite(newStart) &&
                                Number.isFinite(newEnd) &&
                                Number.isFinite(otherStart) &&
                                Number.isFinite(otherEnd) &&
                                newStart < otherEnd &&
                                newEnd > otherStart
                            );
                        });
                    }
                }

                date = plannerFamilyAddDays(date, 1);
            }

            if (hasOverlap) {
                alert(I18n.t("plannerFamilyTimeOverlap"));
                return false;
            }

            if (values.effectiveFrom <= rule.startDate) {
                family.rules = family.rules.filter(
                    item => item.id !== rule.id
                );
            } else {
                const previousDate = plannerFamilyAddDays(
                    values.effectiveFrom,
                    -1
                );

                if (previousDate < rule.endDate) {
                    rule.endDate = previousDate;
                }
            }

            family.rules.push({
                id: plannerFamilyNewId(),
                memberId: rule.memberId,
                title: values.title,
                weekdays: values.weekdays,
                startDate: values.effectiveFrom,
                endDate: values.endDate,
                startTime: values.startTime,
                endTime: values.endTime,
                createdAt: plannerFamilyToday()
            });

            plannerFamilySave(data);
            plannerFamilyRenderEvents(rule.memberId);
            plannerFamilyRenderLanes();

            return true;
        }
    });
}

function plannerFamilyDeleteRule(ruleId) {
    if (!plannerFamilyCanOperate()) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const rule = family.rules.find(item => item.id === ruleId);

    if (!rule) return;

    const member = family.members.find(
        item => item.id === rule.memberId
    );
    if (!member || member.archived) return;

    const effectiveFrom = plannerFamilyAskDate(
        I18n.t("plannerFamilyEndRepeatPrompt"),
        plannerFamilyToday()
    );

    if (effectiveFrom === null || effectiveFrom === undefined) return;

    if (!confirm(
        I18n.t("plannerFamilyDeleteRuleConfirm")
            .replace("{title}", rule.title)
            .replace("{date}", effectiveFrom)
    )) {
        return;
    }

    if (effectiveFrom <= rule.startDate) {
        family.rules = family.rules.filter(item => item.id !== rule.id);
    } else {
        rule.endDate = plannerFamilyAddDays(effectiveFrom, -1);
    }

    plannerFamilySave(data);
    plannerFamilyRenderEvents(rule.memberId);
    plannerFamilyRenderLanes();
}


/* =====================================================
   特定日だけの例外
===================================================== */

function plannerFamilySkipOccurrence(ruleId, date) {
    if (!plannerFamilyCanOperate()) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const rule = family.rules.find(item => item.id === ruleId);

    if (!rule) return;

    const member = family.members.find(
        item => item.id === rule.memberId
    );
    if (!member || member.archived) return;

    const exists = family.exceptions.some(exception =>
        exception.ruleId === ruleId &&
        exception.date === date &&
        exception.action === "skip"
    );

    if (!exists) {
        family.exceptions.push({
            id: plannerFamilyNewId(),
            ruleId,
            memberId: rule.memberId,
            date,
            action: "skip"
        });
    }

    plannerFamilySave(data);
    plannerFamilyRenderEvents(rule.memberId);
    plannerFamilyRenderLanes();
}

/* =====================================================
   指定日の家族予定を取得
   ※アーカイブ済みメンバーの過去予定も取得する
===================================================== */

function plannerFamilyGetEventsForDate(memberId, date) {
    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const events = [];

    function addSegment(item, originalDate, startTime, endTime, sourceType) {
        events.push({
            ...item,
            date: originalDate,
            displayDate: date,
            displayStartTime: startTime,
            displayEndTime: endTime,
            sourceType
        });
    }

    family.events.forEach(event => {
        if (event.memberId !== memberId) return;

        const startDate = event.startDate || event.date;
        if (!plannerFamilyDateIsValid(startDate)) return;

        let endDate = event.endDate;

        if (!plannerFamilyDateIsValid(endDate)) {
            endDate = plannerFamilyAddDays(
                startDate,
                event.endTime <= event.startTime ? 1 : 0
            );
        }

        if (endDate < startDate) return;
        if (date < startDate || date > endDate) return;

        const isStartDate = date === startDate;
        const isEndDate = date === endDate;

        const segmentStart = isStartDate ? event.startTime : "00:00";
        const segmentEnd = isEndDate ? event.endTime : "24:00";

        addSegment(
            {
                id: event.id,
                memberId,
                title: event.title,
                startTime: event.startTime,
                endTime: event.endTime,
                startDate,
                endDate,
                eventId: event.id
            },
            startDate,
            segmentStart,
            segmentEnd,
            "event"
        );
    });

    family.rules.forEach(rule => {
        if (rule.memberId !== memberId) return;

        const crossesMidnight = rule.endTime <= rule.startTime;

        function addRuleOccurrence(
            occurrenceDate,
            segmentStart,
            segmentEnd
        ) {
            if (
                occurrenceDate < rule.startDate ||
                occurrenceDate > rule.endDate
            ) {
                return;
            }

            if (
                !Array.isArray(rule.weekdays) ||
                !rule.weekdays.includes(plannerFamilyWeekday(occurrenceDate))
            ) {
                return;
            }

            const skipped = family.exceptions.some(exception =>
                exception.ruleId === rule.id &&
                exception.date === occurrenceDate &&
                exception.action === "skip"
            );

            if (skipped) return;

            addSegment(
                {
                    id: `${rule.id}-${occurrenceDate}`,
                    memberId,
                    title: rule.title,
                    startTime: rule.startTime,
                    endTime: rule.endTime,
                    ruleId: rule.id
                },
                occurrenceDate,
                segmentStart,
                segmentEnd,
                "rule"
            );
        }

        if (date >= rule.startDate && date <= rule.endDate) {
            addRuleOccurrence(
                date,
                rule.startTime,
                crossesMidnight ? "24:00" : rule.endTime
            );
        }

        if (crossesMidnight) {
            const previousDate = plannerFamilyAddDays(date, -1);

            addRuleOccurrence(previousDate, "00:00", rule.endTime);
        }
    });

    return events;
}

/* =====================================================
   家族予定の詳細
===================================================== */

function plannerFamilyShowEventDetail(event) {
    const member = plannerFamilyGetMember(event.memberId);

    if (!member) return;

    const isArchived = !!member.archived;
    const canEdit = !isArchived && plannerFamilyIsAllowed();

    const screen = plannerFamilyCreateScreen(
        "plannerFamilyDetailScreen",
        10002
    );

    screen.replaceChildren();

    screen.appendChild(
        plannerFamilyMakeHeader(
            "← " + I18n.t("plannerFamilyClose"),
            () => {
                screen.style.display = "none";
            },
            I18n.t("plannerFamilyEventDetailTitle")
        )
    );

    const detail = document.createElement("div");
    detail.className = "planner-family-detail";

    const title = document.createElement("h3");
    title.textContent = event.title;

    const memberName = document.createElement("p");
    memberName.textContent =
        `${member.icon || "🧒"} ${member.name}` +
        (isArchived
            ? I18n.t("plannerFamilyArchivedLabel")
            : "");

    const date = document.createElement("p");
    const time = document.createElement("p");

    if (event.sourceType === "event") {
        const startDate = event.startDate || event.date || "";
        let endDate = event.endDate || "";

        if (!plannerFamilyDateIsValid(endDate)) {
            endDate = plannerFamilyAddDays(
                startDate,
                event.endTime <= event.startTime ? 1 : 0
            );
        }

        date.textContent =
            I18n.t("plannerFamilyStartDatePrefix") +
            startDate +
            "\n" +
            I18n.t("plannerFamilyEndDatePrefix") +
            endDate;

        time.textContent =
            I18n.t("plannerFamilyStartTimePrefix") +
            event.startTime +
            "\n" +
            I18n.t("plannerFamilyEndTimePrefix") +
            event.endTime;
    } else {
        date.textContent = event.date;
        time.textContent =
            `${event.startTime}〜${event.endTime}`;
    }

    const type = document.createElement("p");
    type.textContent =
        event.sourceType === "rule"
            ? I18n.t("plannerFamilyRecurring")
            : I18n.t("plannerFamilySingle");

    detail.append(title, memberName, date, time, type);
    screen.appendChild(detail);

    if (canEdit && event.sourceType === "event") {
        screen.appendChild(
            plannerFamilyMakeButton(
                I18n.t("plannerFamilyEdit"),
                () => {
                    if (!plannerFamilyCanOperate()) return;
                    screen.style.display = "none";
                    plannerFamilyEditEvent(event.eventId);
                }
            )
        );

        screen.appendChild(
            plannerFamilyMakeButton(
                I18n.t("plannerFamilyDelete"),
                () => {
                    if (!plannerFamilyCanOperate()) return;
                    screen.style.display = "none";
                    plannerFamilyDeleteEvent(event.eventId);
                }
            )
        );
    } else if (canEdit) {
        screen.appendChild(
            plannerFamilyMakeButton(
                I18n.t("plannerFamilyEditRecurringSettings"),
                () => {
                    if (!plannerFamilyCanOperate()) return;
                    screen.style.display = "none";
                    plannerFamilyEditRule(event.ruleId);
                }
            )
        );

        screen.appendChild(
            plannerFamilyMakeButton(
                I18n.t("plannerFamilySkipThisOccurrence"),
                () => {
                    if (!plannerFamilyCanOperate()) return;

                    if (!confirm(
                        I18n.t("plannerFamilySkipOccurrenceConfirm")
                            .replace("{date}", event.date)
                            .replace("{title}", event.title)
                    )) {
                        return;
                    }

                    screen.style.display = "none";
                    plannerFamilySkipOccurrence(event.ruleId, event.date);
                }
            )
        );

        screen.appendChild(
            plannerFamilyMakeButton(
                I18n.t("plannerFamilyEndRecurringFromHere"),
                () => {
                    if (!plannerFamilyCanOperate()) return;
                    screen.style.display = "none";
                    plannerFamilyDeleteRule(event.ruleId);
                }
            )
        );
    } else if (isArchived) {
        const note = document.createElement("p");
        note.textContent =
            I18n.t("plannerFamilyArchivedViewNote");
        screen.appendChild(note);
    }

    screen.style.display = "block";
}


/* =====================================================
   入力モーダル
===================================================== */

function plannerFamilyOpenFormModal({
    title,
    fields,
    submitLabel = I18n.t("plannerFamilySave"),
    onSubmit
}) {
    document.getElementById("plannerFamilyFormModal")?.remove();

    const overlay = document.createElement("div");
    overlay.id = "plannerFamilyFormModal";
    overlay.className = "planner-family-form-overlay";

    const modal = document.createElement("form");
    modal.className = "planner-family-form-modal";

    const heading = document.createElement("h2");
    heading.textContent = title;

    const close = document.createElement("button");
    close.type = "button";
    close.className = "planner-family-modal-close";
    close.textContent = "✕";
    close.setAttribute(
        "aria-label",
        I18n.t("plannerFamilyClose")
    );
    close.addEventListener("click", () => overlay.remove());

    const top = document.createElement("div");
    top.className = "planner-family-modal-top";
    top.append(heading, close);

    const fieldMap = {};

    fields.forEach(field => {
        const label = document.createElement("label");
        label.className = "planner-family-form-field";
        label.textContent = field.label;

        let input;

        if (field.type === "checkboxes") {
            input = document.createElement("div");
            input.className = "planner-family-weekdays";

            const weekdayNames = [
                I18n.t("plannerFamilyWeekdaySun"),
                I18n.t("plannerFamilyWeekdayMon"),
                I18n.t("plannerFamilyWeekdayTue"),
                I18n.t("plannerFamilyWeekdayWed"),
                I18n.t("plannerFamilyWeekdayThu"),
                I18n.t("plannerFamilyWeekdayFri"),
                I18n.t("plannerFamilyWeekdaySat")
            ];

            weekdayNames.forEach((day, index) => {
                const item = document.createElement("label");
                item.className = "planner-family-weekday";

                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.value = String(index);
                checkbox.checked = (field.value || []).includes(index);

                const text = document.createElement("span");
                text.textContent = day;

                item.append(checkbox, text);
                input.appendChild(item);
            });
        } else {
            input = document.createElement("input");
            input.type = field.type || "text";
            input.value = field.value ?? "";

            if (field.placeholder) input.placeholder = field.placeholder;
            if (field.maxLength) input.maxLength = field.maxLength;
            if (field.required !== false) input.required = true;

            if (field.type === "date") {
                input.min = field.min || "";
                input.max = field.max || "";
            }

            if (field.type === "time") {
                input.step = "300";
            }
        }

        if (field.help) {
            const help = document.createElement("small");
            help.className = "planner-family-form-help";
            help.textContent = field.help;
            label.appendChild(help);
        }

        label.appendChild(input);
        modal.appendChild(label);
        fieldMap[field.name] = { input, field };
    });

    const actions = document.createElement("div");
    actions.className = "planner-family-modal-actions";

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.textContent = I18n.t("plannerFamilyCancel");
    cancel.addEventListener("click", () => overlay.remove());

    const submit = document.createElement("button");
    submit.type = "submit";
    submit.textContent = submitLabel;
    submit.className = "planner-family-modal-submit";

    actions.append(cancel, submit);
    modal.appendChild(actions);

    modal.addEventListener("submit", event => {
        event.preventDefault();

        const values = {};

        for (const [name, entry] of Object.entries(fieldMap)) {
            if (entry.field.type === "checkboxes") {
                values[name] = [
                    ...entry.input.querySelectorAll("input:checked")
                ].map(input => Number(input.value));
            } else {
                values[name] = entry.input.value.trim();
            }
        }

        if (onSubmit(values) !== false) {
            overlay.remove();
        }
    });

    overlay.addEventListener("click", event => {
        if (event.target === overlay) overlay.remove();
    });

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const firstInput = modal.querySelector(
        'input:not([type="checkbox"])'
    );

    firstInput?.focus();

    return overlay;
}

/* =====================================================
   家族管理画面：登録中・アーカイブ一覧
===================================================== */

function plannerFamilyRenderMembers() {
    const screen = document.getElementById("plannerFamilyScreen");
    const list = document.getElementById("plannerFamilyMemberList");

    if (!screen || !list) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);

    /*
     * 表示ONが5人以上ある場合、
     * 登録順で先頭4人だけをONにする。
     * 予定データやアーカイブ情報には触れない。
     */
    const enabledMembers = plannerFamilyGetActiveMembers(family)
        .filter(member => member.enabled);

    if (enabledMembers.length > PLANNER_FAMILY_MAX_VISIBLE_MEMBERS) {
        enabledMembers
            .slice(PLANNER_FAMILY_MAX_VISIBLE_MEMBERS)
            .forEach(member => {
                member.enabled = false;
            });

        plannerFamilySave(data);
    }

    const activeMembers = plannerFamilyGetActiveMembers(family);
    const archivedMembers = family.members.filter(member => member.archived);

    const activeCount = activeMembers.length;
    const totalCount = plannerFamilyGetTotalCount(family);
    const overLimit = plannerFamilyIsOverLimit(family);

    list.replaceChildren();

    const count = document.createElement("p");
    count.className = "planner-family-member-count";
    count.textContent =
        I18n.t("plannerFamilyActiveMemberCount")
            .replace("{active}", activeCount) +
        " ／ " +
        I18n.t("plannerFamilyTotalMemberCount")
            .replace("{total}", totalCount)
            .replace("{max}", PLANNER_FAMILY_MAX_MEMBERS);

    list.appendChild(count);

    if (overLimit) {
        const warning = document.createElement("p");
        warning.className = "planner-family-over-limit-warning";
        warning.textContent =
            I18n.t("plannerFamilyOverLimitWarning");
        list.appendChild(warning);
    }

    if (!activeMembers.length) {
        const empty = document.createElement("p");
        empty.textContent =
            I18n.t("plannerFamilyNoActiveMembers");
        list.appendChild(empty);
    }

    activeMembers.forEach(member => {
        const row = document.createElement("div");
        row.className = "planner-family-member";

        const identity = document.createElement("div");
        identity.className = "planner-family-member-identity";

        const icon = document.createElement("span");
        icon.className = "planner-family-member-icon";
        icon.textContent = member.icon || "🧒";

        const name = document.createElement("span");
        name.className = "planner-family-member-name";
        name.textContent = member.name || "";

        identity.append(icon, name);

        const actions = document.createElement("div");
        actions.className = "planner-family-member-actions";

        const archive = plannerFamilyMakeButton(
            "📦",
            () => plannerFamilyDeleteMember(member.id),
            "planner-family-icon-button"
        );
        archive.title = I18n.t("plannerFamilyArchive");
        archive.setAttribute(
            "aria-label",
            I18n.t("plannerFamilyArchive")
        );

        const permanentDelete = plannerFamilyMakeButton(
            "❌",
            () => plannerFamilyPermanentDeleteMember(member.id),
            "planner-family-icon-button"
        );
        permanentDelete.title =
            I18n.t("plannerFamilyPermanentDelete");
        permanentDelete.setAttribute(
            "aria-label",
            I18n.t("plannerFamilyPermanentDelete")
        );

        const edit = plannerFamilyMakeButton(
            "✏️",
            () => plannerFamilyEditMember(member.id),
            "planner-family-icon-button"
        );
        edit.title = I18n.t("plannerFamilyEdit");
        edit.setAttribute(
            "aria-label",
            I18n.t("plannerFamilyEdit")
        );

        const toggle = plannerFamilyMakeButton(
            member.enabled ? "🔵" : "⚪",
            () => plannerFamilyToggleMember(member.id),
            "planner-family-icon-button"
        );

        toggle.title = member.enabled
            ? I18n.t("plannerFamilyTurnDisplayOff")
            : I18n.t("plannerFamilyTurnDisplayOn");

        toggle.setAttribute("aria-label", toggle.title);
        toggle.setAttribute("aria-pressed", String(!!member.enabled));

        actions.append(archive, permanentDelete, edit, toggle);
        row.append(identity, actions);
        list.appendChild(row);
    });

    const archiveHeading = document.createElement("h3");
    archiveHeading.textContent =
        I18n.t("plannerFamilyArchiveHeading")
            .replace("{count}", archivedMembers.length);

    archiveHeading.className = "planner-family-archive-heading";
    list.appendChild(archiveHeading);

    if (!archivedMembers.length) {
        const empty = document.createElement("p");
        empty.textContent =
            I18n.t("plannerFamilyNoArchivedMembers");
        list.appendChild(empty);
    }

    archivedMembers.forEach(member => {
        const row = document.createElement("div");
        row.className = "planner-family-member planner-family-archived-member";

        const identity = document.createElement("div");
        identity.className = "planner-family-member-identity";

        const icon = document.createElement("span");
        icon.className = "planner-family-member-icon";
        icon.textContent = member.icon || "🧒";

        const name = document.createElement("span");
        name.className = "planner-family-member-name";
        name.textContent = member.name || "";

        const archiveDate = document.createElement("small");
        archiveDate.textContent =
            I18n.t("plannerFamilyArchiveDate") +
            plannerFamilyGetArchiveDate(member);

        identity.append(icon, name, archiveDate);

        const actions = document.createElement("div");
        actions.className = "planner-family-member-actions";

        const restore = plannerFamilyMakeButton(
            I18n.t("plannerFamilyRestore"),
            () => plannerFamilyRestoreMember(member.id),
            "planner-family-icon-button"
        );

        restore.title =
            I18n.t("plannerFamilyRestoreToActive");

        restore.setAttribute(
            "aria-label",
            I18n.t("plannerFamilyRestoreToActive")
        );

        const permanentDelete = plannerFamilyMakeButton(
            "❌",
            () => plannerFamilyPermanentDeleteMember(member.id),
            "planner-family-icon-button"
        );

        permanentDelete.title =
            I18n.t("plannerFamilyPermanentDelete");

        permanentDelete.setAttribute(
            "aria-label",
            I18n.t("plannerFamilyPermanentDelete")
        );

        actions.append(restore, permanentDelete);
        row.append(identity, actions);
        list.appendChild(row);
    });

    const addButton = screen.querySelector(
        ".planner-family-add-button"
    );

    if (addButton) {
        addButton.disabled = !plannerFamilyCanAddMember(family);

        addButton.title = addButton.disabled
            ? I18n.t("plannerFamilyAddMemberLimitReached")
            : I18n.t("plannerFamilyAddMember");
    }
}


function openPlannerFamily() {
    if (!plannerFamilyIsAllowed()) {
        alert(I18n.t("plannerFamilyPremiumOnly"));
        return;
    }

    const screen = plannerFamilyCreateScreen(
        "plannerFamilyScreen",
        10000
    );

    screen.replaceChildren();

    const header = document.createElement("div");
    header.className = "planner-family-header";
    header.style.display = "flex";
    header.style.alignItems = "center";
    header.style.justifyContent = "space-between";
    header.style.width = "100%";
    header.style.boxSizing = "border-box";

    const heading = document.createElement("h2");
    heading.textContent =
        I18n.t("plannerFamilyManageTitle");
    heading.style.margin = "0";

    const closeButton = plannerFamilyMakeButton(
        "✕",
        closePlannerFamily,
        "planner-family-modal-close"
    );

    closeButton.setAttribute(
        "aria-label",
        I18n.t("plannerFamilyBackToSchedule")
    );

    closeButton.title =
        I18n.t("plannerFamilyBackToSchedule");

    header.append(heading, closeButton);

    const description = document.createElement("p");
    description.textContent =
        I18n.t("plannerFamilyManageDescription");

    const list = document.createElement("div");
    list.id = "plannerFamilyMemberList";

    const addButton = plannerFamilyMakeButton(
        I18n.t("plannerFamilyAddMember"),
        plannerFamilyAddMember
    );

    addButton.classList.add(
        "planner-family-add-button"
    );

    screen.append(header, description, list, addButton);
    screen.style.display = "block";

    plannerFamilyRenderMembers();
}


function plannerFamilyAddMember() {
    if (!plannerFamilyIsAllowed()) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);

    if (!plannerFamilyCanAddMember(family)) {
        alert(
            I18n.t("plannerFamilyAddMemberLimitReached")
        );
        return;
    }

    plannerFamilyOpenFormModal({
        title: I18n.t("plannerFamilyAddMemberTitle"),
        fields: [
            {
                name: "name",
                label: I18n.t("plannerFamilyNameLengthLabel"),
                type: "text",
                maxLength: 3,
                value: "",
                placeholder: I18n.t("plannerFamilyExampleName")
            },
            {
                name: "icon",
                label: I18n.t("plannerFamilyIconLabel"),
                type: "text",
                value: "🧒",
                placeholder: I18n.t("plannerFamilyExampleGirl")
            }
        ],
        onSubmit(values) {
            if (!values.name || [...values.name].length > 3) {
                alert(
                    I18n.t("plannerFamilyNameLengthError")
                );
                return false;
            }

            if (!values.icon) {
                alert(
                    I18n.t("plannerFamilyIconRequired")
                );
                return false;
            }

            const latest = db.load();
            const latestFamily = plannerFamilyEnsureData(latest);

            if (!plannerFamilyCanAddMember(latestFamily)) {
                alert(
                    I18n.t("plannerFamilyAddMemberLimitReached")
                );
                return false;
            }

            latestFamily.members.push({
                id: plannerFamilyNewId(),
                name: values.name,
                icon: values.icon,
                enabled: true
            });

            plannerFamilySave(latest);
            plannerFamilyRenderMembers();
            plannerFamilyRenderLanes();

            return true;
        }
    });
}


function plannerFamilyEditMember(memberId) {
    const member = plannerFamilyGetMember(memberId);
    if (!member || member.archived) return;

    plannerFamilyOpenFormModal({
        title: I18n.t("plannerFamilyEditMemberTitle"),
        fields: [
            {
                name: "name",
                label: I18n.t("plannerFamilyNameLengthLabel"),
                type: "text",
                maxLength: 3,
                value: member.name
            },
            {
                name: "icon",
                label: I18n.t("plannerFamilyIconLabel"),
                type: "text",
                value: member.icon || "🧒"
            }
        ],
        onSubmit(values) {
            if (!values.name || [...values.name].length > 3) {
                alert(
                    I18n.t("plannerFamilyNameLengthError")
                );
                return false;
            }

            if (!values.icon) {
                alert(
                    I18n.t("plannerFamilyIconRequired")
                );
                return false;
            }

            const data = db.load();
            const family = plannerFamilyEnsureData(data);
            const target = family.members.find(item => item.id === memberId);

            if (!target || target.archived) return false;

            target.name = values.name;
            target.icon = values.icon;

            plannerFamilySave(data);
            plannerFamilyRenderMembers();
            plannerFamilyRenderLanes();

            return true;
        }
    });
}


/* =====================================================
   単発予定の追加
===================================================== */

function plannerFamilyAddEvent(memberId) {
    if (!plannerFamilyCanOperate()) return;

    const member = plannerFamilyGetMember(memberId);
    if (!member || member.archived) return;

    const selectedDate = plannerFamilyGetSelectedDate();

    plannerFamilyOpenFormModal({

        title:
            `${member.icon || "🧒"} ` +
            I18n.t("plannerFamilyAddEventTitle")
                .replace("{name}", member.name),

        fields: [
            { name: "startDate", label: I18n.t("plannerFamilyStartDate"), type: "date", value: selectedDate },
            { name: "startTime", label: I18n.t("plannerFamilyStartTime"), type: "time", value: "17:00" },
            { name: "endDate", label: I18n.t("plannerFamilyEndDate"), type: "date", value: selectedDate },
            { name: "endTime", label: I18n.t("plannerFamilyEndTime"), type: "time", value: "18:30" },
            {
                name: "title",
                label: I18n.t("plannerFamilyEventTitleLabel"),
                type: "text",
                maxLength: 5,
                value: "",
                placeholder: I18n.t("plannerFamilyExamplePiano")
            }
        ],

        onSubmit(values) {
            if (!plannerFamilyCanOperate()) return false;

            if (
                !plannerFamilyDateIsValid(values.startDate) ||
                !plannerFamilyDateIsValid(values.endDate)
            ) {
                alert(I18n.t("plannerFamilyEnterValidStartEndDates"));
                return false;
            }

            if (values.endDate < values.startDate) {
                alert(I18n.t("plannerFamilyEndDateAfterStart"));
                return false;
            }

            if (
                !values.title ||
                [...values.title].length < 1 ||
                [...values.title].length > 5
            ) {
                alert(I18n.t("plannerFamilyEventTitleLengthError"));
                return false;
            }

            if (
                !plannerFamilyTimeIsValid(values.startTime) ||
                !plannerFamilyTimeIsValid(values.endTime)
            ) {
                alert(I18n.t("plannerFamilyEnterValidTimes"));
                return false;
            }

            if (
                values.endDate === values.startDate &&
                values.endTime <= values.startTime
            ) {
                alert(I18n.t("plannerFamilyEndAfterStart"));
                return false;
            }

            const data = db.load();
            const family = plannerFamilyEnsureData(data);

            if (
                plannerFamilyHasOverlap(
                    family,
                    memberId,
                    values.startDate,
                    values.startTime,
                    values.endDate,
                    values.endTime
                )
            ) {
                alert(I18n.t("plannerFamilyTimeOverlap"));
                return false;
            }

            family.events.push({
                id: plannerFamilyNewId(),
                memberId,
                startDate: values.startDate,
                startTime: values.startTime,
                endDate: values.endDate,
                endTime: values.endTime,
                title: values.title
            });

            plannerFamilySave(data);
            plannerFamilyRenderEvents(memberId);
            plannerFamilyRenderLanes();
        }
    });
}

/* =====================================================
   繰り返し予定の追加
===================================================== */

function plannerFamilyAddRule(memberId) {
    if (!plannerFamilyCanOperate()) return;

    const member = plannerFamilyGetMember(memberId);
    if (!member || member.archived) return;

    const selectedDate = plannerFamilyGetSelectedDate();

    plannerFamilyOpenFormModal({
        title:
            `${member.icon || "🧒"} ` +
            I18n.t("plannerFamilyAddRuleTitle")
                .replace("{name}", member.name),
            
        fields: [
            {
                name: "title",
                label: I18n.t("plannerFamilyEventTitleLabel"),
                type: "text",
                maxLength: 5,
                value: "",
                placeholder: I18n.t("plannerFamilyExamplePiano")
            },
            { name: "startDate", label: I18n.t("plannerFamilyStartDate"), type: "date", value: selectedDate },
            { name: "startTime", label: I18n.t("plannerFamilyStartTime"), type: "time", value: "17:00" },
            {
                name: "endDate",
                label: I18n.t("plannerFamilyEndDate"),
                type: "date",
                value: `${selectedDate.slice(0, 4)}-12-31`
            },
            { name: "endTime", label: I18n.t("plannerFamilyEndTime"), type: "time", value: "18:30" },
            {
                name: "weekdays",
                label: I18n.t("plannerFamilyRepeatWeekdays"),
                type: "checkboxes",
                value: [1, 5],
                help: I18n.t("plannerFamilySelectMultipleWeekdays")
            }
        ],

        onSubmit(values) {
            if (!plannerFamilyCanOperate()) return false;

            if (
                !plannerFamilyDateIsValid(values.startDate) ||
                !plannerFamilyDateIsValid(values.endDate) ||
                values.endDate < values.startDate
            ) {
                alert(I18n.t("plannerFamilyEnterValidStartEndDates"));
                return false;
            }

            if (!Array.isArray(values.weekdays) || !values.weekdays.length) {
                alert(I18n.t("plannerFamilySelectAtLeastOneWeekday"));
                return false;
            }

            if (
                !values.title ||
                [...values.title].length < 1 ||
                [...values.title].length > 5
            ) {
                alert(I18n.t("plannerFamilyEventTitleLengthError"));
                return false;
            }

            if (
                !plannerFamilyTimeIsValid(values.startTime) ||
                !plannerFamilyTimeIsValid(values.endTime) ||
                values.endTime <= values.startTime
            ) {
                alert(I18n.t("plannerFamilyEnterValidTimes"));
                return false;
            }

            const data = db.load();
            const family = plannerFamilyEnsureData(data);

            const hasEventOverlap = family.events.some(event => {
                if (event.memberId !== memberId) return false;

                const eventStartDate = event.startDate || event.date;
                let eventEndDate = event.endDate;

                if (!plannerFamilyDateIsValid(eventEndDate)) {
                    eventEndDate = plannerFamilyAddDays(
                        eventStartDate,
                        event.endTime <= event.startTime ? 1 : 0
                    );
                }

                for (
                    let date = values.startDate;
                    date <= values.endDate;
                    date = plannerFamilyAddDays(date, 1)
                ) {
                    if (!values.weekdays.includes(plannerFamilyWeekday(date))) {
                        continue;
                    }

                    const eventStart = Date.parse(
                        `${eventStartDate}T${event.startTime}:00Z`
                    );
                    const eventEnd = Date.parse(
                        `${eventEndDate}T${event.endTime}:00Z`
                    );
                    const ruleStart = Date.parse(
                        `${date}T${values.startTime}:00Z`
                    );
                    const ruleEnd = Date.parse(
                        `${date}T${values.endTime}:00Z`
                    );

                    if (
                        Number.isFinite(eventStart) &&
                        Number.isFinite(eventEnd) &&
                        Number.isFinite(ruleStart) &&
                        Number.isFinite(ruleEnd) &&
                        ruleStart < eventEnd &&
                        ruleEnd > eventStart
                    ) {
                        return true;
                    }
                }

                return false;
            });

            const hasRuleOverlap = family.rules.some(rule => {
                if (rule.memberId !== memberId) return false;
                if (!Array.isArray(rule.weekdays) || !rule.weekdays.length) {
                    return false;
                }

                const periodStart =
                    values.startDate > rule.startDate
                        ? values.startDate
                        : rule.startDate;

                const periodEnd =
                    values.endDate < rule.endDate
                        ? values.endDate
                        : rule.endDate;

                for (
                    let date = periodStart;
                    date <= periodEnd;
                    date = plannerFamilyAddDays(date, 1)
                ) {
                    const sameWeekday =
                        values.weekdays.includes(plannerFamilyWeekday(date)) &&
                        rule.weekdays.includes(plannerFamilyWeekday(date));

                    if (!sameWeekday) continue;

                    const newStart = Date.parse(`${date}T${values.startTime}:00Z`);
                    const newEnd = Date.parse(`${date}T${values.endTime}:00Z`);
                    const oldStart = Date.parse(`${date}T${rule.startTime}:00Z`);
                    const oldEnd = Date.parse(`${date}T${rule.endTime}:00Z`);

                    if (
                        Number.isFinite(newStart) &&
                        Number.isFinite(newEnd) &&
                        Number.isFinite(oldStart) &&
                        Number.isFinite(oldEnd) &&
                        newStart < oldEnd &&
                        newEnd > oldStart
                    ) {
                        return true;
                    }
                }

                return false;
            });

            if (hasEventOverlap || hasRuleOverlap) {
                alert(I18n.t("plannerFamilyTimeOverlap"));
                return false;
            }

            family.rules.push({
                id: plannerFamilyNewId(),
                memberId,
                title: values.title,
                weekdays: values.weekdays,
                startDate: values.startDate,
                endDate: values.endDate,
                startTime: values.startTime,
                endTime: values.endTime,
                createdAt: plannerFamilyToday()
            });

            plannerFamilySave(data);
            plannerFamilyRenderEvents(memberId);
            plannerFamilyRenderLanes();
        }
    });
}



/* =====================================================
   レーン表示
===================================================== */

function plannerFamilyRenderLanes() {
    const timeline = document.getElementById("plannerTimeline");
    if (!timeline) return;

    const layout = timeline.querySelector(".planner-layout");
    const board = layout?.querySelector(".planner-board");

    if (!layout || !board) return;

    layout.querySelector(".planner-family-lanes")?.remove();

    const HEADER_HEIGHT = 66;

    layout.style.paddingTop = "0px";

    if (!plannerFamilyIsAllowed()) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);

    /* 登録総数が8人を超えていても既存予定は表示する */

    const date = plannerFamilyGetSelectedDate();

    const activeMembers = family.members
        .filter(member => !member.archived && member.enabled)
        .slice(0, PLANNER_FAMILY_MAX_VISIBLE_MEMBERS);

    /*
     * アーカイブ済みメンバーは、
     * アーカイブ日以前で、該当日に予定がある場合だけ表示する。
     * 画面全体の表示人数が4人を超えないようにする。
     */
    const archivedMembers = family.members
        .filter(member =>
            member.archived &&
            plannerFamilyArchivedHasEvents(member.id, date, family)
        )
        .slice(
            0,
            Math.max(
                0,
                PLANNER_FAMILY_MAX_VISIBLE_MEMBERS - activeMembers.length
            )
        );

    const members = [...activeMembers, ...archivedMembers];

    if (!members.length) return;

    const laneWidth = window.matchMedia("(max-width: 480px)").matches
        ? PLANNER_FAMILY_MOBILE_LANE
        : PLANNER_FAMILY_DESKTOP_LANE;

    layout.style.paddingTop = `${HEADER_HEIGHT}px`;

    const lanes = document.createElement("div");
    lanes.className = "planner-family-lanes";

    const laneHeight = Math.max(
        board.offsetHeight,
        PLANNER_FAMILY_TOP_OFFSET +
            (25 * 60 / 30) * PLANNER_FAMILY_PIXELS_PER_30_MINUTES + 1
    );

    lanes.style.height = `${laneHeight}px`;

    members.forEach(member => {
        const lane = document.createElement("div");
        lane.className = "planner-family-lane";
        lane.dataset.memberId = member.id;
        lane.style.flexBasis = `${laneWidth}px`;
        lane.style.width = `${laneWidth}px`;
        lane.style.height = `${laneHeight}px`;

        if (member.archived) {
            lane.classList.add("planner-family-archived-lane");
        }

        const header = document.createElement("div");
        header.className = "planner-family-lane-header";

        const nameButton = document.createElement("button");
        nameButton.type = "button";
        nameButton.className = "planner-family-lane-name-button";

        const icon = document.createElement("span");
        icon.className = "planner-family-lane-icon";
        icon.textContent = member.icon || "🧒";

        const name = document.createElement("span");
        name.className = "planner-family-lane-name";
        name.textContent = member.name || "";

        nameButton.append(icon, name);

        if (member.archived) {
            nameButton.title = I18n.t("plannerFamilyArchivedPastEvents");
            nameButton.disabled = true;
        } else {
            nameButton.addEventListener("click", () => {
                plannerFamilyOpenMember(member.id);
            });
        }

        header.appendChild(nameButton);

        const eventLayer = document.createElement("div");
        eventLayer.className = "planner-family-lane-events";

        const topLine = document.createElement("div");
        topLine.className = "planner-line planner-line-major";
        topLine.style.top = "0px";
        eventLayer.appendChild(topLine);

        for (let i = 0; i <= 50; i++) {
            const line = document.createElement("div");

            line.className =
                `planner-line ${i % 2 === 0
                    ? "planner-line-major"
                    : "planner-line-minor"}`;

            line.style.top = `${15 + i * 40}px`;
            eventLayer.appendChild(line);
        }

        plannerFamilyGetEventsForDate(member.id, date).forEach(event => {
            plannerFamilyDrawEvent(eventLayer, event);
        });

        lane.append(header, eventLayer);
        lanes.appendChild(lane);
    });

    board.insertAdjacentElement("afterend", lanes);
}

function plannerFamilyDrawEvent(lane, event) {
    const startValue = event.displayStartTime || event.startTime;
    const endValue = event.displayEndTime || event.endTime;

    const [startHour, startMinute] = startValue.split(":").map(Number);
    const [endHour, endMinute] = endValue.split(":").map(Number);

    const start = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;

    if (end <= start) return;

    const scale = PLANNER_FAMILY_PIXELS_PER_30_MINUTES / 30;
    const top = PLANNER_FAMILY_TOP_OFFSET + start * scale;
    const height = Math.max(4, (end - start) * scale);

    const item = document.createElement("div");
    item.className = "planner-family-event-item";
    item.style.top = `${top}px`;
    item.style.height = `${height}px`;

    const bar = document.createElement("span");
    bar.className = "planner-family-event-bar";

    const title = document.createElement("span");
    title.className = "planner-family-event-title";
    title.textContent = event.title;
    title.style.whiteSpace = "nowrap";

    item.append(bar, title);
    item.setAttribute("role", "button");
    item.tabIndex = 0;
    item.setAttribute(
        "aria-label",
        I18n.t("plannerFamilyEventAriaLabel")
            .replace("{title}", event.title)
            .replace("{date}", event.date)
            .replace("{start}", event.startTime)
            .replace("{end}", event.endTime)
    );

    item.title = I18n.t("plannerFamilyEventTooltip")
        .replace("{title}", event.title)
        .replace("{start}", event.startTime)
        .replace("{end}", event.endTime);

    const openDetail = eventObject => {
        eventObject.preventDefault();
        eventObject.stopPropagation();
        plannerFamilyShowEventDetail(event);
    };

    item.addEventListener("click", openDetail);
    item.addEventListener("keydown", eventObject => {
        if (eventObject.key === "Enter" || eventObject.key === " ") {
            openDetail(eventObject);
        }
    });

    lane.appendChild(item);
}

/* =====================================================
   家族予定の期間指定一括削除
   ・アーカイブ済みメンバーは対象外
   ・単発予定を削除
   ・繰り返し予定は期間内の発生分だけ取り消す
   ・繰り返し設定そのものは保持
===================================================== */

function plannerFamilyOpenBulkDelete() {
    if (!plannerFamilyCanOperate()) return;

    const data = db.load();
    const family = plannerFamilyEnsureData(data);
    const activeMembers = plannerFamilyGetActiveMembers(family);

    if (!activeMembers.length) {
        alert(I18n.t("plannerFamilyNoActiveMembers"));
        return;
    }

    document.getElementById("plannerFamilyBulkDeleteModal")?.remove();

    const overlay = document.createElement("div");
    overlay.id = "plannerFamilyBulkDeleteModal";
    overlay.className = "planner-family-form-overlay";

    const form = document.createElement("form");
    form.className = "planner-family-form-modal";

    const heading = document.createElement("h2");
    heading.textContent = I18n.t("plannerFamilyBulkDeleteTitle");

    const warning = document.createElement("p");
    warning.textContent =
        I18n.t("plannerFamilyBulkDeleteWarning");

    const memberLabel = document.createElement("label");
    memberLabel.className = "planner-family-form-field";
    memberLabel.textContent = I18n.t("plannerFamilyDeleteFamilyLabel");

    const memberSelect = document.createElement("select");
    memberSelect.name = "memberId";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = I18n.t("plannerFamilyAllActiveMembers");
    memberSelect.appendChild(allOption);

    activeMembers.forEach(member => {
        const option = document.createElement("option");
        option.value = member.id;
        option.textContent = `${member.icon || "🧒"} ${member.name}`;
        memberSelect.appendChild(option);
    });

    const typeLabel = document.createElement("label");
    typeLabel.className = "planner-family-form-field";
    typeLabel.textContent = I18n.t("plannerFamilyEventTypeLabel");

    const typeSelect = document.createElement("select");
    typeSelect.name = "kind";

    [
        ["all", I18n.t("plannerFamilyBothEventTypes")],
        ["event", I18n.t("plannerFamilySingleEventsOnly")],
        ["rule", I18n.t("plannerFamilyRecurringEventsOnly")]
    ].forEach(([value, text]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = text;
        typeSelect.appendChild(option);
    });

    function makeDateField(labelText, name, value) {
        const label = document.createElement("label");
        label.className = "planner-family-form-field";
        label.textContent = labelText;

        const input = document.createElement("input");
        input.type = "date";
        input.name = name;
        input.value = value;
        input.required = true;

        label.appendChild(input);
        return { label, input };
    }

    const today = plannerFamilyToday();
    const startField = makeDateField(
        I18n.t("plannerFamilyStartDate"),
        "startDate",
        today
    );
    const endField = makeDateField(
        I18n.t("plannerFamilyEndDate"),
        "endDate",
        today
    );

    const count = document.createElement("p");
    count.setAttribute("aria-live", "polite");

    const actions = document.createElement("div");
    actions.className = "planner-family-modal-actions";

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.textContent = I18n.t("plannerFamilyCancel");
    cancel.addEventListener("click", () => overlay.remove());

    const submit = document.createElement("button");
    submit.type = "submit";
    submit.textContent =
        I18n.t("plannerFamilyBulkDeleteConfirmButton");
    submit.className = "planner-family-modal-submit";

    actions.append(cancel, submit);

    memberLabel.appendChild(memberSelect);
    typeLabel.appendChild(typeSelect);

    form.append(
        heading,
        warning,
        memberLabel,
        typeLabel,
        startField.label,
        endField.label,
        count,
        actions
    );

    function eventOverlapsRange(event, startDate, endDate) {
        const eventStart = event.startDate || event.date || "";
        let eventEnd = event.endDate || "";

        if (!plannerFamilyDateIsValid(eventEnd)) {
            eventEnd = plannerFamilyAddDays(
                eventStart,
                event.endTime <= event.startTime ? 1 : 0
            );
        }

        if (
            !plannerFamilyDateIsValid(eventStart) ||
            !plannerFamilyDateIsValid(eventEnd)
        ) {
            return false;
        }

        return eventStart <= endDate && eventEnd >= startDate;
    }

    function getTargets() {
        const latest = db.load();
        const latestFamily = plannerFamilyEnsureData(latest);

        const currentActive = plannerFamilyGetActiveMembers(latestFamily);
        const memberId = memberSelect.value;
        const kind = typeSelect.value;
        const startDate = startField.input.value;
        const endDate = endField.input.value;

        if (
            !plannerFamilyDateIsValid(startDate) ||
            !plannerFamilyDateIsValid(endDate) ||
            endDate < startDate
        ) {
            return null;
        }

        const memberIds = memberId === "all"
            ? currentActive.map(member => member.id)
            : currentActive.some(member => member.id === memberId)
                ? [memberId]
                : [];

        const memberIdSet = new Set(memberIds);

        const events = kind === "rule"
            ? []
            : latestFamily.events.filter(event =>
                memberIdSet.has(event.memberId) &&
                eventOverlapsRange(event, startDate, endDate)
            );

        const rules = kind === "event"
            ? []
            : latestFamily.rules.filter(rule =>
                memberIdSet.has(rule.memberId) &&
                rule.endDate >= startDate &&
                rule.startDate <= endDate
            );

        let occurrences = 0;

        rules.forEach(rule => {
            const from = rule.startDate > startDate
                ? rule.startDate
                : startDate;

            const to = rule.endDate < endDate
                ? rule.endDate
                : endDate;

            for (
                let date = from;
                date <= to;
                date = plannerFamilyAddDays(date, 1)
            ) {
                if (!Array.isArray(rule.weekdays)) continue;

                if (!rule.weekdays.includes(plannerFamilyWeekday(date))) {
                    continue;
                }

                const alreadySkipped = latestFamily.exceptions.some(exception =>
                    exception.ruleId === rule.id &&
                    exception.date === date &&
                    exception.action === "skip"
                );

                if (!alreadySkipped) occurrences++;
            }
        });

        return {
            data: latest,
            family: latestFamily,
            memberIds,
            startDate,
            endDate,
            events,
            rules,
            occurrences
        };
    }

    function updateCount() {
        const targets = getTargets();

        if (!targets) {
            count.textContent =
                I18n.t("plannerFamilyInvalidDateRange");
            submit.disabled = true;
            return;
        }

        submit.disabled = false;
        count.textContent =
            I18n.t("plannerFamilyBulkDeleteCount")
                .replace("{events}", targets.events.length)
                .replace("{occurrences}", targets.occurrences);
    }

    [
        memberSelect,
        typeSelect,
        startField.input,
        endField.input
    ].forEach(input => {
        input.addEventListener("change", updateCount);
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!plannerFamilyCanOperate()) return;

        const targets = getTargets();

        if (!targets) {
            alert(I18n.t("plannerFamilyInvalidDateRangeAlert"));
            return;
        }

        if (!targets.events.length && !targets.occurrences) {
            alert(I18n.t("plannerFamilyNoMatchingEvents"));
            return;
        }

        const memberNames = targets.family.members
            .filter(member =>
                !member.archived &&
                targets.memberIds.includes(member.id)
            )
            .map(member => member.name)
            .join("、");

        const message =
            I18n.t("plannerFamilyBulkDeleteReview") + "\n\n" +
            I18n.t("plannerFamilyDeleteFamilyLabel") + "：" +
            (memberNames || I18n.t("plannerFamilyTargetNone")) + "\n" +
            I18n.t("plannerFamilyPeriodLabel") +
            targets.startDate + " ～ " + targets.endDate + "\n" +
            I18n.t("plannerFamilySingleEventCount")
                .replace("{count}", targets.events.length) + "\n" +
            I18n.t("plannerFamilyRecurringOccurrenceCount")
                .replace("{count}", targets.occurrences) + "\n\n" +
            I18n.t("plannerFamilyBulkDeleteRecurringNote") + "\n" +
            I18n.t("plannerFamilyBulkDeleteAskExecute");

        if (!confirm(message)) return;

        const latest = db.load();
        const latestFamily = plannerFamilyEnsureData(latest);

        const currentActiveIds = new Set(
            plannerFamilyGetActiveMembers(latestFamily).map(member => member.id)
        );

        const selectedMembers = new Set(
            targets.memberIds.filter(id => currentActiveIds.has(id))
        );

        const eventIds = new Set(
            typeSelect.value === "rule"
                ? []
                : latestFamily.events
                    .filter(item =>
                        selectedMembers.has(item.memberId) &&
                        eventOverlapsRange(
                            item,
                            targets.startDate,
                            targets.endDate
                        )
                    )
                    .map(item => item.id)
        );

        latestFamily.events = latestFamily.events.filter(
            item => !eventIds.has(item.id)
        );

        let addedExceptions = 0;

        if (typeSelect.value !== "event") {
            latestFamily.rules.forEach(rule => {
                if (!selectedMembers.has(rule.memberId)) return;

                const from = rule.startDate > targets.startDate
                    ? rule.startDate
                    : targets.startDate;

                const to = rule.endDate < targets.endDate
                    ? rule.endDate
                    : targets.endDate;

                for (
                    let date = from;
                    date <= to;
                    date = plannerFamilyAddDays(date, 1)
                ) {
                    if (!Array.isArray(rule.weekdays)) continue;

                    if (!rule.weekdays.includes(plannerFamilyWeekday(date))) {
                        continue;
                    }

                    const exists = latestFamily.exceptions.some(exception =>
                        exception.ruleId === rule.id &&
                        exception.date === date &&
                        exception.action === "skip"
                    );

                    if (exists) continue;

                    latestFamily.exceptions.push({
                        id: plannerFamilyNewId(),
                        ruleId: rule.id,
                        memberId: rule.memberId,
                        date,
                        action: "skip"
                    });

                    addedExceptions++;
                }
            });
        }

        plannerFamilySave(latest);

        overlay.remove();

        const memberScreen =
            document.getElementById("plannerFamilyMemberScreen");

        const currentMemberId = memberScreen?.dataset.memberId;

        if (currentMemberId) {
            plannerFamilyRenderEvents(currentMemberId);
        }

        plannerFamilyRenderLanes();

        alert(
            I18n.t("plannerFamilyBulkDeleteComplete") + "\n" +
            I18n.t("plannerFamilyBulkDeleteSingleResult")
                .replace("{count}", eventIds.size) + "\n" +
            I18n.t("plannerFamilyBulkDeleteRecurringResult")
                .replace("{count}", addedExceptions)
        );
    });

    overlay.addEventListener("click", event => {
        if (event.target === overlay) overlay.remove();
    });

    overlay.appendChild(form);
    document.body.appendChild(overlay);

    updateCount();
}