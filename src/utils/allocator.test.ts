import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_FACULTY, INITIAL_STUDENTS } from '../data/cohortData';
import {
  computeKPIs,
  mergePersonalProfilesIntoCohort,
  normalizeWeights,
  parseKeywordList,
  runWeightedAllocation,
} from './allocator';

test('normalizeWeights sums to 100 and falls back cleanly on zero', () => {
  assert.deepEqual(normalizeWeights({ interest: 45, preference: 35, balance: 20 }), {
    pInt: 45,
    pPref: 35,
    pBal: 20,
  });
  assert.deepEqual(normalizeWeights({ interest: 0, preference: 0, balance: 0 }), {
    pInt: 45,
    pPref: 35,
    pBal: 20,
  });
});

test('parseKeywordList extracts bounded lowercase unique tokens', () => {
  const tokens = parseKeywordList('NLP, LLM, nlp, transformers, RAG');
  assert.deepEqual(tokens, ['nlp', 'llm', 'transformers', 'rag']);
  const fallback = parseKeywordList('   ', 'Quantum Computing');
  assert.deepEqual(fallback, ['quantum', 'computing']);
});

test('runWeightedAllocation achieves 100% placement with zero-overflow faculty capacities for 140 students', () => {
  const result = runWeightedAllocation(INITIAL_STUDENTS, INITIAL_FACULTY, {
    interest: 45,
    preference: 35,
    balance: 20,
  });
  const kpis = computeKPIs(result.allocations, INITIAL_FACULTY);
  assert.equal(kpis.totalStudents, 140);
  assert.equal(kpis.overLimitCount, 0);
  assert.equal(kpis.flaggedCount, 0);
  assert.equal(kpis.placedCount, 140);
  assert.equal(kpis.allocationRate, '100.0');
});

test('mergePersonalProfilesIntoCohort integrates custom student and faculty profiles cleanly', () => {
  const merged = mergePersonalProfilesIntoCohort(
    INITIAL_STUDENTS,
    INITIAL_FACULTY,
    [
      {
        uid: 'stu_user_1',
        name: 'Kiran Deshpande',
        cgpa: 9.6,
        domainGroup: 'NLP & LLMs',
        interests: 'LLM Alignment, RAG',
        interestKeywords: ['llm', 'alignment', 'rag'],
        choices: ['Dr. Meera Nair', 'Prof. Siddharth Menon', 'Dr. Kavita Deshpande'],
      },
    ],
    [
      {
        uid: 'fac_user_1',
        name: 'Dr. Elena Rostova',
        domainGroup: 'Quantum Computing',
        expertise: 'Quantum Algorithms, Qiskit, Error Correction',
        keywords: ['quantum', 'qiskit', 'error correction'],
        maxCapacity: 5,
      },
    ]
  );

  assert.equal(merged.students.length, 141);
  assert.equal(merged.faculty.length, 23);

  const studentId = merged.studentIdByUid.get('stu_user_1');
  assert.ok(typeof studentId === 'number');

  const run = runWeightedAllocation(merged.students, merged.faculty, {
    interest: 45,
    preference: 35,
    balance: 20,
  });
  const kpis = computeKPIs(run.allocations, merged.faculty);
  assert.equal(kpis.overLimitCount, 0);

  const placedStudent = run.allocations.find((a) => a.id === studentId);
  assert.ok(placedStudent);
  assert.equal(placedStudent.student, 'Kiran Deshpande');
  assert.notEqual(placedStudent.status, 'weak');

  const customFacultyAdvisees = run.allocations.filter(
    (a) => a.assignedGuideName === 'Dr. Elena Rostova'
  );
  assert.ok(customFacultyAdvisees.length <= 5);
});

test('runWeightedAllocation places overflow students via related-domain spillover when primary domain is full', () => {
  const merged = mergePersonalProfilesIntoCohort(
    INITIAL_STUDENTS,
    INITIAL_FACULTY,
    [
      {
        uid: 'extra_quantum',
        name: 'Nikhil Quantum',
        cgpa: 7.0,
        domainGroup: 'Quantum Computing',
        interests: 'Quantum Optimization, Qiskit',
        interestKeywords: ['quantum', 'qiskit', 'optimization'],
        choices: ['Dr. K. Verma', 'Dr. Abhinav Tiwari', 'Dr. S. Chatterjee'],
      },
    ],
    []
  );

  const run = runWeightedAllocation(merged.students, merged.faculty, {
    interest: 45,
    preference: 35,
    balance: 20,
  });
  const kpis = computeKPIs(run.allocations, merged.faculty);
  assert.equal(kpis.totalStudents, 141);
  assert.equal(kpis.placedCount, 141);
  assert.equal(kpis.overLimitCount, 0);
});
