import { getBalance } from './get-balance.js';
import { getMessage } from './get-message.js';
import { listMessages } from './list-messages.js';
import { makeCall } from './make-call.js';
import { sendOtp } from './send-otp.js';
import { sendSms } from './send-sms.js';
import { sendWhatsapp } from './send-whatsapp.js';
import { verifyOtp } from './verify-otp.js';
import type { ToolDefinition } from './types.js';

export const tools: ToolDefinition[] = [
  sendSms,
  sendWhatsapp,
  getMessage,
  listMessages,
  makeCall,
  sendOtp,
  verifyOtp,
  getBalance,
];
