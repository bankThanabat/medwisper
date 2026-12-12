# Try medical dictation in an existing text field

Use a blank text document or a test chart. Use fictional content. Start with the existing dictation hotkey and automatic paste enabled.

1. Pick a local multilingual Whisper model. Turn off translation and optional cleanup for this test. Dictate the examples once before adding vocabulary.
2. Open Dictionary and select your personal list. Use **Import a list** and paste the contents of [doctor-terms.txt](doctor-terms.txt). Select only the terms you need. Repeat the examples.
3. Open **Dictionary → Snippets**. Add the examples below one at a time. Use the spelling that the transcript actually contains. Test each long shortcut in a separate hotkey recording.
4. Repeat the trial using everyday terms from the doctor. Keep the same microphone and model. Change one setting at a time.

## Example snippets

| Trigger       | Replacement                 |
| ------------- | --------------------------- |
| ซีบีซี        | CBC                         |
| อีเคจี        | EKG                         |
| แบบซักประวัติ | Paste the four lines below. |

```text
อาการสำคัญ:
ประวัติการเจ็บป่วยปัจจุบัน:
ประวัติโรคประจำตัว:
ประวัติแพ้ยา:
```

A snippet matches text after transcription. If the doctor says "ซีบีซี" and the transcript already says "CBC", no shortcut is needed. If the transcript says "ซี บี ซี", use that exact form as a trigger. Avoid using a common word such as "ประวัติ" for a long note. An ordinary sentence may contain it.

## Trial sheet

Record the build, model, language setting, microphone, dictionary version, and enabled shortcuts. Use these starter cases and add the doctor's own examples.

| Spoken example              | Check                                       | Raw transcript | Text in field | Correction time |
| --------------------------- | ------------------------------------------- | -------------- | ------------- | --------------- |
| ไม่มีไข้ ไม่มี chest pain   | Keep both negatives.                        |                |               |                 |
| นัด follow-up อีกสองสัปดาห์ | Keep the English term and interval.         |                |               |                 |
| Temperature 37.5 องศา       | Keep the decimal and unit.                  |                |               |                 |
| ซีบีซี                      | Insert CBC with the shortcut active.        |                |               |                 |
| ส่งซีบีซีวันนี้             | Record spacing and any missed abbreviation. |                |               |                 |
| แบบซักประวัติ               | Insert the four headings once.              |                |               |                 |
| ขอแก้ไขแบบซักประวัติเดิม    | Keep the sentence literal.                  |                |               |                 |
| Silence                     | Insert nothing.                             |                |               |                 |

Start with 20 fictional cases and two speakers. Include English alone and switches between Thai and English. Record unwanted expansions separately from missed ones. Compare the time to dictate and correct each entry with the time to type it. Use new sentences to check whether changes help beyond the original examples.

## Local check with synthetic voices

This check used the Mac build and six short clips. It tested the recognizer and the shortcut code separately. It did not test a live microphone, a doctor's accent, or pasting into a chart.

1. Use the macOS voices Kanya for Thai and Samantha for English at 146 and 152 words per minute, respectively. Save each example below as a separate clip. Use 16 kHz mono PCM with 16-bit samples and 0.4 seconds of silence at the end.
2. Run the same clips through the bundled Whisper server with automatic language detection. Use `Medwisper` as the first prompt. Repeat with the [starter terms](doctor-terms.txt) and the three triggers above added to the prompt.
3. Compare the exact words before you test any shortcuts. A good result on one clip does not establish accuracy for a clinic.

| Clip                                    | What happened with Whisper Small and automatic language detection                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| นัดครั้งต่อไปวันจันทร์ เวลาเก้าโมงเช้า  | The output misspelled both the weekday and the last word.                                                          |
| Schedule a follow-up visit next Monday. | The words were correct.                                                                                            |
| นัด follow-up อีกสองสัปดาห์             | The output lost the English spelling of follow-up, even with hints.                                                |
| แบบซักประวัติ                           | The trigger did not match. Hints alone did not fix it.                                                             |
| ซีบีซี                                  | The recognizer returned CBC.                                                                                       |
| Three seconds of silence                | Medwisper's speech check skipped the clip. The raw recognizer sometimes produced text when the check was bypassed. |

Turbo Q5 with hints kept `follow-up`, `CBC`, and `แบบซักประวัติ` on these clips. It still misspelled Thai words. Large Q5 preserved the weekday and time but missed the trigger on automatic language detection. Forcing Thai helped with that trigger and caused errors on the English clip with Small.

Keep automatic detection for the bilingual trial. Compare Small and Turbo Q5 using fictional dictations from at least two doctors. Check every inserted template. Do not map a common word such as `ประวัติ` to the full note to work around a missed trigger.
