const CHAR_TYPES = ["Ally", "Enemy"];
const CHAR_SPECIAL = ["Fire", "Water", "Earth"];

const MIN_HP = 10;
const MAX_HP = 999;
const MIN_ATK = 5;
const MAX_ATK = 200;

// Element maps to the one it has advantage against 
const ELEMENT_ADVANTAGE = {
    Fire: "Earth",
    Earth: "Water",
    Water: "Fire",
};

// Validate Character Modification before calling state.js function
export const ValidateFighterInput = ({ name, hp, atk, sp_atk, type }) => {
    const cleanName = String(name ?? "").trim();
    const numericHp = Number(hp);
    const numericAtk = Number(atk);

    // Filter for every invalid scenario
    if (!cleanName) {
        return { isValid: false, errorMessage: "Fighter name cannot be empty." };
    }
    if (!CHAR_TYPES.includes(type)) {
        return { isValid: false, errorMessage: "Invalid fighter type selected." };
    }
    if (!CHAR_SPECIAL.includes(sp_atk)) {
        return { isValid: false, errorMessage: "Invalid element selected." };
    }
    if (!Number.isFinite(numericHp) || numericHp < MIN_HP || numericHp > MAX_HP) {
        return {
            isValid: false,
            errorMessage: `HP must be between ${MIN_HP} and ${MAX_HP}.`,
        };
    }
    if (!Number.isFinite(numericAtk) || numericAtk < MIN_ATK || numericAtk > MAX_ATK) {
        return {
            isValid: false,
            errorMessage: `Attack must be between ${MIN_ATK} and ${MAX_ATK}.`,
        };
    }

    // Only after everything, say it is valid
    return { isValid: true, errorMessage: "" };
};

// Calculate damage and additional attack bonus if elemental advantage existed
export const CalculateAttackDamage = (attacker, defender) => {
    const { atk, sp_atk: attackerElement } = attacker;
    const { sp_atk: defenderElement } = defender;

    const hasAdvantage = ELEMENT_ADVANTAGE[attackerElement] === defenderElement;
    const damage = hasAdvantage ? Math.round(atk * 1.2) : atk;

    return { damage, hasAdvantage };
};

// Returns the color of the element for character attribute (or just ordinary if it isn't any known element)
export const GetElementBadgeClass = (spAtk) => {
    const badgeMap = {
        Fire: "element-fire",
        Water: "element-water",
        Earth: "element-earth",
    };
    return badgeMap[spAtk] ?? "text-bg-secondary";
};

// Battleground picker text setup for a given fighter
export const FormatFighterOptionText = (fighter) => {
    const { name, type, sp_atk, hp, atk } = fighter;
    return `${name} (${type} - ${sp_atk} | HP: ${hp} | ATK: ${atk})`;
};