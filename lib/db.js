import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.NEON_DATABASE_URL || 'postgresql://neondb_owner:npg_Bl2zGbH7RNFM@ep-divine-poetry-a1j9wudo-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');

export async function createUser(email, password) {
  try {
    const result = await sql`
      INSERT INTO users (email, password)
      VALUES (${email}, ${password})
      RETURNING id, email;
    `;
    return result[0];
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

export async function getUserByEmail(email) {
  try {
    const result = await sql`
      SELECT id, email, password FROM users
      WHERE email = ${email};
    `;
    return result[0];
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
}

export async function createProfile(userId, profileData) {
  try {
    const result = await sql`
      INSERT INTO profiles (user_id, name, bio, profile_image_url, location, website)
      VALUES (${userId}, ${profileData.name || null}, ${profileData.bio || null}, ${profileData.profile_image_url || null}, ${profileData.location || null}, ${profileData.website || null})
      RETURNING *;
    `;
    return result[0];
  } catch (error) {
    console.error('Error creating profile:', error);
    throw error;
  }
}

export async function getProfile(userId) {
  try {
    const result = await sql`
      SELECT * FROM profiles
      WHERE user_id = ${userId};
    `;
    return result[0];
  } catch (error) {
    console.error('Error fetching profile:', error);
    throw error;
  }
}
