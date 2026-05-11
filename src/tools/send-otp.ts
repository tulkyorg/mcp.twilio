import { z } from 'zod';
import { VERIFY_BASE_URL, config } from '../config.js';
import { twilioPost } from '../twilio/client.js';
import type { TwilioVerification } from '../twilio/types.js';
import type { ToolDefinition } from './types.js';

const Input = z.object({
  to: z.string().startsWith('+'),
  channel: z.enum(['sms', 'whatsapp', 'call']).default('sms'),
});

export const sendOtp: ToolDefinition = {
  schema: {
    name: 'send_otp',
    description: 'Send a one-time password (OTP) via SMS, WhatsApp, or voice call using Twilio Verify. Requires TWILIO_VERIFY_SERVICE_SID.',
    inputSchema: {
      type: 'object',
      properties: {
        to: { type: 'string', description: 'Phone number in E.164 format' },
        channel: {
          type: 'string',
          enum: ['sms', 'whatsapp', 'call'],
          description: 'Delivery channel (default: sms)',
        },
      },
      required: ['to'],
    },
  },

  async handle(args) {
    if (!config.TWILIO_VERIFY_SERVICE_SID) {
      throw new Error('TWILIO_VERIFY_SERVICE_SID is not configured');
    }
    const { to, channel } = Input.parse(args);
    const result = await twilioPost<TwilioVerification>(
      `${VERIFY_BASE_URL}/Services/${config.TWILIO_VERIFY_SERVICE_SID}/Verifications`,
      { To: to, Channel: channel },
    );
    return {
      sid: result.sid,
      status: result.status,
      to: result.to,
      channel: result.channel,
    };
  },
};
