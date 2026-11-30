/*! Open Historia — what an organization's secretariat knows when a government writes to it.
 *
 * A one-on-one conversation between the player's government and an
 * international organization (advisor contact of type "institution
 * representative"). The organization answers through its secretariat. It knows
 * itself as the player could see it in the Institutions tab: a member's
 * government is told the open business and recent decisions, anyone else only
 * the public record (members, charter, joinings and departures). Pure: the
 * caller hands in the world as the player has seen it.
 */

import { buildInstitutionDiplomacyView, buildPublicInstitutionDiplomacyView } from "../../runtime/institutionalDiplomacyView.js";
import { resolveInstitutionRecord } from "../../runtime/institutions.js";
import { institutionHeadTitle } from "../../runtime/realInstitutions.js";

const clean = (value, max = 400) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const list = (value) => (Array.isArray(value) ? value : []);
const MEMBERS_LISTED = 80;
const DECISIONS_LISTED = 6;

const humanize = (value) => clean(value).replace(/[-_]+/g, " ");

// The contact a "Write to the organization" button makes: named for the
// organization, titled for the office that answers it.
export const institutionContactDraft = (institution = {}) => {
  const name = clean(institution?.shortName && institution.shortName !== institution.name
    ? `${institution.name} (${institution.shortName})`
    : institution?.name, 100);
  return {
    name,
    title: clean(`${institutionHeadTitle(institution)}`, 120),
    personality: "",
    recipientType: "institution-representative",
    institutionId: clean(institution?.id, 160),
  };
};

const memberLine = (member) => {
  const extras = [
    member.status && member.status !== "member" ? member.status : "",
    member.role && member.role !== "member" ? member.role : "",
    member.since ? `since ${member.since}` : "",
  ].filter(Boolean);
  return `${member.polity}${extras.length ? ` (${extras.join(", ")})` : ""}`;
};

export const buildInstitutionConversationBrief = ({ world = {}, institutionId = "", playerCountry = "" } = {}) => {
  const record = resolveInstitutionRecord(world, institutionId);
  if (!record) return "";
  const full = buildInstitutionDiplomacyView({ world, institutionId: record.id, playerCountry });
  const isMember = Boolean(full?.member);
  const view = isMember ? full : buildPublicInstitutionDiplomacyView({ world, institutionId: record.id, playerCountry });
  if (!view) return "";
  const institution = view.institution || record;
  const purpose = list(institution?.charter?.lifecycle?.purpose).map((entry) => clean(entry, 200)).filter(Boolean);
  const character = clean(institution?.charter?.lifecycle?.identity?.politicalCharacter, 300);
  const members = list(view.members).filter((member) => member.status !== "suspended");
  const suspended = list(view.members).filter((member) => member.status === "suspended");
  const rule = view.charterView?.defaultRule;
  const lines = [
    `Organization: ${institution.name}${institution.shortName && institution.shortName !== institution.name ? ` (${institution.shortName})` : ""}, ${humanize(institution.kind || "organization")}${institution.foundedDate ? `, founded ${institution.foundedDate}` : ""}${clean(institution.status) && institution.status !== "active" ? `, currently ${institution.status}` : ""}.`,
    purpose.length ? `Purpose: ${purpose.join("; ")}.` : "",
    character ? `Political character: ${character}.` : "",
    rule && rule.type && rule.type !== "unspecified" ? `Decisions are taken by ${rule.label}${rule.vetoPolities?.length ? `; a veto is held by ${rule.vetoPolities.join(", ")}` : ""}.` : "",
    `Members (${members.length}): ${members.slice(0, MEMBERS_LISTED).map(memberLine).join("; ") || "none"}${members.length > MEMBERS_LISTED ? `; and ${members.length - MEMBERS_LISTED} more` : ""}.`,
    suspended.length ? `Suspended: ${suspended.map((member) => member.polity).join(", ")}.` : "",
    list(institution.leaders).length ? `Leading members: ${list(institution.leaders).join(", ")}.` : "",
    isMember
      ? `${playerCountry} is ${humanize(full.member?.status || "member")} of the organization${full.member?.role && full.member.role !== "member" ? ` (${humanize(full.member.role)})` : ""}.`
      : `${playerCountry || "The government writing to you"} is NOT a member of the organization. Treat it as an outside government: courteous, but owed no member's confidences.`,
  ];
  if (isMember) {
    const open = list(view.activeProposals).slice(0, DECISIONS_LISTED)
      .map((proposal) => `- Open: ${clean(proposal.title, 200) || "untitled matter"} (${humanize(proposal.status)})`);
    const decided = list(view.decisionHistory).slice(0, DECISIONS_LISTED)
      .map((proposal) => `- ${humanize(proposal.status)}${proposal.lastUpdatedDate ? ` ${proposal.lastUpdatedDate}` : ""}: ${clean(proposal.title, 200) || "untitled matter"}`);
    if (open.length || decided.length) lines.push(`Business of the organization:\n${[...open, ...decided].join("\n")}`);
  }
  const history = list(institution.membershipHistory).slice(-DECISIONS_LISTED)
    .map((entry) => `- ${entry.date ? `${entry.date}: ` : ""}${entry.polity ? `${entry.polity} ` : ""}${humanize(entry.action)}`);
  if (history.length) lines.push(`Recent membership record:\n${history.join("\n")}`);
  return `[The Organization You Speak For — its own record in this world]\n${lines.filter(Boolean).join("\n")}`;
};
