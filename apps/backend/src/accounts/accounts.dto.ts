import { AccountType, MitigationStrategy, PayrollFrequency } from '@prisma/client';
import { IsBoolean, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Matches, Max, Min, ValidateIf } from 'class-validator';

export class CreateAccountDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la cuenta es requerido' })
  name!: string;

  @IsEnum(AccountType, { message: 'El tipo de cuenta no es válido' })
  type!: AccountType;

  @IsOptional()
  @IsNumber({}, { message: 'El saldo debe ser un número válido' })
  balance?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  institutionName?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{0,4}$/, { message: 'Los últimos 4 dígitos deben ser numéricos' })
  lastFourDigits?: string;

  // Configuración de Cuenta para Niño & Control Parental
  @IsOptional()
  @IsBoolean()
  isChildAccount?: boolean;

  @ValidateIf((o) => o.isChildAccount === true)
  @IsEmail({}, { message: 'Debes especificar un correo válido del padre o tutor para el control parental' })
  @IsNotEmpty({ message: 'El correo del padre o tutor es obligatorio para una cuenta de niño' })
  parentEmail?: string;

  @IsOptional()
  @IsEmail({}, { message: 'El correo del niño debe ser válido' })
  childEmail?: string;

  @IsOptional()
  @IsString()
  childName?: string;

  @IsOptional()
  @IsString()
  childPassword?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxDailySpend?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxSingleTransaction?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  requireApprovalAbove?: number;

  // Configuración de Nómina
  @IsOptional()
  @IsNumber({}, { message: 'El monto de nómina debe ser un número válido' })
  @IsPositive({ message: 'El monto de nómina debe ser mayor a cero' })
  payrollAmount?: number;

  @IsOptional()
  @IsEnum(PayrollFrequency, { message: 'La frecuencia debe ser MONTHLY o BIWEEKLY' })
  payrollFrequency?: PayrollFrequency;

  @IsOptional()
  @IsNumber({}, { message: 'El día 1 debe ser entre 1 y 31' })
  @Min(1)
  @Max(31)
  payrollDay1?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El día 2 debe ser entre 1 y 31' })
  @Min(1)
  @Max(31)
  payrollDay2?: number;

  @IsOptional()
  @IsBoolean()
  payrollAutoDeposit?: boolean;

  // Configuración de Tarjeta de Crédito y Deuda Vinculada
  @IsOptional()
  @IsNumber({}, { message: 'El límite de crédito debe ser un número válido' })
  debtTotalAmount?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El saldo adeudado debe ser un número válido' })
  debtRemainingAmount?: number;

  @IsOptional()
  @IsNumber({}, { message: 'La tasa de interés debe ser un número válido' })
  debtInterestRate?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El día de corte debe estar entre 1 y 31' })
  @Min(1)
  @Max(31)
  debtCutoffDay?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El día límite de pago debe estar entre 1 y 31' })
  @Min(1)
  @Max(31)
  debtPaymentDueDay?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El pago mínimo debe ser un número válido' })
  debtMinimumPayment?: number;

  @IsOptional()
  @IsEnum(MitigationStrategy)
  debtMitigationStrategy?: MitigationStrategy;

  @IsOptional()
  @IsString()
  debtTargetPayoffDate?: string;

  @IsOptional()
  @IsNumber({}, { message: 'La cuota meta mensual debe ser un número válido' })
  debtMonthlyTargetPayment?: number;

  @IsOptional()
  @IsNumber()
  debtAlertDaysBefore?: number;

  @IsOptional()
  @IsBoolean()
  debtAutoAlert?: boolean;

  @IsOptional()
  @IsString()
  debtNotes?: string;
}

export class UpdateAccountDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(AccountType)
  type?: AccountType;

  @IsOptional()
  @IsNumber()
  balance?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  institutionName?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{0,4}$/, { message: 'Los últimos 4 dígitos deben ser numéricos' })
  lastFourDigits?: string;

  // Configuración de Nómina
  @IsOptional()
  @IsNumber({}, { message: 'El monto de nómina debe ser un número válido' })
  @IsPositive({ message: 'El monto de nómina debe ser mayor a cero' })
  payrollAmount?: number;

  @IsOptional()
  @IsEnum(PayrollFrequency)
  payrollFrequency?: PayrollFrequency;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(31)
  payrollDay1?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(31)
  payrollDay2?: number;

  @IsOptional()
  @IsBoolean()
  payrollAutoDeposit?: boolean;

  // Configuración de Tarjeta de Crédito y Deuda Vinculada
  @IsOptional()
  @IsNumber()
  debtTotalAmount?: number;

  @IsOptional()
  @IsNumber()
  debtRemainingAmount?: number;

  @IsOptional()
  @IsNumber()
  debtInterestRate?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(31)
  debtCutoffDay?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(31)
  debtPaymentDueDay?: number;

  @IsOptional()
  @IsNumber()
  debtMinimumPayment?: number;

  @IsOptional()
  @IsEnum(MitigationStrategy)
  debtMitigationStrategy?: MitigationStrategy;

  @IsOptional()
  @IsString()
  debtTargetPayoffDate?: string;

  @IsOptional()
  @IsNumber()
  debtMonthlyTargetPayment?: number;

  @IsOptional()
  @IsNumber()
  debtAlertDaysBefore?: number;

  @IsOptional()
  @IsBoolean()
  debtAutoAlert?: boolean;

  @IsOptional()
  @IsString()
  debtNotes?: string;
}
