// Question bank helpers — supports Firestore when configured, falls back to seed data.

import { SEED_QUESTIONS } from './seedQuestions';
import { getAdmin } from './firebase-admin';
import { v4 as uuid } from 'uuid';

const EXAM_QUESTION_COUNT = {
  upsc: 100, neet: 180, jee: 90, jkpsc: 100, jkssb: 100, banking: 100, ssc: 100,
};

export function getCountForExam(examType) {
  return EXAM_QUESTION_COUNT[String(examType || '').toLowerCase()] || 100;
}

export async function getQuestionsForExam(examType, limit) {
  const exam = String(examType || '').toLowerCase();
  const want = limit || getCountForExam(exam);

  // Try Firestore first
  try {
    const { db, enabled } = await getAdmin();
    if (enabled && db) {
      const snap = await db.collection('questions').where('examType', '==', exam).limit(want).get();
      const rows = snap.docs.map(d => d.data());
      if (rows.length >= 5) return padQuestions(rows, want, exam);
    }
  } catch (e) { console.error('[questions] firestore fetch failed:', e?.message); }

  // Fallback to seed
  const base = SEED_QUESTIONS.filter(q => q.examType === exam);
  return padQuestions(base.length ? base : SEED_QUESTIONS.slice(0, 20), want, exam);
}

// Repeats and randomises the base pool to reach the desired length.
function padQuestions(base, want, examType) {
  const out = [];
  let i = 0;
  while (out.length < want) {
    const src = base[i % base.length];
    out.push({ ...src, id: src.id || uuid(), _seq: out.length + 1, examType: src.examType || examType });
    i++;
  }
  return out;
}
