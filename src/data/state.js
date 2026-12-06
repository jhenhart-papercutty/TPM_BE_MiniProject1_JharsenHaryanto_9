// Fighter Properties

// Built in / default characters (2 enemies, and 2 team members)
export const DEFAULT_FIGHTERS = [
    // TODO: Balancing
    {
        id : 1,
        name : "Sarah",
        hp : 100,
        atk : 20,
        sp_atk : "Earth",
        type : "Ally",
    },
    {
        id : 2,
        name : "Joreili",
        hp : 200,
        atk : 10,
        sp_atk : "Fire",
        type : "Ally",
    },
    {
        id : 3,
        name : "Goblino",
        hp : 50,
        atk : 5,
        sp_atk : "Earth",
        type : "Enemy",
    },
    {
        id : 4,
        name : "Kobolite",
        hp : 25,
        atk : 50,
        sp_atk : "Fire",
        type : "Enemy",
    },
];

let activeFighters = DEFAULT_FIGHTERS.map((fighter) => ({...fighter}));

// Win lose stats (useful later maybe in week 2)
let stats = {
    wins : 0,
    losses : 0,
}

//// Fighter Methods

// !! Should perform a validation first on helpers before calling the two functions below
export const AddFighter = ({ name, hp, atk, sp_atk, type }) => {
    const newFighter = {
        id : Date.now(),
        name : String(name),
        hp : Number(hp),
        atk : Number(atk),
        sp_atk : sp_atk,
        type : type,
    };

    activeFighters.push(newFighter);
    return {...newFighter};
};

export const UpdateFighter = (id, updatedData) => {
    const index = activeFighters.findIndex((fighter) => fighter.id === Number(id));
    if (index === -1) return null;

    activeFighters[index] = {
        ...activeFighters[index],
        ...updatedData,
        hp: Number(updatedData.hp),
        atk: Number(updatedData.atk),
    };
    return {...activeFighters[index]};
};

// Deleting fighters incase they wanted to
export const DeleteFighterWithId = (id) => {
    activeFighters = activeFighters.filter((fighter) => fighter.id !== Number(id));
};


// Get Methods
export const GetFighterWithId = (id) => {
    const found = activeFighters.find((fighter) => fighter.id === Number(id));
    return found ? {...found} : null;
};

export const GetAllFighter = () => activeFighters.map((fighter) => ({...fighter}));

export const GetFighterByFilter = (filterType = "All") => {
    if(filterType === "All") return GetAllFighter();
    return activeFighters
            .filter((fighter) => fighter.type === filterType)
            .map((fighter) => ({...fighter}));
};

// Stat Modification
export const GetStats = () => ({...stats});

export const ResetState = () => {
  activeFighters = DEFAULT_FIGHTERS.map((fighter) => ({ ...fighter }));
  stats = { wins: 0, losses: 0 };
};

export const RecordBattleResult = (isWin) => {
    if (isWin) stats.wins += 1;
    else stats.losses += 1;
};
