# Medwisper implementation checklist

Use the [trial sheet](doctor-trial.md) to start. Follow the steps in order unless marked independent. Keep each automated test isolated, repeatable, and under one second. Use fixed transcript strings and fake devices for unit tests. Run microphone trials separately.

## 1. Test the current app

- [ ] **1. Collect everyday speech** (small, independent). In the trial sheet, have two doctors supply examples of Thai, English, mixed sentences, shorthand, and single words that should insert a standard note. Agree on the exact desired text. Include sentences where similar words must remain literal.
- [ ] **2. Establish a baseline** (small, after 1). Use the same fictional clips to compare Thai and automatic language detection with local Whisper. Record the model, microphone, raw transcript, inserted text, and correction time. Verify hotkey insertion in two test fields.
- [ ] **3. Try personal vocabulary** (small, after 2). Import selected words from [doctor-terms.txt](doctor-terms.txt). Configure the sample snippets. Repeat the clips without changing the model. Record which errors remain and whether hints add unwanted terms.

**Checkpoint** — Classify each problem as speech recognition, rewriting, shortcut matching, or paste delivery. Save a reproducible case before changing code.

## 2. Fix measured problems

- [ ] **4. Refine vocabulary** (small, after 3). Revise the starter list using observed mistakes. Test with new speakers and phrases. Check the words passed to Whisper in `test/helpers/audioManagerDictionaryPrompt.test.js`. Include silence to detect unwanted dictionary text.
- [x] **5. Test Thai shortcut boundaries.** The tests in `test/utils/snippets.test.js` cover standalone and embedded triggers, punctuation, mixed scripts, and similar spellings. They check the inserted text, trigger positions, and cleanup order. These tests start from text. They do not measure speech recognition.
- [ ] **6. Address confirmed misses** (medium, after 5). Where a spelling variant is consistent, try a second explicit trigger first. If matching needs changes, scope them to the intended shortcut type in `src/utils/snippets.ts`. Check that expansion, trigger ranges, and cleanup checks agree. Test for unintended replacements before enabling a change.

**Checkpoint** — Run the snippet, dictionary, and paste tests. Run `npm run typecheck` and `npm run build:renderer` on Node 24. Repeat the original clips and a fresh set. Investigate every changed negation, number, unit, and accidental expansion.

## 3. Pilot in the existing chart workflow

- [ ] **7. Verify delivery and data handling** (medium, after 6). Test cancellation, a change of focus, and paste failure with a fictional chart. Verify that retries do not duplicate text. Check the active speech and cleanup providers, recovery copies, history, sync, and clipboard with the clinic. Document the tested settings in the trial sheet.
- [ ] **8. Prepare the desktop build** (medium, independent of 1 to 6). Follow [the release checklist](../docs/medwisper-identity-todo.md). Sign the pilot build and verify its separate model cache. Verify a clean installation, model setup, and removal.
- [ ] **9. Run the trial** (small, after 7 and 8). Compare time through corrected entry against typing the same fictional notes. Record missed terms, unwanted expansions, and any text inserted into the wrong field. Repeat after each fix.

**Release checkpoint** — Confirm that corrected entries preserve the intended facts and that the trial has no unintended template expansion or wrong-field insertion. Check that median completion time beats typing. Record the tested build and the clinic's data-handling decision before using real patient data.
