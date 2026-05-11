import { TWILIO_BASE_URL } from '../config.js';
import { twilioGet } from '../twilio/client.js';
import type { TwilioBalance } from '../twilio/types.js';
import type { ToolDefinition } from './types.js';

export const getBalance: ToolDefinition = {
  schema: {
    name: 'get_balance',
    description: 'Returns the current Twilio account balance and currency.',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },

  async handle(_args) {
    const data = await twilioGet<TwilioBalance>(`${TWILIO_BASE_URL}/Balance.json`);
    return {
      balance: data.balance,
      currency: data.currency,
    };
  },
};
