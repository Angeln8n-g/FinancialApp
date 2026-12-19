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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailSyncController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const get_user_decorator_1 = require("../auth/get-user.decorator");
const email_presets_1 = require("./email-presets");
const email_sync_service_1 = require("./email-sync.service");
const email_imap_worker_service_1 = require("./email-imap-worker.service");
const email_sync_dto_1 = require("./email-sync.dto");
let EmailSyncController = class EmailSyncController {
    emailSyncService;
    imapWorkerService;
    constructor(emailSyncService, imapWorkerService) {
        this.emailSyncService = emailSyncService;
        this.imapWorkerService = imapWorkerService;
    }
    getPresets() {
        return {
            presets: Object.values(email_presets_1.EMAIL_PROVIDER_PRESETS),
        };
    }
    async testConnection(user, dto) {
        await this.emailSyncService.assertAdultUser(user.householdId, user.userId);
        const resolved = this.emailSyncService.resolveImapConfig({
            emailAddress: dto.emailAddress,
            providerPreset: dto.providerPreset,
            imapHost: dto.imapHost,
            imapPort: dto.imapPort,
            imapSecure: dto.imapSecure,
            mailboxFolder: dto.mailboxFolder,
        });
        const info = await this.imapWorkerService.verifyImapCredentials({
            emailAddress: dto.emailAddress,
            appPassword: dto.appPassword,
            imapHost: resolved.imapHost,
            imapPort: resolved.imapPort,
            imapSecure: resolved.imapSecure,
            mailboxFolder: resolved.mailboxFolder,
        });
        return {
            success: true,
            message: `Conexión IMAP exitosa con ${resolved.imapHost}. Buzón "${resolved.mailboxFolder}" listo (${info.exists} mensajes actuales).`,
            resolvedConfig: resolved,
            mailbox: info,
        };
    }
    async getConnections(user) {
        return this.emailSyncService.getConnections(user.householdId, user.userId);
    }
    async createConnection(user, dto) {
        await this.emailSyncService.assertAdultUser(user.householdId, user.userId);
        const resolved = this.emailSyncService.resolveImapConfig({
            emailAddress: dto.emailAddress,
            providerPreset: dto.providerPreset,
            imapHost: dto.imapHost,
            imapPort: dto.imapPort,
            imapSecure: dto.imapSecure,
            mailboxFolder: dto.mailboxFolder,
        });
        const baseline = await this.imapWorkerService.verifyImapCredentials({
            emailAddress: dto.emailAddress,
            appPassword: dto.appPassword,
            imapHost: resolved.imapHost,
            imapPort: resolved.imapPort,
            imapSecure: resolved.imapSecure,
            mailboxFolder: resolved.mailboxFolder,
        });
        const saved = await this.emailSyncService.createOrUpdateConnection(user.userId, user.householdId, dto, baseline);
        this.imapWorkerService.startWorker(saved.id).catch(() => { });
        return saved;
    }
    async updateConnection(user, id, dto) {
        const existing = await this.emailSyncService.getConnectionById(user.householdId, id, user.userId);
        if (dto.appPassword && dto.appPassword.trim()) {
            await this.imapWorkerService.verifyImapCredentials({
                emailAddress: existing.emailAddress,
                appPassword: dto.appPassword,
                imapHost: dto.imapHost || existing.imapHost,
                imapPort: dto.imapPort || existing.imapPort,
                imapSecure: dto.imapSecure !== undefined ? dto.imapSecure : existing.imapSecure,
                mailboxFolder: dto.mailboxFolder || existing.mailboxFolder,
            });
        }
        const updated = await this.emailSyncService.updateConnection(user.householdId, user.userId, id, dto);
        if (updated.isActive) {
            this.imapWorkerService.startWorker(updated.id).catch(() => { });
        }
        else {
            await this.imapWorkerService.stopWorker(updated.id);
        }
        return updated;
    }
    async deleteConnection(user, id) {
        await this.imapWorkerService.stopWorker(id);
        return this.emailSyncService.deleteConnection(user.householdId, user.userId, id);
    }
    async syncNow(user, id, dto) {
        await this.emailSyncService.assertAdultUser(user.householdId, user.userId);
        return this.imapWorkerService.syncRecentEmailsOnDemand(id, user.householdId, dto?.lookbackHours || 24);
    }
    async getLogs(user, connectionId) {
        return this.emailSyncService.getLogs(user.householdId, user.userId, connectionId);
    }
    async simulate(user, dto) {
        return this.emailSyncService.simulateBankEmail(user.userId, user.householdId, dto);
    }
    async getPromotions(user, status) {
        return this.emailSyncService.getPromotions(user.householdId, user.userId, status === 'ALL' ? 'ALL' : 'ACTIVE');
    }
    async updatePromotion(user, id, dto) {
        return this.emailSyncService.updatePromotionStatus(user.householdId, user.userId, id, dto.status);
    }
    async remindPromotion(user, id) {
        return this.emailSyncService.createPromotionReminder(user.householdId, user.userId, id);
    }
    async deletePromotion(user, id) {
        return this.emailSyncService.deletePromotion(user.householdId, user.userId, id);
    }
};
exports.EmailSyncController = EmailSyncController;
__decorate([
    (0, common_1.Get)('presets'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], EmailSyncController.prototype, "getPresets", null);
__decorate([
    (0, common_1.Post)('test-connection'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload,
        email_sync_dto_1.TestEmailConnectionDto]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "testConnection", null);
__decorate([
    (0, common_1.Get)('connections'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "getConnections", null);
__decorate([
    (0, common_1.Post)('connections'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload,
        email_sync_dto_1.CreateEmailConnectionDto]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "createConnection", null);
__decorate([
    (0, common_1.Patch)('connections/:id'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String, email_sync_dto_1.UpdateEmailConnectionDto]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "updateConnection", null);
__decorate([
    (0, common_1.Delete)('connections/:id'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "deleteConnection", null);
__decorate([
    (0, common_1.Post)('connections/:id/sync-now'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String, email_sync_dto_1.SyncNowDto]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "syncNow", null);
__decorate([
    (0, common_1.Get)('logs'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('connectionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "getLogs", null);
__decorate([
    (0, common_1.Post)('simulate'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload,
        email_sync_dto_1.SimulateBankEmailDto]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "simulate", null);
__decorate([
    (0, common_1.Get)('promotions'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "getPromotions", null);
__decorate([
    (0, common_1.Patch)('promotions/:id'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String, email_sync_dto_1.UpdateBankPromotionDto]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "updatePromotion", null);
__decorate([
    (0, common_1.Post)('promotions/:id/remind'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "remindPromotion", null);
__decorate([
    (0, common_1.Delete)('promotions/:id'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String]),
    __metadata("design:returntype", Promise)
], EmailSyncController.prototype, "deletePromotion", null);
exports.EmailSyncController = EmailSyncController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)(['email-sync', 'api/email-sync']),
    __metadata("design:paramtypes", [email_sync_service_1.EmailSyncService,
        email_imap_worker_service_1.EmailImapWorkerService])
], EmailSyncController);
//# sourceMappingURL=email-sync.controller.js.map