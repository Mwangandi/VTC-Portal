import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import axios from 'axios'

@Injectable()
export class SmsService {
  private readonly logger   = new Logger(SmsService.name)
  private readonly baseUrl:   string
  private readonly apiKey:    string
  private readonly senderId:  string

  constructor(private readonly config: ConfigService) {
    this.baseUrl  = config.get<string>('TILILI_BASE_URL') ?? 'https://api.tililtech.com/sms/v3/sendsms'
    this.apiKey   = config.get<string>('TILILI_API_KEY')  ?? ''
    this.senderId = config.get<string>('TILILI_SENDER_ID') ?? 'T-TAVETAGOV'
  }

  /**
   * Send an SMS message to a Kenyan mobile number.
   * Accepts any common local format (07XX, +2547XX, 2547XX).
   */
  async send(mobile: string, message: string): Promise<void> {
    const phone = this.normalise(mobile)
    try {
      const res = await axios.post(
        this.baseUrl,
        {
          api_key:   this.apiKey,
          shortcode: this.senderId,
          message,
          mobile:    phone,
          type:      1,          // 1 = plain text
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10_000,
        },
      )
      this.logger.log(`[SMS] Sent to ${phone.slice(0, 6)}***: ${JSON.stringify(res.data)}`)
    } catch (err: any) {
      this.logger.error(`[SMS] Failed to send to ${phone.slice(0, 6)}***: ${err.message}`)
      throw err
    }
  }

  private normalise(mobile: string): string {
    const digits = mobile.replace(/[^\d]/g, '')
    if (digits.startsWith('254'))  return digits
    if (digits.startsWith('0'))    return '254' + digits.slice(1)
    if (digits.startsWith('7') || digits.startsWith('1')) return '254' + digits
    return digits
  }
}
