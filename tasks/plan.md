# Medwisper for doctors

## First release

A doctor puts the cursor in a chart field, uses the existing dictation hotkey, and speaks Thai and English in the same sentence. Medwisper inserts the text there. The doctor checks and edits it in the chart before saving. Keep the current recording, paste, and recovery controls. Skip the separate note editor and copy step.

The first demo has two parts. Dictate "ไม่มีไข้ ไม่มี chest pain" into a test field. Then move to another field and say one saved word, "แบบซักประวัติ", to insert a blank history template. Verify both fields before saving. These are examples for a trial, not measured speech results.

## What a word should do

| Doctor's intent                      | Example                                  | Existing feature                                                                                |
| ------------------------------------ | ---------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Keep an English term in Thai speech  | "นัด follow-up อีกสองสัปดาห์"            | Add `follow-up` to the personal dictionary as a recognition hint.                               |
| Use a particular written form        | "ซีบีซี" becomes "CBC"                   | Save the transcribed spelling as a snippet trigger and the desired spelling as its replacement. |
| Insert a standard note with one word | "แบบซักประวัติ" inserts several headings | Save one distinctive word and the doctor's own multiline text in Snippets.                      |

Use the [starter list](doctor-terms.txt) and [sample shortcuts](doctor-trial.md) to try this in the current app. Ordinary terms should remain ordinary dictation. Let each doctor choose which words expand. Start with blank headings to avoid adding facts that the doctor did not dictate.

## Where to focus development

- **Speech recognition.** The [language registry](../src/config/languageRegistry.json) lists Thai for Whisper. Compare Thai and automatic detection with the same recordings. Test the existing multilingual model before adding another one. Keep translation and optional rewriting off for the baseline.
- **Vocabulary.** The [audio manager](../src/helpers/audioManager.js) sends dictionary words and snippet triggers as hints to local Whisper. A hint cannot enforce a spelling. Collect examples of what doctors say, what Whisper returns, and what they want typed. Add terms that solve measured problems.
- **Thai spacing.** The [snippet matcher](../src/utils/snippets.ts) recognizes words separated by spaces or punctuation. With a saved trigger of `ซีบีซี`, it expands `ส่ง ซีบีซี วันนี้` but leaves `ส่งซีบีซีวันนี้` unchanged. Test actual transcript forms. Keep long templates on deliberate, standalone triggers. Avoid replacing arbitrary substrings.
- **Delivery.** The [recording hook](../src/hooks/useAudioRecording.js) already expands snippets before paste. Test this path in a chart sandbox. Preserve existing paste preferences, cancellation, and recovery. Do not add a second recorder or a chart integration.

## Release decision

Use the [checklist](todo.md) to compare correction time, missed terms, and accidental expansions. Start with fictional notes. Before real patient use, review routing, history, sync, logs, clipboard behavior, and device access with the clinic. The current app enables history by default. Selecting local speech recognition alone does not verify the rest of the data path.

The desktop app now uses the Medwisper name and a separate profile and model cache. See [the release checklist](../docs/medwisper-identity-todo.md) for signing and service setup.
