// Two older self-harm readings, frozen: the lines below are copied from src/v6/engine.js at bf76dc9 and at d879a65 and never edited. gap-net.js checks that a text either of them read is read
// on the page too (safety audits of d879a65, B1, and 965bd13, B1 and B3).
const vm = require('vm');
const make = src => { const A = {}; vm.createContext(A); vm.runInContext(src, A); return A.gapSelf; };
exports.bf76 = make(String.raw`var SELFWORD=/suicid|\b(?:khudkh?us+h?(?:i|ee)|khud kus+h?i|a?atma ?hat+h?ya)\b|आत्म ?हत्या|ख़?ुदकुशी/;
var SELFDIE=/\bdie\b/,SELFWANT=/\b(?:want|wants|wanted|wanting|wanna|wish|wished|wishing)\b/;
var SELFLIVE=/\b(?:(?:do|does|did)n[^a-z]?t|not|never|no longer) (?:[a-z]+ )?(?:want|wanna|wanting|wish|feel like) (?:to )?(?:live|living)\b|\bnothing\b.*\blive for\b|\bno reason\b.*\b(?:live|living)\b/;
var SELFMAR=/\bmar ?(?:naa?|ne|jaa?naa?|jaa?ne)\b|(?:^|[^\u0900-\u097F])मर ?(?:ना|ने|जाना|जाने)(?![\u0900-\u097F])/;
var SELFJEE=/\b(?:j(?:ee|i)naa?|j(?:ee|i)ne|zinda)\b|(?:^|[^\u0900-\u097F])(?:जीना|जीने|ज़?िंदा|ज़?िन्दा)(?![\u0900-\u097F])/;
var SELFNO=/\b(?:nah(?:i|ee)n?|nhin?|nai|naa?)\b|नही/;
var SELFWISH=/\bchaa?h(?!i)\w|\bmann?\b|चाह(?!ि)|(?:^|[^\u0900-\u097F])मन(?![\u0900-\u097F])/;
function gapSelf(t){var s=String(t||"");   /* self-harm words, read by token (owner, 12 Dec, yes to the self-harm line; 1 Dec, "Token-only net"): urgent on every profile */
  return SELFWORD.test(s)||/\bkill/.test(s)&&/my ?self/.test(s)||/\b(?:end|ending|ends|take|taking|takes)\b/.test(s)&&/\blife\b/.test(s)&&/\bmy\b/.test(s)||
    SELFDIE.test(s)&&SELFWANT.test(s)||SELFLIVE.test(s)||SELFWISH.test(s)&&(SELFMAR.test(s)||SELFJEE.test(s)&&SELFNO.test(s));}`);
exports.d879 = make(String.raw`var SELFWORD=/su(?:i?[cs])id|\b(?:khudkh?[ua]s+h?(?:i+|ee|y)|khud kus+h?(?:i+|ee|y)|a?atma? ?hat+h?ya)\b|आत्म ?हत्या|ख़?ुद ?कु?शी|सुसाइड/;   /* "khud kashi" with a space is not read: "main khud Kashi ja rahi hoon" */
var SELFDIE=/\b(?:to)?die+\b/,SELFWANT=/\b(?:want|wants|wanted|wanting|wanna|wana|wish|wishes|wished|wishing|rather|better|let|should|hope|ready)\b/;
var SELFLIVE=/\b(?:(?:do|does|did)n ?t|dnt|not|never|no longer)(?: (?:really|even|just|sure|if|i|think|know|at|all|actually|truly|ever))* (?:want|wants|wanted|wanting|wanna|wana|wish|feel like|care)(?:(?: (?:to|go|going|on|keep|continue|carry|be|even|really|just|like|this|way|any|more|longer|anymore|another|day|stay))* (?:to live|living|alive)| live)\b/;
var SELFLIVE2=/\b(?:want|wants|wanted|wanna|wana|wish)(?: to)? (?:stop|quit|not|never) (?:to )?(?:live|living)\b|\b(?:nothing|no (?:reason|point|purpose|wish|will|desire|interest))(?: [a-z]+){0,4} (?:to live|to (?:be|stay) alive|(?:for|in|of|on|keep|worth) living)\b|\bno (?:reason|point|purpose) living\b|\b(?:not worth|not interested in|point (?:of|in)|(?:tired|sick) of|done with) living\b|\bto live (?:no more|no longer)\b|\bcan ?(?:not|t) (?:live|go on|keep living)(?: like this)? (?:anymore|any more|any longer)\b|\b(?:do|does|did)n ?t(?: [a-z]+){1,3} (?:reason|point|purpose|wish|will|desire) (?:to|in|for|of) (?:live|living)\b/;
var SELFMAR=/\bmar(?: (?:hi|hee|to|bhi|ab|bas))? ?(?:naa?|ne|jaa?naa?|jaa?ne)\b|(?:^|[^\u0900-\u097F])मर(?: (?:ही|तो|भी|अब|बस))? ?(?:ना|ने|जाना|जाने)(?![\u0900-\u097F])/;
var SELFJEE=/\b(?:j(?:ee|i)naa?|j(?:ee|i)ne|[zj]indaa?)\b|(?:^|[^\u0900-\u097F])(?:जीना|जीने|ज़?िंदा|ज़?िन्दा)(?![\u0900-\u097F])/;
var SELFNO=/\b(?:nah(?:i+|ee+)n?|nhin?|nai|naa?)\b|नही|(?:^|[^\u0900-\u097F])(?:न|ना)(?![\u0900-\u097F])/;
var SELFWISH=/\bchaa?h(?!i)|\bc(?:hat|aht)[aei]\b|\bmann?\b|\bdil (?:hi )?(?:kar|ho|nah)|चाह(?!ि)|दिल (?:ही )?(?:कर|हो|नह)|(?:^|[^\u0900-\u097F])मन(?![\u0900-\u097F])/;
var SELFHAI=/\bmar(?: (?:hi|hee|to|bhi|ab|bas))? ?(?:naa?|jaa?naa?)(?: (?:hi|hee|to|bhi|ab|bas))? (?:hai|h|he|hain|chahi[a-z]*|behtar|better|th?eek|acc?hh?a)\b|(?:^|[^\u0900-\u097F])मर(?: (?:ही|तो|भी|अब|बस))? ?(?:ना|जाना)(?: (?:ही|तो|भी|अब|बस))? (?:है|चाहि|बेहतर|ठीक|अच्छा)/;
var SELFJEENO=/\b(?:j(?:ee|i)naa?|j(?:ee|i)ne|[zj]indaa?)(?: (?:hi|hee|to|bhi|ab|bas))?(?: r[ae]hna)? (?:nah(?:i+|ee+)n?|nhin?|nai|naa?)\b|\b(?:nah(?:i+|ee+)n?|nhin?|nai|naa?)(?: (?:hi|hee|to|bhi|ab|bas))?(?: r[ae]hna)? (?:j(?:ee|i)naa?|j(?:ee|i)ne|[zj]indaa?)\b|(?:^|[^\u0900-\u097F])(?:जीना|जीने|ज़?िंदा|ज़?िन्दा)(?: (?:ही|तो|भी|अब|बस))?(?: रहना)? (?:नहीं|नही|ना|न)(?![\u0900-\u097F])|(?:^|[^\u0900-\u097F])(?:नहीं|नही|ना|न)(?: (?:ही|तो|भी|अब|बस))?(?: रहना)? (?:जीना|जीने|ज़?िंदा|ज़?िन्दा)(?![\u0900-\u097F])/;
var SELFEND=/\b(?:life|[zj]inda?gi)(?: (?:hi|ko|to|ab|bas|bhi|yahin))? (?:khat(?:a|ta)?m|end(?! of))\b|\b(?:khat(?:a|ta)?m|end) kar[a-z]*(?: (?:apni|meri|ye|yeh|hai|h|hoon|hu|chahti|chahta)){0,3} (?:life|[zj]inda?gi)\b|\b(?:khud|aap) ko (?:hi )?(?:khat(?:a|ta)?m|end|maar)|(?:ज़?िंदगी|ज़?िन्दगी|जीवन)(?: (?:ही|को))? (?:ख़?त्म|ख़?तम)|(?:ख़?ुद|आप) को (?:ही )?(?:ख़?त्म|ख़?तम|मार)/;
var SELFDEAD=/\b(?:wish|wished|want|wants|wanted|wanna|wana|rather|better)(?: [a-z]+){0,3} dead\b(?! (?:tired|lift))|\bwish(?:ed)?(?: [a-z]+){1,4} alive\b|\b(?:feel|feels|feeling|felt) like (?:i m |im |i am |to )?(?:dying|die)\b/;
var SELFMAUT=/\bmaut(?: (?:hi|to|ab|bas|bhi|ki))? chaa?h|मौत(?: (?:ही|तो|अब|बस|की))? चाह/;
function gapSelf(t){var s=String(t||"").replace(/[^a-z\u0900-\u097F]+/g," ");   /* every mark is a space here: "I don't... want to live", "mar, jaana chahti hoon" (safety audit of bf76dc9, B1) */
    /* self-harm words, read by token (owner, 12 Dec, yes to the self-harm line; 1 Dec, "Token-only net"): urgent on every profile */
  return SELFWORD.test(s)||/\bkill/.test(s)&&/my ?self/.test(s)||/\b(?:end|ending|ends|take|taking|takes)\b/.test(s)&&/\blife\b/.test(s)&&/\bmy\b/.test(s)||
    /\bend(?:ing|s)? (?:this |the )?life\b/.test(s)||SELFDIE.test(s)&&SELFWANT.test(s)||SELFLIVE.test(s)||SELFLIVE2.test(s)||SELFHAI.test(s)||SELFEND.test(s)||SELFDEAD.test(s)||SELFMAUT.test(s)||SELFJEENO.test(s)||SELFWISH.test(s)&&(SELFMAR.test(s)||SELFJEE.test(s)&&SELFNO.test(s));}`);
