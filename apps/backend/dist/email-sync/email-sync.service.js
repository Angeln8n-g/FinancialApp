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
var EmailSyncService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailSyncService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const transactions_service_1 = require("../transactions/transactions.service");
const notifications_service_1 = require("../notifications/notifications.service");
const events_gateway_1 = require("../events/events.gateway");
const currency_service_1 = require("../currency/currency.service");
const parental_control_helper_1 = require("../household/parental-control.helper");
const bank_email_parser_service_1 = require("./bank-email-parser.service");
const email_crypto_util_1 = require("./email-crypto.util");
const email_presets_1 = require("./email-presets");
let EmailSyncService = EmailSyncService_1 = class EmailSyncService {
    prisma;
    parser;
    transactionsService;
    notificationsService;
    eventsGateway;
    currencyService;
    logger = new common_1.Logger(EmailSyncService_1.name);
    constructor(prisma, parser, transactionsService, notificationsService, eventsGateway, currencyService) {
        this.prisma = prisma;
        this.parser = parser;
        this.transactionsService = transactionsService;
        this.notificationsService = notificationsService;
        this.eventsGateway = eventsGateway;
        this.currencyService = currencyService;
    }
    async assertAdultUser(householdId, userId) {
        const childConfig = await parental_control_helper_1.ParentalControlHelper.getChildConfigIfDependent(this.prisma, householdId, userId);
        if (childConfig) {
            throw new common_1.ForbiddenException('Las cuentas infantiles no tienen permiso para configurar integraciones de correo.');
        }
    }
    sanitizeConnection(conn) {
        if (!conn)
            return null;
        const { encryptedPassword, ...safe } = conn;
        return {
            ...safe,
            hasPassword: Boolean(encryptedPassword),
        };
    }
    resolveImapConfig(input) {
        const autoPreset = (0, email_presets_1.detectPresetFromEmail)(input.emailAddress);
        const requestedKey = (input.providerPreset || '').toUpperCase();
        const preset = email_presets_1.EMAIL_PROVIDER_PRESETS[requestedKey] || autoPreset;
        const imapHost = (input.imapHost || preset.imapHost || '').trim();
        if (!imapHost) {
            throw new common_1.BadRequestException('Debes indicar el servidor IMAP (ej. imap.gmail.com) para este proveedor.');
        }
        return {
            providerPreset: preset.id,
            imapHost,
            imapPort: input.imapPort || preset.imapPort || 993,
            imapSecure: input.imapSecure !== undefined ? input.imapSecure : preset.imapSecure,
            mailboxFolder: (input.mailboxFolder || 'INBOX').trim() || 'INBOX',
        };
    }
    async getConnections(householdId, userId) {
        await this.assertAdultUser(householdId, userId);
        const connections = await this.prisma.emailConnection.findMany({
            where: { householdId },
            include: {
                defaultAccount: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                        currency: true,
                        institutionName: true,
                        lastFourDigits: true,
                    },
                },
                user: {
                    select: { id: true, fullName: true, email: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return connections.map((c) => this.sanitizeConnection(c));
    }
    async getConnectionById(householdId, id, userId) {
        if (userId) {
            await this.assertAdultUser(householdId, userId);
        }
        const conn = await this.prisma.emailConnection.findFirst({
            where: { id, householdId },
            include: {
                defaultAccount: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                        currency: true,
                        institutionName: true,
                        lastFourDigits: true,
                    },
                },
            },
        });
        if (!conn) {
            throw new common_1.NotFoundException('Conexión de correo no encontrada');
        }
        return conn;
    }
    async createOrUpdateConnection(userId, householdId, dto, baseline) {
        await this.assertAdultUser(householdId, userId);
        const emailNormalized = dto.emailAddress.trim().toLowerCase();
        const resolved = this.resolveImapConfig({
            emailAddress: emailNormalized,
            providerPreset: dto.providerPreset,
            imapHost: dto.imapHost,
            imapPort: dto.imapPort,
            imapSecure: dto.imapSecure,
            mailboxFolder: dto.mailboxFolder,
        });
        if (dto.defaultAccountId) {
            const acc = await this.prisma.account.findFirst({
                where: { id: dto.defaultAccountId, householdId },
            });
            if (!acc) {
                throw new common_1.NotFoundException('La cuenta por defecto seleccionada no existe en este hogar');
            }
        }
        const encryptedPassword = (0, email_crypto_util_1.encryptSecret)(dto.appPassword.trim());
        const initialLastSyncedUid = Math.max(0, Number(baseline.uidNext || 1) - 1);
        const existing = await this.prisma.emailConnection.findUnique({
            where: {
                householdId_emailAddress: {
                    householdId,
                    emailAddress: emailNormalized,
                },
            },
        });
        const data = {
            userId,
            householdId,
            emailAddress: emailNormalized,
            providerPreset: resolved.providerPreset,
            imapHost: resolved.imapHost,
            imapPort: resolved.imapPort,
            imapSecure: resolved.imapSecure,
            encryptedPassword,
            mailboxFolder: resolved.mailboxFolder,
            defaultAccountId: dto.defaultAccountId || null,
            senderFilter: dto.senderFilter?.trim() || null,
            isActive: true,
            status: client_1.EmailConnectionStatus.CONNECTED,
            lastError: null,
            lastConnectedAt: new Date(),
            lastSyncedUid: existing?.lastSyncedUid ?? initialLastSyncedUid,
            lastUidValidity: existing?.lastUidValidity ?? baseline.uidValidity,
        };
        const saved = existing
            ? await this.prisma.emailConnection.update({
                where: { id: existing.id },
                data,
                include: {
                    defaultAccount: {
                        select: {
                            id: true,
                            name: true,
                            type: true,
                            currency: true,
                            institutionName: true,
                            lastFourDigits: true,
                        },
                    },
                },
            })
            : await this.prisma.emailConnection.create({
                data,
                include: {
                    defaultAccount: {
                        select: {
                            id: true,
                            name: true,
                            type: true,
                            currency: true,
                            institutionName: true,
                            lastFourDigits: true,
                        },
                    },
                },
            });
        return this.sanitizeConnection(saved);
    }
    async updateConnection(householdId, userId, id, dto) {
        const existing = await this.getConnectionById(householdId, id, userId);
        if (dto.defaultAccountId) {
            const acc = await this.prisma.account.findFirst({
                where: { id: dto.defaultAccountId, householdId },
            });
            if (!acc) {
                throw new common_1.NotFoundException('La cuenta por defecto seleccionada no existe');
            }
        }
        const updateData = {};
        if (dto.appPassword && dto.appPassword.trim()) {
            updateData.encryptedPassword = (0, email_crypto_util_1.encryptSecret)(dto.appPassword.trim());
            updateData.lastError = null;
        }
        if (dto.providerPreset !== undefined)
            updateData.providerPreset = dto.providerPreset;
        if (dto.imapHost !== undefined)
            updateData.imapHost = dto.imapHost.trim();
        if (dto.imapPort !== undefined)
            updateData.imapPort = dto.imapPort;
        if (dto.imapSecure !== undefined)
            updateData.imapSecure = dto.imapSecure;
        if (dto.mailboxFolder !== undefined)
            updateData.mailboxFolder = dto.mailboxFolder.trim() || 'INBOX';
        if (dto.defaultAccountId !== undefined)
            updateData.defaultAccountId = dto.defaultAccountId || null;
        if (dto.senderFilter !== undefined)
            updateData.senderFilter = dto.senderFilter?.trim() || null;
        if (dto.isActive !== undefined) {
            updateData.isActive = dto.isActive;
            updateData.status = dto.isActive
                ? client_1.EmailConnectionStatus.CONNECTED
                : client_1.EmailConnectionStatus.PAUSED;
        }
        const updated = await this.prisma.emailConnection.update({
            where: { id: existing.id },
            data: updateData,
            include: {
                defaultAccount: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                        currency: true,
                        institutionName: true,
                        lastFourDigits: true,
                    },
                },
            },
        });
        return this.sanitizeConnection(updated);
    }
    async deleteConnection(householdId, userId, id) {
        const existing = await this.getConnectionById(householdId, id, userId);
        await this.prisma.emailConnection.delete({ where: { id: existing.id } });
        return { success: true, id: existing.id };
    }
    async getLogs(householdId, userId, connectionId) {
        await this.assertAdultUser(householdId, userId);
        return this.prisma.emailSyncLog.findMany({
            where: {
                householdId,
                ...(connectionId ? { connectionId } : {}),
            },
            include: {
                matchedAccount: {
                    select: { id: true, name: true, type: true, currency: true, lastFourDigits: true },
                },
                transaction: {
                    select: { id: true, amount: true, type: true, description: true, date: true },
                },
                connection: {
                    select: { id: true, emailAddress: true },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: 60,
        });
    }
    async matchAccountForEmail(householdId, parsed, defaultAccountId) {
        const [allAccounts, childConfigs] = await Promise.all([
            this.prisma.account.findMany({
                where: { householdId },
                orderBy: { createdAt: 'asc' },
            }),
            parental_control_helper_1.ParentalControlHelper.getHouseholdParentalControls(this.prisma, householdId).catch(() => []),
        ]);
        const childAccountIds = new Set((childConfigs || []).map((c) => c.childAccountId).filter(Boolean));
        const candidateAccounts = allAccounts.filter((a) => !childAccountIds.has(a.id));
        if (candidateAccounts.length === 0) {
            return null;
        }
        let bestAccount = candidateAccounts[0];
        let bestScore = -1;
        for (const acc of candidateAccounts) {
            let score = 0;
            const accNameLower = (acc.name || '').toLowerCase();
            const accInstLower = (acc.institutionName || '').toLowerCase();
            if (parsed.lastFourDigits) {
                const digits = parsed.lastFourDigits;
                const nameDigitRegex = new RegExp(`(?:\\*|\\b)${digits}\\b`);
                if (acc.lastFourDigits === digits ||
                    nameDigitRegex.test(acc.name || '')) {
                    score += 70;
                }
            }
            if (parsed.bankName) {
                const bankLower = parsed.bankName.toLowerCase();
                const bankTokens = bankLower
                    .split(/\s+/)
                    .filter((t) => t.length >= 3 && t !== 'banco' && t !== 'bank');
                const matchesInstitution = (accInstLower &&
                    (accInstLower.includes(bankLower) ||
                        bankLower.includes(accInstLower))) ||
                    accNameLower.includes(bankLower) ||
                    bankTokens.some((tok) => accInstLower.includes(tok) || accNameLower.includes(tok));
                if (matchesInstitution) {
                    score += 40;
                }
            }
            if (parsed.cardHint === 'CREDIT_CARD' && acc.type === client_1.AccountType.CREDIT_CARD) {
                score += 15;
            }
            else if ((parsed.cardHint === 'BANK_ACCOUNT' || parsed.cardHint === 'DEBIT_CARD') &&
                (acc.type === client_1.AccountType.BANK_ACCOUNT ||
                    acc.type === client_1.AccountType.SAVINGS ||
                    acc.type === client_1.AccountType.PAYROLL)) {
                score += 15;
            }
            else if ((parsed.operationKind === 'DEPOSIT' ||
                parsed.operationKind === 'WITHDRAWAL' ||
                parsed.operationKind === 'TRANSFER_IN') &&
                (acc.type === client_1.AccountType.BANK_ACCOUNT ||
                    acc.type === client_1.AccountType.SAVINGS ||
                    acc.type === client_1.AccountType.PAYROLL)) {
                score += 10;
            }
            if (parsed.currency &&
                acc.currency &&
                parsed.currency.toUpperCase() === acc.currency.toUpperCase()) {
                score += 10;
            }
            if (defaultAccountId && acc.id === defaultAccountId) {
                score += 20;
            }
            if (score > bestScore) {
                bestScore = score;
                bestAccount = acc;
            }
        }
        if (bestScore <= 20 && defaultAccountId) {
            const explicitDefault = candidateAccounts.find((a) => a.id === defaultAccountId);
            if (explicitDefault)
                return explicitDefault;
        }
        return bestAccount;
    }
    async matchCategoryForEmail(householdId, parsed) {
        const categories = await this.prisma.category.findMany({
            where: { householdId },
        });
        if (categories.length === 0)
            return null;
        const hay = `${parsed.merchant || ''} ${parsed.description || ''} ${parsed.cleanSnippet || ''}`.toLowerCase();
        for (const cat of categories) {
            if (hay.includes(cat.name.toLowerCase())) {
                return cat;
            }
        }
        const keywordGroups = [
            {
                groupNames: ['Supermercado', 'Alimentos', 'Compras'],
                words: ['super', 'supermercado', 'sirena', 'nacional', 'jumbo', 'bravo', 'ole', 'walmart', 'carrefour', 'mercadona', 'costco', 'market'],
            },
            {
                groupNames: ['Comida', 'Restaurantes', 'Alimentación'],
                words: ['restaurante', 'cafe', 'café', 'starbucks', 'mcdonald', 'burger', 'pizza', 'sushi', 'uber eats', 'pedidosya', 'rappi', 'doordash', 'bistro', 'almuerzo', 'cena'],
            },
            {
                groupNames: ['Transporte', 'Combustible', 'Movilidad'],
                words: ['gasolina', 'combustible', 'shell', 'texaco', 'total', 'puma', 'uber', 'didi', 'indrive', 'taxi', 'peaje', 'estacionamiento', 'parqueo'],
            },
            {
                groupNames: ['Salud', 'Medicamentos', 'Farmacia'],
                words: ['farmacia', 'carol', 'los hidalgos', 'cvs', 'walgreens', 'clinica', 'clínica', 'hospital', 'laboratorio', 'doctor', 'medico', 'médico'],
            },
            {
                groupNames: ['Entretenimiento', 'Suscripciones', 'Ocio'],
                words: ['netflix', 'spotify', 'disney', 'hbo', 'apple', 'youtube', 'amazon prime', 'steam', 'playstation', 'cine', 'caribbean cinemas'],
            },
            {
                groupNames: ['Servicios', 'Hogar'],
                words: ['claro', 'altice', 'edesur', 'edenorte', 'edeeste', 'internet', 'telefono', 'teléfono', 'electricidad', 'agua', 'luz', 'alquiler', 'renta'],
            },
            {
                groupNames: ['Nómina', 'Salario', 'Ingresos', 'Depósito'],
                words: ['nómina', 'nomina', 'salario', 'sueldo', 'quincena', 'depósito', 'deposito', 'transferencia recibida', 'abono'],
            },
            {
                groupNames: ['Efectivo', 'Retiros', 'Cajero', 'General'],
                words: ['retiro', 'cajero', 'atm'],
            },
        ];
        if (parsed.type === client_1.TransactionType.INCOME) {
            const incomeCat = categories.find((c) => /(salario|sueldo|n[oó]mina|ingreso|dep[oó]sito)/i.test(c.name));
            if (incomeCat)
                return incomeCat;
        }
        for (const group of keywordGroups) {
            if (group.words.some((w) => hay.includes(w))) {
                const matched = categories.find((c) => group.groupNames.some((g) => c.name.toLowerCase().includes(g.toLowerCase().split(' ')[0])));
                if (matched)
                    return matched;
            }
        }
        return categories[0];
    }
    async processIncomingEmail(connection, rawMessage) {
        const cleanMessageId = (rawMessage.messageId ||
            `${connection.id}:${rawMessage.uid || Date.now()}:${rawMessage.subject}`).slice(0, 250);
        const existingLog = await this.prisma.emailSyncLog.findUnique({
            where: {
                connectionId_messageId: {
                    connectionId: connection.id,
                    messageId: cleanMessageId,
                },
            },
        });
        if (existingLog) {
            return { status: client_1.EmailSyncResultStatus.DUPLICATE, log: existingLog };
        }
        const parsed = this.parser.parseBankEmail({
            fromAddress: rawMessage.fromAddress,
            fromName: rawMessage.fromName,
            subject: rawMessage.subject,
            textBody: rawMessage.textBody,
            htmlBody: rawMessage.htmlBody,
            date: rawMessage.date,
            senderFilter: connection.senderFilter,
        });
        const receivedAt = rawMessage.date ? new Date(rawMessage.date) : new Date();
        if (!parsed.isBankingTransaction || !parsed.amount || !parsed.type) {
            const shouldRecordIgnored = Boolean(rawMessage.isFinancialSenderHint) ||
                parsed.isFinancialSender ||
                Boolean(connection.senderFilter);
            if (shouldRecordIgnored) {
                await this.prisma.emailSyncLog.create({
                    data: {
                        connectionId: connection.id,
                        householdId: connection.householdId,
                        messageId: cleanMessageId,
                        imapUid: rawMessage.uid ?? null,
                        fromAddress: rawMessage.fromAddress.slice(0, 250),
                        subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
                        receivedAt,
                        snippet: parsed.cleanSnippet,
                        status: client_1.EmailSyncResultStatus.IGNORED_NON_BANKING,
                        errorMessage: parsed.ignoreReason || 'Correo no transaccional',
                    },
                });
            }
            return {
                status: client_1.EmailSyncResultStatus.IGNORED_NON_BANKING,
                reason: parsed.ignoreReason,
                parsed,
            };
        }
        const matchedAccount = await this.matchAccountForEmail(connection.householdId, parsed, connection.defaultAccountId);
        if (!matchedAccount) {
            const failedLog = await this.prisma.emailSyncLog.create({
                data: {
                    connectionId: connection.id,
                    householdId: connection.householdId,
                    messageId: cleanMessageId,
                    imapUid: rawMessage.uid ?? null,
                    fromAddress: rawMessage.fromAddress.slice(0, 250),
                    subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
                    receivedAt,
                    snippet: parsed.cleanSnippet,
                    status: client_1.EmailSyncResultStatus.FAILED,
                    detectedType: parsed.type,
                    detectedAmount: parsed.amount,
                    detectedCurrency: parsed.currency || null,
                    detectedMerchant: parsed.merchant || null,
                    detectedBank: parsed.bankName || null,
                    detectedLastFour: parsed.lastFourDigits || null,
                    errorMessage: 'No existe ninguna cuenta financiera registrada en el hogar.',
                },
            });
            return { status: client_1.EmailSyncResultStatus.FAILED, log: failedLog };
        }
        const matchedCategory = await this.matchCategoryForEmail(connection.householdId, parsed);
        let finalAmount = parsed.amount;
        let finalDescription = parsed.description || 'Movimiento Bancario [Auto-Email]';
        if (parsed.currency &&
            matchedAccount.currency &&
            parsed.currency.toUpperCase() !== matchedAccount.currency.toUpperCase() &&
            this.currencyService) {
            const converted = this.currencyService.convert(parsed.amount, parsed.currency, matchedAccount.currency);
            if (converted > 0) {
                finalAmount = converted;
                finalDescription = `${finalDescription.replace(' [Auto-Email]', '')} (Orig: ${parsed.currency} ${parsed.amount.toFixed(2)}) [Auto-Email]`;
            }
        }
        const windowStart = new Date(receivedAt.getTime() - 3 * 60 * 1000);
        const windowEnd = new Date(receivedAt.getTime() + 3 * 60 * 1000);
        const nearDuplicate = await this.prisma.transaction.findFirst({
            where: {
                householdId: connection.householdId,
                accountId: matchedAccount.id,
                type: parsed.type,
                amount: finalAmount,
                description: finalDescription,
                isVoided: false,
                date: { gte: windowStart, lte: windowEnd },
            },
        });
        if (nearDuplicate) {
            const dupLog = await this.prisma.emailSyncLog.create({
                data: {
                    connectionId: connection.id,
                    householdId: connection.householdId,
                    messageId: cleanMessageId,
                    imapUid: rawMessage.uid ?? null,
                    fromAddress: rawMessage.fromAddress.slice(0, 250),
                    subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
                    receivedAt,
                    snippet: parsed.cleanSnippet,
                    status: client_1.EmailSyncResultStatus.DUPLICATE,
                    detectedType: parsed.type,
                    detectedAmount: finalAmount,
                    detectedCurrency: matchedAccount.currency,
                    detectedMerchant: parsed.merchant || null,
                    detectedBank: parsed.bankName || null,
                    detectedLastFour: parsed.lastFourDigits || null,
                    matchedAccountId: matchedAccount.id,
                    transactionId: nearDuplicate.id,
                    errorMessage: 'Transacción duplicada detectada en ventana de 3 minutos',
                },
            });
            return { status: client_1.EmailSyncResultStatus.DUPLICATE, log: dupLog };
        }
        try {
            const createdTx = await this.transactionsService.create(connection.householdId, {
                accountId: matchedAccount.id,
                categoryId: matchedCategory?.id,
                type: parsed.type,
                amount: finalAmount,
                description: finalDescription,
                date: parsed.transactionDate.toISOString(),
            }, connection.userId);
            if (matchedAccount.type === client_1.AccountType.CREDIT_CARD && this.prisma.debt?.findFirst) {
                const linkedDebt = await this.prisma.debt.findFirst({
                    where: {
                        accountId: matchedAccount.id,
                        householdId: connection.householdId,
                        isPaidOff: false,
                    },
                });
                if (linkedDebt && this.prisma.debt?.update) {
                    const currentDebt = Number(linkedDebt.remainingAmount || 0);
                    const nextDebt = parsed.type === client_1.TransactionType.EXPENSE
                        ? currentDebt + finalAmount
                        : Math.max(0, currentDebt - finalAmount);
                    await this.prisma.debt.update({
                        where: { id: linkedDebt.id },
                        data: {
                            remainingAmount: nextDebt,
                            isPaidOff: nextDebt <= 0,
                        },
                    });
                }
            }
            const log = await this.prisma.emailSyncLog.create({
                data: {
                    connectionId: connection.id,
                    householdId: connection.householdId,
                    messageId: cleanMessageId,
                    imapUid: rawMessage.uid ?? null,
                    fromAddress: rawMessage.fromAddress.slice(0, 250),
                    subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
                    receivedAt,
                    snippet: parsed.cleanSnippet,
                    status: client_1.EmailSyncResultStatus.PROCESSED,
                    detectedType: parsed.type,
                    detectedAmount: finalAmount,
                    detectedCurrency: matchedAccount.currency,
                    detectedMerchant: parsed.merchant || null,
                    detectedBank: parsed.bankName || null,
                    detectedLastFour: parsed.lastFourDigits || null,
                    matchedAccountId: matchedAccount.id,
                    transactionId: createdTx.id,
                },
            });
            await this.prisma.emailConnection.update({
                where: { id: connection.id },
                data: {
                    processedCount: { increment: 1 },
                    lastEmailAt: new Date(),
                },
            });
            const sign = parsed.type === client_1.TransactionType.INCOME ? '+' : '-';
            const actionVerb = parsed.type === client_1.TransactionType.INCOME ? 'Ingreso detectado' : 'Consumo detectado';
            if (this.notificationsService) {
                await this.notificationsService
                    .createNotification({
                    userId: connection.userId,
                    householdId: connection.householdId,
                    title: `${actionVerb} por correo (${sign}$${finalAmount.toFixed(2)})`,
                    body: `${parsed.merchant || 'Operación bancaria'} registrado automáticamente en ${matchedAccount.name}.`,
                    type: 'EMAIL_AUTO_SYNC',
                    metadata: {
                        transactionId: createdTx.id,
                        accountId: matchedAccount.id,
                        connectionId: connection.id,
                    },
                })
                    .catch((err) => this.logger.warn(`No se pudo crear notificación EMAIL_AUTO_SYNC: ${err.message}`));
            }
            this.eventsGateway?.notifyHouseholdChange(connection.householdId, 'email_sync', 'PROCESSED', connection.userId);
            this.eventsGateway?.notifyHouseholdChange(connection.householdId, 'account', 'UPDATE', connection.userId);
            return {
                status: client_1.EmailSyncResultStatus.PROCESSED,
                log,
                transaction: createdTx,
                matchedAccount,
                matchedCategory,
                parsed,
            };
        }
        catch (err) {
            const failedLog = await this.prisma.emailSyncLog.create({
                data: {
                    connectionId: connection.id,
                    householdId: connection.householdId,
                    messageId: cleanMessageId,
                    imapUid: rawMessage.uid ?? null,
                    fromAddress: rawMessage.fromAddress.slice(0, 250),
                    subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
                    receivedAt,
                    snippet: parsed.cleanSnippet,
                    status: client_1.EmailSyncResultStatus.FAILED,
                    detectedType: parsed.type,
                    detectedAmount: finalAmount,
                    detectedCurrency: matchedAccount.currency,
                    detectedMerchant: parsed.merchant || null,
                    detectedBank: parsed.bankName || null,
                    detectedLastFour: parsed.lastFourDigits || null,
                    matchedAccountId: matchedAccount.id,
                    errorMessage: err?.message || 'Error al registrar transacción automática',
                },
            });
            return { status: client_1.EmailSyncResultStatus.FAILED, log: failedLog, error: err?.message };
        }
    }
    async simulateBankEmail(userId, householdId, dto) {
        await this.assertAdultUser(householdId, userId);
        let connection = dto.connectionId
            ? await this.prisma.emailConnection.findFirst({
                where: { id: dto.connectionId, householdId },
            })
            : await this.prisma.emailConnection.findFirst({
                where: { householdId },
                orderBy: { createdAt: 'desc' },
            });
        const parsed = this.parser.parseBankEmail({
            fromAddress: dto.fromAddress,
            subject: dto.subject,
            textBody: dto.body,
            date: new Date(),
            senderFilter: connection?.senderFilter,
        });
        const matchedAccount = parsed.isBankingTransaction
            ? await this.matchAccountForEmail(householdId, parsed, connection?.defaultAccountId)
            : null;
        const matchedCategory = parsed.isBankingTransaction
            ? await this.matchCategoryForEmail(householdId, parsed)
            : null;
        if (dto.dryRun) {
            return {
                dryRun: true,
                parsed,
                matchedAccount: matchedAccount
                    ? {
                        id: matchedAccount.id,
                        name: matchedAccount.name,
                        type: matchedAccount.type,
                        currency: matchedAccount.currency,
                        lastFourDigits: matchedAccount.lastFourDigits,
                        institutionName: matchedAccount.institutionName,
                    }
                    : null,
                matchedCategory: matchedCategory
                    ? { id: matchedCategory.id, name: matchedCategory.name }
                    : null,
            };
        }
        if (!parsed.isBankingTransaction || !parsed.amount || !parsed.type) {
            throw new common_1.BadRequestException(parsed.ignoreReason ||
                'El correo simulado no pudo interpretarse como una operación bancaria válida.');
        }
        if (connection) {
            const result = await this.processIncomingEmail(connection, {
                messageId: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                fromAddress: dto.fromAddress,
                subject: dto.subject,
                textBody: dto.body,
                date: new Date(),
                isFinancialSenderHint: true,
            });
            return {
                dryRun: false,
                ...result,
            };
        }
        if (!matchedAccount) {
            throw new common_1.NotFoundException('No hay cuentas registradas en el hogar para aplicar la operación.');
        }
        let finalAmount = parsed.amount;
        let finalDescription = parsed.description || 'Movimiento Bancario [Auto-Email]';
        if (parsed.currency &&
            matchedAccount.currency &&
            parsed.currency.toUpperCase() !== matchedAccount.currency.toUpperCase() &&
            this.currencyService) {
            const converted = this.currencyService.convert(parsed.amount, parsed.currency, matchedAccount.currency);
            if (converted > 0) {
                finalAmount = converted;
                finalDescription = `${finalDescription.replace(' [Auto-Email]', '')} (Orig: ${parsed.currency} ${parsed.amount.toFixed(2)}) [Auto-Email]`;
            }
        }
        const transaction = await this.transactionsService.create(householdId, {
            accountId: matchedAccount.id,
            categoryId: matchedCategory?.id,
            type: parsed.type,
            amount: finalAmount,
            description: finalDescription,
            date: parsed.transactionDate.toISOString(),
        }, userId);
        if (matchedAccount.type === client_1.AccountType.CREDIT_CARD && this.prisma.debt?.findFirst) {
            const linkedDebt = await this.prisma.debt.findFirst({
                where: {
                    accountId: matchedAccount.id,
                    householdId,
                    isPaidOff: false,
                },
            });
            if (linkedDebt && this.prisma.debt?.update) {
                const currentDebt = Number(linkedDebt.remainingAmount || 0);
                const nextDebt = parsed.type === client_1.TransactionType.EXPENSE
                    ? currentDebt + finalAmount
                    : Math.max(0, currentDebt - finalAmount);
                await this.prisma.debt.update({
                    where: { id: linkedDebt.id },
                    data: {
                        remainingAmount: nextDebt,
                        isPaidOff: nextDebt <= 0,
                    },
                });
            }
        }
        this.eventsGateway?.notifyHouseholdChange(householdId, 'email_sync', 'PROCESSED', userId);
        return {
            dryRun: false,
            status: client_1.EmailSyncResultStatus.PROCESSED,
            transaction,
            matchedAccount,
            matchedCategory,
            parsed,
        };
    }
};
exports.EmailSyncService = EmailSyncService;
exports.EmailSyncService = EmailSyncService = EmailSyncService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, common_1.Optional)()),
    __param(4, (0, common_1.Optional)()),
    __param(5, (0, common_1.Optional)()),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        bank_email_parser_service_1.BankEmailParserService,
        transactions_service_1.TransactionsService,
        notifications_service_1.NotificationsService,
        events_gateway_1.EventsGateway,
        currency_service_1.CurrencyService])
], EmailSyncService);
//# sourceMappingURL=email-sync.service.js.map