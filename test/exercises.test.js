import test from "node:test";
import assert from "node:assert/strict";
import { exercises, formatPrescription, getExerciseBySequence, VIDEO_ID_BY_NUMBER } from "../src/exercises.js";

const expectedVideos = [
  "NX4haO0PmIQ", "4xesJXnrksU", "8JuGroYxo3c", "pW1DaTrBiCA",
  "ZeszdzEty6g", "izBrYlBcwK0", "ILHsR_frMIg", "G5LE3HG8PfE",
  "ochF8fhP65o", "W6bEU7BZIGA", "ss5eK1Ics7A", "QVh4Cp4e37w",
  "0UinqLdGwZw", "BKVJ4X_qLqU", "zceEhSFg-7g", "0cmAj4exu_k",
];

test("①〜⑯が欠番・重複なく収録されている", () => {
  assert.equal(exercises.length, 16);
  assert.deepEqual(exercises.map(({ sequence }) => sequence), Array.from({ length: 16 }, (_, index) => index + 1));
  assert.equal(new Set(exercises.map(({ id }) => id)).size, 16);
});

test("番号、固定マッピング、ExerciseのYouTube IDが一致する", () => {
  expectedVideos.forEach((videoId, index) => {
    const sequence = index + 1;
    assert.equal(VIDEO_ID_BY_NUMBER[sequence], videoId);
    assert.equal(getExerciseBySequence(sequence).videoId, videoId);
  });
  assert.equal(new Set(expectedVideos).size, 16);
});

test("保護対象の指導表現と対象筋を保持する", () => {
  const fourth = getExerciseBySequence(4);
  assert.match(fourth.why, /膝を伸ばしたまま行うことで腓腹筋を使えるようにする/);
  assert.ok(fourth.points.includes("膝をマックスに伸ばしたまま"));

  const fifth = getExerciseBySequence(5);
  assert.match(fifth.why, /あえて「内側広筋だけを使う」という意識/);
  assert.equal(fifth.targetMuscle, "内側広筋");

  assert.equal(getExerciseBySequence(13).targetMuscle, "後脛骨筋");
  assert.equal(getExerciseBySequence(16).targetMuscle, "腸腰筋");
});

test("確定した回数・時間を表示する", () => {
  assert.equal(formatPrescription(getExerciseBySequence(2)), "左右20回ずつ");
  assert.equal(formatPrescription(getExerciseBySequence(3)), "左右10回ずつ");
  assert.equal(formatPrescription(getExerciseBySequence(4)), "左右20回ずつ");
  assert.equal(formatPrescription(getExerciseBySequence(5)), "左右20回ずつ");
  assert.equal(formatPrescription(getExerciseBySequence(6)), "前30回＋後ろ30回");
  assert.equal(formatPrescription(getExerciseBySequence(8)), "左右10回ずつ");
  assert.equal(formatPrescription(getExerciseBySequence(9)), "左右10回ずつ");
  assert.equal(formatPrescription(getExerciseBySequence(10)), "左右10回ずつ（合計20回）");
  assert.equal(formatPrescription(getExerciseBySequence(11)), "左右10回ずつ");
  assert.equal(formatPrescription(getExerciseBySequence(12)), "左右10回ずつ");
  assert.equal(formatPrescription(getExerciseBySequence(13)), "左右20回ずつ");
  assert.equal(formatPrescription(getExerciseBySequence(14)), "10回");
  assert.equal(formatPrescription(getExerciseBySequence(15)), "10回");
  assert.equal(formatPrescription(getExerciseBySequence(16)), "5秒・左右5回ずつ");
  assert.equal(getExerciseBySequence(16).prescription.holdSeconds, 5);
  assert.equal(getExerciseBySequence(16).prescription.value, 5);
  assert.match(getExerciseBySequence(16).instruction, /5秒かけて力を入れ/);
  assert.match(getExerciseBySequence(16).instruction, /左右5回ずつ行う/);
});

test("全種目に練習中の必須表示データがある", () => {
  for (const exercise of exercises) {
    assert.ok(exercise.name);
    assert.ok(exercise.videoId);
    assert.ok(exercise.focus);
    assert.ok(exercise.instruction);
    assert.ok(exercise.prescription);
    assert.ok(exercise.points.length > 0);
    assert.ok(exercise.mistakes.length > 0);
  }
});
