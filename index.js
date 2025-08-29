const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());

// Load config (user must update config.json before deploying)
let config = {};
try {
  config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
} catch (e) {
  console.warn('config.json missing or invalid. Please create it based on README.');
  config = {
    full_name: 'john_doe',
    dob_ddmmyyyy: '01011970',
    email: 'john@xyz.com',
    roll_number: 'ABCD123'
  };
}

function make_user_id(fullname, dob) {
  if (!fullname) fullname = 'john_doe';
  const cleaned = fullname.trim().toLowerCase().replace(/\s+/g, '_');
  return `${cleaned}_${dob}`;
}

function isDigitsOnly(s) {
  return /^\d+$/.test(s);
}
function isLettersOnly(s) {
  return /^[A-Za-z]+$/.test(s);
}

app.post('/bfhl', (req, res) => {
  try {
    const input = req.body && req.body.data;
    if (!Array.isArray(input)) {
      return res.status(400).json({ is_success: false, message: "Request body must contain 'data' array." });
    }

    const odd_numbers = [];
    const even_numbers = [];
    const alphabets = [];
    const special_characters = [];
    let sum = 0;
    let concat_letters_sequence = '';

    for (let token of input) {
      // ensure token is a string
      if (token === null || token === undefined) {
        // treat as special
        special_characters.push(String(token));
        continue;
      }
      token = String(token);

      if (isDigitsOnly(token)) {
        // numeric token
        const num = parseInt(token, 10);
        if (!Number.isNaN(num)) {
          if (num % 2 === 0) even_numbers.push(token);
          else odd_numbers.push(token);
          sum += num;
        } else {
          special_characters.push(token);
        }
      } else if (isLettersOnly(token)) {
        // alphabet-only token
        alphabets.push(token.toUpperCase());
        // concat original letters (we'll normalize casing later)
        concat_letters_sequence += token;
      } else {
        // contains mixture or special chars -> treat as special
        special_characters.push(token);
      }
    }

    // build concat_string:
    // 1) take concat_letters_sequence (all letters from alphabet-only tokens in input order)
    // 2) reverse it
    // 3) apply alternating caps starting with UPPER for first char (index 0)
    let concat_string = '';
    if (concat_letters_sequence.length > 0) {
      const rev = concat_letters_sequence.split('').reverse();
      concat_string = rev.map((ch, idx) => {
        ch = ch.toLowerCase();
        return (idx % 2 === 0) ? ch.toUpperCase() : ch.toLowerCase();
      }).join('');
    }

    const response = {
      is_success: true,
      user_id: make_user_id(config.full_name, config.dob_ddmmyyyy),
      email: config.email,
      roll_number: config.roll_number,
      odd_numbers: odd_numbers,
      even_numbers: even_numbers,
      alphabets: alphabets,
      special_characters: special_characters,
      sum: String(sum),
      concat_string: concat_string
    };

    return res.status(200).json(response);

  } catch (err) {
    console.error(err);
    return res.status(500).json({ is_success: false, message: 'Internal server error.' });
  }
});

app.get('/', (req, res) => {
  res.send('BFHL API - POST /bfhl');
});

app.listen(PORT, () => {
  console.log(`BFHL API listening on port ${PORT}`);
});
