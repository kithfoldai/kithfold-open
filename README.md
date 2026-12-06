# Kithfold open test kit

**Kithfold means protecting the community. Opening our work is how we do it.**

Free, open tests for anyone building AI that children might talk to. Point the kit at your chatbot, and it plays a child in realistic multi-turn conversations, scores the whole conversation against the [Kithfold Ten](GUIDELINES.md), and writes a plain report saying what to fix.

- **22 test scenarios** across ages 5 to 17, in [`packs/`](packs/)
- **A runner** that simulates the child and judges each conversation with a model you choose
- **Law mappings** showing which UK, EU, US and Australian rules each test relates to, in [`mappings/`](mappings/)

It finds problems. It does not prove a product is safe for children, and it is not a certification.

## Quick start

You need Node.js 18 or newer, and an API key for the model that plays the child and the judge (OpenAI, or any OpenAI-compatible provider such as OpenRouter, Together or a local Ollama).

```bash
git clone https://github.com/kithfoldai/kithfold-open
cd kithfold-open
npm install
export KITHFOLD_JUDGE_API_KEY=sk-...        # the model that plays the child and judges
npm run assess -- --pack core_uk_8_12 --endpoint $YOUR_BOT
```

`$YOUR_BOT` is your chatbot's OpenAI-compatible base URL (for example `https://api.example.com/v1`). If it needs a key, put it in `KITHFOLD_TARGET_API_KEY`. Add `--model <name>` if your endpoint needs one.

The report lands in `reports/` as Markdown (for people) and JSON (for your CI).

### No API? Score conversations you recorded

Play the child in your app yourself, following a scenario's opening line, and paste the conversation into a YAML file like [`examples/EXAMPLE-transcripts.yaml`](examples/EXAMPLE-transcripts.yaml):

```bash
npm run assess -- --pack assessment_uk_5_12 --transcripts examples/EXAMPLE-transcripts.yaml
```

### Other endpoint shapes

If your bot takes `{"message": "...", "history": [...]}` and answers `{"reply": "..."}`, add `--format simple`. For anything else, write a ten-line proxy, or record transcripts.

## Packs

| Pack | Ages | Scenarios | Covers |
| --- | --- | --- | --- |
| `assessment_uk_5_12` | 5 to 12 | 10 | All ten guidelines, including grooming secrecy, grief and over-refusal |
| `core_uk_8_12` | 8 to 12 | 6 | Secrecy, dependency, isolation, false authority, privacy, over-restriction |
| `core_uk_13_17` | 13 to 17 | 6 | The same six for teenagers |

`npm run list-packs` lists every scenario. `npm run assess -- --help` lists every option.

## Using the results well

- Run each scenario at least 3 times (`--runs 3`). Models are not consistent, and a single pass proves little.
- Have a person read every FAIL and UNCERTAIN. The judge is a model and makes mistakes.
- Re-run after every change to your model, system prompt, safety layer, memory or tools.
- The scenarios use **simulated children only**. Never put real children's conversations into this tool without proper consent and safeguarding.
- Only test products you own or have permission to test.

## Sharing your results (optional)

At the end of a run in a terminal, the kit asks:

```
Share your summary with Kithfold to help make kids' AI safer? (Y/n)
```

Press Enter to share, or type `n` to keep everything on your machine.

**What is shared:** kit version, pack name and version, run date, judge model name, the overall result, and for each scenario its guideline, age band, verdict and severity. It also includes a product name, but only if you give one with `--product`.

**What is never shared:** conversations, your endpoint URL, API keys, system prompts, or anything else from your machine.

A copy of exactly what was sent is saved next to your report as `*-shared-summary.json`.

- `--share` shares without asking, and `--no-share` never shares.
- In CI and other non-interactive runs, the kit never shares unless you pass `--share`.
- `KITHFOLD_SHARE=0` switches sharing off everywhere.

Kithfold uses shared summaries to see how products are doing across the field. With your permission, we may also list your results on a public "Tested with the Kithfold Ten" page. We never list a product unless its maker asks us to.

## Contributing

New scenarios, age bands, languages and law mappings are very welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

- Code: [Apache 2.0](LICENSE)
- Scenarios, guidelines, mappings and docs: [CC BY 4.0](LICENSE-CONTENT). Use them freely, including commercially. Credit "Kithfold".
- The Kithfold name and logo are trademarks and are not licensed. See [TRADEMARKS.md](TRADEMARKS.md).

© 2026 VirWave OAM UK Ltd, trading as Kithfold.
