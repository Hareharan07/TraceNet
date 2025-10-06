import { getUserByEmail } from '../../../lib/db';

export async function POST(request) {
  const { email, password } = await request.json();

  try {
    const user = await getUserByEmail(email);
    if (user && user.password === password) {
      return Response.json({ success: true, user: { id: user.id, email: user.email } });
    } else {
      return Response.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
    }
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
