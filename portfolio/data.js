// =============================================================
//  Portfolio content: the single source of truth.
//  Edit here to update the site; no HTML changes needed.
//  Keep it in step with the LaTeX résumé (cv/*.tex).
//
//  `flow` (optional) draws a small left-to-right diagram of how the
//  system works. Each step is a string, or { name, note } for a step
//  with a short caption underneath.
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
    title: "Contabo Cloud Portal",
    area: "Graduation project, multi-tenant SaaS",
    year: "2025 – 2026",
    description:
      "A cloud reseller platform: resellers manage Contabo VPS servers for their clients and deploy apps through a built-in, Heroku-style Git deployment pipeline. Three-tier RBAC (admin, resellers, clients) with isolated billing and resource quotas.",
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
