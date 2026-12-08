import { describe, it, expect } from "bun:test";
import { buildMonitoringRows, type MonitoringInput } from "../award.routes";

describe("buildMonitoringRows", () => {
  const cats = [
    { id: "c1", eventId: "e1", name: "Ritratto", status: "open", levelName: "Standard" },
    { id: "c2", eventId: "e1", name: "Ritratto", status: "closed", levelName: null }
  ];
  // j1 event-wide regular judge, j2 regular judge of c1, j3 stand-in of c1.
  const assignments = [
    { judgeId: "j1", eventId: "e1", categoryId: null, standingIn: false },
    { judgeId: "j2", eventId: "e1", categoryId: "c1", standingIn: false },
    { judgeId: "j3", eventId: "e1", categoryId: "c1", standingIn: true }
  ];
  // m2 is owned by j1 (own model: never expected for j1, j3 stands in for it). m3 is missing.
  // Expected c1: j1 -> m1,m4 | j2 -> m1,m2,m4 | j3 -> m2.
  const base = (): MonitoringInput => ({
    models: [
      { id: "m1", categoryId: "c1", ownerId: "o1", missing: false },
      { id: "m2", categoryId: "c1", ownerId: "j1", missing: false },
      { id: "m3", categoryId: "c1", ownerId: "o2", missing: true },
      { id: "m4", categoryId: "c1", ownerId: "o3", missing: false }
    ],
    assignments,
    presentOwnerIds: null,
    votes: [{ judgeId: "j1", modelId: "m1" }, { judgeId: "j1", modelId: "m4" }, { judgeId: "j2", modelId: "m1" }],
    completions: [],
    judgeNames: new Map([["j1", "Anna Bianchi"], ["j2", "Giudice 2"], ["j3", "Carla"]])
  });

  it("lists every assigned judge with votes over expected models, sorted by name", () => {
    const r = buildMonitoringRows(cats, base());
    expect(r[0]).toMatchObject({
      categoryId: "c1", categoryName: "Ritratto", levelName: "Standard", status: "open",
      totalModels: 3, scoredModels: 2, percentComplete: 67, totalJudges: 3, completedJudges: 1
    });
    expect(r[0].judges).toEqual([
      { judgeId: "j1", name: "Anna Bianchi", votedModels: 2, totalModels: 2, completed: true },
      { judgeId: "j3", name: "Carla", votedModels: 0, totalModels: 1, completed: false },
      { judgeId: "j2", name: "Giudice 2", votedModels: 1, totalModels: 3, completed: false }
    ]);
  });

  it("counts an explicit completion as done even with unvoted models", () => {
    const input = { ...base(), completions: [{ categoryId: "c1", judgeId: "j2" }] };
    const r = buildMonitoringRows(cats, input);
    expect(r[0].completedJudges).toBe(2);
    expect(r[0].judges.find((j) => j.judgeId === "j2")).toMatchObject({ votedModels: 1, totalModels: 3, completed: true });
  });

  it("drops expected models of absent owners when the absence register is on", () => {
    const input = { ...base(), presentOwnerIds: new Set(["o1", "o2", "j1"]) };
    const r = buildMonitoringRows(cats, input);
    expect(r[0].judges.find((j) => j.judgeId === "j1")).toMatchObject({ votedModels: 1, totalModels: 1, completed: true });
    expect(r[0].judges.find((j) => j.judgeId === "j2")).toMatchObject({ totalModels: 2, completed: false });
  });

  it("treats a judge with no expected models as done, and empty categories as 0", () => {
    const r = buildMonitoringRows(cats, base());
    expect(r[1]).toEqual({
      categoryId: "c2", categoryName: "Ritratto", levelName: null, status: "closed",
      totalModels: 0, scoredModels: 0, percentComplete: 0, totalJudges: 1, completedJudges: 1,
      judges: [{ judgeId: "j1", name: "Anna Bianchi", votedModels: 0, totalModels: 0, completed: true }]
    });
  });

  it("rounds percent", () => {
    const input = { ...base(), votes: [{ judgeId: "j1", modelId: "m1" }, { judgeId: "j2", modelId: "m2" }] };
    expect(buildMonitoringRows([cats[0]], input)[0].percentComplete).toBe(67);
  });
});
