import { NextResponse } from 'next/server';

export async function GET() {
  const diagnostics = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    checks: {
      database: {
        configured: !!process.env.DATABASE_URL,
        status: process.env.DATABASE_URL ? 'URL set' : 'Missing DATABASE_URL'
      },
      googleAI: {
        configured: !!process.env.GOOGLE_AI_API_KEY,
        status: process.env.GOOGLE_AI_API_KEY ? 'API key set' : 'Missing GOOGLE_AI_API_KEY',
        keyPreview: process.env.GOOGLE_AI_API_KEY 
          ? `${process.env.GOOGLE_AI_API_KEY.substring(0, 10)}...` 
          : 'Not set'
      }
    },
    recommendations: []
  };

  // Add recommendations based on configuration
  if (!diagnostics.checks.database.configured) {
    diagnostics.recommendations.push({
      priority: 'HIGH',
      issue: 'Database not configured',
      solution: 'Set DATABASE_URL in your .env.local file with your Neon database connection string'
    });
  }

  if (!diagnostics.checks.googleAI.configured) {
    diagnostics.recommendations.push({
      priority: 'HIGH',
      issue: 'Google AI not configured',
      solution: 'Set GOOGLE_AI_API_KEY in your .env.local file with your API key'
    });
  }

  const allConfigured = diagnostics.checks.database.configured && 
                        diagnostics.checks.googleAI.configured;

  return NextResponse.json({
    status: allConfigured ? 'ready' : 'incomplete',
    message: allConfigured 
      ? '✅ All services are configured and ready to use' 
      : '⚠️ Some services need configuration. Check recommendations below.',
    ...diagnostics
  }, {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    }
  });
}
