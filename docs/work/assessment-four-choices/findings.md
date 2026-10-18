# Basis and limits

The repository's current bank is original authored content: ten forms, thirty scenes, six authored language bands, four question tags, 720 question items / 180 distinct scripts. Scripts and distractors are deterministic TypeScript data, not fresh AI generation per test. The adaptive selector starts at B1 or a compatible previous estimate, collects tag coverage and changes at most one band based on recent correct answers. Scores/CEFR are explicit heuristics. Existing content alignment and runtime tests establish internal script/question/key consistency, not externally calibrated difficulty, reliability or certified CEFR accuracy. No learner-response validation dataset or psychometric calibration study exists in the task evidence.

Official comparison, checked18October2026:

- [Cambridge B2 First for Schools Listening Part1 preparation](https://www.cambridgeenglish.org/gr/Images/581166-b2-first-for-schools-preparing-for-exam-success-self-study-listening-activities-part-1.pdf): three options A–C are an authentic exam format (pages1,3–4). This establishes that real exams do not universally require four choices; it does not validate this app's authored bank.
- [ETS TOEIC Listening & Reading official sample](https://www.eu.ets.org/content/dam/ets-org/eu/pdfs/toeic/toeic-listening-reading-sample-test.pdf): talks use four printed choices A–D. The app is not a reproduction or licensed TOEIC paper; no exam content was copied.

For uniformly random guessing with exactly one key, probability is1/3with three choices versus1/4with four. This arithmetic alone does not establish actual item difficulty: the usefulness of distractors, listening script, wording and learner population matter. New v6 is a user-requested four-choice format, not a calibration upgrade.

Implementation review: each fourth distractor is authored for its scene rather than pulled from an unrelated topic. Elementary detail alternatives retain the expected answer type; vocabulary alternatives give incorrect meanings; purpose alternatives contradict the stated aim; advanced detail alternatives refer to another aspect of the same scene. Correct key, script, prompt and supporting quote remain unchanged. A–D key positions rotate, with balanced whole-bank counts. Historical v5 is kept in its own module; existing questions and past grades are never modified.

Remaining limitation: added distractors have source-level editorial review and mechanical correctness/uniqueness checks, but no human field trial/item discrimination study. Results must continue to be labelled an authored diagnostic estimate.
