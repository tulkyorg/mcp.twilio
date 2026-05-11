import { z } from 'zod';
import { VERIFY_BASE_URL, config } from '../config.js';
import { twilioPost } from '../twilio/client.js';
import type { TwilioVerificationCheck } from '../twilio/types.js';
import type { ToolDefinition } from './types.js';

const Input = z.object({
  to: z.string().startsWith('+'),
  code: z.string().min(4).max(10),
});

export const verifyOtp: ToolDefinition = {
  schema: {
    name: 'verify_otp',
    description: 'Check an OTP code submitted by a user. Returns valid=true if correct. Requires TWILIO_VERIFY_SERVICE_SID.',
    inputSchema: {
      type: 'object',
      properties: {
        to: { type: 'string', description: 'Phone number the OTP was sent to (E.164)' },
        code: { type: 'string', description: 'OTP code entered by the user' },
      },
      required: ['to', 'code'],
    },
  },

  async handle(args) {
    if (!config.TWILIO_VERIFY_SERVICE_SID) {
      throw new Error('TWILIO_VERIFY_SERVICE_SID is not configured');
    }
    const { to, code } = Input.parse(args);
    const result = await twilioPost<TwilioVerificationCheck>(
      `${VERIFY_BASE_URL}/Services/${config.TWILIO_VERIFY_SERVICE_SID}/VerificationCheck`,
      { To: to, Code: code },
    );
    return {
      valid: result.valid,
      status: result.status,
      to: result.to,
      channel: result.channel,
    };
  },
};
