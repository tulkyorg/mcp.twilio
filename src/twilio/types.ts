export interface TwilioMessage {
  sid: string;
  status: string;
  from: string;
  to: string;
  body: string;
  direction: string;
  price: string | null;
  price_unit: string;
  date_created: string;
  date_sent: string | null;
  error_code: string | null;
  error_message: string | null;
}

export interface TwilioCall {
  sid: string;
  status: string;
  from: string;
  to: string;
  direction: string;
  duration: string;
  price: string | null;
  price_unit: string;
  date_created: string;
  start_time: string | null;
  end_time: string | null;
}

export interface TwilioBalance {
  account_sid: string;
  balance: string;
  currency: string;
}

export interface TwilioVerification {
  sid: string;
  status: string;
  to: string;
  channel: string;
  valid: boolean;
}

export interface TwilioVerificationCheck {
  sid: string;
  status: string;
  to: string;
  channel: string;
  valid: boolean;
}

export interface TwilioMessageList {
  messages: TwilioMessage[];
  end: number;
  page: number;
  page_size: number;
  start: number;
}
