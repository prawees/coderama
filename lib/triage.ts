import { CASE_DATA } from "@/lib/caseIndex";

/**
 * Where a patient goes on arrival, by an Emergency Severity Index level worked out from the first vital signs:
 * ESI 1 to ห้องกู้ชีพ 1 (bed 0), ESI 2 to ห้องกู้ชีพ 2 (bed 1), everyone else to the exam rooms (bed 2).
 * This is a simplified ESI on vital signs alone (no resource count), good enough to place a patient; when the
 * preferred room is taken the patient goes to the nearest free one, sicker rooms first.
 */
export type Esi = 1 | 2 | 3;

const num = (v: unknown): number | null => {
  const x = v && typeof v === "object" ? (v as { value?: unknown }).value : v;
  const n = parseFloat(String(x ?? ""));
  return Number.isFinite(n) ? n : null;
};

export function esiFor(caseId: string): Esi {
  const c = (CASE_DATA as Record<string, any>)[caseId];
  if (!c) return 3;
  const nodes = c.managementGraph?.nodes;
  const start = Array.isArray(nodes) ? nodes.find((n: any) => n.type === "start")?.data : nodes?.start;
  const v = { ...(c.vitals || {}), ...(start?.vitals || {}) };
  const hr = num(v.hr), spo2 = num(v.spo2 ?? v.o2), rr = num(v.rr), gcs = num(v.gcs), temp = num(v.temp);
  const sbp = num(v.sbp) ?? (v.bp ? num(String(v.bp).split("/")[0]) : null);
  if (hr === 0 || sbp === 0 || (spo2 !== null && spo2 < 85) || (gcs !== null && gcs <= 8) || (sbp !== null && sbp < 70)) return 1;
  if ((sbp !== null && sbp < 90) || (hr !== null && (hr > 130 || hr < 45)) || (rr !== null && rr > 30) ||
      (spo2 !== null && spo2 < 92) || (gcs !== null && gcs <= 13) || (temp !== null && (temp >= 40 || temp < 35))) return 2;
  return 3;
}

/** Bed order to try for each level */
export const BED_ORDER: Record<Esi, number[]> = { 1: [0, 1, 2], 2: [1, 0, 2], 3: [2, 1, 0] };

export const BED_NAME = ["กู้ชีพ 1", "กู้ชีพ 2", "ห้องตรวจ"];
