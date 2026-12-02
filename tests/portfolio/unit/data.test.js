const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../../../portfolio/data.js");

const { PROJECTS, ABOUT } = data;

test("every project has a flow of 2+ steps", () => {
  for (const p of PROJECTS) {
    assert.ok(Array.isArray(p.flow) && p.flow.length >= 2, `${p.title} needs a flow`);
  }
});

test("graduation project is Cloud Deploy", () => {
  assert.equal(PROJECTS[0].title, "Cloud Deploy");
  assert.match(PROJECTS[0].area, /team lead & system architect/);
  assert.ok(!JSON.stringify(data).includes("Contabo Cloud Portal"));
});

test("NLP labs have a flow ending in DPO", () => {
  const nlp = PROJECTS.find((p) => p.title === "Natural language processing labs");
  assert.ok(nlp, "NLP project exists");
  const names = nlp.flow.map((s) => (typeof s === "string" ? s : s.name));
  assert.ok(names.includes("DPO"));
});

test("ABOUT is complete", () => {
  assert.equal(typeof ABOUT.statement, "string");
  assert.equal(ABOUT.story.length, 5);
  assert.equal(ABOUT.timeline.length, 10);
  assert.equal(ABOUT.timeline[0].when, "2017");
  assert.equal(ABOUT.timeline.at(-1).when, "Now");
  assert.deepEqual(ABOUT.languages.map((l) => l.name), ["Arabic", "English"]);
  assert.match(ABOUT.story.join(" "), /bluesky-ransomware-blue-team-lab-c2829ac2e804/);
  assert.equal(typeof ABOUT.closing, "string");
});

test("content rules: nothing the résumé deliberately leaves out", () => {
  const text = JSON.stringify(data).toLowerCase();
  for (const word of ["launched", "military", "grade", "nmap", "metasploit", "burp", "kali", "ethical hacking"]) {
    assert.ok(!text.includes(word), `site content must not mention "${word}"`);
  }
});

test("HERO has 4 sections linking to Work, Experience, About, Contact", () => {
  const { HERO } = data;
  assert.deepEqual(HERO.sections.map((s) => s.href), ["#work", "#experience", "about.html", "#contact"]);
  assert.equal(HERO.facts.length, 3);
  assert.match(HERO.now, /Daleelak/);
});
