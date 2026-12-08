const lab=require('./engine.js')(); console.log(JSON.stringify({checks:lab.checks,ranks:lab.ranks,unitarity:lab.unit},null,2));
