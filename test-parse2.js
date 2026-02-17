const fs = require('fs');
const content = fs.readFileSync('package.json','utf8');
console.log(content.split('').slice(0,8).map(c=>c.charCodeAt(0)));
console.log(JSON.stringify(content.slice(0,20)));
