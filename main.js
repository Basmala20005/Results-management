class Student {
  #name;
  #grades;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grades = [grade1, grade2, grade3];
    this.attendance = attendance;
  }

  set name(value) {
    if (!value || value.trim() === "") {
      throw new Error("من فضلك أدخل اسم الطالب");
    }
    this.#name = value.trim();
  }

  get name() {
    return this.#name;
  }

  set grades(values) {
    const checkedGrades = [];

    for (let i = 0; i < values.length; i++) {
      const val = values[i];

      if (val === "" || val === null || val === undefined || String(val).trim() === "") {
        throw new Error(`درجة المادة رقم ${i + 1} لا يمكن أن تكون فارغة`);
      }

      const num = Number(val);
      if (isNaN(num) || num < 0 || num > 100) {
        throw new Error(`درجة المادة رقم ${i + 1} يجب أن تكون بين 0 و 100`);
      }

      checkedGrades.push(num);
    }

    this.#grades = checkedGrades;
  }

  get grades() {
    return this.#grades;
  }

  set attendance(value) {
    if (value === "" || value === null || value === undefined || String(value).trim() === "") {
      throw new Error("نسبة الحضور لا يمكن أن تكون فارغة");
    }

    const num = Number(value);
    if (isNaN(num) || num < 0 || num > 100) {
      throw new Error("نسبة الحضور يجب أن تكون بين 0 و 100");
    }

    this.#attendance = num;
  }

  get attendance() {
    return this.#attendance;
  }

  getAverage() {
    const sum = this.#grades[0] + this.#grades[1] + this.#grades[2];
    return sum / 3;
  }
}

const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

function displayStudents() {
  if (studentsList.length === 0) {
    studentsBox.innerHTML = `<p class="text-muted mb-0">لا يوجد طلاب مضافين حتى الآن.</p>`;
    return;
  }

  let html = "";
  studentsList.forEach((student, index) => {
    const avg = student.getAverage().toFixed(2);
    html += `
      <div class="student-row d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div>
          <strong>${index + 1}. ${student.name}</strong>
          <div class="text-muted small">
            الدرجات: ${student.grades[0]} / ${student.grades[1]} / ${student.grades[2]} — الحضور: ${student.attendance}%
          </div>
        </div>
        <span class="badge bg-primary">المتوسط: ${avg}</span>
      </div>
    `;
  });

  studentsBox.innerHTML = html;
}

addBtn.onclick = function () {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");

  try {
    const newStudent = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(newStudent);
    displayStudents();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    nameInput.focus();
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.classList.remove("d-none");
  }
};

mercyBtn.onclick = function () {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");

  if (studentsList.length === 0) {
    reportBox.innerHTML = `<p class="text-muted mb-0">أضف طلاباً أولاً قبل تفعيل لجنة الرأفة.</p>`;
    return;
  }

  const strugglingStudents = studentsList.filter((student) => {
    const avg = student.getAverage();
    return avg >= 40 && avg <= 49;
  });

  if (strugglingStudents.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-secondary mb-0">
        لا يوجد طلاب متعثرون مستحقون للرأفة حالياً (المتوسط بين 40 و 49).
      </div>
    `;
    return;
  }

  const updatedStudents = strugglingStudents.map((student) => {
    const oldAvg = student.getAverage();
    return {
      name: student.name,
      oldAvg: oldAvg,
      newAvg: oldAvg + 5,
    };
  });

  const totalAfterMercy = updatedStudents.reduce((sum, item) => sum + item.newAvg, 0);
  const generalAvg = totalAfterMercy / updatedStudents.length;

  const studentsItems = updatedStudents
    .map(
      (item) => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
          <span>${item.name}</span>
          <span class="small text-success fw-semibold">
            قبل: ${item.oldAvg.toFixed(2)} | بعد: ${item.newAvg.toFixed(2)}
          </span>
        </li>
      `
    )
    .join("");

  reportBox.innerHTML = `
    <div class="mercy-box p-3 rounded">
      <p class="mb-2"><strong>عدد الطلاب المتعثرين:</strong> ${updatedStudents.length}</p>
      <p class="mb-3">
        <strong>المتوسط العام بعد التعديل:</strong>
        <span class="text-success fw-bold">${generalAvg.toFixed(2)}</span>
      </p>
      <p class="mb-2 fw-bold">أسماء الطلاب:</p>
      <ul class="list-group">
        ${studentsItems}
      </ul>
    </div>
  `;
};
