(() => {
  const SCALES = {
    5: { max: 5, grades: { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 } },
    4: { max: 4, grades: { A: 4, B: 3, C: 2, D: 1, F: 0 } },
  };
  // Common Nigerian 5.0 classification; check your school's handbook.
  const DEGREES = [
    [4.5, 'First Class'], [3.5, 'Second Class Upper'], [2.4, 'Second Class Lower'],
    [1.5, 'Third Class'], [1.0, 'Pass'],
  ];

  let scale = 5;
  const $ = (id) => document.getElementById(id);
  const rowsEl = $('rows');

  function gradeOptions(selected = '') {
    const opts = Object.keys(SCALES[scale].grades)
      .map((g) => `<option value="${g}"${g === selected ? ' selected' : ''}>${g} (${SCALES[scale].grades[g]})</option>`);
    return `<option value="">–</option>` + opts.join('');
  }

  function addRow() {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `
      <input type="text" class="name" placeholder="Course code" aria-label="Course name or code">
      <input type="number" class="unit" min="1" max="12" step="1" inputmode="numeric" placeholder="3" aria-label="Credit units">
      <select class="grade" aria-label="Grade">${gradeOptions()}</select>
      <button type="button" class="remove" aria-label="Remove course">×</button>`;
    rowsEl.appendChild(row);
  }

  function readCourses() {
    let units = 0, points = 0;
    rowsEl.querySelectorAll('.row').forEach((row) => {
      const u = parseFloat(row.querySelector('.unit').value);
      const g = row.querySelector('.grade').value;
      if (u > 0 && g) {
        units += u;
        points += u * SCALES[scale].grades[g];
      }
    });
    return { units, points };
  }

  function update() {
    const { units, points } = readCourses();
    const prevInput = $('prevCgpa');
    const pc = parseFloat(prevInput.value);
    const pu = parseFloat($('prevUnits').value);
    const max = SCALES[scale].max;
    let msg = '';
    let prevOk = false;

    prevInput.classList.remove('bad');
    if (!isNaN(pc) && (pc < 0 || pc > max)) {
      msg = `CGPA must be between 0 and ${max.toFixed(1)} on this scale.`;
      prevInput.classList.add('bad');
    } else if (!isNaN(pc) && (isNaN(pu) || pu <= 0)) {
      msg = 'Enter the units you have completed so far.';
    } else if (isNaN(pc) && !isNaN(pu) && pu > 0) {
      msg = 'Enter your current CGPA.';
    } else if (!isNaN(pc) && pu > 0) {
      prevOk = true;
    }
    $('prevMsg').textContent = msg;

    const gpa = units ? points / units : null;
    const totalUnits = units + (prevOk ? pu : 0);
    const totalPoints = points + (prevOk ? pc * pu : 0);
    const cgpa = totalUnits ? totalPoints / totalUnits : null;

    $('gpa').textContent = gpa === null ? '–' : gpa.toFixed(2);
    $('cgpa').textContent = cgpa === null ? '–' : cgpa.toFixed(2);
    $('units').textContent = totalUnits;

    let degree = '';
    if (cgpa !== null && scale === 5) {
      const hit = DEGREES.find(([min]) => cgpa >= min);
      degree = hit ? `Class of degree: ${hit[1]}` : 'Below pass range';
    } else if (cgpa === null) {
      degree = 'Add course units and grades to see your result.';
    }
    $('degree').textContent = degree;
  }

  function setScale(s) {
    scale = s;
    document.querySelectorAll('.seg').forEach((b) => {
      const on = Number(b.dataset.scale) === s;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    rowsEl.querySelectorAll('.grade').forEach((sel) => {
      const keep = SCALES[s].grades[sel.value] !== undefined ? sel.value : '';
      sel.innerHTML = gradeOptions(keep);
    });
    update();
  }

  document.querySelector('.scale').addEventListener('click', (e) => {
    const b = e.target.closest('.seg');
    if (b) setScale(Number(b.dataset.scale));
  });
  $('addRow').addEventListener('click', () => { addRow(); rowsEl.lastChild.querySelector('.name').focus(); });
  rowsEl.addEventListener('input', update);
  rowsEl.addEventListener('click', (e) => {
    if (!e.target.classList.contains('remove')) return;
    e.target.closest('.row').remove();
    if (!rowsEl.children.length) addRow();
    update();
  });
  $('prevCgpa').addEventListener('input', update);
  $('prevUnits').addEventListener('input', update);
  $('reset').addEventListener('click', () => {
    rowsEl.innerHTML = '';
    for (let i = 0; i < 5; i++) addRow();
    $('prevCgpa').value = '';
    $('prevUnits').value = '';
    update();
  });

  for (let i = 0; i < 5; i++) addRow();
  update();
})();