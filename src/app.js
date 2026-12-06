// Time to import everything...
import {
    AddFighter,
    DeleteFighterWithId,
    GetAllFighter,
    GetFighterByFilter,
    GetFighterWithId,
    GetStats,
    RecordBattleResult,
    ResetState,
    UpdateFighter,
} from "./data/state.js";
import { ValidateFighterInput } from "./utils/helpers.js";
import { RunBattleSimulation, SimulateSaveRoster } from "./utils/asyncSim.js";
import {
    AppendCombatLog,
    ClearCombatLog,
    FillFighterForm,
    GetFormInputValues,
    OpenFighterForm,
    CloseFighterForm,
    RenderArenaHp,
    RenderFighterDropdowns,
    RenderFighterList,
    RenderStats,
    ResetFighterForm,
    SetSaveStatus,
    ShowFormError,
    UpdateFilterButtons,
} from "./ui/render.js";
// man.

// Local states handled by the app itself
let activeFilter = "All";
let selectedSideAId = null;
let selectedSideBId = null;
let isNextSelectSideA = true;
let isBattling = false;

// Interactive Control element (buttons to press :D )
const btnStartBattleEl = document.querySelector("#btn-start-battle-top");
const btnResetBattleEl = document.querySelector("#btn-reset-battle");
const btnClearLogEl = document.querySelector("#btn-clear-log");
const btnResetDataEl = document.querySelector("#btn-reset-data");
const btnToggleFormEl = document.querySelector("#btn-toggle-form");
const btnCancelFormEl = document.querySelector("#btn-cancel-form");
const btnSaveRosterEl = document.querySelector("#btn-save-roster");

const selectSideAEl = document.querySelector("#select-ally");
const selectSideBEl = document.querySelector("#select-enemy");
const fighterFormEl = document.querySelector("#fighter-form");
const fighterFormWrapperEl = document.querySelector("#fighter-form-wrapper");
const filterButtonEls = document.querySelectorAll("[data-filter]");

// Update selections to ensure existing characters are selected
const SyncSelectedSlots = (allFighters) => {
    const hasA = allFighters.some((f) => f.id === Number(selectedSideAId));
    const hasB = allFighters.some((f) => f.id === Number(selectedSideBId));

    if (!hasA) selectedSideAId = allFighters[0]?.id ?? null;
    if (!hasB) selectedSideBId = allFighters[1]?.id ?? allFighters[0]?.id ?? null;
};

// Render a refreshed UI for the most up to date state
const RefreshUI = () => {
    const allFighters = GetAllFighter();
    const filteredFighters = GetFighterByFilter(activeFilter);

    SyncSelectedSlots(allFighters);
    UpdateFilterButtons(activeFilter);
    RenderStats(GetStats());
    RenderFighterDropdowns(allFighters, selectedSideAId, selectedSideBId);

    const sideA = selectedSideAId ? GetFighterWithId(selectedSideAId) : null;
    const sideB = selectedSideBId ? GetFighterWithId(selectedSideBId) : null;
    RenderArenaHp(sideA, sideB);

    RenderFighterList(filteredFighters, {
        onSelect: HandleSelectFromList,
        onEdit: HandleEditFighter,
        onDelete: HandleDeleteFighter,
    });
};

// Select button handler for character selection (interchangeably filling Slot A and Slot B)
const HandleSelectFromList = (id) => {
    if (isBattling) return;
    const fighter = GetFighterWithId(id);
    if (!fighter) return;

    if (isNextSelectSideA) {
        selectedSideAId = fighter.id;
        AppendCombatLog(`[SYSTEM] ${fighter.name} assigned to Slot 1.`, "system");
    } else {
        selectedSideBId = fighter.id;
        AppendCombatLog(`[SYSTEM] ${fighter.name} assigned to Slot 2.`, "system");
    }

    isNextSelectSideA = !isNextSelectSideA;
    RefreshUI();
};

// Handle the beginning of edit interaction
const HandleEditFighter = (id) => {
    if (isBattling) return;
    const fighter = GetFighterWithId(id);
    if (fighter) {
        FillFighterForm(fighter);
    }
};

// Handle character deletion
const HandleDeleteFighter = (id) => {
    if (isBattling) return;
    const fighter = GetFighterWithId(id);
    DeleteFighterWithId(id);
    if (fighter) {
        AppendCombatLog(`[SYSTEM] Removed ${fighter.name} from roster.`, "system");
    }
    RefreshUI();
};

// Character Form Submit Handler (Add / Edit)
const HandleFormSubmit = (event) => {
    event.preventDefault();
    if (isBattling) return;

    const { id, name, type, sp_atk, hp, atk } = GetFormInputValues();
    const { isValid, errorMessage } = ValidateFighterInput({
        name,
        type,
        sp_atk,
        hp,
        atk,
    });

    if (!isValid) {
        ShowFormError(errorMessage);
        return;
    }

    const cleanName = name.trim();

    // Undefined/null id implies new characters
    if (id) {
        UpdateFighter(id, { name: cleanName, type, sp_atk, hp, atk });
        AppendCombatLog(`[SYSTEM] Updated fighter: ${cleanName}.`, "system");
    } else {
        AddFighter( {name: cleanName, hp, atk, sp_atk, type} );
        AppendCombatLog(`[SYSTEM] Added new fighter: ${cleanName}.`, "system");
    }

    ResetFighterForm();
    CloseFighterForm()
    RefreshUI();
};

const HandleBattleReset = () => {
    if (isBattling) return;

    RefreshUI();
}

// Start Battle Handler (Async)
const HandleStartBattle = async () => {
    if (isBattling) return;

    isBattling = true;
    btnStartBattleEl.disabled = true;
    btnResetBattleEl.disabled = true;

    try {
        const fighterA = GetFighterWithId(selectedSideAId);
        const fighterB = GetFighterWithId(selectedSideBId);

        const result = await RunBattleSimulation(fighterA, fighterB, {
            onLog: AppendCombatLog,
            onHpUpdate: RenderArenaHp,
        });

        if (result.isSuccess) {
            RecordBattleResult(result.isSideAWinner);
            RenderStats(GetStats());
        }
    } finally {
        isBattling = false;
        btnStartBattleEl.disabled = false;
        btnResetBattleEl.disabled = false;
    }
};

// Saving Handler (Async)
const HandleSaveRoster = async () => {
    btnSaveRosterEl.disabled = true;
    SetSaveStatus("Saving roster to server...", "secondary");

    const result = await SimulateSaveRoster(GetAllFighter());
    SetSaveStatus(result.message, result.isSuccess ? "success" : "danger");
    btnSaveRosterEl.disabled = false;
};

// Attach all the event listeners
const InitApp = () => {
    fighterFormEl.addEventListener("submit", HandleFormSubmit);

    btnToggleFormEl.addEventListener("click", () => {
        ResetFighterForm();
        OpenFighterForm();
    });

    btnCancelFormEl.addEventListener("click", () => {
        ResetFighterForm();
        CloseFighterForm();
    });

    selectSideAEl.addEventListener("change", (event) => {
        selectedSideAId = Number(event.target.value);
        RefreshUI();
    });

    selectSideBEl.addEventListener("change", (event) => {
        selectedSideBId = Number(event.target.value);
        RefreshUI();
    });

    filterButtonEls.forEach((btnEl) => {
        btnEl.addEventListener("click", () => {
            activeFilter = btnEl.dataset.filter;
            RefreshUI();
        });
    });

    // Start button listeners
    btnStartBattleEl.addEventListener("click", HandleStartBattle);
    btnResetBattleEl.addEventListener("click", HandleBattleReset);

    btnClearLogEl.addEventListener("click", () => {
        if (!isBattling) ClearCombatLog();
    });

    btnResetDataEl.addEventListener("click", () => {
        if (isBattling) return;
        ResetState();
        activeFilter = "All";
        ResetFighterForm();
        ClearCombatLog();
        SetSaveStatus("Roster reset to default.", "muted");
        RefreshUI();
    });

    if (btnSaveRosterEl) {
        btnSaveRosterEl.addEventListener("click", HandleSaveRoster);
    }

    ClearCombatLog();
    CloseFighterForm();
    RefreshUI();
};

InitApp();
