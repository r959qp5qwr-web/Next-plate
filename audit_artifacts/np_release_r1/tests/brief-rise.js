const {CORE,J,BASE,ctx,file}=require('./lib');
const F={kcal:x=>4*x.protein+4*x.carbs+9*x.fats};
const P=[
["1 All starch: 300 g white rice only",{protein:8,carbs:84,fats:1,fiber:1}],
["2 Rice, thin dal, little veg",{protein:14,carbs:88,fats:6,fiber:6}],
["3 Poha",{protein:8,carbs:62,fats:9,fiber:4}],
["4 Three rotis, aloo sabzi",{protein:14,carbs:80,fats:12,fiber:12}],
["5 Two rotis, dal, sabzi",{protein:20,carbs:62,fats:12,fiber:13}],
["6 Rice, rajma, salad",{protein:20,carbs:65,fats:9,fiber:15}],
["7 One roti, dal, sabzi, curd",{protein:22,carbs:45,fats:12,fiber:11}],
["8 Besan chilla, curd, salad",{protein:24,carbs:36,fats:12,fiber:10}],
["9 One roti, paneer, big salad",{protein:30,carbs:30,fats:22,fiber:10}],
["10 Moong sprouts, tofu, vegetables",{protein:34,carbs:28,fats:12,fiber:14}],
["11 Egg bhurji, greens, no grain",{protein:28,carbs:12,fats:20,fiber:6}],
["12 Grilled fish or chicken, vegetables",{protein:42,carbs:14,fats:12,fiber:9}]];
console.log('plate | P C F Fi | idx band | veg | walk | lemon | all3');
P.forEach(([n,x])=>{const r=h=>CORE.riseOf(x,h);const a=r({}),v=r({veg:1}),w=r({walk:1}),l=r({lemon:1}),t=r({veg:1,walk:1,lemon:1});console.log(n,'|',x.protein,x.carbs,x.fats,x.fiber,'|',a.idx,a.band,'|',v.idx,v.band,'|',w.idx,w.band,'|',l.idx,l.band,'|',t.idx,t.band,'| tp',a.tp)});
// monotonic sweep
let bad={carbs:0,protein:0,fiber:0,fats:0},n=0;const avail=(x)=>x;
const raw=x=>{const a=Math.max(0,x.carbs-x.fiber);return a*1.35/(1+x.protein*.02+x.fiber*.035+x.fats*.012)};
for(let c=0;c<=160;c+=8)for(let p=0;p<=60;p+=6)for(let f=0;f<=40;f+=5)for(let b=0;b<=24;b+=3){const x={carbs:c,protein:p,fats:f,fiber:b},i=CORE.riseOf(x).idx;n++;
 if(CORE.riseOf({...x,carbs:c+8}).idx<i)bad.carbs++;if(CORE.riseOf({...x,protein:p+6}).idx>i)bad.protein++;if(CORE.riseOf({...x,fiber:b+3}).idx>i)bad.fiber++;if(CORE.riseOf({...x,fats:f+5}).idx>i)bad.fats++;}
console.log('sweep',n,JSON.stringify(bad));
// same-calorie swap from starch to protein
for(let k=0;k<=8;k++){const x={carbs:100-10*k,protein:8+10*k,fats:8,fiber:3+k};const r=CORE.riseOf(x);console.log('swap',k,JSON.stringify(x),r.idx,r.band)}
// cap: what is hidden above
[[120,10,5,4],[150,10,5,4],[200,10,5,4]].forEach(([c,p,f,b])=>{const r=CORE.riseOf({carbs:c,protein:p,fats:f,fiber:b});console.log('big',c,r.idx,r.band)});
console.log('fit',[[600,20],[500,20],[720,20],[600,10],[900,20],[1200,40]].map(([k,p])=>k+'/'+p+':'+CORE.fitOf({kcal:k,protein:p},{kcal:600,protein:20})).join('  '));
