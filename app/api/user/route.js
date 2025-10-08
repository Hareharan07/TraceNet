import { getUserAndProfile } from '../../../lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return Response.json({ success: false, error: 'Missing id' }, { status: 400 });
    const user = await getUserAndProfile(Number(id));
    if (!user) return Response.json({ success: false, error: 'Not found' }, { status: 404 });
    return Response.json({ success: true, user });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
