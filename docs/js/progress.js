'use strict';

// Only accept fields that StructLab v1 writes. Question and lesson IDs must
// resolve against the loaded catalog, including when importing older backups.
function readProgress(input) {
  function requireValid(value) {
    if (!value) throw new Error('Invalid StructLab backup');
  }
  function dict(value, check, catalog = questions) {
    requireValid(value && typeof value === 'object' && !Array.isArray(value));
    return Object.fromEntries(
      Object.entries(value).map(([id, v]) => {
        requireValid(Object.hasOwn(catalog, id));
        return [id, check(v, id)];
      })
    );
  }
  function boolean(value) {
    requireValid(typeof value === 'boolean');
    return value;
  }
  function session(raw, complete) {
    requireValid(raw && typeof raw.id === 'string' && /^\d+$/.test(raw.id));
    requireValid(typeof raw.label === 'string' && Array.isArray(raw.ids));
    requireValid(raw.ids.every((id) => typeof id === 'string' && Object.hasOwn(questions, id)));
    requireValid(
      raw.ids.length === new Set(raw.ids).size && Number.isInteger(raw.index) && raw.ids[raw.index]
    );
    const subset = Object.fromEntries(raw.ids.map((id) => [id, questions[id]]));
    const s = {
      id: raw.id,
      label: raw.label,
      exam: boolean(raw.exam),
      index: raw.index,
      ids: raw.ids,
    };
    s.answers = dict(
      raw.answers,
      (answer, id) => {
        let q = questions[id];
        if (q.type === 'choice')
          requireValid(Number.isInteger(answer) && answer >= 0 && answer < q.opts.length);
        else if (q.type === 'judge') boolean(answer);
        else requireValid(typeof answer === 'string');
        return answer;
      },
      subset
    );
    s.flags = dict(raw.flags, boolean, subset);
    s.results = dict(
      raw.results,
      (score, id) => {
        const q = questions[id];
        requireValid(
          score === 0 ||
            score === 1 ||
            (q.type === 'code' &&
              (score === null ||
                (Number.isFinite(score) &&
                  score > 0 &&
                  score < 1 &&
                  Number.isInteger(score * q.checks.length))))
        );
        return score;
      },
      subset
    );
    s.ratings = dict(
      raw.ratings ?? {},
      (marks, id) => {
        const q = questions[id];
        requireValid(
          q.type === 'code' &&
            Array.isArray(marks) &&
            new Set(marks).size === marks.length &&
            marks.every((n) => Number.isInteger(n) && n >= 0 && n < q.checks.length)
        );
        return marks;
      },
      subset
    );
    if (s.exam) {
      requireValid(
        Number.isSafeInteger(raw.end) && raw.end > 0 && [60, 90, 120].includes(raw.minutes)
      );
      s.minutes = raw.minutes;
      s.end = raw.end;
      if (!complete) requireValid(!Object.keys(s.results).length);
    }
    if (complete) {
      requireValid(typeof raw.date === 'string' && s.ids.every((id) => Object.hasOwn(s.results, id)));
      s.date = raw.date;
      s.count = s.ids.length;
      calc(s);
    }
    return s;
  }
  requireValid(input && typeof input.last === 'string' && Object.hasOwn(lessons, input.last));
  requireValid([5, 7].includes(input.scope) && Array.isArray(input.attempts));
  const data = {
    last: input.last,
    scope: input.scope,
    dark: boolean(input.dark),
    done: dict(input.done, boolean, lessons),
    stars: dict(input.stars, boolean),
    stats: dict(input.stats, (v) => {
      requireValid(
        Number.isSafeInteger(v.n) && Number.isSafeInteger(v.ok) && v.ok >= 0 && v.n >= v.ok
      );
      return { n: v.n, ok: v.ok, wrong: boolean(v.wrong) };
    }),
    attempts: input.attempts.map((a) => session(a, true)),
  };
  if (input.drill) {
    data.drill = session(input.drill, false);
    requireValid(!data.drill.exam);
  }
  if (input.exam) {
    data.exam = session(input.exam, false);
    requireValid(data.exam.exam);
  }
  return data;
}
