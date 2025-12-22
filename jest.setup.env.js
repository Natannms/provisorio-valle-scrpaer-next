const path = require('path');
const dotenv = require('dotenv');

const envPath = path.join(__dirname, '.env.test.local');
dotenv.config({ path: envPath });
