'use strict';
// Planning estimates, not measured runtimes. Activities overlap the full-time budget.
const LAB_TIME_RANGES=['30–60 min','45–75 min','45–90 min','45–90 min','30–60 min','30–60 min','45–90 min','1–2 h','1–2 h','45–90 min','2–4 h','1–2 h','45–90 min','1–2 h','30–60 min','1–2 h','1–2 h','1–2 h','1–2 h','1–2 h','1–2 h','2–4 h','1–2 h','45–90 min','1–2 h','1–2 h','2–4 h','1–2 h','6–12 h'];
const SETUP_TIME_RANGES=['30–60 min','30–60 min','30–90 min','45–90 min','1–3 h','1–3 h'];
const MEDIA_STUDY_RANGES=['1–2 h','30–60 min','1–2 h','30–60 min','30–60 min','30–60 min','30–60 min','30–60 min','30–60 min','1–2 h','1–2 h','30–60 min'];
const SCENARIO_TIME_RANGES=['10–20 min','10–20 min','10–20 min','15–25 min','15–25 min','15–25 min','15–25 min','15–25 min','15–25 min','15–25 min','15–25 min','20–30 min','15–25 min','15–25 min','20–30 min'];
const readingMinutes=ids=>ids.reduce((n,id)=>n+lessonById(id).mins,0);
function durationLabel(minutes){const h=Math.floor(minutes/60),m=minutes%60;return h?h+'h'+(m?' '+m+'m':''):m+' min'}
const courseWeeks=code=>FULLTIME_WEEKS.filter(w=>w.course===code);
const itemKind=l=>l.practiceOnly?'practice drill':l.module?'evidence card':'animated lesson';
const KIND_COUNTS={animated:LESSONS.filter(l=>!l.module&&!l.practiceOnly).length,cards:LESSONS.filter(l=>l.module&&!l.practiceOnly).length,drills:LESSONS.filter(l=>l.practiceOnly).length};
const guidedWeekHours=code=>code==='SA701'?[6,10]:[3,6];
function courseHours(code){const lessonH=readingMinutes(courseOf(code).ids)/60,[lo,hi]=guidedWeekHours(code),w=courseWeeks(code).length;
 return {lessonH:Math.round(lessonH*10)/10,totalLo:Math.round(lessonH+w*lo),totalHi:Math.round(lessonH+w*hi),weeks:w};}
const courseHoursLabel=code=>{const h=courseHours(code);return h.lessonH+'h of lessons, cards and drills + guided labs \u2248 '+h.totalLo+'\u2013'+h.totalHi+'h total';};
const courseAssessmentTime=c=>c.code==='SA701'?'Included in the capstone weeks':Math.min(12,c.ids.length)<=6?'10–20 min':'20–30 min';


// Item time plus the same practical work budget used in course and program totals.
function weeklyBudget(w){const item=readingMinutes(w.ids),[lo,hi]=guidedWeekHours(w.course);return {item,lo:lo*60,hi:hi*60,totalLo:item+lo*60,totalHi:item+hi*60}}
const programBudget=()=>FULLTIME_WEEKS.reduce((sum,w)=>{const b=weeklyBudget(w);return {lo:sum.lo+b.totalLo,hi:sum.hi+b.totalHi}},{lo:0,hi:0});
