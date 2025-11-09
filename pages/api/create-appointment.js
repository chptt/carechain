import { withRateLimiter } from '../../lib/rateLimiterAndReporter';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  // Simulated appointment creation for demo purposes
  return res.status(200).json({ message: 'Appointment created (demo)' });
}

export default withRateLimiter(handler, '/create-appointment');