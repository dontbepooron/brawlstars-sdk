# Running API Verification

`verify-api` compares core TypeScript models against `Brawl Stars API.txt`.

## Commands

```bash
npm run verify:api -- "./Brawl Stars API.txt"
```

Write proof output to `reports/verify-api.json`:

```bash
npm run verify:api:report
```

Use a custom doc path:

```bash
npm run verify:api -- --doc "../Brawl Stars API.txt"
```

## Expected Success Output

The script prints JSON and exits with code `0` when there are no divergences.

```json
{
  "missingInTs": [],
  "extraInTs": []
}
```

## Failure Output

On mismatch, output contains non-empty arrays and process exit code is `1`.

- `missingInTs`: fields present in the API document but missing in TypeScript.
- `extraInTs`: fields defined in TypeScript but not present in the API document.
