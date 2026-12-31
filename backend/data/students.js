
export let students = [
  {
    id: 1,
    name: "Anu",
    email: "anu@gmail.com",
    department: "CSE"
  },
  {
    id: 2,
    name: "Bala",
    email: "bala@gmail.com",
    department: "IT"
  },
  {
    id: 3,
    name: "Ravi",
    email: "ravi@gmail.com",
    department: "ECE"
  }
];

export function addStudent(student) {
  const newStudent = {
    id: students.length
      ? Math.max(...students.map(s => s.id)) + 1
      : 1,
    ...student
  };

  students.push(newStudent);
  return newStudent;
}
