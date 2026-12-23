// Functions declared twice at the top level of two modules. All modules share one global scope: the later one silently wins and the earlier module breaks somewhere else
// (Dec 22, 2026: two maps' modules both had a ubLine). dupNames() → [[name, [file:line, …]], …]; checked by the suite dev-tools. By hand: node tools/lib/dup-names.js
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
function dupNames(R = ROOT) {
  const L = fs.readFileSync(path.join(R, 'src/js/modules.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
  // depth 0 only: a rough scan that skips strings, templates, regular expressions and comments
  const at={};for(const f of L){let s;try{s=fs.readFileSync(path.join(R, 'src/js', f),'utf8')}catch(e){continue}
 // depth 0 only: a rough scan that skips strings, templates, regexes and comments
 let d=0,i=0,n=s.length,ln=1;const word=/[A-Za-z0-9_$]/;let prev='';while(i<n){const c=s[i];if(c=='\n'){ln++;i++;continue}if(c=='/'&&s[i+1]=='/'){while(i<n&&s[i]!='\n')i++;continue}if(c=='/'&&s[i+1]=='*'){const e=s.indexOf('*/',i+2);ln+=(s.slice(i,e).match(/\n/g)||[]).length;i=e+2;continue}
  if(c=='"'||c=="'"){i++;while(i<n&&s[i]!=c){if(s[i]=='\\')i++;i++}i++;prev=c;continue}if(c=='`'){i++;let q=0;while(i<n&&!(s[i]=='`'&&!q)){if(s[i]=='\\'){i+=2;continue}if(s[i]=='$'&&s[i+1]=='{'){q++;i+=2;continue}if(s[i]=='}'&&q)q--;if(s[i]=='\n')ln++;i++}i++;prev='`';continue}
  if(c=='/'&&/[=(,:;!&|?{}\[+\-*%<>~^\n]|^$/.test(prev)){let k=i+1,cl=0;while(k<n&&s[k]!='\n'){if(s[k]=='\\'){k+=2;continue}if(s[k]=='[')cl=1;else if(s[k]==']')cl=0;else if(s[k]=='/'&&!cl)break;k++}if(s[k]=='/'){i=k+1;prev='/';continue}}
  if(c=='{'||c=='('||c=='[')d++;else if(c=='}'||c==')'||c==']')d--;
  if(d==0&&c=='f'&&s.startsWith('function',i)&&!word.test(s[i-1]||' ')){const m=/^function\s*\*?\s*([A-Za-z0-9_$]+)\s*\(/.exec(s.slice(i,i+120));if(m){(at[m[1]]=at[m[1]]||[]).push(f+':'+ln)}}
  if(!/\s/.test(c))prev=c;i++}}
  return Object.keys(at).filter(n => at[n].length > 1).map(n => [n, at[n]]);
}
module.exports = { dupNames };
if (require.main === module) { const D = dupNames(process.argv[2]); for (const [n, a] of D) console.log(n, a.join('  ')); console.log(D.length + ' names twice') }
