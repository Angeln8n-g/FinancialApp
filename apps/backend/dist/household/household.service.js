"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HouseholdService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const parental_control_helper_1 = require("./parental-control.helper");
const events_gateway_1 = require("../events/events.gateway");
const currency_service_1 = require("../currency/currency.service");
const crypto = __importStar(require("crypto"));
let HouseholdService = class HouseholdService {
    prisma;
    eventsGateway;
    constructor(prisma, eventsGateway) {
        this.prisma = prisma;
        this.eventsGateway = eventsGateway;
    }
    hashPassword(password) {
        const salt = crypto.randomBytes(16).toString('hex');
        const iterations = 100000;
        const hash = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
        return `pbkdf2$${iterations}$${salt}$${hash}`;
    }
    async getSettings(householdId) {
        const household = await this.prisma.household.findUnique({
            where: { id: householdId },
            select: {
                id: true,
                name: true,
                defaultCurrency: true,
            },
        });
        if (!household) {
            throw new common_1.NotFoundException('Hogar no encontrado');
        }
        return {
            id: household.id,
            name: household.name,
            defaultCurrency: household.defaultCurrency || 'USD',
        };
    }
    async updateDefaultCurrency(userId, householdId, currencyInput) {
        const code = (currencyInput || '').trim().toUpperCase();
        if (!currency_service_1.SUPPORTED_CURRENCIES.some((c) => c.code === code)) {
            throw new common_1.BadRequestException(`Moneda no soportada: ${code}. Monedas disponibles: ${currency_service_1.SUPPORTED_CURRENCIES.map((c) => c.code).join(', ')}`);
        }
        const membership = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId,
                    householdId,
                },
            },
        });
        if (!membership || membership.role === client_1.Role.DEPENDENT || membership.role === client_1.Role.VIEWER) {
            throw new common_1.ForbiddenException('Solo los administradores o colaboradores del hogar pueden cambiar la moneda base.');
        }
        const updated = await this.prisma.household.update({
            where: { id: householdId },
            data: { defaultCurrency: code },
            select: {
                id: true,
                name: true,
                defaultCurrency: true,
            },
        });
        try {
            await this.prisma.auditLog.create({
                data: {
                    userId,
                    householdId,
                    action: 'HOUSEHOLD_CURRENCY_UPDATED',
                    details: `Moneda base del hogar fijada en ${code}`,
                },
            });
        }
        catch {
        }
        this.eventsGateway?.emitHouseholdDataChanged(householdId, {
            entity: 'household',
            action: 'CURRENCY_UPDATED',
            defaultCurrency: code,
            userId,
        });
        return {
            id: updated.id,
            name: updated.name,
            defaultCurrency: updated.defaultCurrency || code,
        };
    }
    async getMembers(householdId) {
        const members = await this.prisma.householdMember.findMany({
            where: { householdId },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                        avatarUrl: true,
                    },
                },
            },
            orderBy: { joinedAt: 'asc' },
        });
        const parentalConfigs = await parental_control_helper_1.ParentalControlHelper.getHouseholdParentalControls(this.prisma, householdId);
        return members.map(m => {
            const childCfg = m.role === client_1.Role.DEPENDENT
                ? parentalConfigs.find(c => c.childUserId === m.userId)
                : null;
            return {
                id: m.id,
                userId: m.userId,
                email: m.user.email,
                fullName: m.user.fullName,
                avatarUrl: m.user.avatarUrl,
                role: m.role,
                customTitle: m.customTitle,
                joinedAt: m.joinedAt,
                isChildAccount: m.role === client_1.Role.DEPENDENT,
                parentEmail: childCfg?.parentEmail || null,
                childAccountId: childCfg?.childAccountId || null,
                parentalControls: childCfg || null,
            };
        });
    }
    async inviteMember(currentUserId, householdId, dto) {
        const currentMember = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: currentUserId,
                    householdId,
                },
            },
            include: { user: true },
        });
        if (!currentMember || currentMember.role !== client_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Solo los administradores pueden invitar nuevos miembros');
        }
        const code = 'HIQ-' + Math.random().toString(36).substring(2, 8).toUpperCase();
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        let targetUser = await this.prisma.user.findUnique({
            where: { email: dto.email.trim().toLowerCase() },
        });
        if (!targetUser) {
            targetUser = await this.prisma.user.create({
                data: {
                    email: dto.email.trim().toLowerCase(),
                    fullName: dto.email.split('@')[0],
                },
            });
        }
        const existingMembership = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: targetUser.id,
                    householdId,
                },
            },
        });
        if (existingMembership) {
            throw new common_1.ConflictException('El usuario ya pertenece a este hogar');
        }
        const isChild = dto.role === client_1.Role.DEPENDENT;
        const parentEmailForChild = (dto.parentEmail || currentMember.user.email).trim().toLowerCase();
        const member = await this.prisma.householdMember.create({
            data: {
                userId: targetUser.id,
                householdId,
                role: dto.role || client_1.Role.COLLABORATOR,
                customTitle: isChild ? `👦 Cuenta Infantil (Tutor: ${parentEmailForChild})` : undefined,
            },
            include: { user: true },
        });
        if (isChild) {
            await parental_control_helper_1.ParentalControlHelper.ensureChildSetup(this.prisma, {
                householdId,
                childUserId: targetUser.id,
                childEmail: targetUser.email,
                childName: targetUser.fullName || targetUser.email.split('@')[0],
                memberId: member.id,
                parentEmail: parentEmailForChild,
                parentUserId: currentUserId,
            });
        }
        await this.prisma.householdInvitation.create({
            data: {
                householdId,
                email: dto.email.trim().toLowerCase(),
                role: dto.role || client_1.Role.COLLABORATOR,
                code,
                expiresAt,
            },
        });
        await this.prisma.auditLog.create({
            data: {
                userId: currentUserId,
                householdId,
                action: 'INVITE_MEMBER',
                details: isChild
                    ? `Creó y enlazó cuenta de niño para ${dto.email} bajo control parental de ${parentEmailForChild} (Código: ${code})`
                    : `Invitó a ${dto.email} como ${dto.role || client_1.Role.COLLABORATOR} (Código: ${code})`,
            },
        });
        return {
            member,
            invitationCode: code,
            inviteLink: `http://localhost:3001/invite/${code}`,
        };
    }
    async getParentalControls(householdId, requestingUserId) {
        const configs = await parental_control_helper_1.ParentalControlHelper.getHouseholdParentalControls(this.prisma, householdId);
        const accounts = await this.prisma.account.findMany({
            where: { householdId },
        });
        const allowances = await this.prisma.allowance.findMany({
            where: { householdId },
        });
        const requests = await this.prisma.allowanceRequest.findMany({
            where: { householdId, status: 'PENDING' },
        });
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const todayExpenses = await this.prisma.transaction.findMany({
            where: {
                householdId,
                type: client_1.TransactionType.EXPENSE,
                isVoided: false,
                date: { gte: startOfDay },
            },
        });
        const callerConfig = requestingUserId
            ? await parental_control_helper_1.ParentalControlHelper.getChildConfigIfDependent(this.prisma, householdId, requestingUserId)
            : null;
        const filteredConfigs = callerConfig
            ? configs.filter((c) => c.childUserId === requestingUserId)
            : configs;
        return filteredConfigs.map((cfg) => {
            const account = accounts.find((a) => a.id === cfg.childAccountId ||
                a.name.toLowerCase().includes(cfg.childEmail.toLowerCase()));
            const allowance = allowances.find((al) => al.memberId === cfg.memberId);
            const pendingReqs = requests.filter((r) => r.memberId === cfg.memberId);
            const todaySpent = todayExpenses
                .filter((t) => (account && t.accountId === account.id) || t.createdById === cfg.childUserId)
                .reduce((sum, t) => sum + Number(t.amount), 0);
            return {
                ...cfg,
                account: account
                    ? {
                        id: account.id,
                        name: account.name,
                        balance: Number(account.balance),
                        currency: account.currency,
                    }
                    : null,
                allowance: allowance
                    ? {
                        id: allowance.id,
                        title: allowance.title,
                        limitAmount: Number(allowance.limitAmount),
                        spentAmount: Number(allowance.spentAmount),
                        remainingAmount: Math.max(0, Number(allowance.limitAmount) - Number(allowance.spentAmount)),
                        period: allowance.period,
                    }
                    : null,
                todaySpent: Math.round(todaySpent * 100) / 100,
                pendingRequestsCount: pendingReqs.length,
            };
        });
    }
    async createChildAccount(currentUserId, householdId, dto) {
        const currentMember = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: currentUserId,
                    householdId,
                },
            },
            include: { user: true },
        });
        if (!currentMember || currentMember.role === client_1.Role.DEPENDENT) {
            throw new common_1.ForbiddenException('Solo un padre o administrador puede crear y enlazar cuentas de niños.');
        }
        const cleanChildEmail = dto.childEmail.trim().toLowerCase();
        const cleanParentEmail = (dto.parentEmail || currentMember.user.email).trim().toLowerCase();
        const cleanChildName = (dto.childName || dto.childFullName || '').trim();
        if (!cleanChildName) {
            throw new common_1.BadRequestException('El nombre del niño es requerido.');
        }
        if (cleanChildEmail === cleanParentEmail) {
            throw new common_1.BadRequestException('El correo del niño debe ser distinto al correo del padre o tutor.');
        }
        const passwordHash = this.hashPassword(dto.childPassword || '123456');
        let parentUser = await this.prisma.user.findUnique({
            where: { email: cleanParentEmail },
        });
        if (!parentUser) {
            parentUser = await this.prisma.user.create({
                data: {
                    email: cleanParentEmail,
                    fullName: cleanParentEmail.split('@')[0],
                },
            });
        }
        const parentMembership = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: parentUser.id,
                    householdId,
                },
            },
        });
        if (!parentMembership) {
            await this.prisma.householdMember.create({
                data: {
                    userId: parentUser.id,
                    householdId,
                    role: client_1.Role.ADMIN,
                    customTitle: '👨‍👩‍👧 Padre / Tutor (Control Parental)',
                },
            });
        }
        let childUser = await this.prisma.user.findUnique({
            where: { email: cleanChildEmail },
        });
        if (!childUser) {
            childUser = await this.prisma.user.create({
                data: {
                    email: cleanChildEmail,
                    fullName: cleanChildName,
                    passwordHash,
                },
            });
        }
        else {
            childUser = await this.prisma.user.update({
                where: { id: childUser.id },
                data: {
                    fullName: cleanChildName || childUser.fullName,
                    ...(dto.childPassword || !childUser.passwordHash ? { passwordHash } : {}),
                },
            });
        }
        const customTitle = `👦 Cuenta Infantil (Tutor: ${cleanParentEmail})`;
        let childMember = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: childUser.id,
                    householdId,
                },
            },
        });
        if (!childMember) {
            childMember = await this.prisma.householdMember.create({
                data: {
                    userId: childUser.id,
                    householdId,
                    role: client_1.Role.DEPENDENT,
                    customTitle,
                },
            });
        }
        else {
            childMember = await this.prisma.householdMember.update({
                where: { id: childMember.id },
                data: {
                    role: client_1.Role.DEPENDENT,
                    customTitle,
                },
            });
        }
        const { config, account } = await parental_control_helper_1.ParentalControlHelper.ensureChildSetup(this.prisma, {
            householdId,
            childUserId: childUser.id,
            childEmail: cleanChildEmail,
            childName: cleanChildName,
            memberId: childMember.id,
            parentEmail: cleanParentEmail,
            parentUserId: parentUser.id,
            initialBalance: dto.initialBalance ?? 0,
            maxDailySpend: dto.maxDailySpend ?? 25,
            maxSingleTransaction: dto.maxSingleTransaction ?? 15,
            requireApprovalAbove: dto.requireApprovalAbove ?? 10,
            allowanceAmount: dto.allowanceAmount ?? 50,
            allowancePeriod: dto.allowancePeriod || client_1.RecurrencePeriod.WEEKLY,
        });
        if (dto.initialBalance && dto.initialBalance > 0 && account && Number(account.balance) === 0) {
            await this.prisma.account.update({
                where: { id: account.id },
                data: { balance: dto.initialBalance },
            });
        }
        await this.prisma.auditLog.create({
            data: {
                userId: currentUserId,
                householdId,
                action: 'CREATE_CHILD_ACCOUNT',
                details: `Creó cuenta de niño para ${cleanChildName} (${cleanChildEmail}) enlazada automáticamente al control parental de ${cleanParentEmail}`,
            },
        });
        return {
            message: `Cuenta de niño creada para ${cleanChildName} y enlazada al control parental de ${cleanParentEmail}.`,
            config,
            account,
        };
    }
    async updateParentalControl(currentUserId, householdId, childUserId, dto) {
        const currentMember = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: currentUserId,
                    householdId,
                },
            },
        });
        if (!currentMember || currentMember.role === client_1.Role.DEPENDENT) {
            throw new common_1.ForbiddenException('Solo los padres o administradores pueden modificar el control parental.');
        }
        const configs = await parental_control_helper_1.ParentalControlHelper.getHouseholdParentalControls(this.prisma, householdId);
        const existing = configs.find((c) => c.childUserId === childUserId);
        if (!existing) {
            throw new common_1.NotFoundException('Configuración de cuenta de niño no encontrada en este hogar.');
        }
        const updatedParentEmail = dto.parentEmail ? dto.parentEmail.trim().toLowerCase() : existing.parentEmail;
        const updatedConfig = await parental_control_helper_1.ParentalControlHelper.saveConfig(this.prisma, {
            ...existing,
            parentEmail: updatedParentEmail,
            maxDailySpend: dto.maxDailySpend !== undefined ? Number(dto.maxDailySpend) : existing.maxDailySpend,
            maxSingleTransaction: dto.maxSingleTransaction !== undefined ? Number(dto.maxSingleTransaction) : existing.maxSingleTransaction,
            requireApprovalAbove: dto.requireApprovalAbove !== undefined ? Number(dto.requireApprovalAbove) : existing.requireApprovalAbove,
            isFrozen: dto.isFrozen !== undefined ? Boolean(dto.isFrozen) : existing.isFrozen,
            allowSavingsGoals: dto.allowSavingsGoals !== undefined ? Boolean(dto.allowSavingsGoals) : existing.allowSavingsGoals,
            blockedCategories: dto.blockedCategories !== undefined ? dto.blockedCategories : existing.blockedCategories,
        }, currentUserId);
        if (dto.parentEmail && existing.memberId) {
            await this.prisma.householdMember.update({
                where: { id: existing.memberId },
                data: { customTitle: `👦 Cuenta Infantil (Tutor: ${updatedParentEmail})` },
            });
        }
        await this.prisma.notification.create({
            data: {
                userId: childUserId,
                householdId,
                title: updatedConfig.isFrozen ? '🔒 Cuenta Infantil Pausada' : '🛡️ Control Parental Actualizado',
                body: updatedConfig.isFrozen
                    ? `Tu padre/tutor (${updatedConfig.parentEmail}) ha pausado temporalmente los gastos de tu cuenta.`
                    : `Tu padre/tutor (${updatedConfig.parentEmail}) actualizó tus reglas: Límite por compra $${updatedConfig.maxSingleTransaction.toFixed(2)}, Límite diario $${updatedConfig.maxDailySpend.toFixed(2)}.`,
                type: 'PARENTAL_CONTROL',
            },
        });
        this.eventsGateway?.notifyHouseholdChange(householdId, 'notification', 'CREATE');
        return updatedConfig;
    }
    async topUpChildAccount(currentUserId, householdId, childUserId, body) {
        const currentMember = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: currentUserId,
                    householdId,
                },
            },
            include: { user: true },
        });
        if (!currentMember || currentMember.role === client_1.Role.DEPENDENT) {
            throw new common_1.ForbiddenException('Solo un padre o administrador puede recargar saldo a una cuenta de niño.');
        }
        const amount = Number(body.amount);
        if (!amount || amount <= 0) {
            throw new common_1.BadRequestException('El monto de recarga debe ser mayor a cero.');
        }
        const configs = await parental_control_helper_1.ParentalControlHelper.getHouseholdParentalControls(this.prisma, householdId);
        const childCfg = configs.find((c) => c.childUserId === childUserId);
        if (!childCfg || !childCfg.childAccountId) {
            throw new common_1.NotFoundException('Cuenta de niño no encontrada.');
        }
        const fromAccount = await this.prisma.account.findFirst({
            where: { id: body.fromAccountId, householdId },
        });
        if (!fromAccount) {
            throw new common_1.NotFoundException('Cuenta de origen no encontrada.');
        }
        const childAccount = await this.prisma.account.findFirst({
            where: { id: childCfg.childAccountId, householdId },
        });
        if (!childAccount) {
            throw new common_1.NotFoundException('Cuenta financiera del niño no encontrada.');
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.transaction.create({
                data: {
                    householdId,
                    accountId: fromAccount.id,
                    destinationAccountId: childAccount.id,
                    createdById: currentUserId,
                    type: client_1.TransactionType.TRANSFER,
                    amount,
                    description: body.note || `💝 Recarga Control Parental para ${childCfg.childName}`,
                    date: new Date(),
                },
            });
            await tx.account.update({
                where: { id: fromAccount.id },
                data: { balance: { decrement: amount } },
            });
            await tx.account.update({
                where: { id: childAccount.id },
                data: { balance: { increment: amount } },
            });
            await tx.notification.create({
                data: {
                    userId: childUserId,
                    householdId,
                    title: '🎉 ¡Recibiste Dinero en tu Cuenta!',
                    body: `${currentMember.user.fullName || currentMember.user.email} te envió $${amount.toFixed(2)} a tu cuenta de niño.`,
                    type: 'PARENTAL_CONTROL',
                },
            });
            await tx.auditLog.create({
                data: {
                    userId: currentUserId,
                    householdId,
                    action: 'TOPUP_CHILD_ACCOUNT',
                    details: `Transfirió $${amount.toFixed(2)} desde ${fromAccount.name} a la cuenta de niño de ${childCfg.childName}`,
                },
            });
        });
        this.eventsGateway?.notifyHouseholdChange(householdId, 'transaction', 'CREATE');
        this.eventsGateway?.notifyHouseholdChange(householdId, 'account', 'UPDATE');
        this.eventsGateway?.notifyHouseholdChange(householdId, 'notification', 'CREATE');
        return {
            success: true,
            message: `Se transfirieron $${amount.toFixed(2)} exitosamente a la cuenta de ${childCfg.childName}.`,
        };
    }
    async getInvitations(householdId) {
        return this.prisma.householdInvitation.findMany({
            where: { householdId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async joinByCode(userId, code) {
        const invitation = await this.prisma.householdInvitation.findUnique({
            where: { code },
        });
        if (!invitation || invitation.status !== 'PENDING') {
            throw new common_1.NotFoundException('Invitación no válida o expirada');
        }
        const existingMembership = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId,
                    householdId: invitation.householdId,
                },
            },
        });
        if (existingMembership) {
            return { message: 'Ya eres miembro de este hogar', householdId: invitation.householdId };
        }
        await this.prisma.householdMember.create({
            data: {
                userId,
                householdId: invitation.householdId,
                role: invitation.role,
            },
        });
        await this.prisma.householdInvitation.update({
            where: { id: invitation.id },
            data: { status: 'ACCEPTED' },
        });
        await this.prisma.auditLog.create({
            data: {
                userId,
                householdId: invitation.householdId,
                action: 'JOIN_HOUSEHOLD',
                details: `Se unió al hogar mediante código de invitación`,
            },
        });
        return { message: '¡Te has unido con éxito al hogar!', householdId: invitation.householdId };
    }
    async getActivityFeed(householdId) {
        const logs = await this.prisma.auditLog.findMany({
            where: {
                householdId,
                action: { not: 'PARENTAL_CONTROL_CONFIG' },
            },
            include: {
                user: {
                    select: { id: true, fullName: true, email: true, avatarUrl: true },
                },
            },
            orderBy: { timestamp: 'desc' },
            take: 30,
        });
        return logs.map((l) => ({
            id: l.id,
            userName: l.user.fullName || l.user.email.split('@')[0],
            userEmail: l.user.email,
            action: l.action,
            details: l.details,
            timestamp: l.timestamp,
        }));
    }
    async updateRole(currentUserId, householdId, memberId, dto) {
        const currentMember = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: currentUserId,
                    householdId,
                },
            },
            include: { user: true },
        });
        if (!currentMember || currentMember.role !== client_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Solo los administradores pueden cambiar roles');
        }
        const memberToUpdate = await this.prisma.householdMember.findFirst({
            where: { id: memberId, householdId },
        });
        if (!memberToUpdate) {
            throw new common_1.NotFoundException('Miembro no encontrado en este hogar');
        }
        const updated = await this.prisma.householdMember.update({
            where: { id: memberId },
            data: {
                role: dto.role,
                ...(dto.role === client_1.Role.DEPENDENT
                    ? { customTitle: `👦 Cuenta Infantil (Tutor: ${currentMember.user.email})` }
                    : {}),
            },
            include: { user: true },
        });
        if (dto.role === client_1.Role.DEPENDENT) {
            await parental_control_helper_1.ParentalControlHelper.ensureChildSetup(this.prisma, {
                householdId,
                childUserId: updated.userId,
                childEmail: updated.user.email,
                childName: updated.user.fullName || updated.user.email.split('@')[0],
                memberId: updated.id,
                parentEmail: currentMember.user.email,
                parentUserId: currentUserId,
            });
        }
        await this.prisma.auditLog.create({
            data: {
                userId: currentUserId,
                householdId,
                action: 'UPDATE_ROLE',
                details: `Cambió el rol de ${updated.user.fullName || updated.user.email} a ${dto.role}`,
            },
        });
        return updated;
    }
    async updateCustomTitle(currentUserId, householdId, memberId, customTitle) {
        const memberToUpdate = await this.prisma.householdMember.findFirst({
            where: { id: memberId, householdId },
        });
        if (!memberToUpdate) {
            throw new common_1.NotFoundException('Miembro no encontrado en este hogar');
        }
        const updated = await this.prisma.householdMember.update({
            where: { id: memberId },
            data: { customTitle },
            include: { user: true },
        });
        await this.prisma.auditLog.create({
            data: {
                userId: currentUserId,
                householdId,
                action: 'UPDATE_TITLE',
                details: `Asignó el título "${customTitle}" a ${updated.user.fullName || updated.user.email}`,
            },
        });
        return updated;
    }
    async removeMember(currentUserId, householdId, memberId) {
        const currentMember = await this.prisma.householdMember.findUnique({
            where: {
                userId_householdId: {
                    userId: currentUserId,
                    householdId,
                },
            },
        });
        if (!currentMember || currentMember.role !== client_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Solo los administradores pueden eliminar integrantes');
        }
        const memberToDelete = await this.prisma.householdMember.findFirst({
            where: { id: memberId, householdId },
            include: { user: true },
        });
        if (!memberToDelete) {
            throw new common_1.NotFoundException('Miembro no encontrado en este hogar');
        }
        if (memberToDelete.userId === currentUserId) {
            throw new common_1.BadRequestException('No puedes eliminarte a ti mismo del hogar');
        }
        await this.prisma.householdMember.delete({
            where: { id: memberId },
        });
        await this.prisma.auditLog.create({
            data: {
                userId: currentUserId,
                householdId,
                action: 'REMOVE_MEMBER',
                details: `Eliminó a ${memberToDelete.user.fullName || memberToDelete.user.email} del hogar`,
            },
        });
        return { message: 'Integrante eliminado correctamente' };
    }
    async getSplitSummary(householdId) {
        const lastSettleLog = await this.prisma.auditLog.findFirst({
            where: {
                householdId,
                action: 'SETTLE_SPLIT',
            },
            orderBy: { timestamp: 'desc' },
        });
        const sinceDate = lastSettleLog ? lastSettleLog.timestamp : new Date(0);
        const members = await this.prisma.householdMember.findMany({
            where: { householdId },
            include: {
                user: {
                    select: { id: true, email: true, fullName: true, avatarUrl: true },
                },
            },
            orderBy: { joinedAt: 'asc' },
        });
        const transactions = await this.prisma.transaction.findMany({
            where: {
                householdId,
                type: 'EXPENSE',
                isVoided: false,
                date: { gte: sinceDate },
            },
            include: {
                createdBy: {
                    select: { id: true, fullName: true, email: true },
                },
                account: {
                    select: { id: true, name: true, currency: true },
                },
                category: true,
            },
            orderBy: { date: 'desc' },
        });
        const splitTxs = transactions.filter((t) => t.description &&
            (t.description.includes('🤝') ||
                t.description.includes('[SPLIT') ||
                t.description.includes('[COMPARTIDO') ||
                t.description.includes('Compartido')));
        const memberPayments = {};
        members.forEach((m) => {
            memberPayments[m.userId] = 0;
        });
        let totalPool = 0;
        for (const tx of splitTxs) {
            const amount = Number(tx.amount);
            const payerId = tx.createdById || members[0]?.userId;
            if (payerId && memberPayments[payerId] !== undefined) {
                memberPayments[payerId] += amount;
            }
            else if (members.length > 0) {
                memberPayments[members[0].userId] += amount;
            }
            totalPool += amount;
        }
        const adultMembers = members.filter((m) => m.role !== 'DEPENDENT');
        const splitCount = adultMembers.length > 0 ? adultMembers.length : 1;
        const fairSharePerMember = totalPool / splitCount;
        const membersSummary = members.map((m) => {
            const paid = memberPayments[m.userId] || 0;
            const isContributing = m.role !== 'DEPENDENT';
            const fairShare = isContributing ? fairSharePerMember : 0;
            const netBalance = Math.round((paid - fairShare) * 100) / 100;
            return {
                memberId: m.id,
                userId: m.userId,
                fullName: m.user.fullName || m.user.email.split('@')[0],
                email: m.user.email,
                customTitle: m.customTitle,
                role: m.role,
                paidAmount: Math.round(paid * 100) / 100,
                fairShare: Math.round(fairShare * 100) / 100,
                netBalance,
            };
        });
        const debtors = membersSummary
            .filter((m) => m.netBalance < -0.01)
            .map((m) => ({ ...m, amountOwed: Math.abs(m.netBalance) }));
        const creditors = membersSummary
            .filter((m) => m.netBalance > 0.01)
            .map((m) => ({ ...m, amountReceivable: m.netBalance }));
        const settlements = [];
        let dIdx = 0;
        let cIdx = 0;
        while (dIdx < debtors.length && cIdx < creditors.length) {
            const debtor = debtors[dIdx];
            const creditor = creditors[cIdx];
            const settleAmount = Math.min(debtor.amountOwed, creditor.amountReceivable);
            if (settleAmount > 0.01) {
                settlements.push({
                    fromUserId: debtor.userId,
                    fromName: debtor.fullName,
                    toUserId: creditor.userId,
                    toName: creditor.fullName,
                    amount: Math.round(settleAmount * 100) / 100,
                });
            }
            debtor.amountOwed -= settleAmount;
            creditor.amountReceivable -= settleAmount;
            if (debtor.amountOwed <= 0.01)
                dIdx++;
            if (creditor.amountReceivable <= 0.01)
                cIdx++;
        }
        return {
            totalPool: Math.round(totalPool * 100) / 100,
            fairSharePerMember: Math.round(fairSharePerMember * 100) / 100,
            lastSettledAt: lastSettleLog ? lastSettleLog.timestamp : null,
            membersSummary,
            settlements,
            splitTransactions: splitTxs.map((t) => ({
                id: t.id,
                date: t.date,
                amount: Number(t.amount),
                description: t.description?.replace(/\[🤝[^\]]+\]|\[SPLIT[^\]]+\]/g, '').trim() || t.description,
                payerName: t.createdBy?.fullName || t.createdBy?.email?.split('@')[0] || 'Miembro',
                accountName: t.account?.name,
                categoryName: t.category?.name || 'General',
                categoryIcon: t.category?.icon || '📦',
            })),
        };
    }
    async settleSplit(householdId, currentUserId, note) {
        const summary = await this.getSplitSummary(householdId);
        const log = await this.prisma.auditLog.create({
            data: {
                userId: currentUserId,
                householdId,
                action: 'SETTLE_SPLIT',
                details: note ||
                    `Liquidación de gastos comunes completada. Total liquidado: $${summary.totalPool.toFixed(2)} entre ${summary.membersSummary.length} miembros.`,
            },
        });
        return {
            success: true,
            message: 'Gastos comunes saldados correctamente. Las cuentas han quedado equilibradas a cero.',
            settledAt: log.timestamp,
        };
    }
};
exports.HouseholdService = HouseholdService;
exports.HouseholdService = HouseholdService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Optional)()),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        events_gateway_1.EventsGateway])
], HouseholdService);
//# sourceMappingURL=household.service.js.map