import { FormatFighterOptionText, GetElementBadgeClass } from "../utils/helpers.js";

// Select all the DOM element needed
const statWinEl = document.querySelector("#stat-win");
const statLoseEl = document.querySelector("#stat-lose");

const arenaSideANameEl = document.querySelector("#arena-ally-name");
const arenaSideAHpEl = document.querySelector("#arena-ally-hp");
const arenaSideABarEl = document.querySelector("#arena-ally-bar");

const arenaSideBNameEl = document.querySelector("#arena-enemy-name");
const arenaSideBHpEl = document.querySelector("#arena-enemy-hp");
const arenaSideBBarEl = document.querySelector("#arena-enemy-bar");

const combatLogEl = document.querySelector("#combat-log");
const selectSideAEl = document.querySelector("#select-ally");
const selectSideBEl = document.querySelector("#select-enemy");

const fighterFormWrapperEl = document.querySelector("#fighter-form-wrapper");
const fighterFormEl = document.querySelector("#fighter-form");
const fighterIdInputEl = document.querySelector("#fighter-id");
const nameInputEl = document.querySelector("#input-name");
const typeInputEl = document.querySelector("#input-faction");
const spAtkInputEl = document.querySelector("#input-element");
const hpInputEl = document.querySelector("#input-hp");
const atkInputEl = document.querySelector("#input-atk");
const formErrorEl = document.querySelector("#form-error");

const fighterListEl = document.querySelector("#fighter-list");
const filterButtonEls = document.querySelectorAll("[data-filter]");
const saveStatusEl = document.querySelector("#save-status");

// Render the win/loss statistics on the header
export const RenderStats = ({ wins, losses }) => {
    statWinEl.textContent = `Wins: ${wins}`;
    statLoseEl.textContent = `Losses: ${losses}`;
};

// Update which filter button is active
export const UpdateFilterButtons = (activeFilter) => {
    filterButtonEls.forEach((btnEl) => {
        const isActive = btnEl.dataset.filter === activeFilter;
        btnEl.classList.toggle("active", isActive);
    });
};

// Render dynamic character list in the right panel
export const RenderFighterList = (fighters, { onSelect, onEdit, onDelete }) => {
    // Clear the list to renew and repopulate
    fighterListEl.replaceChildren();

    if (fighters.length === 0) {
        const emptyEl = document.createElement("p");
        emptyEl.className = "text-muted text-center my-3 small";
        emptyEl.textContent = "No fighters found for this filter.";
        fighterListEl.appendChild(emptyEl);
        return;
    }

    // Create each character listed
    fighters.forEach((fighter) => {
        const { id, name, type, sp_atk, hp, atk } = fighter;

        // Card body for the character info
        const cardEl = document.createElement("div");
        cardEl.className = "card fighter-card border";

        const bodyEl = document.createElement("div");
        bodyEl.className =
            "card-body py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2";

        // Character Info all wrapped by this div
        const infoWrapperEl = document.createElement("div");

        const titleEl = document.createElement("div");
        titleEl.className = "fw-semibold";
        titleEl.textContent = `${name} `;

        // Character type/alignment
        const typeBadgeEl = document.createElement("span");
        typeBadgeEl.className =
            type === "Ally" ? "badge text-bg-primary ms-1" : "badge text-bg-dark ms-1";
        typeBadgeEl.textContent = type;

        // Character elemental advantage
        const spBadgeEl = document.createElement("span");
        spBadgeEl.className = `badge ${GetElementBadgeClass(sp_atk)} ms-1`;
        spBadgeEl.textContent = sp_atk;

        // Combined name, alignmment, and elemental rightward (inline)
        titleEl.append(typeBadgeEl, spBadgeEl);

        const statsEl = document.createElement("small");
        statsEl.className = "text-muted";
        statsEl.textContent = `HP: ${hp} | ATK: ${atk}`;

        // Combined the titles with stats appended downward (because div is block (takes up the whole line))
        infoWrapperEl.append(titleEl, statsEl);

        // Action group for buttons to act on the character
        const actionGroupEl = document.createElement("div");
        actionGroupEl.className = "d-flex gap-1";

        const selectBtnEl = document.createElement("button");
        selectBtnEl.type = "button";
        selectBtnEl.className = "btn btn-outline-primary btn-sm";
        selectBtnEl.textContent = "Select";
        selectBtnEl.addEventListener("click", () => onSelect(id));

        const editBtnEl = document.createElement("button");
        editBtnEl.type = "button";
        editBtnEl.className = "btn btn-outline-warning btn-sm";
        editBtnEl.textContent = "Edit";
        editBtnEl.addEventListener("click", () => onEdit(id));

        const deleteBtnEl = document.createElement("button");
        deleteBtnEl.type = "button";
        deleteBtnEl.className = "btn btn-outline-danger btn-sm";
        deleteBtnEl.textContent = "Delete";
        deleteBtnEl.addEventListener("click", () => onDelete(id));

        actionGroupEl.append(selectBtnEl, editBtnEl, deleteBtnEl);
        bodyEl.append(infoWrapperEl, actionGroupEl);
        cardEl.appendChild(bodyEl);
        fighterListEl.appendChild(cardEl);
    });
};

// Fill in both battleground select with characters
export const RenderFighterDropdowns = (allFighters, selectedAId, selectedBId) => {
    // Temporary function to fill one selectibles
    const populateSelect = (selectEl, selectedId) => {
        selectEl.replaceChildren();

        if (allFighters.length === 0) {
            const emptyOptEl = document.createElement("option");
            emptyOptEl.value = "";
            emptyOptEl.textContent = "No fighters available";
            selectEl.appendChild(emptyOptEl);
            return;
        }

        allFighters.forEach((fighter) => {
            const optEl = document.createElement("option");
            optEl.value = String(fighter.id);
            optEl.textContent = FormatFighterOptionText(fighter);
            if (Number(selectedId) === fighter.id) {
                optEl.selected = true;
            }
            selectEl.appendChild(optEl);
        });
    };

    populateSelect(selectSideAEl, selectedAId);
    populateSelect(selectSideBEl, selectedBId);
};

// Renew the HP & Progress Bar displays in the Battle Console
export const RenderArenaHp = (sideA, sideB) => {
    // Temporary function to be able to easily modify (render) both side
    const updateSide = (side, nameEl, hpEl, barEl) => {
        if (!side) {
            nameEl.textContent = "-";
            hpEl.textContent = "0 / 0 HP";
            barEl.style.width = "0%";
            return;
        }
        const current = side.currentHp ?? side.hp;
        const max = side.maxHp ?? side.hp;
        const percent = max > 0 ? Math.max(0, Math.round((current / max) * 100)) : 0;

        nameEl.textContent = `${side.name} (${side.type} - ${side.sp_atk})`;
        hpEl.textContent = `${current} / ${max} HP`;
        barEl.style.width = `${percent}%`;
    };

    updateSide(sideA, arenaSideANameEl, arenaSideAHpEl, arenaSideABarEl);
    updateSide(sideB, arenaSideBNameEl, arenaSideBHpEl, arenaSideBBarEl);
};

// Add a new combat log into the main console
export const AppendCombatLog = (message, logType = "system") => {
    const lineEl = document.createElement("div");
    lineEl.className = `console-line ${logType}`;
    lineEl.textContent = message;
    combatLogEl.appendChild(lineEl);
    combatLogEl.scrollTop = combatLogEl.scrollHeight;
};

// Clean the log
export const ClearCombatLog = () => {
    combatLogEl.replaceChildren();
    AppendCombatLog('[SYSTEM] Combat log cleared. Ready for battle.', "system");
};

// Character editing form
export const OpenFighterForm = () => {
    fighterFormWrapperEl.classList.remove("d-none");
    fighterFormWrapperEl.open = true;
};

export const CloseFighterForm = () => {
    fighterFormWrapperEl.classList.add("d-none");
    fighterFormWrapperEl.open = false;
}

export const FillFighterForm = (fighter) => {
    fighterIdInputEl.value = String(fighter.id);
    nameInputEl.value = fighter.name;
    typeInputEl.value = fighter.type;
    spAtkInputEl.value = fighter.sp_atk;
    hpInputEl.value = String(fighter.hp);
    atkInputEl.value = String(fighter.atk);
    ShowFormError("");
    OpenFighterForm();
};

export const ResetFighterForm = () => {
    fighterFormEl.reset();
    fighterIdInputEl.value = "";
    ShowFormError("");
};

export const ShowFormError = (message) => {
    if (!message) {
        formErrorEl.textContent = "";
        formErrorEl.classList.add("d-none");
        return;
    }
    formErrorEl.textContent = message;
    formErrorEl.classList.remove("d-none");
};

// Claim the input values
export const GetFormInputValues = () => ({
    id: fighterIdInputEl.value,
    name: nameInputEl.value,
    type: typeInputEl.value,
    sp_atk: spAtkInputEl.value,
    hp: hpInputEl.value,
    atk: atkInputEl.value,
});

// Show the status during roster saving
export const SetSaveStatus = (message, statusType = "muted") => {
    saveStatusEl.textContent = message;
    saveStatusEl.className = `small text-${statusType}`;
};