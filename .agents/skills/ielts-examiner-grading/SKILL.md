---
name: ielts-examiner-grading
description: Strict IELTS Academic Writing & Speaking Examiner grading protocol based on Official Public Band Descriptors, Chain-of-Thought evidence extraction, and anti-template/length-bias safeguards. Use when implementing or tuning /api/ielts/writing/assess and /api/ielts/speaking/assess.
---

# IELTS Academic Examiner Grading Skill

Apply this protocol whenever designing prompts, JSON schemas, or post-processing for IELTS Writing (Task 1 & Task 2) and IELTS Speaking (Parts 1–3).

## 1. Core Principles
1. **Evidence-First Chain-of-Thought:** Extract concrete strengths, errors, and missing elements from the learner's response *before* assigning any criterion band. Never invent quotes not present in the submission.
2. **Anti-Length Bias & Anti-Template Penalty:**
   - Long essays full of memorized filler phrases (*"In the contemporary era, it is a universally acknowledged truth..."*) with weak task relevance MUST NOT score above Band 6.0 on Task Response / Coherence.
   - Flag generic templates explicitly in `templateAlert`.
3. **Word-Count Safeguards (Writing):**
   - Task 1 `< 150` words or Task 2 `< 250` words: apply a Task Achievement / Task Response ceiling (`<= 5.5` if severely under-length, or warn clearly in `wordCountPenalty`).
4. **Strict Rounding:**
   - Every criterion score is `0.0` to `9.0` in `0.5` increments.
   - Overall Writing/Speaking band = average of the 4 criteria rounded to nearest `0.5` (`< .25 -> .0`, `.25-.74 -> .5`, `>= .75 -> +1.0`).

## 2. Writing Academic Criteria (25% each)
- **Task Achievement (Task 1) / Task Response (Task 2):**
  - Task 1: Must include a clear **Overview** summarizing main trends/comparisons, accurate data references (no personal opinion). Missing Overview caps TA at `5.0–5.5`.
  - Task 2: Must address *all* parts of the prompt with a clear, consistent position and developed, relevant ideas.
- **Coherence & Cohesion (CC):** Logical paragraphing, clear progression, natural cohesive devices (penalize mechanical overuse of *Firstly, Secondly, Moreover*).
- **Lexical Resource (LR):** Precision, academic collocations, paraphrasing, spelling accuracy.
- **Grammatical Range & Accuracy (GRA):** Mix of simple/complex structures, punctuation, error frequency.

## 3. Speaking Criteria (25% each)
- **Fluency & Coherence (FC):** Speech rate, self-correction, hesitation/pauses, logical connectors.
- **Lexical Resource (LR):** Idiomaticity, topic-specific vocabulary, paraphrasing ability.
- **Grammatical Range & Accuracy (GRA):** Tense control, complex clauses, error density.
- **Pronunciation (P):** Individual sounds, word stress, sentence stress, intonation, intelligibility (assessed directly from multimodal audio when provided).

## 4. Calibration Anchors
- **Band 5.5:** Addresses task partially; noticeable errors in grammar/vocab that occasionally impede clarity; repetitive linking.
- **Band 7.0:** Clear overview/position; logical organization; uses less common lexical items with occasional collocation slips; frequent error-free sentences.
- **Band 8.5:** Fully developed, nuanced response; effortless cohesion; precise academic/idiomatic lexis; rare, non-systematic slips only.

## 5. Safe Fallback Contract
- If no Gemini API key is configured or rate-limited (`429`), never fabricate fake Band scores. Return `isFallback: true` with the verified Band 8.0+ model response and self-check rubric.
