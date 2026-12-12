export const documentationSections = [
  { title: "Start here", pages: ["index"] },
  {
    title: "Project",
    pages: [
      "overview/index",
      "overview/philosophy",
      "overview/objectives",
      "overview/roadmap",
    ],
  },
  {
    title: "Architecture",
    pages: [
      "architecture/index",
      "architecture/ecosystem",
      "architecture/components",
      "architecture/core",
      "architecture/communication",
      "architecture/cryptography",
      "architecture/data-flow",
    ],
  },
  {
    title: "Components",
    pages: [
      "components/index",
      "components/core",
      "components/mail",
      "components/alias",
      "components/breach",
      "components/cli",
      "components/app",
      "components/deploy",
    ],
  },
  {
    title: "Email",
    pages: [
      "email/index",
      "email/architecture",
      "email/mailserver",
      "email/aliases",
      "email/identity-separation",
      "email/catch-all",
      "email/parent-rotation",
      "email/subdomains",
      "email/outbound-identity",
      "email/metadata",
      "email/pgp",
      "email/breach-monitoring",
    ],
  },
  {
    title: "Encryption & integrity",
    pages: [
      "encryption/index",
      "encryption/file-encryption",
      "encryption/key-management",
      "encryption/formats",
      "hashing/index",
      "hashing/algorithms",
      "hashing/verification",
    ],
  },
  {
    title: "Security",
    pages: [
      "security/index",
      "security/threat-model",
      "security/breach-monitoring",
      "security/cryptographic-principles",
    ],
  },
  {
    title: "Communication",
    pages: [
      "communication/index",
      "communication/irc",
      "communication/cancer",
      "communication/scarf",
    ],
  },
  {
    title: "Development",
    pages: [
      "development/index",
      "development/repositories",
      "development/contribution",
    ],
  },
] as const;

export const documentationPages = documentationSections.flatMap((section) =>
  section.pages.map((slug) => ({ section: section.title, slug })),
);
