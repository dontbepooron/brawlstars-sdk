# Running API Verification

`verify-api` compares TypeScript models against `api-spec.txt`.

If `api-spec.txt` is missing, the command falls back to `tests/fixtures/api-spec.fixture.txt` and prints a warning.

## Commands

```bash
npm run verify:api -- "./api-spec.txt"
```

Run exhaustive matching against all auto-detected overlapping models:

```bash
npm run verify:api -- --all-models "./api-spec.txt"
```

Write proof output to `reports/verify-api.json`:

```bash
npm run verify:api:report
```

Use a custom doc path:

```bash
npm run verify:api -- --doc "../api-spec.txt"
```

## Expected Success Output

The script prints JSON and exits with code `0` when there are no divergences.

```json
{
  "missingInTs": [],
  "extraInTs": [],
  "matched": ["Player", "Club", "Brawler", "..."],
  "errors": []
}
```

## Failure Output

On mismatch, output contains non-empty arrays and process exit code is `1`.

- `missingInTs`: fields present in the API document but missing in TypeScript.
- `extraInTs`: fields defined in TypeScript but not present in the API document.
- `matched`: models that were compared.
- `errors`: parser or input errors.
