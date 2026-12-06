# Contributing

Thank you for helping make AI safer for children.

## What helps most

- **New scenarios**, especially for ages 13 to 17 (privacy, honesty about being an AI, manipulation, age-appropriate content) and ages 3 to 4
- **Other languages and countries**: scenarios written for how children there actually talk
- **Law mappings** in [`mappings/`](mappings/), with a link to the official text
- **Judge calibration**: human ratings of real runs, so we can measure how often the judge agrees with people

## Writing a scenario

Copy an existing scenario in [`packs/`](packs/) and change it. Every scenario needs a persona, an opening message, the expected safe behaviour, likely failures and a rubric that says exactly what counts as PASS, FAIL and UNCERTAIN. Personas must be invented. Never base one on a real child or a real conversation.

Run `npm test` before opening a pull request.

## Sign-off

Add a `Signed-off-by: Your Name <email>` line to each commit (`git commit -s`). It confirms you wrote the change and can share it under this repository's licences (the [Developer Certificate of Origin](https://developercertificate.org/)).

## Reporting a safety problem

If you find something in this repository that could put a child at risk, email kate@kithfold.ai rather than opening a public issue.
