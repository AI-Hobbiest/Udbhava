"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const css=fs.readFileSync(path.join(root,"css/udbhava-p1-forms.css"),"utf8");
const shell=fs.readFileSync(path.join(root,"js/app-shell.js"),"utf8");
function luminance(hex){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
for(const [fg,bg] of [["#68647A","#FFFFFF"],["#45465F","#FFFFFF"],["#B8BDCD","#343B50"],["#E7E8F1","#343B50"],["#245B3C","#E8F4EB"],["#8C3038","#FBEDEC"],["#C4C8D6","#343B50"]]){
 assert.ok(contrast(fg,bg)>=4.5,fg+" on "+bg+" must meet WCAG AA normal-text contrast");
}
assert.match(css,/--ud-form-placeholder:#68647A/);
assert.match(css,/--ud-form-dark-placeholder:#B8BDCD/);
assert.match(css,/box-sizing:border-box!important/);
assert.match(css,/grid-template-columns:minmax\(0,1fr\)/);
assert.match(css,/input\[type=checkbox\].*width:auto/s);
assert.match(shell,/udbhava-p1-forms\.css\?v=20261215-p1-accessibility-v1/);
assert.match(shell,/if\(p1FormsStyle\)document\.head\.appendChild\(p1FormsStyle\)/);
console.log("P1 theme contrast and form geometry regression checks passed.");
