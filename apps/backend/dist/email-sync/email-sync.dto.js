"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateBankPromotionDto = exports.SimulateBankEmailDto = exports.SyncNowDto = exports.UpdateEmailConnectionDto = exports.CreateEmailConnectionDto = exports.TestEmailConnectionDto = void 0;
const class_transformer_1 = require("class-transformer");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class TestEmailConnectionDto {
    emailAddress;
    appPassword;
    providerPreset;
    imapHost;
    imapPort;
    imapSecure;
    mailboxFolder;
}
exports.TestEmailConnectionDto = TestEmailConnectionDto;
__decorate([
    (0, class_validator_1.IsEmail)({}, { message: 'Ingresa un correo electrónico válido' }),
    __metadata("design:type", String)
], TestEmailConnectionDto.prototype, "emailAddress", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'La contraseña de aplicación IMAP es requerida' }),
    __metadata("design:type", String)
], TestEmailConnectionDto.prototype, "appPassword", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TestEmailConnectionDto.prototype, "providerPreset", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TestEmailConnectionDto.prototype, "imapHost", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => (value !== undefined ? Number(value) : undefined)),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(65535),
    __metadata("design:type", Number)
], TestEmailConnectionDto.prototype, "imapPort", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], TestEmailConnectionDto.prototype, "imapSecure", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TestEmailConnectionDto.prototype, "mailboxFolder", void 0);
class CreateEmailConnectionDto extends TestEmailConnectionDto {
    defaultAccountId;
    senderFilter;
}
exports.CreateEmailConnectionDto = CreateEmailConnectionDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateEmailConnectionDto.prototype, "defaultAccountId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateEmailConnectionDto.prototype, "senderFilter", void 0);
class UpdateEmailConnectionDto {
    appPassword;
    providerPreset;
    imapHost;
    imapPort;
    imapSecure;
    mailboxFolder;
    defaultAccountId;
    senderFilter;
    isActive;
}
exports.UpdateEmailConnectionDto = UpdateEmailConnectionDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateEmailConnectionDto.prototype, "appPassword", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateEmailConnectionDto.prototype, "providerPreset", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateEmailConnectionDto.prototype, "imapHost", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => (value !== undefined ? Number(value) : undefined)),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(65535),
    __metadata("design:type", Number)
], UpdateEmailConnectionDto.prototype, "imapPort", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateEmailConnectionDto.prototype, "imapSecure", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateEmailConnectionDto.prototype, "mailboxFolder", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", Object)
], UpdateEmailConnectionDto.prototype, "defaultAccountId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", Object)
], UpdateEmailConnectionDto.prototype, "senderFilter", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateEmailConnectionDto.prototype, "isActive", void 0);
class SyncNowDto {
    lookbackHours;
}
exports.SyncNowDto = SyncNowDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => (value !== undefined ? Number(value) : undefined)),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(168),
    __metadata("design:type", Number)
], SyncNowDto.prototype, "lookbackHours", void 0);
class SimulateBankEmailDto {
    fromAddress;
    subject;
    body;
    dryRun;
    connectionId;
}
exports.SimulateBankEmailDto = SimulateBankEmailDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'El remitente del correo simulado es requerido' }),
    __metadata("design:type", String)
], SimulateBankEmailDto.prototype, "fromAddress", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'El asunto del correo simulado es requerido' }),
    __metadata("design:type", String)
], SimulateBankEmailDto.prototype, "subject", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'El cuerpo del correo simulado es requerido' }),
    __metadata("design:type", String)
], SimulateBankEmailDto.prototype, "body", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], SimulateBankEmailDto.prototype, "dryRun", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SimulateBankEmailDto.prototype, "connectionId", void 0);
class UpdateBankPromotionDto {
    status;
}
exports.UpdateBankPromotionDto = UpdateBankPromotionDto;
__decorate([
    (0, class_validator_1.IsEnum)(client_1.BankPromotionStatus, {
        message: 'Estado de promoción no válido',
    }),
    __metadata("design:type", String)
], UpdateBankPromotionDto.prototype, "status", void 0);
//# sourceMappingURL=email-sync.dto.js.map