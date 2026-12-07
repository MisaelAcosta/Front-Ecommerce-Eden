const next=require('next/package.json').version;
function atLeast(version,min) {const a=version.split('.').map(Number),b=min.split('.').map(Number);return a.every(Number.isFinite)&&a[0]===b[0]&&(a[1]>b[1]||(a[1]===b[1]&&a[2]>=b[2]));}
if(!atLeast(next,'15.5.29')){console.error('Security gate: install Next >=15.5.29 in the 15.x line and regenerate pnpm-lock.yaml before building. Installed: '+next);process.exit(1);}
