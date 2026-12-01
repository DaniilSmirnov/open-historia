import assert from "node:assert/strict";
import test from "node:test";
import { buildCharacterSystemPrompt } from "./characterConversations.js";
import { buildInstitutionConversationBrief, institutionContactDraft } from "./institutionConversation.js";
import {
  ADVISOR_RECIPIENT_TYPES,
  advisorRecipientForReply,
  createAdvisorContact,
  institutionAdvisorContact,
  reviseAdvisorContact,
} from "../../runtime/advisorThreads.js";

const world = {
  institutions: {
    byId: {
      "united-nations": {
        id: "united-nations",
        name: "United Nations",
        shortName: "UN",
        kind: "international_organization",
        foundedDate: "1945-10-24",
        members: [
          { polity: "France", status: "member" },
          { polity: "Soviet Union", status: "member", role: "leading-member" },
          { polity: "Spain", status: "suspended" },
        ],
        proposals: {
          "secret-resolution": { id: "secret-resolution", title: "MEMBERS ONLY RESOLUTION", status: "debate" },
        },
      },
    },
  },
};

test("an organization's contact is named for it and answered by its head's office", () => {
  const draft = institutionContactDraft({ id: "united-nations", name: "United Nations", shortName: "UN" });
  assert.equal(draft.name, "United Nations (UN)");
  assert.equal(draft.title, "Secretary-General");
  assert.equal(draft.recipientType, ADVISOR_RECIPIENT_TYPES.INSTITUTION);
  assert.equal(draft.institutionId, "united-nations");
});

test("a non-member is told the public record, never the members' open business", () => {
  const brief = buildInstitutionConversationBrief({ world, institutionId: "united-nations", playerCountry: "Japan" });
  assert.match(brief, /United Nations \(UN\)/);
  assert.match(brief, /France/);
  assert.match(brief, /Soviet Union/);
  assert.match(brief, /Suspended: Spain/);
  assert.match(brief, /Japan is NOT a member/);
  assert.ok(!brief.includes("MEMBERS ONLY RESOLUTION"));
});

test("a member is told the organization's open business", () => {
  const brief = buildInstitutionConversationBrief({ world, institutionId: "united-nations", playerCountry: "France" });
  assert.match(brief, /France is member of the organization/);
  assert.match(brief, /MEMBERS ONLY RESOLUTION/);
});

test("an unknown organization gives no brief", () => {
  assert.equal(buildInstitutionConversationBrief({ world, institutionId: "nobody", playerCountry: "France" }), "");
});

test("the organization's prompt speaks for it, with its record, and binds no one", () => {
  const recipient = { id: "advisor-un-000001", ...institutionContactDraft(world.institutions.byId["united-nations"]) };
  const prompt = buildCharacterSystemPrompt({
    recipient,
    gameData: { country: "Japan", gameDate: "1956-01-01" },
    eventData: [],
    institutionBrief: buildInstitutionConversationBrief({ world, institutionId: "united-nations", playerCountry: "Japan" }),
  });
  assert.match(prompt, /You are the Secretary-General of United Nations \(UN\)/);
  assert.match(prompt, /The Organization You Speak For/);
  assert.match(prompt, /cannot decide for the members/);
  assert.ok(!prompt.includes("not an established canonical appointment"));
});

test("an organization's contact needs its organization, is made once, and stays one", () => {
  const draft = institutionContactDraft(world.institutions.byId["united-nations"]);
  assert.throws(() => createAdvisorContact([], { ...draft, id: "advisor-un-000001", institutionId: "" }));
  const entries = createAdvisorContact([], { ...draft, id: "advisor-un-000001" });
  const contact = institutionAdvisorContact(entries, "united-nations");
  assert.equal(contact.id, "advisor-un-000001");
  assert.equal(contact.institutionId, "united-nations");
  assert.throws(() => createAdvisorContact(entries, { ...draft, id: "advisor-un-000002" }), /already has a conversation/);
  assert.throws(() => reviseAdvisorContact(entries, contact.id, { ...draft, recipientType: ADVISOR_RECIPIENT_TYPES.CIVILIAN }));
  const revised = reviseAdvisorContact(entries, contact.id, { ...draft, personality: "Measured and patient." });
  assert.equal(institutionAdvisorContact(revised, "united-nations").institutionId, "united-nations");
  assert.equal(advisorRecipientForReply(revised, contact.id, contact).institutionId, "united-nations");
  // Another kind of recipient cannot be made into an organization's either.
  const civilian = createAdvisorContact([], { id: "advisor-civ-000001", name: "A. Citizen", title: "Clerk", recipientType: ADVISOR_RECIPIENT_TYPES.CIVILIAN });
  assert.throws(() => reviseAdvisorContact(civilian, "advisor-civ-000001", { name: "A. Citizen", title: "Clerk", recipientType: ADVISOR_RECIPIENT_TYPES.INSTITUTION }));
});
