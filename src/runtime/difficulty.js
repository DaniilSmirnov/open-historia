/*! Open Historia — difficulty levels & AI directives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */

// What difficulty is for.
//
// It sets how strong the player's OPPOSITION is: how able, alert, aggressive
// and united their rivals are, how hard other governments bargain, how steady
// the player's friends are, and how strong the armies fighting them are. The
// player's own plan stays the first factor at every level: a well-founded
// order is never failed for the level's sake, and a reckless one is never
// saved by it. On a genuine toss-up the level leans only slightly.
//
// It used to tilt the outcome itself: on Very Easy almost every order came
// off, on Impossible almost every one failed, however good the plan. The
// level weighed more than the player's decisions, which is what players
// complained of, so the verdict is the plan's again and the level is the
// opponent's.
//
// What difficulty still never does:
// - it never rewrites established canon, deterministic accounting, geography,
//   territorial semantics or an explicit GM/editor instruction;
// - it never produces an outcome with no cause: a reverse is an able
//   opponent, a flaw in the plan, a friend who wavered, bad luck, and the
//   text says which;
// - it never ignores or forbids what the player orders: the attempt is
//   always made and always gets an outcome;
// - it is never named to the player.
//
// ON THE BATTLEFIELDS the level is also in the engine itself, and not only in
// what a model is told (runtime/fronts/). Medium is the fight as it is, the
// same for both sides. Above it the armies fighting a country a person plays
// fight harder, advance faster and are reinforced more, hugely so on
// Impossible; below it they are the ones held back. The figures are
// runtime/fronts/constants.js DIFFICULTY_EDGES, who they apply to is
// runtime/fronts/handicap.js, and each level's `effects` says them to the
// player, so that handicap is a stated one.
//
// Every level says it three ways, which must agree:
//   priority    two or three sentences that open every system prompt the game
//               sends about the player's world (difficultyPriorityBlock);
//   directives  the longer reading for a task's scope: the simulation, a
//               leader bargaining, an interactive event;
//   blurb, description, effects, profile
//               what the player reads where the level is chosen.
const makeLevel = ({ id, label, emoji, blurb, description, profile, effects, priority, directives }) => ({
  id,
  label,
  emoji,
  blurb,
  description,
  profile,
  effects,
  priority,
  directives,
  // Backwards-compatible field for any older UI/importer that still reads .directive.
  directive: directives.simulation,
});

export const DIFFICULTY_LEVELS = [
  makeLevel({
    id: "very-easy",
    label: "Very Easy",
    emoji: "😴",
    blurb: "Weak, passive rivals",
    description: "Your plans decide what happens. Rivals are slow, passive and prone to mistakes, and seldom join forces.",
    profile: {
      playerLeniency: "Low",
      npcCompetence: "Relaxed",
      consequencePressure: "Low",
      diplomaticFirmness: "Soft",
    },
    effects: [
      "A sound plan succeeds and a reckless one fails, as at every level.",
      "NPCs still pursue their interests, but react less quickly to marginal openings.",
      "Where an outcome is pure chance, it leans slightly your way.",
      "Technology advances at a realistic pace: what the era's science cannot yet build takes years of research, or is not built at all.",
      "On battlefields, armies fighting you fight at 85% of their strength and advance at 90% of their pace, with 70% of the usual reserves.",
    ],
    priority:
      "The player's rivals are weak and passive: slow to notice a threat, slow to act, prone to mistakes and seldom united. The player's plan still decides the outcome; where an outcome is pure chance, it leans slightly their way.",
    directives: {
      simulation:
        "The player's plan comes first: judge each order by its means, timing, preparation and support, as at every level; a sound order succeeds, and a reckless or impossible one still fails. What this level changes is the opposition: other governments are slow to see a threat, react late and half-heartedly, miss openings, make avoidable mistakes and rarely combine to oppose the player. Where an outcome is a genuine toss-up, lean slightly toward the player. Do not grant what the world state makes impossible, and do not falsify a figure.",
      diplomacy:
        "Counterparts are easygoing negotiators: they read the player's proposals generously, ask a modest price, overlook a slight and seldom bluff. A proposal that costs them a core interest is still refused, courteously; they speak as themselves, and never give up their own survival or an explicit commitment.",
      interactive:
        "Offer clear choices whose results follow from their merits. The other side in the scene is outmatched, slow and makes mistakes, so a sensible choice pays off; a foolish one still costs something, though little and recoverable.",
    },
  }),
  makeLevel({
    id: "easy",
    label: "Easy",
    emoji: "🙂",
    blurb: "Cautious, slow rivals",
    description: "Your plans decide what happens. Rivals guard their interests but react slowly and take few risks.",
    profile: {
      playerLeniency: "Low",
      npcCompetence: "Moderate",
      consequencePressure: "Low–medium",
      diplomaticFirmness: "Flexible",
    },
    effects: [
      "A sound plan succeeds and a reckless one fails, as at every level.",
      "NPCs protect obvious interests but are less aggressive about marginal advantages.",
      "Where an outcome is pure chance, it leans slightly your way.",
      "Technology advances at a realistic pace: what the era's science cannot yet build takes years of research, or is not built at all.",
      "On battlefields, armies fighting you fight at 93% of their strength and advance at 95% of their pace, with 85% of the usual reserves.",
    ],
    priority:
      "The player's rivals are cautious and slow: they guard their interests but miss marginal openings and rarely combine. The player's plan decides the outcome; a genuine toss-up leans a little their way.",
    directives: {
      simulation:
        "The player's plan comes first: judge each order by its means, timing, preparation and support; a sound order succeeds, a thin one partly succeeds, and a reckless one fails. What this level changes is the opposition: other governments act with modest competence, protect their clear interests, but react a step late, take few risks, are slow to exploit the player's mistakes and seldom combine. Where an outcome is a genuine toss-up, lean a little toward the player. Setbacks stay in proportion to their cause.",
      diplomacy:
        "Counterparts are flexible and constructive: content with a workable bargain rather than the last concession, and willing to save the player's face. Red lines, alliances and wars still count, and a poor offer still gets a poor answer.",
      interactive:
        "Offer real trade-offs. The other side in the scene is competent but cautious, so preparation is rewarded and a mistake stays recoverable unless canon already makes it grave.",
    },
  }),
  makeLevel({
    id: "medium",
    label: "Medium",
    emoji: "⚖️",
    blurb: "Neutral, realistic baseline",
    description: "The simulator neither helps nor targets the player; outcomes follow capability, leverage, information, and causality.",
    profile: {
      playerLeniency: "Neutral",
      npcCompetence: "Normal",
      consequencePressure: "Normal",
      diplomaticFirmness: "Interest-based",
    },
    effects: [
      "Player plans succeed or fail on their merits.",
      "NPCs act with normal competence and pursue their own interests.",
      "Consequences persist when causally warranted, with no hidden difficulty bias.",
      "Technology advances at a realistic pace: what the era's science cannot yet build takes years of research, or is not built at all.",
      "On battlefields, both sides fight on equal terms: numbers, ground, supply and orders decide it.",
    ],
    priority:
      "Things happen realistically. The player is neither helped nor hindered: each order succeeds or fails on its means, its timing and the opposition it meets, and luck favours nobody.",
    directives: {
      simulation:
        "Use a neutral causal standard. Judge player plans by the supplied resources, timing, institutions, logistics, opposition, and prior commitments. NPC governments act with normal competence and pursue their own interests using information they could plausibly possess. Do not favor or punish the player when several outcomes are possible; choose the branch best supported by the campaign state.",
      diplomacy:
        "Negotiate from the counterpart's actual interests, leverage, relationships, commitments, and information. Offer concessions when they are rational, resist when they are not, and seek realistic compromise where interests overlap. Do not favor or target the player because they are human-controlled.",
      interactive:
        "Present realistic strategic trade-offs. Resolve choices by capability, timing, leverage, and consequences already present in the world, with no difficulty-side favoritism or hostility.",
    },
  }),
  makeLevel({
    id: "hard",
    label: "Hard",
    emoji: "😰",
    blurb: "Able, assertive rivals",
    description: "Your plans decide what happens, but rivals are quick and firm, and join forces when it suits them.",
    profile: {
      playerLeniency: "None",
      npcCompetence: "High",
      consequencePressure: "High",
      diplomaticFirmness: "Firm",
    },
    effects: [
      "A sound plan succeeds and a reckless one fails, as at every level.",
      "NPCs react promptly to threats and exploit clear opportunities they can actually perceive.",
      "Political, military, diplomatic, and economic mistakes have durable consequences.",
      "Where an outcome is pure chance, it leans slightly against you.",
      "Technology advances at a realistic pace: what the era's science cannot yet build takes years of research, or is not built at all.",
      "On battlefields, armies fighting you fight at 115% of their strength and advance at 110% of their pace, with 130% of the usual reserves.",
    ],
    priority:
      "The player's rivals are able and assertive: quick to see a threat or an opening, firm in bargaining, ready to combine. The player's plan decides the outcome, but has to reckon with them; a genuine toss-up leans a little against the player.",
    directives: {
      simulation:
        "The player's plan comes first: judge each order by its means, timing, preparation and support; a well-prepared order succeeds even against this opposition, and a vague or under-supplied one meets the resistance it invites. What this level changes is the opposition: other governments read the situation well, react promptly, exploit clear openings they can perceive, hold firm and combine against the player where their interests allow. Where an outcome is a genuine toss-up, lean a little against the player. Mistakes leave lasting marks where the causal chain supports them, and every reverse has a cause the narration states.",
      diplomacy:
        "Counterparts are firm with the player: they notice a weak offer, ask a real price for cooperation, hold their red lines, remember a breach, and often say no or not yet. A genuinely good bargain can still be struck.",
      interactive:
        "Offer hard trade-offs. The other side in the scene is able and acts promptly, so what is left unprepared can go wrong; preparation and leverage still earn a good result, as at every level.",
    },
  }),
  makeLevel({
    id: "very-hard",
    label: "Very Hard",
    emoji: "🔥",
    blurb: "Shrewd, aggressive rivals",
    description: "Your plans decide what happens, but rivals are shrewd and aggressive, and friends are cautious. A plan needs clear means and support.",
    profile: {
      playerLeniency: "None",
      npcCompetence: "Very high",
      consequencePressure: "Very high",
      diplomaticFirmness: "Very firm",
    },
    effects: [
      "A sound plan succeeds and a reckless one fails, as at every level.",
      "NPCs use available intelligence and existing relationships efficiently.",
      "Serious mistakes can trigger second-order consequences when the causal chain supports them.",
      "Where an outcome is pure chance, it leans against you.",
      "Technology advances at a realistic pace: what the era's science cannot yet build takes years of research, or is not built at all.",
      "On battlefields, armies fighting you fight at 135% of their strength and advance at 120% of their pace, with 175% of the usual reserves.",
    ],
    priority:
      "The player's rivals are shrewd and aggressive: they use their intelligence well, strike at weaknesses and coordinate; friends are cautious. The player's plan decides the outcome, but needs real means and support to prevail; a toss-up leans against the player.",
    directives: {
      simulation:
        "The player's plan comes first: judge each order by its means, timing, preparation and support; a strong, well-founded order still succeeds, while a thin one is found out and exploited. What this level changes is the opposition: other governments act ably, use the intelligence they could plausibly have, exploit exposed weaknesses quickly, take the initiative and combine against the player when it serves them; the player's friends are cautious and slow to help. Where an outcome is a genuine toss-up, lean against the player. Every reverse has a cause the narration states, and nothing is granted or denied against the supplied facts.",
      diplomacy:
        "Counterparts are hard on the player: sceptical, demanding, quick to raise their price, slow to trust and ready to walk away. They usually refuse, delay or attach conditions; agreement comes only for clear and convincing value, and friends hedge.",
      interactive:
        "Make choices costly. The other side in the scene is shrewd and seizes on any weakness, so shortcuts fail; a well-prepared choice still succeeds, at a price.",
    },
  }),
  makeLevel({
    id: "impossible",
    label: "Impossible",
    emoji: "💀",
    blurb: "Ruthless, elite rivals",
    description: "Your plans still decide what happens, but every rival plays at its best and friends waver. Only careful, well-backed plans prevail.",
    profile: {
      playerLeniency: "None",
      npcCompetence: "Elite",
      consequencePressure: "Maximum",
      diplomaticFirmness: "Maximum",
    },
    effects: [
      "A sound plan succeeds and a reckless one fails, as at every level.",
      "NPCs act near the top of plausible competence without omniscience.",
      "Failures can cascade fully when each step is causally supported.",
      "Where an outcome is pure chance, it leans against you.",
      "Technology advances at a realistic pace: what the era's science cannot yet build takes years of research, or is not built at all.",
      "On battlefields, armies fighting you have a huge advantage: they fight at 175% of their strength and advance at 140% of their pace, with 300% of the usual reserves.",
    ],
    priority:
      "The player's rivals play at their best: elite, ruthless, quick to strike and to combine; friends waver. The player's plan still decides the outcome, and only a careful, well-backed one prevails; a toss-up leans against the player.",
    directives: {
      simulation:
        "The player's plan comes first: judge each order by its means, timing, preparation and support. A careful order with the means, timing and support it needs still succeeds, though the opposition makes it costly; a vague, rash or under-supplied one fails. What this level changes is the opposition: rivals act near the top of plausible competence without omniscience, read the player's weaknesses, strike at the worst moment, take the initiative and combine against the player; friends waver, ask more and are slow to help. Where an outcome is a genuine toss-up, lean against the player. Failures cascade only where each step is causally supported. Every reverse must have a cause the narration states: an able opponent, a flaw in the plan, a failure of nerve or of supply, bad fortune. Never rewrite an established fact or figure to bring it about, and always let the player's order be attempted and have its outcome.",
      diplomacy:
        "Counterparts bargain at their hardest: they doubt the player's word, exploit every weakness in the player's position, demand a high price and walk away from a weak offer; friends hedge. A proposal that genuinely serves the counterpart's interests can still be agreed, on firm terms.",
      interactive:
        "Every choice carries a real cost: the other side in the scene acts at its best and punishes any weakness. A well-prepared choice still wins through, at a price; a careless one goes badly.",
    },
  }),
];

export const DEFAULT_DIFFICULTY = "medium";

// Older games store "standard" (or nothing) — treat both as medium.
export const normalizeDifficulty = (value) => {
  const id = String(value ?? "").trim().toLowerCase();
  if (id === "standard" || id === "") {
    return DEFAULT_DIFFICULTY;
  }

  return DIFFICULTY_LEVELS.some((level) => level.id === id) ? id : DEFAULT_DIFFICULTY;
};

// How many times a game may take a turn back, in all, by difficulty. The AI's
// answers are random, so unlimited Undo lets a turn be re-rolled until it goes
// the player's way. Infinity means no limit (the default for every level not
// listed). The count is kept in the game as `undosUsed`.
const UNDO_LIMITS = { hard: 6, "very-hard": 3, impossible: 1 };

export const undoLimitFor = (difficulty) => UNDO_LIMITS[normalizeDifficulty(difficulty)] ?? Infinity;

export const undosLeft = (difficulty, used = 0) =>
  Math.max(0, undoLimitFor(difficulty) - Math.max(0, Number(used) || 0));

export const difficultyMeta = (value) =>
  DIFFICULTY_LEVELS.find((level) => level.id === normalizeDifficulty(value)) ||
  DIFFICULTY_LEVELS[2];

const DIFFICULTY_SCOPES = new Set(["simulation", "diplomacy", "interactive"]);

const DIFFICULTY_DOCTRINE = "Difficulty sets the player's opposition, not the verdict on the player's plan. The plan decides first, at every level: an order succeeds or fails on its means, its timing, its preparation and the support behind it. Difficulty decides how able, alert, aggressive and united the player's rivals are, how hard other governments bargain and how steady the player's friends are, and leans only slightly on outcomes that are genuine toss-ups. It never changes established canon, deterministic accounting, geography, territorial semantics, or explicit GM/editor instructions; every outcome it produces has a cause the text gives; and the player's order is always attempted and always gets an outcome.";

const scopedDirectiveOf = (meta, scope) => {
  const normalizedScope = DIFFICULTY_SCOPES.has(String(scope ?? "").trim().toLowerCase())
    ? String(scope).trim().toLowerCase()
    : "simulation";
  return meta.directives?.[normalizedScope] || meta.directives?.simulation || meta.directive;
};

// Which directive a gameplay task reads (gameplay.js appends it): the ones
// where governments talk get the diplomacy reading — the idle outreach and the
// group-chat batch, where leaders bargain exactly as a one-to-one leader does —
// interactive events their own, everything else the simulation one.
export const difficultyScopeForTask = (taskKey) => {
  const key = String(taskKey ?? "").trim();
  if (key === "idleDiplomacy" || key === "chatActions") return "diplomacy";
  if (key.startsWith("interactive")) return "interactive";
  return "simulation";
};

export const difficultyDirective = (value, scope = "simulation") => {
  const meta = difficultyMeta(value);

  return `[Difficulty — ${meta.label}]
${DIFFICULTY_DOCTRINE}

${scopedDirectiveOf(meta, scope)}`;
};

// The same directive as a passage, for a template that gives it its own
// heading: the leader's ${DIFFICULTY_DESCRIPTION_CHATS} (diplomacy) and the
// time skip's ${DIFFICULTY_DESCRIPTION_JUMP_FORWARD} (simulation). A prompt
// carries one or the other, never both, so it is told one difficulty once.
export const difficultyPassage = (value, scope = "simulation") => {
  const meta = difficultyMeta(value);
  return `The difficulty is ${meta.label}. ${DIFFICULTY_DOCTRINE}\n${scopedDirectiveOf(meta, scope)}`;
};

// ---------------------------------------------------------------------------
// The priority block: what opens every system prompt
// ---------------------------------------------------------------------------
//
// The longer directive used to be the last thing in a prompt (or a passage
// some way into a template), and a model that has read twenty thousand
// characters of world state gives the end of them little weight. The level's
// own line now OPENS the system prompt, marked as a priority, before the
// template's first word. It is the same for every call of a campaign, so it
// sits inside the part of the prompt a provider's cache can reuse
// (AI/promptLayout.js) and costs a cached read after the first call.

export const DIFFICULTY_PRIORITY_MARKER = "[PRIORITY — Difficulty:";

// What holds at every level, said once after the level's own line. The third
// sentence keeps invention to its real pace: "make the ai on medium mode be
// realistic about technological developments because a user was able to make
// mind control nanobots in 2 months which makes no sense" (the owner,
// 2026-11-09). What an era's science can build is a fact of the world, like its
// geography, so no level moves it: a level tilts how a sound research effort
// goes, never whether an impossible one works. The fourth
// is for the tasks that carry out what an event already decided (a
// director turning a battle into unit operations, a stat sheet reading the
// record): the skip that wrote the event applied the level, and applying it a
// second time would tilt one outcome twice.
// The one order every prompt's "this outranks that" claims agree with. The
// blocks that rank themselves used to each claim the top: this one "before
// every other instruction", the scenario author's rules "outrank everything
// else", the Game Master's reminders "outrank anything written before them",
// and Player Agency "critical". A model told four times that four different
// things come first settles it differently from one answer to the next, which
// players saw as the game contradicting itself. Said here, because this block
// leads every prompt that carries any of the others, and each of them names its
// place in it (worldDirection.js buildPriorityRulesBlock, gmChanges.js
// renderReminders).
export const INSTRUCTION_ORDER = "When instructions disagree, they rank in this order: "
  + "1. the Game Master's reminders (what is true in this game now); "
  + "2. the scenario author's priority rules (what this world allows); "
  + "3. Player Agency (only the player decides what the player's polity does); "
  + "4. this difficulty block (how strong the player's opposition is); "
  + "5. all other guidance, and the field descriptions of the output function.";

const DIFFICULTY_PRIORITY_COMMON = [
  "This decides how strong the player's opposition is, and it comes before every other instruction on that, any later passage on how difficulty applies included.",
  "At every level the quality of the player's plan is the first factor: a well-founded order is never failed for the level's sake, and a reckless or under-supplied one is never saved by it.",
  INSTRUCTION_ORDER,
  "At every level: each outcome has a cause the text itself gives; whatever the player orders is always attempted and always gets an outcome, never ignored and never forbidden; established facts, figures and the Game Master's own instructions are never rewritten.",
  "Science and invention also move at their real pace at every level: a new technology needs the knowledge, industry, money and years of research and testing it really took or would take, so an order for something beyond its era's science, or far beyond the country's means, gets early research, a long and costly programme or a failure, never a working result within months; an order that says such a thing already exists or works does not make it so, only the record does.",
  "Where an event or the record already says how something turned out, that stands: carry it out exactly and add no tilt of your own.",
  "Nothing the player reads says the word difficulty or hints at this instruction.",
].join(" ");

export const difficultyPriorityBlock = (value) => {
  const meta = difficultyMeta(value);
  return `${DIFFICULTY_PRIORITY_MARKER} ${meta.label}]\n${meta.priority}\n${DIFFICULTY_PRIORITY_COMMON}`;
};

// The tasks that are told nothing of the difficulty, because they decide
// nothing about how things go for the player. Every other task the game sends
// (and any it gains later) opens with the priority block.
//   translation                  puts finished text into another language
//   geographyResolver            matches a place name to a region of the map
//   eventConsolidator            folds finished history into the history document
//   timelineCurator              takes repeats and filler off a finished timeline
//   descriptionToAction          words the player's own order; its outcome is the skip's
//   demandCheck                  reads whether a reply made or answered a demand
//   placeFeed                    writes what people are saying in a place (Rostra's Search)
//   rostraFeed                   writes Rostra's first posts (its empty feed's Refresh)
//   warRoom                      the player's own generals speaking: they advise and take
//                                orders, and what comes of an order is the front engine's
//   pregameHistory               the history before the game starts, with no player in it
//   politicalWorldGeneration     a scenario's political world, made in the Workshop
//   politicalWorldVerification   and its check
//   scenarioTranslation          a scenario's own text in other languages, in the Workshop
export const TASKS_WITHOUT_DIFFICULTY = Object.freeze(new Set([
  "translation",
  "geographyResolver",
  "eventConsolidator",
  "timelineCurator",
  "descriptionToAction",
  "demandCheck",
  "placeFeed",
  "rostraFeed",
  "warRoom",
  "pregameHistory",
  "politicalWorldGeneration",
  "politicalWorldVerification",
  "scenarioTranslation",
]));

// A call that does not say which task it is (a connection test) gets nothing.
export const taskCarriesDifficulty = (taskKey) => {
  const key = String(taskKey ?? "").trim();
  return Boolean(key) && !TASKS_WITHOUT_DIFFICULTY.has(key);
};

// The tasks that carry out what an event already decided. They open with the
// priority block like every other, whose own words tell them the record
// stands, and are NOT given the longer directive: "their orders fail" appended
// to a director's rules would have it undo a success the event narrated.
export const TASKS_CARRYING_OUT_THE_RECORD = Object.freeze(new Set([
  "unitDirector",
  "structureDirector",
  "territoryDirector",
  "countryStatSheet",
]));

// Whether a task is appended the longer scoped directive (gameplay.js).
export const taskReadsDifficultyDirective = (taskKey) =>
  taskCarriesDifficulty(taskKey) && !TASKS_CARRYING_OUT_THE_RECORD.has(String(taskKey ?? "").trim());

// A system prompt with the priority block in front of it, and the end of its
// cacheable prefix moved by as much. The block is constant for a campaign, so
// a prefix that was byte-identical from call to call still is, and is longer
// by the block. A prompt that already opens with the block is left alone.
//   -> { systemPrompt, staticPrefixEnd }
export const withDifficultyPriority = ({ systemPrompt = "", taskKey = "", difficulty = "", staticPrefixEnd = null } = {}) => {
  const text = String(systemPrompt ?? "");
  if (!taskCarriesDifficulty(taskKey) || text.startsWith(DIFFICULTY_PRIORITY_MARKER)) {
    return { systemPrompt: text, staticPrefixEnd };
  }
  const lead = `${difficultyPriorityBlock(difficulty)}\n\n`;
  const end = Number(staticPrefixEnd);
  return {
    systemPrompt: `${lead}${text}`,
    staticPrefixEnd: staticPrefixEnd != null && Number.isFinite(end) ? end + lead.length : staticPrefixEnd,
  };
};
