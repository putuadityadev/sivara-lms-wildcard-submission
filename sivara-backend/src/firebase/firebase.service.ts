import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getMessaging, MulticastMessage, BatchResponse } from 'firebase-admin/messaging';

export interface PushNotificationPayload {
  tokens: string[];
  title: string;
  body: string;
  data?: Record<string, string>;
  channelId?: string;
  badge?: number;
}

export interface PushNotificationResult {
  successCount: number;
  failureCount: number;
  invalidTokens: string[];
}

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);
  private firebaseApp: App | null = null;
  private isConfigured = false;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.initializeFirebase();
  }

  private initializeFirebase() {
    try {
      const existingApps = getApps();
      if (existingApps.length > 0) {
        this.firebaseApp = existingApps[0]!;
        this.isConfigured = true;
        this.logger.log('Existing Firebase Admin instance reused');
        return;
      }

      const serviceAccountJson = this.configService.get<string>('FIREBASE_SERVICE_ACCOUNT_JSON');
      const projectId = this.configService.get<string>('FIREBASE_PROJECT_ID');
      const clientEmail = this.configService.get<string>('FIREBASE_CLIENT_EMAIL');
      const rawPrivateKey = this.configService.get<string>('FIREBASE_PRIVATE_KEY');

      let credential: any = null;

      if (serviceAccountJson) {
        try {
          const parsed = JSON.parse(serviceAccountJson);
          credential = cert(parsed);
        } catch {
          // If it's a file path instead of raw JSON
          credential = cert(serviceAccountJson);
        }
      } else if (projectId && clientEmail && rawPrivateKey) {
        const privateKey = rawPrivateKey.replace(/\\n/g, '\n');
        credential = cert({
          projectId,
          clientEmail,
          privateKey,
        });
      }

      if (credential) {
        this.firebaseApp = initializeApp({
          credential,
        });
        this.isConfigured = true;
        this.logger.log('Firebase Admin SDK initialized successfully for Push Notifications');
      } else {
        this.logger.warn(
          'Firebase credentials not detected (FIREBASE_PROJECT_ID / FIREBASE_SERVICE_ACCOUNT_JSON). ' +
            'Push notification deliveries will be recorded to student inboxes while awaiting Firebase credentials.',
        );
      }
    } catch (error: any) {
      this.logger.error(`Failed to initialize Firebase Admin: ${error.message}`, error.stack);
      this.isConfigured = false;
    }
  }

  /**
   * Check if Firebase Admin is currently active and configured
   */
  public isReady(): boolean {
    return this.isConfigured && this.firebaseApp !== null;
  }

  /**
   * Send push notification supporting both Expo Go tokens and Native FCM tokens
   */
  async sendMulticast(payload: PushNotificationPayload): Promise<PushNotificationResult> {
    const { tokens, title, body, data = {}, channelId = 'sivara_general', badge = 1 } = payload;

    const result: PushNotificationResult = {
      successCount: 0,
      failureCount: 0,
      invalidTokens: [],
    };

    if (!tokens || tokens.length === 0) {
      return result;
    }

    // Filter valid non-empty tokens
    const validTokens = tokens.filter((t) => typeof t === 'string' && t.trim().length > 0);
    if (validTokens.length === 0) return result;

    // 1. Separate tokens into Expo Push tokens and Native FCM/APNs tokens
    const expoTokens = validTokens.filter(
      (t) => t.startsWith('ExponentPushToken[') || t.startsWith('ExpoPushToken['),
    );
    const fcmTokens = validTokens.filter(
      (t) => !t.startsWith('ExponentPushToken[') && !t.startsWith('ExpoPushToken['),
    );

    // 2. Dispatch Expo Push tokens via Expo Push Service (for Expo Go testing)
    if (expoTokens.length > 0) {
      try {
        const expoMessages = expoTokens.map((to) => ({
          to,
          title,
          body,
          data: {
            ...data,
            title,
            body,
          },
          sound: 'default',
          badge,
          channelId,
        }));

        const response = await fetch('https://exp.host/--/api/v2/push/send', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Accept-Encoding': 'gzip, deflate',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(expoMessages),
        });

        if (response.ok) {
          result.successCount += expoTokens.length;
          this.logger.log(`Dispatched ${expoTokens.length} push notification(s) via Expo Push Gateway`);
        } else {
          result.failureCount += expoTokens.length;
          this.logger.warn(`Expo push gateway returned status: ${response.status}`);
        }
      } catch (err: any) {
        this.logger.error(`Error sending Expo push: ${err.message}`);
        result.failureCount += expoTokens.length;
      }
    }

    // 3. Dispatch FCM tokens via Firebase Admin SDK
    if (fcmTokens.length > 0) {
      if (!this.isReady()) {
        this.logger.debug(
          `Firebase not configured. Simulated dispatch of "${title}" to ${fcmTokens.length} token(s).`,
        );
        return result;
      }

      const BATCH_SIZE = 500;
      const messaging = getMessaging(this.firebaseApp!);

      for (let i = 0; i < fcmTokens.length; i += BATCH_SIZE) {
        const batchTokens = fcmTokens.slice(i, i + BATCH_SIZE);

        const message: MulticastMessage = {
          tokens: batchTokens,
          notification: {
            title,
            body,
          },
          data: {
            ...data,
            title,
            body,
          },
          android: {
            priority: 'high',
            notification: {
              channelId,
              sound: 'default',
              priority: 'high',
            },
          },
          apns: {
            payload: {
              aps: {
                sound: 'default',
                badge,
              },
            },
          },
        };

        try {
          const response: BatchResponse = await messaging.sendEachForMulticast(message);
          result.successCount += response.successCount;
          result.failureCount += response.failureCount;

          response.responses.forEach((resp, idx) => {
            if (!resp.success && resp.error) {
              const errorCode = resp.error.code;
              if (
                errorCode === 'messaging/registration-token-not-registered' ||
                errorCode === 'messaging/invalid-registration-token'
              ) {
                result.invalidTokens.push(batchTokens[idx]);
              }
            }
          });
        } catch (err: any) {
          this.logger.error(`Error sending multicast batch: ${err.message}`, err.stack);
          result.failureCount += batchTokens.length;
        }
      }
    }

    return result;
  }
}
