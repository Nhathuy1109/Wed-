export const DAY_MS = 86400000;
export const vietnamDay = (date = new Date()) => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh', year:'numeric', month:'2-digit', day:'2-digit'}).format(date);
export function validDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === value;
}
export const dayDiff = (a:string,b:string) => Math.round((Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/DAY_MS);
export const addDays = (a:string,n:number) => new Date(Date.parse(a+'T00:00:00Z')+n*DAY_MS).toISOString().slice(0,10);
export type Exam = {id:string; title:string; subjectId:string|null; date:string; time:string; duration:number; location:string; note:string};
export type ExamPlan = {examId:string; chapters:number; minutes:number; startDate:string; completed:number[]};
export function planDays(plan:ExamPlan, examDate:string) {
  const days = Math.min(100, Math.max(1,dayDiff(examDate,plan.startDate)));
  const sessions = Math.min(days,plan.chapters);
  return Array.from({length:sessions},(_,i)=>({date:addDays(plan.startDate,sessions===1?0:Math.floor(i*(days-1)/(sessions-1))),from:Math.floor(i*plan.chapters/sessions)+1,to:Math.floor((i+1)*plan.chapters/sessions),index:i}));
}
export const TASKS = [
  {id:'read',label:'Mở 2 tài liệu khác nhau',target:2,xp:30,coins:15},
  {id:'quiz',label:'Hoàn thành 1 đề thực hành',target:1,xp:50,coins:25},
  {id:'mix',label:'Khám phá 2 môn học',target:2,xp:40,coins:20},
] as const;
export const SHOP = [
  {id:'lantern',name:'Đèn sao',icon:'🏮',price:30,level:1},
  {id:'garden',name:'Vườn hoa',icon:'🌷',price:60,level:2},
  {id:'castle',name:'Lâu đài',icon:'🏰',price:120,level:3},
  {id:'moon',name:'Trăng pha lê',icon:'🌙',price:200,level:5},
] as const;
export const REGIONS = [{name:'Rừng Mầm Tri Thức',level:1,icon:'🌲'},{name:'Thung lũng Hoa',level:2,icon:'🌸'},{name:'Núi Pha Lê',level:3,icon:'⛰️'},{name:'Vương quốc Ánh Trăng',level:5,icon:'🌙'}];
export const levelOf = (xp:number) => 1+Math.floor(Math.max(0,xp)/150);
export const spiritStage = (xp:number) => xp>=600?'Hộ vệ':xp>=150?'Trưởng thành':'Mầm non';
export type Wallet = {xp:number; coins:number; inventory:string[]; equipped:string; companion:string};
export type Learning = {day:string; read:number; quiz:number; mix:number; claimed:string[]; wallet:Wallet; streak:number; attempts:number; accuracy:number|null; recentId:string|null; days:{date:string; count:number}[]};
export function forecastGpa(credits:number,gpa:number,nextCredits:number,nextGpa:number,target:number) {
  if (![credits,gpa,nextCredits,nextGpa,target].every(Number.isFinite)||credits<0||nextCredits<=0||[gpa,nextGpa,target].some(x=>x<0||x>4)) return null;
  return {predicted:(credits*gpa+nextCredits*nextGpa)/(credits+nextCredits),required:(target*(credits+nextCredits)-credits*gpa)/nextCredits};
}
export type AdminOverview={members:number; active:number; docs:number; pending:number; exams:number; quizzes:number; days:{date:string;count:number}[]; top:{name:string;count:number}[]; audit:{action:string;detail:string;createdAt:string}[]};
export type BossQuestion = {text:string;options:string[];correct:number};
export type Boss = {id:string;title:string;subjectId:string|null;questions:{text:string;options:string[]}[];won:boolean;attempted:boolean};
export type Semester = {id:string;label:string;credits:number;gpa:number};
export function gradeBoss(questions:BossQuestion[],answers:number[]) {
  if(questions.length!==answers.length||answers.some(a=>!Number.isInteger(a)||a<0||a>3))return null;
  const score=questions.filter((q,i)=>q.correct===answers[i]).length;
  return {score,total:questions.length,won:score/Math.max(1,questions.length)>=0.8};
}
export function semesterTotals(rows:Semester[]) {
  const credits=rows.reduce((sum,r)=>sum+r.credits,0);
  return {credits,gpa:credits?rows.reduce((sum,r)=>sum+r.credits*r.gpa,0)/credits:null};
}
export function retakeGpa(credits:number,gpa:number,courseCredits:number,oldGrade:number,newGrade:number) {
  if(![credits,gpa,courseCredits,oldGrade,newGrade].every(Number.isFinite)||credits<=0||courseCredits<=0||courseCredits>credits||[gpa,oldGrade,newGrade].some(g=>g<0||g>4))return null;
  const result=(credits*gpa+courseCredits*(newGrade-oldGrade))/credits;
  return result<0||result>4?null:result;
}
