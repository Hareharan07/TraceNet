import { neon } from '@neondatabase/serverless';
import pg from 'pg';

// Use different clients based on environment
const isLocal = process.env.NODE_ENV === 'development' && process.env.DATABASE_URL && !process.env.NEON_DATABASE_URL;

let sql;

if (isLocal) {
  // Local PostgreSQL connection
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  });
  
  // Create a sql template function compatible with Neon's API
  sql = async (strings, ...values) => {
    // Build the query string by interleaving strings and placeholders
    let query = strings[0];
    for (let i = 0; i < values.length; i++) {
      query += `$${i + 1}` + strings[i + 1];
    }
    
    const client = await pool.connect();
    try {
      const result = await client.query(query, values);
      return result.rows;
    } finally {
      client.release();
    }
  };
} else {
  // Neon database connection
  const databaseUrl = process.env.NEON_DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('NEON_DATABASE_URL must be set for production');
  }
  sql = neon(databaseUrl);
}

if (!sql) {
  throw new Error('DATABASE_URL or NEON_DATABASE_URL must be set');
}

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

export async function getUserAndProfile(userId) {
  try {
    const result = await sql`
      SELECT u.id, u.email, u.created_at, p.name, p.bio, p.profile_image_url, p.location, p.website, p.updated_at
      FROM users u
      LEFT JOIN profiles p ON p.user_id = u.id
      WHERE u.id = ${userId};
    `;
    return result[0];
  } catch (error) {
    console.error('Error fetching user and profile:', error);
    throw error;
  }
}

export async function updateProfile(userId, data) {
  try {
    // Check if profile exists
    const existing = await sql`SELECT id FROM profiles WHERE user_id = ${userId};`;
    if (existing && existing.length) {
      const result = await sql`
        UPDATE profiles
        SET name = ${data.name || null},
            bio = ${data.bio || null},
            profile_image_url = ${data.profile_image_url || null},
            location = ${data.location || null},
            website = ${data.website || null},
            updated_at = NOW()
        WHERE user_id = ${userId}
        RETURNING *;
      `;
      return result[0];
    } else {
      const result = await sql`
        INSERT INTO profiles (user_id, name, bio, profile_image_url, location, website)
        VALUES (${userId}, ${data.name || null}, ${data.bio || null}, ${data.profile_image_url || null}, ${data.location || null}, ${data.website || null})
        RETURNING *;
      `;
      return result[0];
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
}
