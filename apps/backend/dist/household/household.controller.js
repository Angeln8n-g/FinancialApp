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
exports.HouseholdController = void 0;
const common_1 = require("@nestjs/common");
const household_service_1 = require("./household.service");
const household_dto_1 = require("./household.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const get_user_decorator_1 = require("../auth/get-user.decorator");
let HouseholdController = class HouseholdController {
    householdService;
    constructor(householdService) {
        this.householdService = householdService;
    }
    async getSettings(user) {
        return this.householdService.getSettings(user.householdId);
    }
    async updateCurrency(user, dto) {
        return this.householdService.updateDefaultCurrency(user.userId, user.householdId, dto.currency);
    }
    async getMembers(user) {
        return this.householdService.getMembers(user.householdId);
    }
    async inviteMember(user, dto) {
        return this.householdService.inviteMember(user.userId, user.householdId, dto);
    }
    async getInvitations(user) {
        return this.householdService.getInvitations(user.householdId);
    }
    async joinByCode(user, code) {
        return this.householdService.joinByCode(user.userId, code);
    }
    async getActivityFeed(user) {
        return this.householdService.getActivityFeed(user.householdId);
    }
    async updateRole(user, memberId, dto) {
        return this.householdService.updateRole(user.userId, user.householdId, memberId, dto);
    }
    async updateCustomTitle(user, memberId, body) {
        return this.householdService.updateCustomTitle(user.userId, user.householdId, memberId, body.customTitle);
    }
    async removeMember(user, memberId) {
        return this.householdService.removeMember(user.userId, user.householdId, memberId);
    }
    async getSplitSummary(user) {
        return this.householdService.getSplitSummary(user.householdId);
    }
    async settleSplit(user, body) {
        return this.householdService.settleSplit(user.householdId, user.userId, body?.note);
    }
    async getParentalControls(user) {
        return this.householdService.getParentalControls(user.householdId, user.userId);
    }
    async createChildAccount(user, dto) {
        return this.householdService.createChildAccount(user.userId, user.householdId, dto);
    }
    async updateParentalControl(user, childUserId, dto) {
        return this.householdService.updateParentalControl(user.userId, user.householdId, childUserId, dto);
    }
    async topUpChildAccount(user, childUserId, body) {
        return this.householdService.topUpChildAccount(user.userId, user.householdId, childUserId, body);
    }
};
exports.HouseholdController = HouseholdController;
__decorate([
    (0, common_1.Get)('settings'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "getSettings", null);
__decorate([
    (0, common_1.Patch)('currency'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload,
        household_dto_1.UpdateHouseholdCurrencyDto]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "updateCurrency", null);
__decorate([
    (0, common_1.Get)('members'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "getMembers", null);
__decorate([
    (0, common_1.Post)('invite'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, household_dto_1.InviteMemberDto]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "inviteMember", null);
__decorate([
    (0, common_1.Get)('invitations'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "getInvitations", null);
__decorate([
    (0, common_1.Post)('join/:code'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "joinByCode", null);
__decorate([
    (0, common_1.Get)('activity'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "getActivityFeed", null);
__decorate([
    (0, common_1.Put)('members/:id/role'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String, household_dto_1.UpdateRoleDto]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "updateRole", null);
__decorate([
    (0, common_1.Put)('members/:id/title'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String, Object]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "updateCustomTitle", null);
__decorate([
    (0, common_1.Delete)('members/:id'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "removeMember", null);
__decorate([
    (0, common_1.Get)('split-summary'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "getSplitSummary", null);
__decorate([
    (0, common_1.Post)('split-settle'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, Object]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "settleSplit", null);
__decorate([
    (0, common_1.Get)('parental-controls'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "getParentalControls", null);
__decorate([
    (0, common_1.Post)('child-account'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, household_dto_1.CreateChildAccountDto]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "createChildAccount", null);
__decorate([
    (0, common_1.Put)('parental-controls/:childUserId'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('childUserId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String, household_dto_1.UpdateParentalControlDto]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "updateParentalControl", null);
__decorate([
    (0, common_1.Post)('parental-controls/:childUserId/topup'),
    __param(0, (0, get_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('childUserId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_user_decorator_1.UserPayload, String, Object]),
    __metadata("design:returntype", Promise)
], HouseholdController.prototype, "topUpChildAccount", null);
exports.HouseholdController = HouseholdController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('api/household'),
    __metadata("design:paramtypes", [household_service_1.HouseholdService])
], HouseholdController);
//# sourceMappingURL=household.controller.js.map