export type ResearchNetworkNode = {
  readonly id: string;
  readonly groupName: string;
  readonly institution: string;
  readonly sharedTopics: readonly string[];
  readonly site: {
    readonly label: string;
    readonly href: string;
    readonly external: boolean;
  };
  readonly ownershipNote: string;
  readonly confirmation: "site owner" | "mutually confirmed";
};

export const researchNetwork: readonly ResearchNetworkNode[] = [
  {
    id: "lin-groundwater-hydraulics-group",
    groupName: "Lin Groundwater Hydraulics Group",
    institution: "Chung Yuan Christian University",
    sharedTopics: [
      "Aquifer test interpretation",
      "Transformation uncertainty",
      "Subsurface thermal systems and shallow geothermal energy",
    ],
    site: {
      label: "Current site",
      href: "/",
      external: false,
    },
    ownershipNote:
      "This is the research website of Ying-Fan Lin.",
    confirmation: "site owner",
  },
];

export const networkInvitation = {
  title: "Groups are added by mutual agreement.",
  body:
    "Research groups with a shared interest in groundwater hydraulics are welcome here. Both groups agree on the shared topic and its wording before the listing appears.",
  contactLabel: "Propose a connection",
  contactHref:
    "mailto:yflin1110@cycu.edu.tw?subject=Research%20Network%20confirmation",
} as const;
