import { CREW_CODES } from "../afsc.ts";
import { airframeById } from "../airframes.ts";
import { maintenanceJob } from "./build.ts";

export function introductionForAirframe(airframeId: string) {
  const airframe = airframeById(airframeId);
  if (!airframe) throw new Error(`Unknown training aircraft: ${airframeId}`);
  const crew = airframe.roster.find((code) => CREW_CODES.includes(code));
  if (!crew) throw new Error(`Missing crew chief for ${airframeId}`);
  return maintenanceJob({
    id: `introduction-${airframe.id}`,
    airframeId: airframe.id,
    title: `Meet your ${airframe.mds} maintenance team`,
    tutorial: true,
    symbol: "RED DASH",
    lines: ["A PANEL NEEDS ATTENTION.", "ACCESS IS NEEDED FOR THE JOB."],
    finding: "THE PANEL NEEDS ACCESS.",
    checks: [
      { id: "panel", label: "CHECK ACCESS TO THE PANEL" },
      { id: "engine", label: "CHECK THE ENGINE" },
    ],
    correctCheckId: "panel",
    zone: "fuselage",
    objective: "Read the report, radio the Expediter, and choose the crew chief for access. The team checks the system before finishing.",
    tasks: [
      { id: "access", afscCode: crew, label: "SERVICE THE ACCESS", reply: "The crew chief made the work area available. Access is one way the team helps the next person." },
    ],
  });
}

export const introductionJob = introductionForAirframe("c17a");
