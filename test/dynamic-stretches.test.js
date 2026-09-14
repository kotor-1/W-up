import test from "node:test";
import assert from "node:assert/strict";
import { formatPrescription } from "../src/exercises.js";
import {
  DYNAMIC_STRETCH_VIDEO_ID_BY_NUMBER,
  dynamicStretches,
  getDynamicStretchBySequence,
} from "../src/dynamic-stretches.js";
import { getModeBySlug, getModeExercise, modes } from "../src/modes.js";

const expectedVideos = [
  "jnKKkMxFWt0", "eQzOu8w-tas", "SPcfCozC1-g", "tWlIjucmLjs",
  "fom8x3P6Xz8", "l5eo2oxoAWs", "2FORiywtfdo", "1P6-r8Ld4-4",
  "37O4JTJ6VvI", "LypACGhQds4", "KfEYJb1n7iw", "ieX6-JdephI",
];

test("ダイナミックストレッチ①〜⑫が欠番・重複なく収録されている", () => {
  assert.equal(dynamicStretches.length, 12);
  assert.deepEqual(dynamicStretches.map(({ sequence }) => sequence), Array.from({ length: 12 }, (_, index) => index + 1));
  assert.equal(new Set(dynamicStretches.map(({ id }) => id)).size, 12);
  assert.ok(dynamicStretches.every(({ modeId }) => modeId === "dynamic-stretch"));
});

test("ダイナミックストレッチ①〜⑫の番号とYouTube IDが全件一致する", () => {
  expectedVideos.forEach((videoId, index) => {
    const sequence = index + 1;
    assert.equal(DYNAMIC_STRETCH_VIDEO_ID_BY_NUMBER[sequence], videoId);
    assert.equal(getDynamicStretchBySequence(sequence).videoId, videoId);
  });
  assert.equal(new Set(expectedVideos).size, 12);
});

test("コーチ確認済みの指導内容と処方を保持する", () => {
  assert.equal(getDynamicStretchBySequence(1).name, "ヒップロックウォーク");
  assert.equal(formatPrescription(getDynamicStretchBySequence(1)), "左右10回ずつ（合計20回）");
  assert.equal(formatPrescription(getDynamicStretchBySequence(2)), "20回進んだら終了");
  assert.equal(formatPrescription(getDynamicStretchBySequence(3)), "10回");
  assert.equal(formatPrescription(getDynamicStretchBySequence(4)), "3歩ごと・左右10回ずつ");
  assert.equal(formatPrescription(getDynamicStretchBySequence(5)), "20回");
  assert.equal(formatPrescription(getDynamicStretchBySequence(6)), "20回");
  assert.equal(formatPrescription(getDynamicStretchBySequence(7)), "20回");
  assert.equal(formatPrescription(getDynamicStretchBySequence(8)), "左右10回ずつ");
  assert.equal(formatPrescription(getDynamicStretchBySequence(9)), "左右10回ずつ");
  assert.equal(formatPrescription(getDynamicStretchBySequence(10)), "左右10回ずつ（合計20回）");
  assert.equal(formatPrescription(getDynamicStretchBySequence(11)), "左右10回ずつ（合計20回）");
  assert.ok(getDynamicStretchBySequence(5).points.includes("つま先と膝を同じ向きにせず、つま先は前、膝は内側に入る状況を作る"));
  assert.equal(getDynamicStretchBySequence(11).name, "ヒップロックジャンプ");
  assert.equal(getDynamicStretchBySequence(12).name, "腕振りCMJ");
  assert.equal(formatPrescription(getDynamicStretchBySequence(12)), "5回");
  assert.equal(getDynamicStretchBySequence(12).videoId, "ieX6-JdephI");
});

test("全12種目に練習中の必須表示データがある", () => {
  for (const exercise of dynamicStretches) {
    assert.ok(exercise.name);
    assert.ok(exercise.videoId);
    assert.ok(exercise.focus);
    assert.ok(exercise.instruction);
    assert.ok(exercise.prescription);
    assert.ok(exercise.points.length > 0);
    assert.ok(exercise.mistakes.length > 0);
    assert.ok(["COACH_APPROVED_FROM_VIDEO_REVIEW", "VIDEO_DERIVED"].includes(exercise.sourceStatus));
  }
  assert.equal(getDynamicStretchBySequence(12).sourceStatus, "VIDEO_DERIVED");
});

test("2モードは独立し、種目IDと連続取得が混ざらない", () => {
  assert.equal(modes.length, 2);
  const conditioning = getModeBySlug("conditioning");
  const dynamic = getModeBySlug("dynamic-stretch");
  assert.equal(conditioning.exercises.length, 16);
  assert.equal(dynamic.exercises.length, 12);
  assert.equal(getModeExercise(conditioning, 1).id, "conditioning-01");
  assert.equal(getModeExercise(dynamic, 1).id, "dynamic-stretch-01");
  assert.equal(getModeExercise(dynamic, 11).videoId, "KfEYJb1n7iw");
  assert.equal(getModeExercise(dynamic, 12).videoId, "ieX6-JdephI");
  assert.equal(getModeExercise(dynamic, 13), undefined);
});
