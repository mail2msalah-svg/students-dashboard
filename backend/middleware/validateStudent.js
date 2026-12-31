
export function validateStudent(req, res, next) {
  const { name, email, department } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof department !== "string" ||
    !department.trim()
  ) {
    return res.status(400).json({
      message: "Name, email and department are required"
    });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email.trim())) {
    return res.status(400).json({
      message: "Please enter a valid email"
    });
  }

  req.validatedStudent = {
    name: name.trim(),
    email: email.trim(),
    department: department.trim()
  };

  next();
}
