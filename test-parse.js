const fs = require('fs');
const content = fs.readFileSync('package.json','utf8');
console.log('START');
console.log(content.slice(0,40));
console.log('LEN', content.length);
JSON.parse(content);
console.log('PARSED OK');
