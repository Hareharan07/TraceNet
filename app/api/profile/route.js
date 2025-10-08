import { getUserAndProfile, updateProfile } from '../../../lib/db';

// GET /api/profile?id=1
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return Response.json({ success: false, error: 'Missing id' }, { status: 400 });
    const user = await getUserAndProfile(Number(id));
    if (!user) return Response.json({ success: false, error: 'Not found' }, { status: 404 });
    return Response.json({ success: true, user });
  } catch (e) {
    return Response.json({ success: false, error: e.message }, { status: 500 });
  }
}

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
