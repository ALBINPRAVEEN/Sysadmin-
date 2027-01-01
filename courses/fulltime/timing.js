'use strict';
// Planning estimates, not measured runtimes. Activities overlap the full-time budget.
const LAB_TIME_RANGES=['30–60 min','45–75 min','45–90 min','45–90 min','30–60 min','30–60 min','45–90 min','1–2 h','1–2 h','45–90 min','2–4 h','1–2 h','45–90 min','1–2 h','30–60 min','1–2 h','1–2 h','1–2 h','1–2 h','1–2 h','1–2 h','2–4 h','1–2 h','45–90 min','1–2 h','1–2 h','2–4 h','1–2 h','6–12 h'];
const SETUP_TIME_RANGES=['30–60 min','30–60 min','30–90 min','45–90 min','1–3 h','1–3 h'];
const MEDIA_STUDY_RANGES=['1–2 h','30–60 min','1–2 h','30–60 min','30–60 min','30–60 min','30–60 min','30–60 min','30–60 min','1–2 h','1–2 h','30–60 min'];
const SCENARIO_TIME_RANGES=['10–20 min','10–20 min','10–20 min','15–25 min','15–25 min','15–25 min','15–25 min','15–25 min','15–25 min','15–25 min','15–25 min','20–30 min','15–25 min','15–25 min','20–30 min'];
const readingMinutes=ids=>ids.reduce((n,id)=>n+lessonById(id).mins,0);
function durationLabel(minutes){const h=Math.floor(minutes/60),m=minutes%60;return h?h+'h'+(m?' '+m+'m':''):m+' min'}
const courseWeeks=code=>FULLTIME_WEEKS.filter(w=>w.course===code);
const coursePlanHours=code=>courseWeeks(code).length*35;
const courseAssessmentTime=c=>c.code==='SA701'?'Included in the capstone weeks':Math.min(12,c.ids.length)<=6?'10–20 min':'20–30 min';
