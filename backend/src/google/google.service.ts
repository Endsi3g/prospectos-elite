import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

@Injectable()
export class GoogleService {
  private oauth2Client: OAuth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      process.env.GMAIL_REDIRECT_URI
    );

    if (process.env.GMAIL_REFRESH_TOKEN) {
      this.oauth2Client.setCredentials({
        refresh_token: process.env.GMAIL_REFRESH_TOKEN,
      });
    }
  }

  // --- CALENDAR ---
  async createAppointment(summary: string, startTime: string, endTime: string, attendeeEmail: string) {
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
    try {
      const event = {
        summary,
        description: 'Rendez-vous généré par ProspectOS Elite',
        start: { dateTime: startTime, timeZone: 'America/Montreal' },
        end: { dateTime: endTime, timeZone: 'America/Montreal' },
        attendees: [{ email: attendeeEmail }],
        reminders: { useDefault: true },
      };

      const res = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: event,
      });
      return res.data;
    } catch (error) {
      console.error('Google Calendar Error:', error.message);
      return null;
    }
  }

  // --- GMAIL READING ---
  async listRecentEmails() {
    const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
    try {
      const res = await gmail.users.messages.list({
        userId: 'me',
        maxResults: 10,
        q: 'is:unread',
      });
      return res.data.messages || [];
    } catch (error) {
      console.error('Gmail Read Error:', error.message);
      return [];
    }
  }

  async getEmailContent(messageId: string) {
    const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
    try {
      const res = await gmail.users.messages.get({
        userId: 'me',
        id: messageId,
      });
      return res.data;
    } catch (error) {
      console.error('Gmail Content Error:', error.message);
      return null;
    }
  }

  // --- AUTOMATED FOLLOW-UP (RELANCE) ---
  async sendReply(threadId: string, body: string) {
    const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
    try {
      // Basic reply logic (simplified)
      const res = await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          threadId,
          raw: Buffer.from(`To: ${threadId}\r\nSubject: Re: Follow up\r\n\r\n${body}`).toString('base64'),
        },
      });
      return res.data;
    } catch (error) {
      console.error('Gmail Send Reply Error:', error.message);
      return null;
    }
  }
}
