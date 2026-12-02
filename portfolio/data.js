// =============================================================
//  Portfolio content: the single source of truth for both pages.
//  Edit here to update the site; no HTML changes needed.
//  Keep it in step with the LaTeX résumé (cv/*.tex).
//
//  `flow` (optional on experience, required on projects) draws a
//  left-to-right diagram of how the system works. Each step is a
//  string, or { name, note } for a step with a short caption.
//
//  ABOUT feeds about.html. In `story` paragraphs and `interests`
//  text, write links as [label](url); everything else is plain text.
// =============================================================

const EXPERIENCE = [
  {
    role: "Co-founder & Founding Software Engineer",
    org: "Daleelak",
    orgNote: "Cloud ERP and e-invoicing SaaS for the Saudi market",
    place: "Alexandria, Egypt (remote)",
    date: "Oct 2026 – present",
    // Only claim what is already built: "building" / "implementing", never "launched".
    summary:
      "I'm the only engineer on a multi-tenant ERP (accounting, sales and purchasing, inventory) for small businesses in Saudi Arabia, building it with two accountants and a business partner. Launch is targeted for 2027.",
    points: [
      "Implementing ZATCA Phase 1 and 2 e-invoicing: UBL XML invoices, ECDSA signing, and the invoice hash chain (ICV, PIH, UUID), with a server-side issuing unit for each branch. Clearance and reporting are tested against the ZATCA sandbox.",
      "Tenant isolation enforced in the database with PostgreSQL row-level security.",
      "Security and audit foundations: fine-grained RBAC, an append-only audit log enforced by database triggers, and a signing key per issuing unit under AES-256-GCM envelope encryption.",
      "Arabic-first product with bilingual tax invoices.",
    ],
    flow: [
      "Invoice",
      { name: "UBL XML", note: "ZATCA schema" },
      { name: "ECDSA signature", note: "key per branch" },
      { name: "Hash chain", note: "ICV, PIH, UUID" },
      { name: "ZATCA", note: "clearance / reporting" },
    ],
    stack: ["Java", "Spring Boot", "PostgreSQL", "Docker", "React", "TypeScript", "Vite"],
  },
  {
    role: "IT Intern",
    org: "Ezz Al Dekheila Steel Co. (EZDK)",
    place: "Alexandria, Egypt",
    date: "Jul 2025",
    points: [
      "Wrote SQL scripts for data extraction and reporting on Oracle E-Business Suite (EBS) and Oracle Database.",
      "Helped troubleshoot the plant's network, servers and hardware.",
    ],
    stack: ["Oracle EBS", "Oracle Database", "SQL"],
  },
];

const PROJECTS = [
  {
    title: "Cloud Deploy",
    area: "Graduation project, team lead & system architect",
    year: "2025 – 2026",
    description:
      "A self-hosted, Heroku-style deployment platform that deploys client apps on every Git push. I led the team as system architect: a three-plane architecture, a 33-table multi-tenant PostgreSQL schema with three-tier RBAC (admin, reseller, client), isolated billing and quotas, all running as a 12-service Docker Compose stack.",
    flow: ["git push", "Build", "Docker image", { name: "Client VPS", note: "Contabo" }],
    stack: ["TypeScript", "React", "Node.js", "PostgreSQL", "Docker", "REST APIs"],
    links: [{ label: "Source", url: "https://github.com/Ibrahimtareq952001/CloudDeploy" }],
  },
  {
    title: "IoT Weather Station Monitoring",
    area: "Distributed systems, stream processing",
    year: "2025",
    description:
      "Ten weather stations stream readings into Kafka. Kafka Streams flags anomalies, readings are stored twice (a custom Bitcask key-value store and Parquet archives), and everything runs on Kubernetes. Applies six Enterprise Integration Patterns.",
    flow: [
      { name: "10 stations", note: "producers" },
      "Kafka",
      { name: "Kafka Streams", note: "anomaly detection" },
      { name: "Bitcask + Parquet", note: "storage" },
      { name: "Elasticsearch", note: "Kibana dashboards" },
    ],
    stack: ["Java", "Kafka", "Kafka Streams", "Parquet", "Elasticsearch", "Kibana", "Docker", "Kubernetes"],
    links: [{ label: "Source", url: "https://github.com/Ibrahimtareq952001/IoT-Weather-Station-Monitoring-Platform" }],
  },
  {
    title: "Reverse Time Migration solver",
    area: "High-performance computing",
    year: "2025",
    description:
      "A 3D seismic wave-equation solver for subsurface imaging: a finite-difference stencil in C, parallelized with OpenMP and MPI, with cache blocking and halo exchange overlapped with compute.",
    flow: [
      { name: "Serial C stencil", note: "O(n³·t)" },
      { name: "OpenMP", note: "7.2× on 8 cores" },
      { name: "MPI", note: "14.1× on 16 cores" },
    ],
    stack: ["C", "OpenMP", "MPI", "HDF5"],
    links: [],
  },
  {
    title: "TPC-H data warehouse",
    area: "Data engineering, OLTP to OLAP",
    year: "2025",
    description:
      "An ELT pipeline that moves the TPC-H benchmark (22 tables, 1 GB+) from MySQL into a star-schema warehouse processed with Apache Spark, running queries about 19.5× faster than the MySQL baseline.",
    flow: [
      { name: "MySQL", note: "OLTP source" },
      "Apache NiFi",
      { name: "Spark", note: "star schema" },
      { name: "Parquet", note: "~19.5× faster queries" },
    ],
    stack: ["MySQL", "Apache NiFi", "Apache Spark", "Python", "Parquet", "SQL"],
    links: [{ label: "Source", url: "https://github.com/Ibrahimtareq952001/OLAP" }],
  },
  {
    title: "Java-to-bytecode compiler",
    area: "Compilers",
    year: "2025",
    description:
      "A multi-phase compiler front end in C++: a lexer generated from regular expressions through Thompson's construction and subset construction, and an LL(1) parser built from FIRST and FOLLOW sets.",
    flow: ["Regex rules", "NFA", "DFA", { name: "Tokens", note: "lexer" }, { name: "LL(1) table", note: "parser" }],
    stack: ["C++", "Finite automata", "LL(1) parsing"],
    links: [{ label: "Source", url: "https://github.com/Ibrahimtareq952001/Compilar-Generator" }],
  },
  {
    title: "Natural language processing labs",
    area: "Machine learning, NLP",
    year: "2025",
    description:
      "NLP models built from scratch in PyTorch: an emotion classifier (94% macro-F1), named-entity recognition, and Transformer machine translation. Also fine-tuned Qwen 1.5B with Q-LoRA and aligned it with DPO.",
    flow: [
      "Raw text",
      "Tokenizer",
      { name: "PyTorch models", note: "classifier, NER, NMT" },
      { name: "Q-LoRA", note: "Qwen 1.5B" },
      "DPO",
    ],
    stack: ["Python", "PyTorch", "Hugging Face", "PEFT"],
    links: [{ label: "Source", url: "https://github.com/Ibrahimtareq952001/Natural-Language-Processing-Labs" }],
  },
];

// Smaller pieces of work, listed compactly under the main projects.
const MORE_PROJECTS = [
  {
    title: "Distributed systems experiments",
    description:
      "Java RMI graph service, K-Means on Hadoop and Spark, Cassandra consistency under 18 failure scenarios, and a Kafka vs. JMS throughput benchmark.",
    url: "",
  },
  {
    title: "Spark WordCount",
    description: "MapReduce word count on Apache Spark's Java API, built with Maven.",
    url: "https://github.com/Ibrahimtareq952001/spark-wordcount",
  },
];

const SKILLS = [
  { group: "Languages", items: ["Java", "TypeScript", "JavaScript", "Python", "C / C++", "SQL"] },
  { group: "Backend & web", items: ["Spring Boot", "Node.js", "React", "REST APIs", "HTML", "CSS"] },
  { group: "Data & streaming", items: ["Kafka", "Kafka Streams", "Apache Spark", "Apache NiFi", "Elasticsearch", "Parquet"] },
  { group: "Databases", items: ["PostgreSQL", "MySQL", "Oracle Database", "Cassandra"] },
  { group: "DevOps", items: ["Docker", "Kubernetes", "Linux & shell scripting", "Git", "CI/CD"] },
  { group: "ML & HPC", items: ["PyTorch", "Hugging Face", "LoRA / Q-LoRA", "OpenMP", "MPI"] },
  { group: "Practices", items: ["Object-oriented design", "Data structures & algorithms", "System design", "ERP systems"] },
];

const CERTIFICATIONS = [
  { name: "Microsoft Full Stack Developer, Professional Certificate", issuer: "Microsoft and Coursera", date: "Dec 2024" },
  { name: "Linux Administration I & II", issuer: "Information Technology Institute (ITI)", date: "Jul 2025" },
];

// The home page's first screen: headline, facts, and the four blocks of the hero scene.
const HERO = {
  headline: "Software engineer who builds the systems underneath.",
  facts: [
    "Co-founder & founding engineer @ Daleelak",
    "Computer & Systems Engineering, Alexandria University '26",
    "Alexandria, Egypt, open to relocation",
  ],
  now: "building ZATCA e-invoicing at Daleelak",
  sections: [
    { title: "Work", text: "Six systems, from the database up.", href: "#work" },
    { title: "Experience", text: "The only engineer at a company I co-founded.", href: "#experience" },
    { title: "About", text: "From Linux in 2017 to a company of my own.", href: "about.html" },
    { title: "Contact", text: "Résumé, email and LinkedIn.", href: "#contact" },
  ],
};

// The About page (about.html).
const ABOUT = {
  statement: "I love the moment an architecture stops being a diagram and starts running.",
  story: [
    "It started with Linux. In 2017 I started using it, and it taught me to look underneath: how processes, networks and file systems actually behave. I still write about it, and these days I'm on macOS for the same Unix reasons.",
    "That curiosity took me into security first. In the summer of 2024 I interned at Arabian Academy Security, doing risk assessments, SIEM log analysis and penetration testing, and I wrote up a ransomware investigation lab on [Medium](https://medium.com/@ibrahimtarek_20588/bluesky-ransomware-blue-team-lab-c2829ac2e804). I learned how systems fail and how they get attacked, and I realised I'd rather be the one building them.",
    "At Alexandria University (Computer & Systems Engineering, 2021–2026) I went after the foundations: a stream-processing pipeline on Kafka and Kubernetes, a seismic solver parallelised with MPI, a compiler front end built up from regular expressions, and a Spark data warehouse that ran queries 19.5× faster than MySQL. For my graduation project I led the team as system architect on [Cloud Deploy](index.html#work), a self-hosted, Heroku-style deployment platform.",
    "In October 2026 I co-founded [Daleelak](index.html#experience) with a business partner and two accountants. I'm its only engineer, building a cloud ERP and e-invoicing system for small businesses in Saudi Arabia. It's software where correctness isn't optional: every invoice is signed, chained to the one before it, and reported to the tax authority.",
    "Now I'm looking for a software engineering role where I can own real systems end to end. I'm based in Alexandria and ready to relocate.",
  ],
  timeline: [
    { when: "2017", what: "Started using Linux" },
    { when: "Sep 2021", what: "Started Computer & Systems Engineering, Alexandria University" },
    { when: "Jun – Sep 2024", what: "Cyber security intern, Arabian Academy Security" },
    { when: "Aug 2024", what: "Wrote BlueSky Ransomware Blue Team Lab on Medium" },
    { when: "Dec 2024", what: "Microsoft Full Stack Developer certificate" },
    { when: "Jul 2025", what: "IT intern at Ezz Al Dekheila Steel (EZDK); Linux Administration I & II at ITI" },
    { when: "2025 – 2026", what: "Graduation project: Cloud Deploy, team lead & system architect" },
    { when: "Jun 2026", what: "Graduated" },
    { when: "Oct 2026", what: "Co-founded Daleelak, founding software engineer" },
    { when: "Now", what: "Open to software engineering roles, ready to relocate" },
  ],
  interests: [
    { name: "Linux", text: "An enthusiast since 2017. I still reach for a terminal first." },
    {
      name: "Writing",
      text: "Linux and security write-ups on [Medium](https://medium.com/@ibrahimtarek_20588) and [GitHub](https://github.com/Ibrahimtareq952001).",
    },
    { name: "Practice", text: "Problem solving on LeetCode, HackerRank and Codewars to keep my algorithms sharp." },
  ],
  languages: [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "Professional (B2)" },
  ],
  closing: "If you're building something that has to be right, I'd like to hear about it.",
};

if (typeof module === "object" && module.exports) {
  module.exports = { EXPERIENCE, PROJECTS, MORE_PROJECTS, SKILLS, CERTIFICATIONS, HERO, ABOUT };
}
