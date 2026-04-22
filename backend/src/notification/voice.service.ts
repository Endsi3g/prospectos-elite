import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class VoiceService {
  private readonly apiKey = process.env.ELEVENLABS_API_KEY;
  private readonly voiceId = process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgmqM0pS78P4'; // Default quality voice
  private readonly storageDir = path.join(process.cwd(), 'storage', 'voice');

  constructor() {
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true });
    }
  }

  async generateVoiceScript(prospect: any, text: string): Promise<string | null> {
    if (!this.apiKey) {
      console.warn('ElevenLabs API Key missing. Skipping voice generation.');
      return null;
    }

    const fileName = `voice_${prospect.id}.mp3`;
    const filePath = path.join(this.storageDir, fileName);

    try {
      const response = await axios({
        method: 'post',
        url: `https://api.elevenlabs.io/v1/text-to-speech/${this.voiceId}`,
        data: {
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        },
        headers: {
          'Accept': 'audio/mpeg',
          'xi-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
        responseType: 'stream',
      });

      const writer = fs.createWriteStream(filePath);
      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', () => resolve(filePath));
        writer.on('error', reject);
      });
    } catch (error) {
      console.error('ElevenLabs API Error:', error.response?.data || error.message);
      return null;
    }
  }
}
