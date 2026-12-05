// TEMPORARY fake login. Later we replace this with a real call to the Express server.
const DEMO_USERS = [
  { _id: '1', name: 'Demo Student', email: 'student@clubhive.com', password: 'student123', role: 'student' },
  { _id: '2', name: 'Demo Coordinator', email: 'coordinator@clubhive.com', password: 'coord123', role: 'coordinator' },
  { _id: '3', name: 'Demo Faculty', email: 'faculty@clubhive.com', password: 'faculty123', role: 'faculty' },
]

export async function loginUser(email, password) {
  // Pretend the server takes half a second to answer
  await new Promise((resolve) => setTimeout(resolve, 500))

  const user = DEMO_USERS.find((u) => u.email === email && u.password === password)
  if (!user) {
    throw new Error('Invalid email or password')
  }

  // Never send the password back
  return { _id: user._id, name: user.name, email: user.email, role: user.role }
}