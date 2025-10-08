import { updateProfile } from '../../../lib/db';

// PATCH /api/profile  { id, name, bio, location, website }
export async function PATCH(request) {
  try {
    const data = await request.json();
    if (!data.id) return Response.json({ success: false, error: 'Missing id' }, { status: 400 });
    const updated = await updateProfile(Number(data.id), data);
    return Response.json({ success: true, profile: updated });
  } catch (e) {
    return Response.json({ success: false, error: e.message }, { status: 500 });
  }
}
