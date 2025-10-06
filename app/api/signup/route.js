import { createUser, createProfile } from '../../../lib/db';

export async function POST(request) {
  const { email, password, name } = await request.json();

  console.log('Signup API called with:', { email, name }); // Add logging

  try {
    const user = await createUser(email, password);
    if (name) {
      await createProfile(user.id, { name });
    }
    console.log('User created:', user); // Add logging
    return Response.json({ success: true, user });
  } catch (error) {
    console.error('Signup error:', error); // Add logging
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
