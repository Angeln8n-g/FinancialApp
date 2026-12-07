"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailSyncModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../prisma/prisma.module");
const transactions_module_1 = require("../transactions/transactions.module");
const notifications_module_1 = require("../notifications/notifications.module");
const events_module_1 = require("../events/events.module");
const currency_module_1 = require("../currency/currency.module");
const bank_email_parser_service_1 = require("./bank-email-parser.service");
const email_sync_service_1 = require("./email-sync.service");
const email_imap_worker_service_1 = require("./email-imap-worker.service");
const email_sync_controller_1 = require("./email-sync.controller");
let EmailSyncModule = class EmailSyncModule {
};
exports.EmailSyncModule = EmailSyncModule;
exports.EmailSyncModule = EmailSyncModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            transactions_module_1.TransactionsModule,
            notifications_module_1.NotificationsModule,
            events_module_1.EventsModule,
            currency_module_1.CurrencyModule,
        ],
        controllers: [email_sync_controller_1.EmailSyncController],
        providers: [
            bank_email_parser_service_1.BankEmailParserService,
            email_sync_service_1.EmailSyncService,
            email_imap_worker_service_1.EmailImapWorkerService,
        ],
        exports: [
            bank_email_parser_service_1.BankEmailParserService,
            email_sync_service_1.EmailSyncService,
            email_imap_worker_service_1.EmailImapWorkerService,
        ],
    })
], EmailSyncModule);
//# sourceMappingURL=email-sync.module.js.map