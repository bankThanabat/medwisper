# Medwisper

Medwisper lets doctors dictate in Thai and English wherever they can type. Put the cursor in a text field, press the dictation shortcut, and speak. Review the text in that field before you save it.

This is a development build. Use fictional notes to test a workflow. The project has no published release yet.

## Run the desktop app

Use Node.js 24 and npm. From the repository root, run these commands.

```sh
npm ci
npm run download:whisper-cpp
npm run dev
```

The first run downloads native tools. On macOS, allow Microphone to record and Accessibility to insert text into another app. Setup selects Thai and English by default. Confirm your shortcut, choose **On your device**, and download the dictation model. Cleanup and the assistant are optional.

Local setup needs no account unless an organization requires sign-in. **OpenWhispr** still operates the optional account and hosted services. Medwisper has a separate profile and model cache. It does not import existing OpenWhispr notes, settings, or models.

## Test a dictation

1. Open a blank document and put the cursor in a text field.
2. Use your shortcut and say “นัด follow-up อีกสองสัปดาห์”. Check both languages in the result.
3. Open **Dictionary** to add terms you use often. Use **Snippets** to make a spoken word insert a longer note. For example, save “ซีบีซี” as the trigger for “CBC”.
4. Repeat the test in a second field. Check the destination, spelling, numbers, and units before you save.

The [trial guide](tasks/doctor-trial.md) includes a starter vocabulary and a Thai trigger for a multiline note. The [project plan](tasks/plan.md) covers the first release.

## Development

- The Electron app is in the repository root. Run `npm run typecheck`, `npm run i18n:check`, and `npm run build:renderer` to check the UI.
- The [mobile app](openwhispr-mobile/) uses Expo and has its own dependencies and build settings.
- The [model registry](model-registry/CONTRIBUTING.md) describes how to add or update a local model.
- The [release checklist](docs/medwisper-identity-todo.md) covers signing, app registration, updates, and the remaining service configuration.

## License

Medwisper is a fork of [OpenWhispr](https://github.com/OpenWhispr/openwhispr). See the [MIT license](LICENSE) and [attribution notice](NOTICE).

## Acknowledgments

- **[OpenAI Whisper](https://github.com/openai/whisper)** — speech recognition model powering local and cloud transcription
- **[whisper.cpp](https://github.com/ggerganov/whisper.cpp)** — high-performance C++ implementation for local processing
- **[NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3)** — fast multilingual ASR model
- **[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)** — cross-platform ONNX runtime for Parakeet inference
- **[Hugging Face](https://huggingface.co/)** — model hub hosting Whisper, Parakeet, and embedding model weights
- **[llama.cpp](https://github.com/ggerganov/llama.cpp)** — local LLM inference for AI text processing
- **[Electron](https://www.electronjs.org/)** — cross-platform desktop framework
- **[React](https://react.dev/)** — UI component library
- **[shadcn/ui](https://ui.shadcn.com/)** — accessible components built on Radix primitives
- **[Neon](https://console.neon.tech/app/?promo=openwhispr)** — serverless Postgres powering OpenWhispr Cloud
