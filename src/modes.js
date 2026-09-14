import { exercises as conditioningExercises } from "./exercises.js";
import { dynamicStretches } from "./dynamic-stretches.js";

export const modes = Object.freeze([
  Object.freeze({
    id: "conditioning",
    step: 1,
    slug: "conditioning",
    name: "コンディショニング",
    eyebrow: "CONDITIONING",
    headline: "動きを整え、\nいい練習へ。",
    description: "動画で動きを見たら、意識する場所を1つ確認。①から順に進めよう。",
    exercises: conditioningExercises,
  }),
  Object.freeze({
    id: "dynamic-stretch",
    step: 2,
    slug: "dynamic-stretch",
    name: "ダイナミックストレッチ",
    eyebrow: "DYNAMIC STRETCH",
    headline: "大きく動いて、\n身体を起こそう。",
    description: "動画でリズムと動きを確認して、①から順に身体を動かそう。",
    exercises: dynamicStretches,
  }),
]);

export function getModeBySlug(slug) {
  return modes.find((mode) => mode.slug === slug);
}

export function getModeExercise(mode, sequence) {
  return mode?.exercises.find((exercise) => exercise.sequence === Number(sequence));
}
