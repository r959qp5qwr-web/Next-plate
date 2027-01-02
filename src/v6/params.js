/* ===== Next Plate v6 parameters. Every number that sets a target or raises a flag lives here, with its source.
   docs/RESEARCH-parameters.md gives the evidence (S-numbers below refer to its source list) and says which values are
   guideline figures and which are engine conventions. The owner can change any of them. Nothing here is a prescription. ===== */
var PARAM={
  /* --- energy --- */
  /* Activity factor applied to Mifflin-St Jeor BMR. 1.3 for "mostly sitting" reproduces ICMR-NIN 2020's sedentary requirement
     (BMR x PAL 1.40 on an Indian-adjusted BMR; S1) to within about 0 to 7 % for reference adults, and sits near the measured PAL of
     1.35 in sedentary young Indian men (S3). The usual 1.2 runs about 10 % below ICMR-NIN. 1.55 and 1.725 are the conventional
     exercise multipliers (origin not verified); they stay below ICMR-NIN's figures for moderate and heavy work. */
  activity:{low:1.3,light:1.4,mod:1.55,high:1.725},
  /* --- weight loss --- */
  bmiOverweight:23,        /* Asian-Indian overweight from 23.0 (WHO 2004 S10, Misra 2009 S11, ICMR-NIN 2024 S12) */
  bmiObese:27.5,           /* ICMR-NIN 2024 and NICE use 27.5; Misra 2009 and AIIMS-DST use 25. The higher line keeps the larger deficit for fewer people */
  bmiUnder:18.5,
  deficitOverweight:300,   /* kcal/day for BMI 23 to 27.4: NHLBI's 300 to 500 for overweight (S16) */
  deficitObese:500,        /* kcal/day for BMI 27.5 and above: ICMR-NIN 2024, AIIMS-DST, ICMR T2D (S12, S13, S8) */
  deficitMaxShare:.30,     /* never more than 30 % below maintenance (AHA/ACC/TOS option, S17; ICMR-NIN's outer limit is 40 %, S12) */
  floor:{f:1200,m:1500},   /* lower ends of the AHA/ACC/TOS prescription ranges (S17); ICMR-NIN's minimum is 1000 kcal (S12) */
  olderAge:65,             /* ESPEN: weight-reducing diets are avoided in overweight older adults, and individual in obese ones (S9) */
  /* --- protein, g per kg of reference weight per day --- */
  proteinBase:1.0,         /* ICMR-NIN: 1 g/kg for the cereal-based diets most Indians eat; RDA 0.83 with high-quality protein (S1) */
  proteinOlder:1.0,proteinOlderActive:1.2,   /* 65 and over: 1.0 to 1.2, at least 1.2 if active (PROT-AGE S20, ESPEN S21) */
  proteinLose:1.2,         /* during weight loss: 1.2 to 1.6 (ISSN 2026, S22); at least 1.0 keeps more lean mass after 50 (S23) */
  proteinBuild:1.4,        /* with resistance training: 1.4 to 2.0, no further gain beyond about 1.6 (S25, S26) */
  proteinCap:1.6,proteinCapDiabetes:1.5,     /* type 2 diabetes: typically 1 to 1.5 g/kg (ADA consensus, S19) */
  proteinMaxEnergyShare:.30,                 /* protein stays within 30 % of the day's energy (upper end of AIIMS-DST's weight-loss range, S13) */
  refBmi:25,               /* engine convention: above BMI 25, protein is set on the weight at BMI 25 for the person's height.
                              No guideline for general adults was found; ICMR's diabetes guideline uses ideal body weight (S8) */
  mealProteinEnergyMax:.35,/* engine rule: a meal's protein carries at most 35 % of its energy, so a small catch-up meal stays a whole-food meal (second screen review) */
  mealProteinMax:.55,      /* g/kg in one meal: the upper figure in the per-meal review (S30) */
  /* --- fibre --- */
  fibrePer1000:15,         /* ICMR-NIN 2020: about 30 g per 2000 kcal (S2) */
  fibreDiabetesPer1000:20,fibreDiabetesMin:25,fibreDiabetesMax:40,   /* ICMR T2D: 40 g per 2000 kcal; RSSDI: 25 to 40 g/day (S8, S28) */
  /* --- the day --- */
  split:{breakfast:.27,lunch:.40,snack:.05,dinner:.28},        /* ICMR-NIN 2024 sample menu is about 27/43/28 with a small evening drink (S12); 3 points moved to a snack */
  proteinSplit:{breakfast:.31,lunch:.32,snack:.06,dinner:.31}, /* protein spread evenly over the main meals (S31; total matters more, S22) */
  bedtimeHour:23.5,dinnerGapHours:2,                           /* dinner counts as late within 2 h of bed (2 to 3 h, S38; at least 1 to 2 h, S28). Bedtime is assumed until asked */
  catchUp:1.25,            /* engine rule: after a missed meal, no later meal grows beyond 1.25 x its usual energy */
  catchUpProtein:1.5,      /* engine rule: protein may catch up faster, to 1.5 x the meal's usual share, within mealProteinMax */
  mealFloor:.6,            /* engine rule: after a heavy earlier meal, no meal shrinks below 0.6 x its usual size */
  patternMin:3,            /* a habit is called a pattern when seen on 3 of the last 7 days */
  hookProteinGap:6,hookLighter:.85,hookLongGap:5,
  /* --- flags (Phase 4 uses these; listed here so the owner sees them) --- */
  flagLowIntake:1000,      /* a fully logged day under 1000 kcal (ICMR-NIN 2024, S12; ESPEN for older adults, S9) */
  flagPaceKgPerWeek:1.0,   /* faster than the top of the 0.5 to 1 kg/week guidance (S12, S18, S9), on two weekly weights in a row */
  flagUnintendedLoss:.05,  /* 5 % of body weight in 6 to 12 months when not trying to lose (S41) */
  waterGlasses:8           /* about 2 litres a day including beverages (ICMR-NIN 2024, S12) */
};
/* The stored food table (src/v6/foods.js; F20). How far the model's figures may be from the table's before they are put right, and when the plate is not offered. Empty until the
   dietitian fills them on Sheet B: while any one is empty the table changes nothing. kcal and protein are shares (0 to 1); cover is the share of the plate's weight the table must know. */
PARAM.table={kcalOff:null,proteinOff:null,dropOff:null,cover:null};
/* What waits for a signature (release audit, F02, F08, F10, F12, F14; Sheets A and B). Every value is empty, and an empty value changes nothing: no line, no check, no word to the model.
   Only the doctor's or the dietitian's own words and figures go in, copied from the signed sheet, with the sheet's row and date beside them. */
PARAM.clinic={
  lowStep:"",                      /* Sheet A row 1 and page 2: what to do about a low sugar, under the line to get help now */
  answers:[],                      /* Sheet A rows 6 and 11: one fixed answer for a word typed in the ask or the dish box, read before the AI is asked: {words:["..."],meds:true for people on insulin or sugar tablets only,line:"..."} */
  carbs:{min:null,max:null},       /* Sheet A row 5: grams of carbohydrate at breakfast, lunch and dinner on insulin or sugar tablets */
  dayFloor:{f:null,m:null},        /* Sheet A row 9, Sheet B row 3: the smallest day in kcal when weight is held steady */
  skips:{after:null,line:""},      /* Sheet A row 2: the line on the next meal after this many skipped meals today, on insulin or sugar tablets */
  soakedMin:null,                  /* Sheet B row 10: the least cooking minutes for a pulse that is soaked overnight */
  riceDiabetes:""                  /* Sheet B: the rule on white rice with diabetes, in the words the AI is given. The grain stays either way */
};
/* The "I agree" step (F32, F33). The words are Gemini's of 1 Jan 2027, third check, as it wrote them (owner: "use Gemini" for the specialist roles): checked by Gemini, not by a lawyer. **bold** is drawn bold.
   v goes up when the words change, and everyone is asked again; "changed" is the line on top for a phone that said yes to that earlier version. Off while v, the words, the contact, the button or the short line is empty.
   {below} is " or below" where "Remove my data" stands under the words, and nothing in set-up, where there is no such button yet.
   owner: the legal name, the postal address in India, the grievance officer's name, the email and the privacy policy link. Only the owner gives these and none is made up. They are typed in the server's settings
   (LEGAL_NAME, POSTAL_ADDRESS, GRIEVANCE_OFFICER, PRIVACY_EMAIL, PRIVACY_POLICY_URL), so they stay out of this public repository. With the first four there, the words end on them and the app's own Privacy Policy
   (src/v6/policy.js) can be opened; until then they end on the coach line, and no empty bracket shows. When they come after the page went live without them, v goes up too: the words a person reads have changed */
PARAM.consent={v:5,words:[
  "**Adults 18+ only.** Next Plate plans everyday meals. It is not medical advice and does not replace your doctor. Sharing answers is optional, though plates need them.",
  "Your set-up (age, sex, height, weight, activity, region, diet, foods left out, health and diabetes medicines, targets), meal taps (meal, time, mood, appetite, active/desk day, home/out, food style, oil, plate split), meal log, and typed words stay saved on this phone\u2014not on our server. To plan or count meals, they and a 90-day summary go via our cloud host to Google Gemini, both outside India. Do not type names or phone numbers.",
  "Our host logs your internet address, a random number from your phone (used to cap daily requests), and error codes. Google keeps requests up to 55 days for misuse and legal checks; Google\u2019s reviewers may read flagged ones.",
  "Tap **Remove my data** in **My food**{below} anytime to clear this phone and stop new sends; past Google requests expire in 55 days."],
  owner:{name:"",address:"",officer:"",email:"",policy:""},
  contact:"Questions or a complaint: message the coach who sent you this link.",agree:"I agree (18+)",
  changed:{1:"Updated: Meal summaries now cover up to 90 days (was 7). Our cloud host and Google Gemini run outside India and keep brief connection logs; Google\u2019s reviewers may read flagged requests."},
  short:"Adults 18+. Set-up, health, meal taps, and a 90-day meal summary go via our cloud host to Google\u2019s AI (outside India). Not medical advice."};
if(typeof NPOWNER==="object"&&NPOWNER)Object.keys(PARAM.consent.owner).forEach(function(k){if(ownerOK(k,NPOWNER[k]))PARAM.consent.owner[k]=NPOWNER[k].trim();});
/* an owner's detail fit to show a client: no bracket or "TBD" left in it, an email with an @, a policy link that is https (Critic round 76, F2). The server asks the same for /health */
function ownerOK(k,x){return filled(x)&&!/[[\]{}<>]|\b(?:tbd|tbc|todo|n\/a|x{3,})\b/i.test(x)&&(k!=="email"||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim()))&&(k!=="policy"||/^https:\/\/[^\s"']+$/.test(x.trim()));}
/* the four details that name who runs the app are all there */
function consentOwner(){var o=PARAM.consent.owner;return ["officer","name","address","email"].every(function(k){return ownerOK(k,o[k]);});}
/* the last line of the words: who to write to, once the owner's details are there, else the coach line */
function consentContact(){var o=PARAM.consent.owner;return consentOwner()?"Rights or complaints (30-day reply): "+[o.officer,o.name,o.address,o.email].join(", ")+", or the Data Protection Board of India.":PARAM.consent.contact;}
/* where the Privacy Policy is: an https address the owner gave, else the app's own page at /privacy; none while the owner's details are missing */
function consentPolicy(){var u=PARAM.consent.owner.policy;return !consentOwner()?"":ownerOK("policy",u)?u:"/privacy";}
function filled(x){return typeof x==="string"&&!!x.trim();}
function figSet(x){return typeof x==="number"&&isFinite(x)&&x>0;}
/* the doctor's step for a low sugar: only when the text itself says low sugar or a reading from 20 to 69, by the readers the referral already uses, and nothing in it reads as a high sugar or another danger sign */
function lowStep(text,p){var l=PARAM.clinic.lowStep;if(!filled(l)||!filled(text))return "";var t=gapUnits(typedText(text));return (gapLow(t)===2||sugarClause(t))&&!dangerSign(t,p)?l:"";}
/* a fixed answer for a typed word (a medicine, a fast): whole words only, never part of one */
function clinicAnswer(text,p){var A=PARAM.clinic.answers;if(!A.length||!filled(text))return null;var flat=function(x){return " "+typedText(x).toLowerCase().replace(/[^a-z0-9\u0900-\u097F]+/g," ").trim()+" ";},t=flat(text),onm=!!p&&p.health==="diabetes"&&(p.meds==="yes"||p.meds==="unsure");
  for(var i=0;i<A.length;i++){var a=A[i];if(a&&filled(a.line)&&Array.isArray(a.words)&&(!a.meds||onm)&&a.words.some(function(w){return filled(w)&&t.indexOf(flat(w))>=0;}))return {status:"refer",read:a.line,meals:[]};}return null;}
/* the carbohydrate range at a main meal on insulin or sugar tablets: null when off or not this person or meal */
function carbRange(p,meal){var c=PARAM.clinic.carbs;return figSet(c.min)&&figSet(c.max)&&c.min<c.max&&meal&&meal!=="snack"&&medsUsual(p,meal)?c:null;}
function carbsOut(n,p,meal){var c=carbRange(p,meal);return !!c&&(n.carbs<c.min||n.carbs>c.max);}
function skipLine(file,p){var s=PARAM.clinic.skips;return filled(s.line)&&figSet(s.after)&&medsUsual(p,"lunch")&&file.today.meals.filter(function(m){return m.kind==="skipped";}).length>=s.after?s.line:"";}
function consentOn(){var c=PARAM.consent;return figSet(c.v)&&c.words.length>0&&c.words.every(filled)&&filled(c.contact)&&filled(c.agree)&&filled(c.short);}
/* What the app learns from the food log and when a dish comes back (Gemini's build spec of 31 Dec 2026, Section 3.1, approved by the owner that day; used by src/v6/learn.js).
   The three percentages stay empty until a dietitian signs a figure: while null, no meal is cut by them. */
var LEARNING_PARAMS=Object.freeze({
  HISTORY_WINDOW_DAYS:90,
  TIER1_COOLDOWN_DAYS:0,
  TIER1_EATEN_REST_DAYS:2,UNPICKED_WINDOW_DAYS:3,UNPICKED_REST_DAYS:3,MOONG_PAIR_DAYS:3,LATE_EGG_MAX_G:100,   /* Gemini's third check, 1 Jan 2027: an everyday line eaten yesterday; a line offered on two of three days and not eaten; whole moong beside moong sprouts; boiled egg after 9:30 pm */
  SNACK_VARY_MIN_KCAL:160,DRY_POWDER_MAX_G:15,   /* Gemini's fourth check, 2 Jan 2027: the size a snack needs before the three plates vary their added protein; the most of a dry powder or flour a plate may list */
  SWAP_MIN_GRAIN_G:25,   /* its fifth check, the same day: less cooked grain or dal than this does not take the place of a vegetable */
  TIER2_MIN_COOLDOWN_DAYS:6,TIER2_TARGET_GAP_DAYS:8,TIER2_MAX_TARGET_DAYS:10,
  TIER2_FAV_EATS_28D:3,TIER2_FAV_MIN_COOLDOWN_DAYS:4,TIER2_FAV_TARGET_GAP_DAYS:4.5,
  TIER3_MIN_COOLDOWN_DAYS:11,TIER3_TARGET_GAP_DAYS:13.5,TIER3_MAX_TARGET_DAYS:16,
  LOOK_WEIGHT:.25,   /* a plate opened from "Also for ..." and never logged: a small sign of liking, never a meal eaten (owner, 31 Dec, "Only when they eat it (Recommended)"). The smallest plus figure in the spec */
  HABIT_MIN_DAYS:2,   /* "the dishes you usually have" is said of a dish logged on this many days or more (build audit of 31 Dec, fix 4) */
  PASS1_PAUSE_DAYS:3,PASS1_DECAY_DAYS:28,
  PASS2_WINDOW_DAYS:45,PASS2_REST_MIN_DAYS:19,PASS2_REST_MAX_DAYS:21,
  PASS2_RECHECK_MAX_EXPOSURES:2,PASS2_RECHECK_MIN_SPACING_DAYS:4,PASS3_REST_DAYS:60,
  LATE_DINNER_START_MIN:21*60+30,LATE_DINNER_END_MIN:4*60,
  WEEKDAY_FAST_BF_END_MIN:9*60+30,WEEKDAY_FAST_BF_MAX_PREP_MIN:15,
  LATE_LUNCH_START_MIN:14*60+45,LATE_LUNCH_SNACK_GAP_HOURS:3.0,
  VEG_WEEKDAY_LOOKBACK_DAYS:42,VEG_WEEKDAY_MIN_WEEKS:3,VEG_WEEKDAY_MIN_OTHER_NONVEG:3,
  LATE_DINNER_KCAL_TRIM_PCT:null,LATE_DINNER_NEXTDAY_SHIFT_PCT:null,LATE_LUNCH_SNACK_TRIM_PCT:null});
PARAM.lateDinnerHour=PARAM.bedtimeHour-PARAM.dinnerGapHours;
OPT.meds=[["no","No"],["yes","Yes"],["unsure","Not sure"]];

function bmiOf(p){return p&&p.kg>0&&p.cm>0?p.kg/Math.pow(p.cm/100,2):null;}
function refWeight(p,par){par=par||PARAM;var b=bmiOf(p);if(b==null)return null;return b>par.refBmi?par.refBmi*Math.pow(p.cm/100,2):p.kg;}
/* The day's targets, each with the reason it is what it is. notes: [label, sentence] pairs shown to the person as written. */
function dayTargets6(p,par){
  par=par||PARAM;
  if(!p||!(p.kg>0)||!(p.cm>0)||!(p.age>0)||!par.activity[p.act]||(p.sex!=="m"&&p.sex!=="f"))return null;
  var notes=[],bmr=10*p.kg+6.25*p.cm-5*p.age+(p.sex==="m"?5:-161),maint=bmr*par.activity[p.act],bmi=bmiOf(p),goal=p.goal||"hold";
  var r10=function(x){return Math.round(x/10)*10;};
  /* plain reason first, the source in brackets at the end (screen review B3) */
  notes.push(["To stay at your weight.","About "+r10(maint)+" kcal a day, from your age, sex, height and weight and how active you are. For one person this can be off by a tenth or more, so your weight over the weeks has the last word. (Mifflin-St Jeor formula, times "+par.activity[p.act]+" for "+lab("act",p.act).toLowerCase()+".)"]);
  var kcal=maint,older=p.age>=par.olderAge,meds=p.health==="diabetes"&&(p.meds==="yes"||p.meds==="unsure"),hold="",why0="";
  if(goal==="lose"){
    /* under the healthy range the line says so and points to a person (release audit, F11: a BMI of 14.5 was told "inside the healthy range") */
    if(bmi<par.bmiUnder){hold="Your BMI is about "+bmi.toFixed(1)+", under the healthy range for Indian adults (18.5 to 22.9), so plates hold your weight steady instead of cutting calories. Please show this to your coach and doctor.";why0="Your weight is under the healthy range, so plates hold it steady. Please show this to your coach and doctor.";}
    else if(bmi<par.bmiOverweight){why0="Your weight is in the healthy range, so plates hold it steady.";hold="Your BMI is about "+bmi.toFixed(1)+", inside the healthy range for Indian adults (under 23), so plates hold your weight steady instead of cutting calories.";}
    else if(older){why0="After 65, weight loss is planned with a doctor, so plates hold your weight steady.";hold="After 65, weight loss is planned one person at a time with a doctor, to protect muscle. Plates hold your weight steady and raise protein.";}
    else if(meds){why0="On insulin or sugar tablets, eating less can drop your sugar too far, so plates hold your weight steady.";hold="With insulin or sugar tablets such as glimepiride or gliclazide, eating less can drop blood sugar too far. Plates hold your weight steady: each meal stays at least its usual size, the grain stays on the plate, and the calories shown add up with the protein, carbs and fats. Your doctor sets how much carbohydrate you need.";}   /* says only what the code enforces (Codex re-audit B3) */
    if(hold)notes.push(["Weight loss.",hold]);
    else{
      var def=bmi>=par.bmiObese?par.deficitObese:par.deficitOverweight,cap=maint*par.deficitMaxShare,fl=par.floor[p.sex];
      def=Math.min(def,cap);kcal=Math.max(fl,maint-def);
      notes.push(["Weight loss.","About "+r10(maint-kcal)+" kcal a day under what keeps your weight, so about half a kilo a week comes off, which is considered safe. Never under "+fl+" kcal a day. (Indian guidance for a BMI of about "+bmi.toFixed(1)+": 500 kcal less for obesity, less when only overweight.)"]);
    }
  }
  var least=PARAM.clinic.dayFloor[p.sex];if(figSet(least)&&kcal<least){kcal=least;notes.push(["Smallest day.","Never under "+least+" kcal a day."]);}
  if(goal!=="lose"&&bmi<par.bmiUnder)notes.push(["Weight.","Your BMI is about "+bmi.toFixed(1)+", under 18.5. Please show this to your coach or doctor."]);
  var rw=refWeight(p,par),gk=par.proteinBase,why="enough for the cereal-based meals most Indians eat (1 g per kg, ICMR-NIN)";
  if(older){gk=p.act==="mod"||p.act==="high"?par.proteinOlderActive:par.proteinOlder;why="the amount advised from 65 to protect muscle ("+gk+" g per kg)";}
  if(goal==="lose"&&!hold||goal==="lose"&&older){if(par.proteinLose>gk){gk=par.proteinLose;why="more protein helps keep muscle while losing weight ("+gk+" g per kg)";}}
  if(goal==="build"&&par.proteinBuild>gk){gk=par.proteinBuild;why="the lower end of what is used with strength training ("+gk+" g per kg)";}
  gk=Math.min(gk,p.health==="diabetes"?par.proteinCapDiabetes:par.proteinCap);
  var protein=rw*gk,pmax=kcal*par.proteinMaxEnergyShare/4;if(protein>pmax)protein=pmax;
  notes.push(["Protein.","About "+Math.round(protein)+" g a day, spread evenly over breakfast, lunch and dinner: "+why+"."+(rw<p.kg-0.5?" It is counted on "+Math.round(rw)+" kg, a healthy weight for your height, so the target stays within reach (BMI 25).":"")]);
  var fibre=p.health==="diabetes"?Math.min(par.fibreDiabetesMax,Math.max(par.fibreDiabetesMin,kcal*par.fibreDiabetesPer1000/1000)):kcal*par.fibrePer1000/1000;
  notes.push(["Fibre.","About "+Math.round(fibre)+" g a day"+(p.health==="diabetes"?", the higher amount Indian diabetes guidelines advise.":". (India's national nutrition institute, ICMR-NIN: 30 g per 2000 kcal.)")]);
  notes.push(["Meals.","Lunch is the largest meal and dinner a lighter one, following the sample day of India's national nutrition institute (ICMR-NIN). A missed meal is spread over the rest of the day; no single meal is asked to make up for it."]);
  if(meds)notes.push(["Diabetes medicine.","Keep meals regular. Skipping a meal on insulin or sugar tablets such as glimepiride or gliclazide can cause low sugar; your doctor's advice comes first."]);
  return {kcal:r10(kcal),protein:Math.round(protein),fiber:Math.round(fibre),maintenance:r10(maint),bmi:bmi,refKg:rw,holds:!!hold,holdWhy:why0,meds:meds,notes:notes};
}

/* The v5 screens (still the live ones until the owner deploys v6) show targets through these two v5 functions.
   Point them at the same numbers the engine plans with, so the screen and the plates agree. */
dayTargets=function(p){return dayTargets6(Object.assign({goal:"hold"},p));};
mealTargets=function(day,meal,appetite){
  if(!day)return null;var a=Math.max(1,Math.min(10,Math.round(appetite||5)));
  return {kcal:Math.round(day.kcal*PARAM.split[meal]*(0.85+0.03*a)/10)*10,protein:Math.round(day.protein*PARAM.proteinSplit[meal])};
};
