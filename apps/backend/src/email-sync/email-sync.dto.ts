import { Transform } from 'class-transformer';
import { BankPromotionStatus } from '@prisma/client';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class TestEmailConnectionDto {
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido' })
  emailAddress!: string;

  @IsString()
  @IsNotEmpty({ message: 'La contraseña de aplicación IMAP es requerida' })
  appPassword!: string;

  @IsOptional()
  @IsString()
  providerPreset?: string;

  @IsOptional()
  @IsString()
  imapHost?: string;

  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @IsInt()
  @Min(1)
  @Max(65535)
  imapPort?: number;

  @IsOptional()
  @IsBoolean()
  imapSecure?: boolean;

  @IsOptional()
  @IsString()
  mailboxFolder?: string;
}

export class CreateEmailConnectionDto extends TestEmailConnectionDto {
  @IsOptional()
  @IsString()
  defaultAccountId?: string;

  @IsOptional()
  @IsString()
  senderFilter?: string;
}

export class UpdateEmailConnectionDto {
  @IsOptional()
  @IsString()
  appPassword?: string;

  @IsOptional()
  @IsString()
  providerPreset?: string;

  @IsOptional()
  @IsString()
  imapHost?: string;

  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @IsInt()
  @Min(1)
  @Max(65535)
  imapPort?: number;

  @IsOptional()
  @IsBoolean()
  imapSecure?: boolean;

  @IsOptional()
  @IsString()
  mailboxFolder?: string;

  @IsOptional()
  @IsString()
  defaultAccountId?: string | null;

  @IsOptional()
  @IsString()
  senderFilter?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class SyncNowDto {
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @IsInt()
  @Min(1)
  @Max(168)
  lookbackHours?: number;
}

export class SimulateBankEmailDto {
  @IsString()
  @IsNotEmpty({ message: 'El remitente del correo simulado es requerido' })
  fromAddress!: string;

  @IsString()
  @IsNotEmpty({ message: 'El asunto del correo simulado es requerido' })
  subject!: string;

  @IsString()
  @IsNotEmpty({ message: 'El cuerpo del correo simulado es requerido' })
  body!: string;

  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;

  @IsOptional()
  @IsString()
  connectionId?: string;
}

export class UpdateBankPromotionDto {
  @IsEnum(BankPromotionStatus, {
    message: 'Estado de promoción no válido',
  })
  status!: BankPromotionStatus;
}
