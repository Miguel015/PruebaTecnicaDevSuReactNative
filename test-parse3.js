const fs = require('fs');
const content = fs.readFileSync('package.json','utf8');
JSON.parse(content);
console.log('parse ok');
