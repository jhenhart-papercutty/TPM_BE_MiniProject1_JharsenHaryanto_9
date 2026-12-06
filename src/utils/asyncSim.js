import { CalculateAttackDamage } from "./helpers.js";

const BATTLE_STEP_DELAY_MS = 700;
const SAVE_DELAY_MS = 800;

// Timer berbasis Promise untuk simulasi proses non-blocking
export const Delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulasi async simpan daftar karakter (untuk tombol Save Roster)
export const SimulateSaveRoster = async (fighters) => {
    try {
        const message = await new Promise((resolve, reject) => {
            setTimeout(() => {
                if (!Array.isArray(fighters) || fighters.length === 0) {
                    reject(new Error("Cannot save an empty roster."));
                    return;
                }

                // Simulasi 30% kemungkinan server menolak/gagal memproses
                const isServerError = Math.random() < 0.3;
                if (isServerError) {
                    reject(new Error("Server failed to save roster. Please try again."));
                    return;
                }

                resolve(`Saved ${fighters.length} fighter(s) successfully.`);
            }, SAVE_DELAY_MS);
        });

        return { isSuccess: true, message };
    } catch (error) {
        return { isSuccess: false, message: error.message };
    }
};

// Simulasi pertarungan bertahap dengan async/await dan try...catch
export const RunBattleSimulation = async (
    fighterA,
    fighterB,
    { onLog, onHpUpdate }
) => {
    try {
        if (!fighterA || !fighterB) {
            throw new Error("Both fighter slots must be selected.");
        }
        if (fighterA.id === fighterB.id) {
            throw new Error("Please select two different fighters for battle.");
        }

        // Buat salinan khusus arena agar HP asli di state.js tetap utuh
        const sideA = { ...fighterA, maxHp: fighterA.hp, currentHp: fighterA.hp };
        const sideB = { ...fighterB, maxHp: fighterB.hp, currentHp: fighterB.hp };

        onHpUpdate(sideA, sideB);
        onLog(`[SYSTEM] Preparing arena: ${sideA.name} vs ${sideB.name}...`, "system");
        await Delay(BATTLE_STEP_DELAY_MS);

        let turnCount = 1;
        let isSideATurn = true;

        while (sideA.currentHp > 0 && sideB.currentHp > 0) {
            const attacker = isSideATurn ? sideA : sideB;
            const defender = isSideATurn ? sideB : sideA;

            const { damage, hasAdvantage } = CalculateAttackDamage(attacker, defender);
            defender.currentHp = Math.max(0, defender.currentHp - damage);

            const bonusNote = hasAdvantage ? " (Element Advantage!)" : "";
            onLog(
                `[Turn ${turnCount}] ${attacker.name} attacks ${defender.name} for ${damage} DMG${bonusNote} | ${defender.name} HP: ${defender.currentHp}/${defender.maxHp}`,
                "attack"
            );
            onHpUpdate(sideA, sideB);

            isSideATurn = !isSideATurn;
            turnCount += 1;
            await Delay(BATTLE_STEP_DELAY_MS);
        }

        const isSideAWinner = sideA.currentHp > 0;
        const winner = isSideAWinner ? sideA : sideB;
        const loser = isSideAWinner ? sideB : sideA;

        onLog(`[VICTORY] ${winner.name} defeated ${loser.name}!`, "victory");

        return {
            isSuccess: true,
            isSideAWinner,
            winner,
            loser,
        };
    } catch (error) {
        onLog(`[ERROR] ${error.message}`, "system");
        return {
            isSuccess: false,
            errorMessage: error.message,
        };
    }
};