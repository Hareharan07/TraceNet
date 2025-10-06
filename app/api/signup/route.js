import { createUser, createProfile } from '../../../lib/db';

export async function POST(request) {
  const { email, password, name } = await request.json();

  try {
    const user = await createUser(email, password);
    if (name) {
      await createProfile(user.id, { name });
    }
    return Response.json({ success: true, user });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
