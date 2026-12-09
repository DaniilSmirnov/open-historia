import { foldName, isPendingAction } from "./regionFocus.js";
import { nameForms, wordsMatch } from "./narratedCapture.js";

const clean = (value) => String(value ?? "").trim();
const list = (value) => (Array.isArray(value) ? value : []);

// Word edges are Unicode letters, not \b, which never sees a Cyrillic word's
// edge: an order written in Russian ("Аннексировать Албанию") counts too.
const edged = (body) => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${body})(?![\\p{L}\\p{N}_])`, "iu");
const ANNEX_ORDER = edged(String.raw`annex\p{L}*|incorporat\p{L}*|аннекс\p{L}*|присоедин\p{L}*|включ\p{L}* в состав`);
const ANNEX_DONE = edged(String.raw`annexe[sd]|annexing|formally annexe[sd]|completes? the annexation|annexation (?:of [^.!?]{0,80})?(?:is|was) (?:complete|completed|finali[sz]ed|formali[sz]ed|proclaimed)|incorporate[sd] into|(?:is|was|are|were) incorporated`
  + String.raw`|аннексировал[аои]?|аннексирован[аоы]?|присоединил[аои]?|присоедин[её]н[аоы]?|вош[её]?л[аои]? в состав|включен[аоы]? в состав|(?:завершил|оформил|провозгласил|осуществил)[аои]? (?:\p{L}+ )?(?:аннекси|присоединени)\p{L}*`);
const NOT_DONE = edged(String.raw`plan\p{L}*|propos\p{L}*|threat\p{L}*|refus\p{L}*|reject\p{L}*|fail\p{L}*|block\p{L}*|delay\p{L}*|postpon\p{L}*|consider\p{L}*|demand\p{L}*|seek\p{L}*|attempt\p{L}*|calls? for|vote on|would|could|might|will|intend\p{L}*|prepar\p{L}*|halt\p{L}*|suspend\p{L}*|abandon\p{L}*|condemn\p{L}*|protest\p{L}*|not|never|no longer`
  + String.raw`|не|ни|бы|будет|будут|может|могут|планир\p{L}*|предлаг\p{L}*|предлож\p{L}*|угрож\p{L}*|отказ\p{L}*|отклон\p{L}*|отверг\p{L}*|провал\p{L}*|блокир\p{L}*|отлож\p{L}*|рассматрива\p{L}*|требу\p{L}*|добива\p{L}*|пыта\p{L}*|попыт\p{L}*|намер\p{L}*|готов\p{L}*|приостанов\p{L}*|осуд\p{L}*|осужд\p{L}*|протест\p{L}*|больше не`);

// Whether a text's words hold a name, word for word; a Russian word in any of
// its cases ("Албанию" is "Албания").
// "Королевство Черногория" is also "Черногорию".
const holdsName = (words, name) => nameForms(name).some((parts) => {
  for (let start = 0; start + parts.length <= words.length; start += 1) {
    if (parts.every((part, offset) => wordsMatch(words[start + offset], part))) return true;
  }
  return false;
});

const sentencesOf = (text) => clean(text).split(/(?<=[.!?;])\s+/).filter(Boolean);
export const narratesAnnexation = (event) => sentencesOf(`${clean(event?.title)}. ${clean(event?.description)}`)
  .some((sentence) => ANNEX_DONE.test(sentence) && !NOT_DONE.test(sentence));

export const orderedAnnexations = ({ events = [], actions = [], playerCountry = "", regions = [], ownerOf = () => "", polities = [] } = {}) => {
  const player = clean(playerCountry);
  if (!player) return [];
  const orders = new Map(list(actions)
    .filter((action) => isPendingAction(action) && clean(action?.id))
    .map((action) => [clean(action.id), [action.title, action.description, action.rawInput, action.text].filter(Boolean).join(" ")])
    .filter(([, text]) => ANNEX_ORDER.test(text)));
  if (orders.size === 0) return [];
  const byName = new Map();
  for (const region of list(regions)) {
    const name = foldName(region?.name);
    if (name.length < 4) continue;
    const ids = byName.get(name) ?? [];
    ids.push(region);
    byName.set(name, ids);
  }
  const playerKey = foldName(player);
  const out = [];
  list(events).forEach((event, index) => {
    const impacts = event?.impacts && typeof event.impacts === "object" ? event.impacts : {};
    if (list(impacts.regionTransfers).length || list(impacts.regionControlOps).length) return;
    const ordered = list(impacts.actionIds).map(clean).filter((id) => orders.has(id));
    if (!ordered.length || !narratesAnnexation(event)) return;
    const transfers = [];
    for (const id of ordered) {
      const text = ` ${foldName(orders.get(id))} `;
      const words = text.trim().split(" ");
      const named = [...byName.entries()].filter(([name]) => holdsName(words, name)).map(([, matches]) => matches);
      const regionsNamed = named.filter((matches) => matches.length === 1).map(([region]) => region);
      for (const region of regionsNamed) {
        const owner = clean(ownerOf(region.id));
        if (!owner || foldName(owner) === playerKey || transfers.some((entry) => entry.regionId === clean(region.id))) continue;
        transfers.push({ regionId: clean(region.id), regionName: clean(region.name) || clean(region.id), fromCode: owner, toCode: player, basis: "annexation", note: "The player's order to annex it, which this event carries out." });
      }
      if (regionsNamed.length || named.length) continue;
      for (const polity of list(polities).map(clean).filter(Boolean)) {
        const key = foldName(polity);
        if (!key || key === playerKey || !holdsName(words, key) || transfers.some((entry) => entry.fromCode === polity && entry.wholeCountry)) continue;
        transfers.push({ regionId: `country: ${polity}`, regionName: polity, fromCode: polity, toCode: player, wholeCountry: true, basis: "annexation", note: "The player's order to annex it, which this event carries out." });
      }
    }
    if (transfers.length) out.push({ index, transfers });
  });
  return out;
};

export const hasAnnexOrders = (actions) => list(actions).some((action) => isPendingAction(action) && ANNEX_ORDER.test([action?.title, action?.description, action?.rawInput, action?.text].filter(Boolean).join(" ")));
