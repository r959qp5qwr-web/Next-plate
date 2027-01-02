/* ===== The Privacy Policy and Security Practices Statement, shown in the app and at /privacy (owner, 1 Jan 2027). The words are Gemini's, in the privacy lawyer's place: checked by Gemini, not by a lawyer.
   Five statements were not true of the app and say what it does instead: the health options there are, an age below 18, the random number, the choices a request carries, and when a request goes out. The table of Section 5 is a list, so it reads on a 320 px phone.
   {name}, {address}, {officer} and {email} come from the server's settings; without all four the page is not offered, so no gap is ever shown. Change the date with the words. ===== */
var POLICYDATE="1 January 2027";
/* [heading, blocks]: a string is a paragraph, a list is a list; **bold** */
var POLICY=[
  ["",["**Privacy Policy and Security Practices Statement.** Last updated: "+POLICYDATE+".",
    "Next Plate (**\u201CNext Plate\u201D**, **\u201Cwe\u201D**, **\u201Cus\u201D**, or **\u201Cour\u201D**) is an everyday home-meal planning web application for adults (18 years and older) in India. Next Plate is operated by **{name}**, with its address at **{address}**.",
    "This Privacy Policy and Security Practices Statement is published in accordance with **Section 43A of the Information Technology Act, 2000**, **Rules 4, 5, 7, and 8 of the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011 (\u201CSPDI Rules\u201D)**, and the **Digital Personal Data Protection Act, 2023 (\u201CDPDP Act\u201D)** read with the **Digital Personal Data Protection Rules, 2025 (\u201CDPDP Rules\u201D)**."]],
  ["1. Adults (18+) only and not medical advice",[[
    "**Adults 18+ only:** Next Plate is intended solely for individuals aged **18 years or older**. We do not knowingly collect or process personal data of children under 18. An age below 18 is not accepted, and no plate is planned with it.",
    "**Everyday meal guidance, not medical care:** Next Plate plans everyday Indian home meals in cooked grams. It is **not** clinical care, medical nutrition therapy, diagnosis, treatment, or medical advice, and does not replace your doctor or registered dietitian. Follow your doctor\u2019s instructions for any health condition, insulin, or blood-sugar tablets."]]],
  ["2. What personal and health data Next Plate uses",[
    "Next Plate has **no user accounts, passwords, sign-up names, phone-number logins, or advertising trackers**. Giving your answers is optional; however, Next Plate cannot work out meal portions or plan plates if you choose not to share them.",[
    "**Set-up answers (saved in your phone browser\u2019s storage):** age, sex, height, weight, physical activity level, home food region, diet type (such as vegetarian, vegetarian + egg, or non-vegetarian), foods you leave out (such as milk, wheat, or nuts), your goal, the nutrient you want extra help with, and the daily calorie and protein targets calculated from those answers.",
    "**Health and medicine answers (Sensitive Personal Data / Health Data, saved on your phone):** the health options you select (diabetes, high blood pressure, a kidney condition, pregnancy or breastfeeding, or none of these) and whether you take insulin or blood-sugar-lowering tablets.",
    "**Meal log and same-day check-in taps (saved on your phone for up to 90 days):** meals you log, dishes shown to you, dishes you swap or pass over, which meal you open and the local clock time and day of the week, and optional same-day taps (mood, appetite, desk day or active day, cooking at home or eating out, the kind of food, cooking oil, and how the plate is divided).",
    "**Words you type:** dish names, cravings, or foods eaten that you type into a food box. **Do not type your name, phone number, email address, or anyone else\u2019s identity into any food box.** Our server removes common phone-number and email patterns before sending requests onward, though unusual formats could still pass through if typed.",
    "**Brief connection logs (processed by our server and cloud host):** your device\u2019s internet address (IP address) in standard web-host access logs, a random number made on your phone (kept there until you tap Remove my data; sent only to count that day\u2019s requests against daily usage caps, and used on your phone to vary the dishes), request duration, token counts, and short numeric status or error codes (never error message text or prompt words)."]]],
  ["3. Why we use this data",[
    "We use the details in Section 2 **only** to:",[
    "Calculate everyday calorie and protein targets and apply safety rules on your phone (for example, keeping cooked grain on the plate when diabetes is selected, and refusing automatic meal-calorie reductions when insulin or blood-sugar tablets are selected);",
    "Turn up to **90 days** of your on-device meal history into a short dish-and-timing summary (dish names, counts, and meal-time flags\u2014not a raw 90-day diary) so plates rotate naturally around what your kitchen cooks;",
    "Generate meal plates and dish swaps in cooked grams through Google\u2019s Gemini AI service; and",
    "Keep the service reliable, cap runaway automated requests, and check for technical errors."],
    "We **do not** sell or rent your data, run ads, build marketing profiles, keep a user database on our server, or show your answers to the coach who shared the link with you."]],
  ["4. Where your data goes and transfers outside India",[
    "**Saved on your phone:** Your set-up answers, health answers, and 90-day meal log are stored locally in your browser (localStorage) on your device.",
    "**Sent through our cloud host (Railway, outside India):** None of your answers is sent before you tap **\u201CI agree (18+)\u201D**. After that, your phone sends your set-up and health answers, calculated calorie/protein targets, current meal, time, check-in taps, the 90-day dish summary, and any words you typed. It does so each time a plate or swap is planned (also when you open the app), a typed meal is counted, or a dish is looked up in Rescue. They go over encrypted HTTPS through our server hosted on **Railway Corp.** (cloud servers located outside India, such as in the United States or European Union). Our server holds those answers in memory only long enough to return your plates and **writes no copy of your answers or meal summary to any database or log**.",
    "**Processed by Google Gemini Paid API (outside India):** Our server forwards the meal-planning prompt over encrypted HTTPS to **Google LLC / Google Cloud (Gemini API \u2014 Paid Service)** on servers outside India. Under Google\u2019s Paid-Service Data Processing and Abuse Monitoring terms:",[
    "Google **does not** use paid API requests or replies to train its AI models;",
    "Google retains API requests and replies for **up to 55 days** solely to check for misuse/policy violations and meet legal or regulatory obligations;",
    "Authorized **Google reviewers** may read flagged requests during that 55-day window, after which Google deletes the requests automatically."],
    "Transfers outside India take place with your explicit consent and under processor security commitments aligned with **Rule 7 of the SPDI Rules, 2011** and **Section 16 of the DPDP Act, 2023**."]],
  ["5. How long data is kept",[[
    "**Your phone browser** (set-up answers, health answers, consent mark, and meal log): until you tap **Remove my data**. Meal log items older than **90 days** clear automatically on your phone.",
    "**Next Plate server memory** (set-up/health answers, 90-day meal summary, typed food words): **not stored**. Cleared from memory as soon as the plate reply returns.",
    "**Cloud host (Railway) and server logs** (visitor internet address (IP), a random number from the phone (used to cap daily requests), token/timing stats, short error codes): brief operational log rotation, and up to statutory log-retention periods where required under Indian law.",
    "**Google Gemini (Paid API)** (individual meal-planning prompts and AI replies): **up to 55 days** for misuse and legal checks, then deleted automatically by Google."]]],
  ["6. Your rights and taking back consent (\u201CRemove my data\u201D)",[
    "Under Indian data-protection law (including the SPDI Rules, 2011 and Sections 6, 11, 12, 13, and 14 of the DPDP Act, 2023):",[
    "**Take back consent and clear your phone anytime:** Open **My food \u2192 Remove my data** (or tap **Remove my data from this phone** on an updated consent notice). That immediately deletes your set-up answers, health answers, consent record, and 90-day meal log from your phone browser and stops all future sends.",
    "**What \u201CRemove my data\u201D cannot reach:** Because Next Plate creates no user account and sends no personal ID to Google, clearing your phone cannot pull back unlinked past requests already sitting in Google\u2019s 55-day misuse-check log; those expire and delete automatically at Google within **55 days**.",
    "**See, change, or correct your answers:** Because your answers live on your phone, you can view, edit, or delete them anytime inside **My food**.",
    "**Questions, rights requests, nomination, and complaints:** Write to our Grievance Officer below. We reply and resolve complaints within **30 days**. If a complaint is not resolved satisfactorily after contacting us, you may make a complaint to the **Data Protection Board of India** in accordance with Indian law."]]],
  ["7. Security Practices Statement (Rule 8, SPDI Rules and Section 8(5), DPDP Act)",[
    "We maintain reasonable administrative, technical, and operational security safeguards suited to health-related meal-planning data:",[
    "**No central user database:** We store no server database of client profiles, health conditions, or meal diaries, reducing central breach exposure.",
    "**Encrypted transport:** All network traffic between your phone browser, our cloud host (Railway), and Google\u2019s Gemini API uses encrypted **TLS (HTTPS)**.",
    "**Automated PII scrubbing and log hygiene:** Before calling Google, our server scrubs common phone-number and email formats from typed food boxes, and server error logs record only numeric status and short fault codes\u2014never prompt text or health answers.",
    "**Paid API isolation and key protection:** Production API credentials live in restricted server environment variables with per-day request limits and Google Cloud Paid-Service terms disabling model training on client prompts.",
    "**Incident handling:** If a security breach ever affects our server infrastructure, we act promptly to contain the issue and make notifications required under applicable Indian law (including CERT-In rules and Section 8(6) of the DPDP Act)."]]],
  ["8. Operator and Grievance Officer details",[[
    "**Operator / Data Fiduciary:** {name}","**Postal address:** {address}","**Grievance Officer and privacy contact:** {officer}","**Email:** {email}","**Resolution time:** within **30 days** of receiving your message."]]]];
/* Opens over whatever is on the screen, My food included, and closes back to it: My food's own unsaved answers stay as they are underneath. The phone's Back closes it, as it does every sheet.
   At /privacy it is the whole page, for a person who has no code yet: the app behind it plans and sends nothing, and Close goes on to the app */
var POL=null,ATPOLICY=/\/privacy$/.test(location.pathname)&&consentOwner();
function rich(host,t){String(t).split("**").forEach(function(s,i){if(s)host.appendChild(i%2?el("b",null,s):document.createTextNode(s));});return host;}
function policyFill(t){var o=PARAM.consent.owner;return t.replace(/\{(name|address|officer)\}/g,function(m,k){return o[k].trim();});}
/* a line of the policy. The email is a link that opens the phone's own mail app (Gemini, third check, 1 Jan 2027) */
/* the owner's email as a link that opens a mail to it: here and in the "I agree" words */
function mailLink(e){var a=el("a","policy-mail",e);a.href="mailto:"+encodeURIComponent(e).replace("%40","@");return a;}
function policyText(host,t){var e=PARAM.consent.owner.email.trim();t.split("{email}").forEach(function(s,i){if(i)host.appendChild(mailLink(e));rich(host,policyFill(s));});return host;}
function policyEntry(){if(!POL||POL.hist||ATPOLICY||BACKING)return;try{history.pushState({npSheet:1},"");POL.hist=true;}catch(e){}}
function policyOpen(){if(POL||!consentOwner())return;var sh=el("div","sheet"),c=el("div","sheet-card");sh.id="policy";POL={el:sh,from:document.activeElement,hist:false};
  c.setAttribute("role","dialog");c.setAttribute("aria-modal","true");sheetHead(c,"Privacy Policy","Close",policyClose,"policy");
  POLICY.forEach(function(s){var d=el("div","qs data");if(s[0])d.appendChild(el("h2",null,s[0]));s[1].forEach(function(b){
    if(typeof b==="string"){d.appendChild(policyText(el("p"),b));return;}var u=el("ul","why-list");b.forEach(function(x){u.appendChild(policyText(el("li"),x));});d.appendChild(u);});c.appendChild(d);});
  sh.appendChild(c);sh.addEventListener("click",function(e){if(e.target===sh&&!ATPOLICY)policyClose();});$("sheet").parentNode.insertBefore(sh,$("sheet").nextSibling);
  if(UI.sheet)$("sheet").setAttribute("inert","");else behind(true);policyEntry();
  setTimeout(function(){var d=$("policy-done");if(d)d.focus({preventScroll:true});},30);}
function policyClose(){if(!POL)return;if(ATPOLICY){location.replace("/");return;}var p=POL,f=p.from;POL=null;p.el.parentNode.removeChild(p.el);if(UI.sheet)$("sheet").removeAttribute("inert");else behind(false);
  if(p.hist)try{BACKING=true;history.back();}catch(e){BACKING=false;}
  if(!f||!document.contains(f))f=document.querySelector("#sheet:not([hidden]) .policy-link")||document.querySelector(".policy-link");   /* the words were drawn again under the page */
  if(f)try{f.focus({preventScroll:true});}catch(e){}}
