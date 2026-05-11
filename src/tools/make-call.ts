import { z } from 'zod';
import { TWILIO_BASE_URL, config } from '../config.js';
import { twilioPost } from '../twilio/client.js';
import type { TwilioCall } from '../twilio/types.js';
import type { ToolDefinition } from './types.js';

const Input = z.object({
  to: z.string().startsWith('+'),
  // Either a TwiML URL or a plain message to say (uses Twilio's <Say> TwiML)
  twiml_url: z.string().url().optional(),
  say: z.string().optional(),
  from: z.string().startsWith('+').optional(),
}).refine((d) => d.twiml_url ?? d.say, {
  message: 'Either twiml_url or say is required',
});

export const makeCall: ToolDefinition = {
  schema: {
    name: 'make_call',
    description: 'Initiates an outbound voice call. Provide either a TwiML URL or a text message to say.',
    inputSchema: {
      type: 'object',
      properties: {
        to: { type: 'string', description: 'Recipient phone in E.164 format' },
        twiml_url: { type: 'string', description: 'URL returning TwiML instructions for the call' },
        say: { type: 'string', description: 'Text to say when call connects (uses Twilio <Say>)' },
        from: { type: 'string', description: 'Caller ID in E.164 format. Defaults to TWILIO_FROM_NUMBER.' },
      },
      required: ['to'],
    },
  },

  async handle(args) {
    const input = Input.parse(args);
    const body: Record<string, string> = {
      To: input.to,
      From: input.from ?? config.TWILIO_FROM_NUMBER,
    };

    if (input.twiml_url) {
      body['Url'] = input.twiml_url;
    } else if (input.say) {
      body['Twiml'] = `<Response><Say language="es-MX">${input.say}</Say></Response>`;
    }

    const call = await twilioPost<TwilioCall>(`${TWILIO_BASE_URL}/Calls.json`, body);
    return {
      sid: call.sid,
      status: call.status,
      to: call.to,
      from: call.from,
      direction: call.direction,
      date_created: call.date_created,
    };
  },
};
