export type SourceRecord = {
  id: string;
  title: string;
  date: string;
  url: string;
  note: string;
};

const ePublishing = (slug: string) =>
  `https://static.e-publishing.af.mil/production/1/af_a4/publication/${slug}/${slug}.pdf`;

export const SOURCES: readonly SourceRecord[] = [
  {
    id: "almanac-2025",
    title: "2025 USAF and USSF Almanac: Equipment",
    date: "20 June 2025, inventory as of 30 September 2024",
    url: "https://www.airandspaceforces.com/article/2025-usaf-ussf-almanac-equipment/",
    note: "Air and Space Forces Magazine. Used for which mission-design series are in the Stage 1 cabinets.",
  },
  {
    id: "dafi-21-101",
    title: "DAFI 21-101, Aircraft and Equipment Maintenance Management",
    date: "16 January 2020, incorporating Change 1, 20 December 2023",
    url: "https://static.e-publishing.af.mil/production/1/af_a4/publication/dafi21-101/dafi21-101.pdf",
    note: "Cited as the public maintenance-management publication. The game does not quote it or implement its procedures.",
  },
  {
    id: "cfetp-2a3x3",
    title: "CFETP 2A3X3, Tactical Aircraft Maintenance Specialty",
    date: "20 February 2026",
    url: ePublishing("cfetp2a3x3"),
    note: "Crew chief shreds on the A-10 (2A3X3E), F-15 (2A3X3L), and F-16 (2A3X3M). Not used on the F-22 or F-35.",
  },
  {
    id: "cfetp-2a3x7",
    title: "CFETP 2A3X7, Tactical Aircraft Maintenance (5th Generation) Specialty",
    date: "Catalog index 20 February 2026",
    url: ePublishing("cfetp2a3x7"),
    note: "Crew chief shreds: 2A3X7A is the F-22 and 2A3X7B is the F-35. On these jets the crew chief also performs the hydraulic and electrical and environmental tasks that other aircraft send to 2A6X5 and 2A6X6.",
  },
  {
    id: "cfetp-2a3x4x",
    title: "CFETP 2A3X4X, Fighter Aircraft Integrated Avionics, A-10/F-15/F-16/U-2",
    date: "5 June 2024",
    url: ePublishing("cfetp2a3x4"),
    note: "Avionics shreds: 2A3X4A is the A-10, 2A3X4B is the F-15, and 2A3X4C is the F-16. Not used on the F-22 or F-35.",
  },
  {
    id: "cfetp-2a3x5",
    title: "CFETP 2A3X5, Advanced Fighter Aircraft Integrated Avionics",
    date: "Catalog index refreshed 12 October 2026",
    url: ePublishing("cfetp2a3x5"),
    note: "Avionics shreds: 2A3X5A is the F-22 and 2A3X5B is the F-35. Confirm the PDF title page if the catalog wording changes.",
  },
  {
    id: "cfetp-2a5x1",
    title: "CFETP 2A5X1, Airlift and Special Mission Aircraft Maintenance Specialty",
    date: "23 January 2026",
    url: ePublishing("cfetp2a5x1"),
    note: "Crew chief shreds from the 23 January 2026 attachments: 2A5X1B is the C-130, 2A5X1C is the C-5, and 2A5X1D is the C-17.",
  },
  {
    id: "cfetp-2a5x4",
    title: "CFETP 2A5X4, Refuel/Bomber Aircraft Maintenance Specialty",
    date: "11 December 2020",
    url: ePublishing("cfetp2a5x4"),
    note: "Crew chief shreds: 2A5X4A is the KC-135, 2A5X4C is the KC-46, 2A5X4D is the B-52, 2A5X4E is the B-1, and 2A5X4F is the B-2. The 2020 plan still lists a KC-10 shred. KC-10 is not a Stage 1 airframe.",
  },
  {
    id: "cfetp-2a6x1",
    title: "CFETP 2A6X1, Aerospace Propulsion",
    date: "20 September 2024",
    url: ePublishing("cfetp2a6x1"),
    note: "Propulsion shop title. The plan names shreds 2A6X1C, 2A6X1F, and 2A6X1H, then points the aircraft shredout at the Enlisted Classification Directory, which is not in the public PDF. Jobs keep 2A6X1 until a public attachment names the engine.",
  },
  {
    id: "cfetp-2a6x2",
    title: "CFETP 2A6X2, Aerospace Ground Equipment",
    date: "9 July 2024",
    url: ePublishing("cfetp2a6x2"),
    note: "AGE is one specialty for every aircraft. They deliver stands, jacks, platforms, power units, test stands, air carts, and the other equipment a task needs. Not an aircraft shred.",
  },
  {
    id: "cfetp-2a6x3",
    title: "CFETP 2A6X3, Aircrew Egress Systems",
    date: "26 April 2023",
    url: ePublishing("cfetp2a6x3"),
    note: "Egress shop title. Sorties do not describe seat or canopy procedures.",
  },
  {
    id: "cfetp-2a6x4",
    title: "CFETP 2A6X4, Aircraft Fuel Systems",
    date: "10 April 2023",
    url: ePublishing("cfetp2a6x4"),
    note: "Fuels shop title.",
  },
  {
    id: "cfetp-2a6x5",
    title: "CFETP 2A6X5, Aircraft Hydraulic Systems",
    date: "31 January 2023, corrective action 8 February 2023",
    url: ePublishing("cfetp2a6x5"),
    note: "Hydraulics shop on legacy fighters, heavies, and bombers. Not on the F-22 or F-35. Those jets send that work to the 5th generation crew chief.",
  },
  {
    id: "cfetp-2a6x6",
    title: "CFETP 2A6X6, Aircraft Electrical and Environmental Systems",
    date: "12 March 2024",
    url: ePublishing("cfetp2a6x6"),
    note: "Electrical and environmental shop on legacy fighters, heavies, and bombers. Not on the F-22 or F-35. Those jets send that work to the 5th generation crew chief.",
  },
  {
    id: "cfetp-2a7x2",
    title: "CFETP 2A7X2, Nondestructive Inspection",
    date: "23 February 2024",
    url: ePublishing("cfetp2a7x2"),
    note: "NDI shop title.",
  },
  {
    id: "cfetp-2a7x3",
    title: "CFETP 2A7X3, Aircraft Structural Maintenance",
    date: "13 March 2026",
    url: ePublishing("cfetp2a7x3"),
    note: "Structures shop for panels, skin, and coating. The 13 March 2026 plan says 2A7X5 merged into 2A7X3 in May 2024. Coating jobs call 2A7X3. No coating method is shown.",
  },
  {
    id: "cfetp-2a7x5",
    title: "CFETP 2A7X5, Low Observable Aircraft Structural Maintenance",
    date: "19 July 2019",
    url: ePublishing("cfetp2a7x5"),
    note: "Historical LO plan, 19 July 2019. Not on the roster. The later structures plan says this specialty merged into 2A7X3. No low observable method is shown.",
  },
  {
    id: "cfetp-2a0x1x",
    title: "CFETP 2A0X1X, Avionics Backshop Test Station and Components / Electronic Warfare Systems",
    date: "28 July 2022",
    url: ePublishing("cfetp2a0x1x"),
    note: "Backshop title used on fighter rosters. The board shows 2A0X1. The training plan file name keeps the family X.",
  },
  {
    id: "cfetp-2a9x4x",
    title: "CFETP 2A9X4X, Heavy Aircraft Integrated Avionics",
    date: "30 November 2023",
    url: ePublishing("cfetp2a9x4x"),
    note: "This plan supersedes CFETP 2A8X1/X2 and CFETP 2A9X1/X2/X3, both 20 June 2023. Cargo, tanker, and bomber rosters show 2A9X4. The training plan file name keeps the family X.",
  },
  {
    id: "cfetp-2w1x1",
    title: "CFETP 2W1X1, Aircraft Armament Systems",
    date: "15 January 2026",
    url: ePublishing("cfetp2w1x1"),
    note: "On-aircraft armament specialty. Shown with the aircraft maintenance unit. No loading or clearing steps.",
  },
  {
    id: "cfetp-2w0x1",
    title: "CFETP 2W0X1, Munitions Systems",
    date: "22 October 2021",
    url: "https://static.e-publishing.af.mil/production/1/af_a4/publication/cfetp2w0x1c1/cfetp2w0x1c1.pdf",
    note: "Munitions squadron specialty. A public catalog check on 5 October 2026 still listed a current 2W0X1 plan. No build, storage, or nuclear tasks are shown.",
  },
  {
    id: "training-fiction",
    title: "AIRPOWER training fiction",
    date: "Stage 1",
    url: "",
    note: "Discrepancies, findings, and which support call a job needs are authored for this training game. Each sortie is flagged for maintainer review. They are not technical orders and not official shop assignments.",
  },
];

export const SOURCE_IDS = SOURCES.map((source) => source.id);
