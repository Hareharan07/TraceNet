import { updateProfile, getProfile } from '../../../lib/db';

// GET /api/profile?id=userId
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return Response.json({ success: false, error: 'User ID is required' }, { status: 400 });
    }

    const profile = await getProfile(parseInt(userId));
    
    return Response.json({
      success: true,
      profile: profile || null
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    return Response.json({ success: false, error: 'Failed to fetch profile' }, { status: 500 });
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
