import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

/**
 * EncryptionService handles AES-256-GCM encryption/decryption for PII data
 * All sensitive data in Vault DB is encrypted with authenticated encryption
 * 
 * Complies with:
 * - INPDP (Tunisian Data Protection Authority)
 * - PCI-DSS 3.2.1 (for payment card data)
 * - GDPR standards
 */
@Injectable()
export class EncryptionService {
  private readonly logger = new Logger(EncryptionService.name);
  private readonly algorithm = 'aes-256-gcm';
  private readonly saltLength = 16;
  private readonly tagLength = 16;
  private readonly ivLength = 12; // 96-bit IV for GCM
  private masterKey: Buffer;

  constructor(private configService: ConfigService) {
    this.initializeMasterKey();
  }

  /**
   * Initialize master encryption key from environment
   * In production, this should come from OVH KMS or AWS KMS
   */
  private initializeMasterKey(): void {
    const keyString = this.configService.get<string>('ENCRYPTION_MASTER_KEY');
    
    if (!keyString) {
      this.logger.warn('ENCRYPTION_MASTER_KEY not set, using development key');
      // Development only - NEVER use in production
      this.masterKey = crypto.scryptSync('vendo-dev-key', 'salt', 32);
    } else {
      // Production: decode from environment (e.g., base64 encoded)
      this.masterKey = Buffer.from(keyString, 'base64');
      if (this.masterKey.length !== 32) {
        throw new Error('ENCRYPTION_MASTER_KEY must be 256-bit (32 bytes)');
      }
    }
  }

  /**
   * Encrypt sensitive data using AES-256-GCM
   * Returns: { encryptedValue, nonce, tag } all base64 encoded
   */
  encrypt(plaintext: string): {
    encryptedValue: string;
    nonce: string;
    tag: string;
    valueHash: string;
  } {
    try {
      // Generate random IV/Nonce
      const nonce = crypto.randomBytes(this.ivLength);

      // Create cipher
      const cipher = crypto.createCipheriv(this.algorithm, this.masterKey, nonce);

      // Encrypt
      let encrypted = cipher.update(plaintext, 'utf8', 'binary');
      encrypted += cipher.final('binary');

      // Get authentication tag
      const tag = cipher.getAuthTag();

      // Create hash for verification without decryption
      const valueHash = crypto
        .createHash('sha256')
        .update(plaintext)
        .digest('base64');

      return {
        encryptedValue: Buffer.from(encrypted, 'binary').toString('base64'),
        nonce: nonce.toString('base64'),
        tag: tag.toString('base64'),
        valueHash,
      };
    } catch (error) {
      this.logger.error('Encryption failed:', error);
      throw new Error(`Encryption failed: ${error.message}`);
    }
  }

  /**
   * Decrypt data using AES-256-GCM
   */
  decrypt(encryptedValue: string, nonce: string, tag: string): string {
    try {
      const decipher = crypto.createDecipheriv(
        this.algorithm,
        this.masterKey,
        Buffer.from(nonce, 'base64'),
      );

      decipher.setAuthTag(Buffer.from(tag, 'base64'));

      let decrypted = decipher.update(Buffer.from(encryptedValue, 'base64'), undefined, 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      this.logger.error('Decryption failed - authentication tag mismatch or corrupted data:', error);
      throw new Error('Decryption failed - data may be corrupted');
    }
  }

  /**
   * Hash for unique constraint checking (one-way)
   * Used to enforce uniqueness without storing plaintext
   */
  hashValue(value: string): string {
    return crypto.createHash('sha256').update(value).digest('base64');
  }

  /**
   * Generate secure random token
   */
  generateToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('base64');
  }

  /**
   * Verify hash matches plaintext
   */
  verifyHash(plaintext: string, hash: string): boolean {
    return this.hashValue(plaintext) === hash;
  }

  /**
   * Derive key from password using PBKDF2 (for password hashing)
   * NOT used for data encryption - only for password verification
   */
  hashPassword(password: string): {
    hash: string;
    salt: string;
  } {
    const salt = crypto.randomBytes(this.saltLength);
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha256');

    return {
      hash: hash.toString('base64'),
      salt: salt.toString('base64'),
    };
  }

  /**
   * Verify password hash
   */
  verifyPassword(password: string, hash: string, salt: string): boolean {
    const derivedHash = crypto.pbkdf2Sync(password, Buffer.from(salt, 'base64'), 100000, 64, 'sha256');
    return derivedHash.toString('base64') === hash;
  }

  /**
   * Rotate encryption keys (for key management)
   * This would be called periodically or after security incidents
   */
  async rotateEncryptionKey(newMasterKey: Buffer): Promise<void> {
    if (newMasterKey.length !== 32) {
      throw new Error('New master key must be 256-bit (32 bytes)');
    }

    this.logger.warn('Encryption key rotation initiated - this requires re-encrypting all vault data');
    this.masterKey = newMasterKey;
    // In production, trigger async job to re-encrypt all vault entries
  }

  /**
   * Mask sensitive data for logging (first 4 and last 4 visible)
   * Example: "1234****5678"
   */
  maskSensitiveData(data: string, visibleChars: number = 4): string {
    if (data.length <= visibleChars * 2) return '*'.repeat(data.length);
    const start = data.substring(0, visibleChars);
    const end = data.substring(data.length - visibleChars);
    const masked = '*'.repeat(Math.max(1, data.length - visibleChars * 2));
    return `${start}${masked}${end}`;
  }

  /**
   * Secure string comparison (timing attack resistant)
   */
  secureCompare(a: string, b: string): boolean {
    return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
  }
}
