# BFHL API (Node.js / Express)

Ready-to-deploy REST API implementing the `/bfhl` route required by the assignment.

## What this project contains
- `index.js` - Express server with POST `/bfhl`
- `config.json` - Fill this with your details (full_name, dob_ddmmyyyy, email, roll_number)
- `package.json` - Node dependencies

## Before deploying
1. Open `config.json` and update:
   - `full_name`: your full name (lowercase recommended, spaces allowed)
   - `dob_ddmmyyyy`: your DOB in ddmmyyyy (example: 17091999)
   - `email`: your email
   - `roll_number`: your college roll number

The server will construct `user_id` as: `<full_name_with_underscores>_<dob_ddmmyyyy>` (full_name lowercased).

## Run locally
```bash
npm install
node index.js
# server runs at http://localhost:3000
```

## Example request
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["a","1","334","4","R","$"]}'
```

## Notes on logic
- Tokens consisting only of digits (`^\d+$`) are treated as numbers (kept as strings in arrays).
- Tokens consisting only of letters (`^[A-Za-z]+$`) are treated as alphabets (returned uppercase).
- Anything else is treated as a special character token.
- `sum` is the numeric sum of number tokens, returned as a string.
- `concat_string`:
  - Concatenates all letters from alphabet-only tokens in input order into one long string,
  - Reverses that string,
  - Applies alternating capitalization starting with UPPER for the first char.
