"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BankEmailParserService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const KNOWN_PROMO_MERCHANTS = [
    { pattern: /\bsupermercado\s+nacional\b|\bnacional\b/i, canonical: 'Supermercado Nacional', categoryHint: 'Supermercado' },
    { pattern: /\bsirena\b|\bla\s+sirena\b/i, canonical: 'Sirena', categoryHint: 'Supermercado' },
    { pattern: /\bjumbo\b/i, canonical: 'Jumbo', categoryHint: 'Supermercado' },
    { pattern: /\bsupermercado\s+bravo\b|\bbravo\b/i, canonical: 'Supermercado Bravo', categoryHint: 'Supermercado' },
    { pattern: /\bpricesmart\b/i, canonical: 'PriceSmart', categoryHint: 'Supermercado' },
    { pattern: /\bwalmart\b/i, canonical: 'Walmart', categoryHint: 'Supermercado' },
    { pattern: /\bcarrefour\b/i, canonical: 'Carrefour', categoryHint: 'Supermercado' },
    { pattern: /\bfarmacia\s+carol\b|\bcarol\b/i, canonical: 'Farmacia Carol', categoryHint: 'Salud & Farmacia' },
    { pattern: /\bfarmacia\s+los\s+hidalgos\b|\blos\s+hidalgos\b/i, canonical: 'Farmacia Los Hidalgos', categoryHint: 'Salud & Farmacia' },
    { pattern: /\buber\s+eats\b/i, canonical: 'Uber Eats', categoryHint: 'Comida & Restaurantes' },
    { pattern: /\bpedidos\s*ya\b/i, canonical: 'PedidosYa', categoryHint: 'Comida & Restaurantes' },
    { pattern: /\brappi\b/i, canonical: 'Rappi', categoryHint: 'Comida & Restaurantes' },
    { pattern: /\bstarbucks\b/i, canonical: 'Starbucks', categoryHint: 'Comida & Restaurantes' },
    { pattern: /\bamazon\b/i, canonical: 'Amazon', categoryHint: 'Compras & Tiendas' },
    { pattern: /\bmercado\s*libre\b/i, canonical: 'Mercado Libre', categoryHint: 'Compras & Tiendas' },
    { pattern: /\bshell\b/i, canonical: 'Shell', categoryHint: 'Transporte & Combustible' },
    { pattern: /\btexaco\b/i, canonical: 'Texaco', categoryHint: 'Transporte & Combustible' },
    { pattern: /\bpuma\s+energy\b|\bpuma\b/i, canonical: 'Puma Energy', categoryHint: 'Transporte & Combustible' },
    { pattern: /\bcaribbean\s+cinemas\b/i, canonical: 'Caribbean Cinemas', categoryHint: 'Entretenimiento' },
    { pattern: /\bnetflix\b/i, canonical: 'Netflix', categoryHint: 'Entretenimiento' },
    { pattern: /\bspotify\b/i, canonical: 'Spotify', categoryHint: 'Entretenimiento' },
];
const SPANISH_MONTHS = {
    enero: 0,
    ene: 0,
    febrero: 1,
    feb: 1,
    marzo: 2,
    mar: 2,
    abril: 3,
    abr: 3,
    mayo: 4,
    may: 4,
    junio: 5,
    jun: 5,
    julio: 6,
    jul: 6,
    agosto: 7,
    ago: 7,
    septiembre: 8,
    setiembre: 8,
    sep: 8,
    octubre: 9,
    oct: 9,
    noviembre: 10,
    nov: 10,
    diciembre: 11,
    dic: 11,
};
const KNOWN_BANKS = [
    { pattern: /\bbanco\s+popular\b|\bpopular\s+en\s+l[ií]nea\b|\bbpd\b/i, canonical: 'Banco Popular' },
    { pattern: /\bbhd\b|\bbanco\s+bhd\b|\bbhd\s+le[oó]n\b/i, canonical: 'Banco BHD' },
    { pattern: /\bbanreservas\b|\bbanco\s+de\s+reservas\b/i, canonical: 'Banreservas' },
    { pattern: /\bqik\b/i, canonical: 'Qik Banco Digital' },
    { pattern: /\bscotiabank\b/i, canonical: 'Scotiabank' },
    { pattern: /\bpromerica\b/i, canonical: 'Banco Promerica' },
    { pattern: /\bapap\b|\basociaci[oó]n\s+popular\b/i, canonical: 'APAP' },
    { pattern: /\bbanco\s+santa\s+cruz\b|\bsanta\s+cruz\b/i, canonical: 'Banco Santa Cruz' },
    { pattern: /\bbanesco\b/i, canonical: 'Banesco' },
    { pattern: /\bbac\s+credomatic\b|\bbac\b/i, canonical: 'BAC Credomatic' },
    { pattern: /\bbancolombia\b/i, canonical: 'Bancolombia' },
    { pattern: /\bdavivienda\b/i, canonical: 'Davivienda' },
    { pattern: /\bnequi\b/i, canonical: 'Nequi' },
    { pattern: /\bbbva\b/i, canonical: 'BBVA' },
    { pattern: /\bsantander\b/i, canonical: 'Santander' },
    { pattern: /\bbanorte\b/i, canonical: 'Banorte' },
    { pattern: /\bcitibanamex\b|\bbanamex\b/i, canonical: 'Citibanamex' },
    { pattern: /\bhsbc\b/i, canonical: 'HSBC' },
    { pattern: /\bnu\s+bank\b|\bnubank\b|\bcuenta\s+nu\b/i, canonical: 'Nu' },
    { pattern: /\bmercado\s*pago\b/i, canonical: 'Mercado Pago' },
    { pattern: /\bchase\b/i, canonical: 'Chase' },
    { pattern: /\bbank\s+of\s+america\b|\bbofa\b/i, canonical: 'Bank of America' },
    { pattern: /\bwells\s+fargo\b/i, canonical: 'Wells Fargo' },
    { pattern: /\bcitibank\b|\bciti\b/i, canonical: 'Citi' },
    { pattern: /\bcapital\s+one\b/i, canonical: 'Capital One' },
    { pattern: /\bamerican\s+express\b|\bamex\b/i, canonical: 'American Express' },
    { pattern: /\brevolut\b/i, canonical: 'Revolut' },
    { pattern: /\bwise\b|\btransferwise\b/i, canonical: 'Wise' },
    { pattern: /\bpaypal\b/i, canonical: 'PayPal' },
    { pattern: /\bzelle\b/i, canonical: 'Zelle' },
];
const HTML_ENTITIES = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&aacute;': 'á',
    '&eacute;': 'é',
    '&iacute;': 'í',
    '&oacute;': 'ó',
    '&uacute;': 'ú',
    '&ntilde;': 'ñ',
    '&Aacute;': 'Á',
    '&Eacute;': 'É',
    '&Iacute;': 'Í',
    '&Oacute;': 'Ó',
    '&Uacute;': 'Ú',
    '&Ntilde;': 'Ñ',
    '&euro;': '€',
    '&#36;': '$',
    '&pound;': '£',
};
let BankEmailParserService = class BankEmailParserService {
    extractCleanText(subject, textBody, htmlBody) {
        const htmlToText = (html) => {
            let cleaned = html
                .replace(/<style[\s\S]*?<\/style>/gi, ' ')
                .replace(/<script[\s\S]*?<\/script>/gi, ' ')
                .replace(/<\s*(br|\/p|\/div|\/tr|\/li|\/h[1-6])\b[^>]*>/gi, '\n')
                .replace(/<\s*(td|th)\b[^>]*>/gi, ' ')
                .replace(/<[^>]+>/g, ' ');
            cleaned = cleaned.replace(/&[a-zA-Z0-9#]+;/g, (entity) => {
                if (HTML_ENTITIES[entity])
                    return HTML_ENTITIES[entity];
                if (entity.startsWith('&#x')) {
                    const code = parseInt(entity.slice(3, -1), 16);
                    return Number.isNaN(code) ? ' ' : String.fromCharCode(code);
                }
                if (entity.startsWith('&#')) {
                    const code = parseInt(entity.slice(2, -1), 10);
                    return Number.isNaN(code) ? ' ' : String.fromCharCode(code);
                }
                return ' ';
            });
            return cleaned;
        };
        const plain = (textBody || '').trim();
        const fromHtml = htmlBody ? htmlToText(htmlBody).trim() : '';
        let primaryBody = plain;
        if (!primaryBody || (fromHtml.length > plain.length * 1.4 && plain.length < 180)) {
            primaryBody = fromHtml || plain;
        }
        const combined = `${subject || ''}\n${primaryBody}`;
        return combined
            .split(/\r?\n/)
            .map((line) => line.replace(/[ \t]+/g, ' ').trim())
            .filter((line) => line.length > 0)
            .join('\n');
    }
    looksLikeFinancialSender(fromAddress, fromName) {
        const target = `${fromAddress || ''} ${fromName || ''}`.toLowerCase();
        if (/(banco|bank|notificacion|notificaciones|alertas?|alerts?|tarjeta|cards?|banca|credito|credit|fintech|paypal|zelle|revolut|wise|nequi|banreservas|popular|bhd|scotiabank|promerica|bbva|santander|chase|bofa|wellsfargo|citibank|amex|capitalone|bancolombia|davivienda|mercadopago)/i.test(target)) {
            return true;
        }
        return KNOWN_BANKS.some((b) => b.pattern.test(target));
    }
    matchesSenderFilter(fromAddress, fromName, senderFilter) {
        if (!senderFilter || !senderFilter.trim())
            return true;
        const tokens = senderFilter
            .split(/[,;\n]+/)
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean);
        if (tokens.length === 0)
            return true;
        const hay = `${fromAddress || ''} ${fromName || ''}`.toLowerCase();
        return tokens.some((token) => hay.includes(token));
    }
    normalizeNumber(rawNum) {
        let s = (rawNum || '').trim();
        if (!s)
            return NaN;
        if (s.includes(',') && s.includes('.')) {
            if (s.indexOf(',') < s.indexOf('.')) {
                s = s.replace(/,/g, '');
            }
            else {
                s = s.replace(/\./g, '').replace(',', '.');
            }
        }
        else if (s.includes(',')) {
            const parts = s.split(',');
            if (parts.length === 2 && parts[1].length === 3 && parts[0].length >= 1) {
                s = parts.join('');
            }
            else if (parts.length > 2) {
                s = parts.join('');
            }
            else {
                s = s.replace(',', '.');
            }
        }
        const val = parseFloat(s);
        return Number.isNaN(val) ? NaN : val;
    }
    detectCurrency(text) {
        if (/\bRD\$|\bDOP\b|pesos\s+dominicanos/i.test(text))
            return 'DOP';
        if (/\bUS\$|\bUSD\b|d[oó]lares/i.test(text))
            return 'USD';
        if (/\bEUR\b|€|euros?\b/i.test(text))
            return 'EUR';
        if (/\bMXN\b|pesos\s+mexicanos/i.test(text))
            return 'MXN';
        if (/\bCOP\b|pesos\s+colombianos/i.test(text))
            return 'COP';
        if (/\bPEN\b|\bS\/\s*\d/i.test(text))
            return 'PEN';
        if (/\bARS\b/i.test(text))
            return 'ARS';
        if (/\bCLP\b/i.test(text))
            return 'CLP';
        if (/\bGBP\b|£/i.test(text))
            return 'GBP';
        if (/\bBRL\b|\bR\$\s*\d/i.test(text))
            return 'BRL';
        return undefined;
    }
    extractAmount(cleanText) {
        const labeledRegex = /(?:monto(?:\s+de\s+la\s+operaci[oó]n|\s+total)?|valor|importe(?:\s+total)?|total(?:\s+a\s+pagar)?|cantidad|consumo\s+por|compra\s+por|retiro\s+por|dep[oó]sito\s+por|abono\s+por|transferencia\s+por|amount|charged)\s*[:\-]?\s*(RD\$|US\$|USD|DOP|EUR|MXN|COP|PEN|ARS|CLP|GBP|BRL|S\/|R\$|[$€£])?\s*([0-9]{1,3}(?:[,\.][0-9]{3})*(?:[,\.][0-9]{1,2})?|[0-9]+(?:[,\.][0-9]{1,2})?)/i;
        const labeledMatch = cleanText.match(labeledRegex);
        if (labeledMatch) {
            const val = this.normalizeNumber(labeledMatch[2]);
            if (!Number.isNaN(val) && val > 0) {
                const currFromPrefix = labeledMatch[1]
                    ? this.detectCurrency(labeledMatch[1])
                    : undefined;
                return {
                    amount: Math.round(val * 100) / 100,
                    currency: currFromPrefix || this.detectCurrency(cleanText),
                };
            }
        }
        const currencyRegex = /(RD\$|US\$|USD|DOP|EUR|MXN|COP|PEN|ARS|CLP|GBP|BRL|S\/|R\$|[$€£])\s*([0-9]{1,3}(?:[,\.][0-9]{3})*(?:[,\.][0-9]{1,2})?|[0-9]+(?:[,\.][0-9]{1,2})?)/gi;
        const candidates = [];
        let match;
        while ((match = currencyRegex.exec(cleanText)) !== null) {
            const idx = match.index;
            const before = idx > 0 ? cleanText.slice(Math.max(0, idx - 3), idx) : '';
            if (/[*xX•]/.test(before))
                continue;
            const val = this.normalizeNumber(match[2]);
            if (!Number.isNaN(val) && val > 0) {
                if (Number.isInteger(val) &&
                    val >= 2020 &&
                    val <= 2035 &&
                    !/[.,]/.test(match[2])) {
                    continue;
                }
                candidates.push({
                    amount: Math.round(val * 100) / 100,
                    currency: this.detectCurrency(match[1]) || this.detectCurrency(cleanText),
                });
            }
        }
        if (candidates.length > 0) {
            return candidates[0];
        }
        return {};
    }
    extractLastFourDigits(cleanText) {
        const contextualPattern = /(?:tarjeta|tarj\.?|cuenta(?:\s+corriente|\s+de\s+ahorros?)?|corriente|ahorros?|card|account|terminada\s+en|terminado\s+en|finalizada\s+en|ending\s+in|cta\.?|no\.?)[^0-9\n]{0,28}(?:[*xX•]{2,4}[-\s]?)?(\d{4})\b/i;
        const m1 = cleanText.match(contextualPattern);
        if (m1 && m1[1]) {
            const num = parseInt(m1[1], 10);
            if (!(num >= 2020 && num <= 2035)) {
                return m1[1];
            }
        }
        const maskedPattern = /(?:[*xX•]{2,4}[-\s]?)(\d{4})\b/;
        const m2 = cleanText.match(maskedPattern);
        if (m2 && m2[1]) {
            return m2[1];
        }
        return undefined;
    }
    extractBankName(fromAddress, fromName, cleanText) {
        const combined = `${fromName || ''} ${fromAddress || ''} ${cleanText}`;
        for (const bank of KNOWN_BANKS) {
            if (bank.pattern.test(combined)) {
                return bank.canonical;
            }
        }
        const genericBankMatch = cleanText.match(/\b(Banco\s+[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ]{2,}(?:\s+[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ]{2,})?)/);
        if (genericBankMatch && genericBankMatch[1]) {
            return genericBankMatch[1].trim();
        }
        return undefined;
    }
    extractMerchantOrConcept(cleanText, operationKind, bankName) {
        const labeledMerchant = cleanText.match(/(?:comercio|establecimiento|lugar|descripci[oó]n|concepto|detalle|cajero|atm|ordenante|remitente|beneficiario|origen|merchant|location)\s*[:\-]\s*([^\n\r]{2,65})/i);
        if (labeledMerchant && labeledMerchant[1]) {
            const cleaned = labeledMerchant[1]
                .replace(/\b(fecha|hora|monto|valor|importe|tarjeta|cuenta)\b.*$/i, '')
                .replace(/\s+/g, ' ')
                .trim();
            if (cleaned.length >= 2) {
                return cleaned;
            }
        }
        if (operationKind === 'PURCHASE') {
            const inMerchant = cleanText.match(/(?:consumo|compra|cargo|purchase|charged)\s+(?:por\s+[^\n]{1,25}\s+)?(?:en|at)\s+([A-Z0-9ÁÉÍÓÚÑ][^\n\r,;.]{2,45})/i);
            if (inMerchant && inMerchant[1]) {
                const cleaned = inMerchant[1]
                    .replace(/\b(por|con|el|la|fecha|el d[ií]a)\b.*$/i, '')
                    .trim();
                if (cleaned.length >= 2)
                    return cleaned;
            }
        }
        if (operationKind === 'WITHDRAWAL') {
            if (/(cajero|atm)/i.test(cleanText)) {
                return bankName ? `Retiro Cajero - ${bankName}` : 'Retiro en Cajero ATM';
            }
            return bankName ? `Retiro Cuenta - ${bankName}` : 'Retiro de Cuenta';
        }
        if (operationKind === 'DEPOSIT') {
            return bankName ? `Depósito Recibido - ${bankName}` : 'Depósito Recibido';
        }
        if (operationKind === 'TRANSFER_IN') {
            return bankName ? `Transferencia Recibida - ${bankName}` : 'Transferencia Recibida';
        }
        if (operationKind === 'TRANSFER_OUT') {
            return bankName ? `Transferencia Enviada - ${bankName}` : 'Transferencia Enviada';
        }
        return bankName ? `Consumo Bancario - ${bankName}` : 'Consumo Bancario';
    }
    parseBankEmail(input) {
        const transactionDate = input.date ? new Date(input.date) : new Date();
        const cleanText = this.extractCleanText(input.subject, input.textBody, input.htmlBody);
        const cleanSnippet = cleanText.slice(0, 280);
        const isFinancialSender = this.looksLikeFinancialSender(input.fromAddress, input.fromName);
        if (!this.matchesSenderFilter(input.fromAddress, input.fromName, input.senderFilter)) {
            return {
                isBankingTransaction: false,
                ignoreReason: 'El remitente no coincide con el filtro configurado',
                isFinancialSender,
                transactionDate,
                cleanSnippet,
                confidence: 0,
            };
        }
        const nonTransactionalRegex = /(c[oó]digo\s+de\s+verificaci[oó]n|c[oó]digo\s+de\s+seguridad|clave\s+temporal|clave\s+din[aá]mica|verification\s+code|one[\s\-]?time\s+password|\botp\b|transacci[oó]n\s+rechazada|compra\s+rechazada|operaci[oó]n\s+declinada|declined|fondos\s+insuficientes|insufficient\s+funds|estado\s+de\s+cuenta\s+disponible|tu\s+estado\s+de\s+cuenta|pre[\-\s]?aprobado|oferta\s+exclusiva|restablecer\s+contrase[ñn]a|reset\s+your\s+password)/i;
        if (nonTransactionalRegex.test(cleanText)) {
            return {
                isBankingTransaction: false,
                ignoreReason: 'Correo de seguridad/OTP, rechazo o estado informativo (sin movimiento aplicado)',
                isFinancialSender,
                transactionDate,
                cleanSnippet,
                confidence: 0,
            };
        }
        const incomeTransferPattern = /(transferencia\s+recibida|transferencia\s+entrante|recibiste\s+una\s+transferencia|has\s+recibido\s+una\s+transferencia|pago\s+recibido|zelle\s+recibido|money\s+received|received\s+a\s+payment|incoming\s+transfer)/i;
        const incomeDepositPattern = /(dep[oó]sito\s+recibido|aviso\s+de\s+dep[oó]sito|has\s+recibido\s+un\s+dep[oó]sito|se\s+ha\s+realizado\s+un\s+dep[oó]sito|abono\s+en\s+(?:tu\s+|su\s+)?cuenta|acreditaci[oó]n|cr[eé]dito\s+a\s+su\s+cuenta|n[oó]mina\s+acreditada|direct\s+deposit|deposit\s+received|credited\s+to\s+your\s+account|dep[oó]sito\s+a\s+su\s+cuenta|nuevo\s+dep[oó]sito)/i;
        const expenseWithdrawalPattern = /(retiro\s+de\s+efectivo|retiro\s+en\s+cajero|retiro\s+de\s+su\s+cuenta|retiro\s+de\s+tu\s+cuenta|aviso\s+de\s+retiro|retiro\s+realizado|retiro\s+atm|cajero\s+autom[aá]tico|atm\s+withdrawal|cash\s+withdrawal|retiro\s+por|nota\s+de\s+d[eé]bito|d[eé]bito\s+a\s+su\s+cuenta|d[eé]bito\s+en\s+cuenta)/i;
        const expenseTransferPattern = /(transferencia\s+realizada|transferencia\s+enviada|transferencia\s+saliente|enviaste\s+una\s+transferencia|pago\s+realizado|pago\s+enviado|payment\s+sent|outgoing\s+transfer)/i;
        const expensePurchasePattern = /(notificaci[oó]n\s+de\s+consumo|aviso\s+de\s+consumo|consumo\s+realizado|consumo\s+con\s+tarjeta|compra\s+realizada|compra\s+aprobada|compra\s+con\s+tarjeta|cargo\s+realizado|cargo\s+a\s+tu\s+tarjeta|transacci[oó]n\s+aprobada|purchase\s+alert|card\s+purchase|transaction\s+alert|you\s+spent|charged\s+to\s+your\s+card)/i;
        let type;
        let operationKind;
        if (incomeTransferPattern.test(cleanText)) {
            type = client_1.TransactionType.INCOME;
            operationKind = 'TRANSFER_IN';
        }
        else if (incomeDepositPattern.test(cleanText)) {
            type = client_1.TransactionType.INCOME;
            operationKind = 'DEPOSIT';
        }
        else if (expenseWithdrawalPattern.test(cleanText)) {
            type = client_1.TransactionType.EXPENSE;
            operationKind = 'WITHDRAWAL';
        }
        else if (expenseTransferPattern.test(cleanText)) {
            type = client_1.TransactionType.EXPENSE;
            operationKind = 'TRANSFER_OUT';
        }
        else if (expensePurchasePattern.test(cleanText)) {
            type = client_1.TransactionType.EXPENSE;
            operationKind = 'PURCHASE';
        }
        else if (isFinancialSender) {
            if (/\b(dep[oó]sito|abono|deposit)\b/i.test(cleanText)) {
                type = client_1.TransactionType.INCOME;
                operationKind = 'DEPOSIT';
            }
            else if (/\b(retiro|withdrawal)\b/i.test(cleanText)) {
                type = client_1.TransactionType.EXPENSE;
                operationKind = 'WITHDRAWAL';
            }
            else if (/\b(consumo|compra|cargo|purchase|debit)\b/i.test(cleanText)) {
                type = client_1.TransactionType.EXPENSE;
                operationKind = 'PURCHASE';
            }
        }
        if (!type || !operationKind) {
            return {
                isBankingTransaction: false,
                ignoreReason: 'No se identificó una operación bancaria de consumo, retiro o depósito',
                isFinancialSender,
                transactionDate,
                cleanSnippet,
                confidence: 0,
            };
        }
        const hasBankContext = isFinancialSender ||
            /(tarjeta|cuenta\s+corriente|cuenta\s+de\s+ahorro|cajero|visa|mastercard|amex|banco|bank|card|account)/i.test(cleanText);
        if (!hasBankContext) {
            return {
                isBankingTransaction: false,
                ignoreReason: 'El correo no contiene contexto bancario ni de tarjeta',
                isFinancialSender,
                transactionDate,
                cleanSnippet,
                confidence: 0,
            };
        }
        const { amount, currency } = this.extractAmount(cleanText);
        if (!amount || amount <= 0) {
            return {
                isBankingTransaction: false,
                ignoreReason: 'No se detectó un monto numérico válido en el correo',
                isFinancialSender,
                transactionDate,
                cleanSnippet,
                confidence: 0,
            };
        }
        const bankName = this.extractBankName(input.fromAddress, input.fromName, cleanText);
        const lastFourDigits = this.extractLastFourDigits(cleanText);
        const merchant = this.extractMerchantOrConcept(cleanText, operationKind, bankName);
        let cardHint = null;
        if (/(tarjeta\s+de\s+cr[eé]dito|credit\s+card)/i.test(cleanText)) {
            cardHint = 'CREDIT_CARD';
        }
        else if (/(tarjeta\s+de\s+d[eé]bito|debit\s+card)/i.test(cleanText)) {
            cardHint = 'DEBIT_CARD';
        }
        else if (/(cuenta\s+corriente|cuenta\s+de\s+ahorro|checking|savings|cajero)/i.test(cleanText)) {
            cardHint = 'BANK_ACCOUNT';
        }
        else if (/(visa|mastercard|amex|tarjeta|card)/i.test(cleanText)) {
            cardHint = 'CREDIT_CARD';
        }
        let description = merchant;
        if (bankName &&
            !merchant.toLowerCase().includes(bankName.toLowerCase()) &&
            operationKind === 'PURCHASE') {
            description = `${merchant} (${bankName})`;
        }
        description = `${description} [Auto-Email]`;
        let confidence = 0.7;
        if (isFinancialSender)
            confidence += 0.1;
        if (lastFourDigits)
            confidence += 0.1;
        if (bankName)
            confidence += 0.05;
        if (currency)
            confidence += 0.03;
        return {
            isBankingTransaction: true,
            isFinancialSender,
            type,
            amount,
            currency,
            merchant,
            description,
            bankName,
            lastFourDigits,
            operationKind,
            transactionDate,
            cleanSnippet,
            confidence: Math.min(0.99, Number(confidence.toFixed(2))),
            cardHint,
        };
    }
    detectCategoryHintFromText(text) {
        const hay = text.toLowerCase();
        if (/(supermercado|supermercados|despensa|mercado|v[ií]veres|sirena|jumbo|bravo|nacional|pricesmart|walmart|carrefour)/i.test(hay)) {
            return 'Supermercado';
        }
        if (/(restaurante|restaurantes|comida|cena|almuerzo|caf[eé]|starbucks|uber\s*eats|pedidos\s*ya|rappi|delivery|gastronom)/i.test(hay)) {
            return 'Comida & Restaurantes';
        }
        if (/(combustible|gasolina|estaci[oó]n\s+de\s+servicio|shell|texaco|puma|uber|transporte|movilidad)/i.test(hay)) {
            return 'Transporte & Combustible';
        }
        if (/(farmacia|farmacias|salud|medicina|cl[ií]nica|laboratorio|carol|hidalgos)/i.test(hay)) {
            return 'Salud & Farmacia';
        }
        if (/(viaje|viajes|aerol[ií]nea|vuelo|hotel|hoteles|turismo|booking|airbnb|expedia)/i.test(hay)) {
            return 'Viajes';
        }
        if (/(cine|entretenimiento|concierto|streaming|netflix|spotify|caribbean\s+cinemas)/i.test(hay)) {
            return 'Entretenimiento';
        }
        if (/(servicio|servicios|electricidad|internet|tel[eé]fono|celular|claro|altice|factura)/i.test(hay)) {
            return 'Servicios';
        }
        if (/(tienda|tiendas|amazon|moda|ropa|calzado|electr[oó]nica|mall|departamento|compras)/i.test(hay)) {
            return 'Compras & Tiendas';
        }
        return undefined;
    }
    extractPromoDate(cleanText, refDate) {
        const spanishMatch = cleanText.match(/(?:hasta|vence|vigente(?:\s+hasta)?|v[aá]lido\s+hasta|v[aá]lida\s+hasta)\s+(?:el\s+)?(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)(?:\s+(?:de|del)\s+(\d{4}))?/i);
        if (spanishMatch) {
            const day = parseInt(spanishMatch[1], 10);
            const monthIdx = SPANISH_MONTHS[spanishMatch[2].toLowerCase()];
            let year = spanishMatch[3] ? parseInt(spanishMatch[3], 10) : refDate.getFullYear();
            if (monthIdx !== undefined && day >= 1 && day <= 31) {
                const candidate = new Date(year, monthIdx, day, 23, 59, 59, 999);
                if (!spanishMatch[3] && candidate.getTime() < refDate.getTime() - 24 * 3600 * 1000) {
                    candidate.setFullYear(year + 1);
                }
                if (!Number.isNaN(candidate.getTime()))
                    return candidate;
            }
        }
        const numericMatch = cleanText.match(/(?:hasta|vence|vigente(?:\s+hasta)?|v[aá]lido\s+hasta|v[aá]lida\s+hasta|until|through)\s*[:\-]?\s*(?:el\s+)?(\d{4}-\d{2}-\d{2}|\d{1,2}[\/\.-]\d{1,2}[\/\.-]\d{2,4})/i);
        if (numericMatch) {
            const raw = numericMatch[1];
            if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
                const [y, m, d] = raw.split('-').map((n) => parseInt(n, 10));
                const dt = new Date(y, m - 1, d, 23, 59, 59, 999);
                if (!Number.isNaN(dt.getTime()))
                    return dt;
            }
            else {
                const parts = raw.split(/[\/\.-]/).map((n) => parseInt(n, 10));
                if (parts.length === 3) {
                    const [d, m, yRaw] = parts;
                    const y = yRaw < 100 ? 2000 + yRaw : yRaw;
                    const dt = new Date(y, m - 1, d, 23, 59, 59, 999);
                    if (!Number.isNaN(dt.getTime()))
                        return dt;
                }
            }
        }
        return undefined;
    }
    extractLabeledPromoAmount(cleanText, regex) {
        const m = cleanText.match(regex);
        if (!m)
            return {};
        const val = this.normalizeNumber(m[2]);
        if (Number.isNaN(val) || val <= 0)
            return {};
        return {
            value: Math.round(val * 100) / 100,
            currency: m[1] ? this.detectCurrency(m[1]) : undefined,
        };
    }
    parseBankPromotion(input) {
        const refDate = input.date ? new Date(input.date) : new Date();
        const cleanText = this.extractCleanText(input.subject, input.textBody, input.htmlBody);
        const cleanSnippet = cleanText.slice(0, 360);
        const isFinancialSender = this.looksLikeFinancialSender(input.fromAddress, input.fromName);
        if (!this.matchesSenderFilter(input.fromAddress, input.fromName, input.senderFilter)) {
            return {
                isBankPromotion: false,
                ignoreReason: 'El remitente no coincide con el filtro configurado',
                cleanSnippet,
                confidence: 0,
            };
        }
        const exclusionRegex = /(c[oó]digo\s+de\s+verificaci[oó]n|c[oó]digo\s+de\s+seguridad|clave\s+temporal|clave\s+din[aá]mica|verification\s+code|one[\s\-]?time\s+password|\botp\b|restablecer\s+contrase[ñn]a|reset\s+your\s+password|transacci[oó]n\s+rechazada|compra\s+rechazada|operaci[oó]n\s+declinada|declined|fondos\s+insuficientes|estado\s+de\s+cuenta\s+disponible|tu\s+estado\s+de\s+cuenta|pr[eé]stamo\s+pre[\-\s]?aprobado|pr[eé]stamo\s+personal|efectivo\s+inmediato|cr[eé]dito\s+pre[\-\s]?aprobado|l[ií]nea\s+de\s+cr[eé]dito\s+pre[\-\s]?aprobada)/i;
        if (exclusionRegex.test(cleanText)) {
            return {
                isBankPromotion: false,
                ignoreReason: 'Correo excluido (OTP, rechazo, estado informativo o préstamo)',
                cleanSnippet,
                confidence: 0,
            };
        }
        const bankName = this.extractBankName(input.fromAddress, input.fromName, cleanText);
        const hasFinancialContext = isFinancialSender ||
            Boolean(bankName) ||
            /(tarjeta|visa|mastercard|amex|banco|bank|banca|tu\s+cuenta|clientes?\s+exclusiv)/i.test(cleanText);
        if (!hasFinancialContext) {
            return {
                isBankPromotion: false,
                ignoreReason: 'El correo no tiene contexto bancario o de tarjeta',
                cleanSnippet,
                confidence: 0,
            };
        }
        let promoType;
        const cashbackRegex = /(cash\s*back|devoluci[oó]n|reembolso|te\s+devolvemos|cash\s+rewards)/i;
        const discountRegex = /(\d{1,2}(?:[.,]\d)?%\s*(?:de\s+)?(?:descuento|off|dcto|ahorro)|descuento\s+(?:de|del)\s+\d{1,2}(?:[.,]\d)?%|ahorra\s+(?:hasta\s+)?(?:un\s+)?\d{1,2}(?:[.,]\d)?%)/i;
        const pointsRegex = /((?:doble|triple|\d+\s*x)\s*(?:puntos|millas|estrellas)|puntos\s+extra|millas\s+adicionales|bonus\s+points)/i;
        const installmentsRegex = /((?:cuotas|meses)\s+sin\s+intereses|0%\s+inter[eé]s)/i;
        const bonusRegex = /(bono\s+de\s+bienvenida|bonificaci[oó]n|recibe\s+(?:RD\$|US\$|USD|DOP|EUR|\$|€)\s*[\d,.]+)/i;
        if (cashbackRegex.test(cleanText)) {
            promoType = client_1.BankPromotionType.CASHBACK;
        }
        else if (discountRegex.test(cleanText)) {
            promoType = client_1.BankPromotionType.DISCOUNT;
        }
        else if (pointsRegex.test(cleanText)) {
            promoType = client_1.BankPromotionType.POINTS;
        }
        else if (installmentsRegex.test(cleanText)) {
            promoType = client_1.BankPromotionType.INSTALLMENTS;
        }
        else if (bonusRegex.test(cleanText)) {
            promoType = client_1.BankPromotionType.BONUS;
        }
        if (!promoType) {
            return {
                isBankPromotion: false,
                ignoreReason: 'No contiene oferta de cashback, descuento, puntos ni cuotas',
                cleanSnippet,
                confidence: 0,
            };
        }
        let benefitValue;
        let benefitUnit = 'PERCENT';
        let currency = this.detectCurrency(cleanText);
        if (promoType === client_1.BankPromotionType.POINTS) {
            if (/\bdoble\b/i.test(cleanText)) {
                benefitValue = 2;
                benefitUnit = 'MULTIPLIER';
            }
            else if (/\btriple\b/i.test(cleanText)) {
                benefitValue = 3;
                benefitUnit = 'MULTIPLIER';
            }
            else {
                const multMatch = cleanText.match(/\b(\d{1,2})\s*x\s*(?:puntos|millas|estrellas)/i);
                if (multMatch) {
                    benefitValue = parseInt(multMatch[1], 10);
                    benefitUnit = 'MULTIPLIER';
                }
            }
        }
        if (benefitValue === undefined) {
            const pctMatch = cleanText.match(/(\d{1,2}(?:[.,]\d)?)\s*%\s*(?:de\s+)?(?:cash\s*back|devoluci[oó]n|reembolso|descuento|off|dcto|ahorro|en\s+)/i) || cleanText.match(/\b(\d{1,2}(?:[.,]\d)?)\s*%/);
            if (pctMatch && promoType !== client_1.BankPromotionType.INSTALLMENTS) {
                const pct = this.normalizeNumber(pctMatch[1]);
                if (!Number.isNaN(pct) && pct >= 1 && pct <= 90) {
                    benefitValue = pct;
                    benefitUnit = 'PERCENT';
                }
            }
        }
        if (promoType === client_1.BankPromotionType.INSTALLMENTS && benefitValue === undefined) {
            const m = cleanText.match(/(\d{1,2})\s*(?:cuotas|meses)\s+sin\s+intereses/i);
            if (m) {
                benefitValue = parseInt(m[1], 10);
                benefitUnit = 'FIXED';
            }
        }
        if (benefitValue === undefined) {
            const fixedInfo = this.extractLabeledPromoAmount(cleanText, /(?:bono|bonificaci[oó]n|devoluci[oó]n|reembolso|descuento|recibe)\s+(?:de\s+)?(RD\$|US\$|USD|DOP|EUR|MXN|COP|[$€])\s*([0-9]{1,3}(?:[,\.][0-9]{3})*(?:[,\.][0-9]{1,2})?|[0-9]+(?:[,\.][0-9]{1,2})?)/i);
            if (fixedInfo.value) {
                benefitValue = fixedInfo.value;
                benefitUnit = 'FIXED';
                if (fixedInfo.currency)
                    currency = fixedInfo.currency;
            }
        }
        const capInfo = this.extractLabeledPromoAmount(cleanText, /(?:tope(?:\s+m[aá]ximo)?|devoluci[oó]n\s+m[aá]xima|m[aá]ximo(?:\s+de\s+devoluci[oó]n)?|hasta\s+un\s+m[aá]ximo\s+de|up\s+to)\s*[:\-]?\s*(RD\$|US\$|USD|DOP|EUR|MXN|COP|[$€])?\s*([0-9]{1,3}(?:[,\.][0-9]{3})*(?:[,\.][0-9]{1,2})?|[0-9]+(?:[,\.][0-9]{1,2})?)/i);
        const minSpendInfo = this.extractLabeledPromoAmount(cleanText, /(?:consumo\s+m[ií]nimo|compra\s+m[ií]nima|compras?\s+(?:desde|a\s+partir\s+de|mayores\s+a)|minimum\s+spend)\s*[:\-]?\s*(RD\$|US\$|USD|DOP|EUR|MXN|COP|[$€])?\s*([0-9]{1,3}(?:[,\.][0-9]{3})*(?:[,\.][0-9]{1,2})?|[0-9]+(?:[,\.][0-9]{1,2})?)/i);
        if (!currency) {
            currency = capInfo.currency || minSpendInfo.currency;
        }
        let merchant;
        let categoryHint;
        for (const known of KNOWN_PROMO_MERCHANTS) {
            if (known.pattern.test(cleanText)) {
                merchant = known.canonical;
                categoryHint = known.categoryHint;
                break;
            }
        }
        if (!merchant) {
            const labeledMerchant = cleanText.match(/(?:comercio|v[aá]lido\s+en|aplica\s+en|tiendas?\s+participantes?|establecimiento)\s*[:\-]\s*([^\n\r,.]{2,55})/i);
            if (labeledMerchant && labeledMerchant[1]) {
                merchant = labeledMerchant[1].trim();
            }
        }
        if (!merchant) {
            const enMerchant = cleanText.match(/(?:cash\s*back|devoluci[oó]n|descuento|off|puntos|millas|sin\s+intereses)\s+(?:en|at)\s+([A-ZÁÉÍÓÚÑ][^\n\r,;.!]{2,42})/i);
            if (enMerchant && enMerchant[1]) {
                const cleaned = enMerchant[1]
                    .replace(/\b(con|al|por|usando|pagando|hasta|v[aá]lido|durante)\b.*$/i, '')
                    .trim();
                if (cleaned.length >= 2)
                    merchant = cleaned;
            }
        }
        if (!categoryHint) {
            categoryHint = this.detectCategoryHintFromText(`${merchant || ''} ${cleanText}`);
        }
        let cardHint;
        if (/tarjeta\s+de\s+cr[eé]dito\s+visa|\bvisa\b/i.test(cleanText)) {
            cardHint = 'Tarjeta de Crédito Visa';
        }
        else if (/tarjeta\s+de\s+cr[eé]dito\s+mastercard|\bmastercard\b/i.test(cleanText)) {
            cardHint = 'Tarjeta de Crédito Mastercard';
        }
        else if (/american\s+express|\bamex\b/i.test(cleanText)) {
            cardHint = 'American Express';
        }
        else if (/tarjeta\s+de\s+d[eé]bito|debit\s+card/i.test(cleanText)) {
            cardHint = 'Tarjeta de Débito';
        }
        else if (/tarjeta\s+de\s+cr[eé]dito|credit\s+card/i.test(cleanText)) {
            cardHint = 'Tarjeta de Crédito';
        }
        const lastFourDigits = this.extractLastFourDigits(cleanText);
        const validUntil = this.extractPromoDate(cleanText, refDate);
        const typeLabel = promoType === client_1.BankPromotionType.CASHBACK
            ? 'Cashback'
            : promoType === client_1.BankPromotionType.DISCOUNT
                ? 'Descuento'
                : promoType === client_1.BankPromotionType.POINTS
                    ? 'Puntos'
                    : promoType === client_1.BankPromotionType.INSTALLMENTS
                        ? 'Cuotas 0%'
                        : 'Bono';
        let title = (input.subject || '').replace(/\s+/g, ' ').trim();
        if (benefitValue !== undefined) {
            const valueStr = benefitUnit === 'PERCENT'
                ? `${benefitValue}%`
                : benefitUnit === 'MULTIPLIER'
                    ? `${benefitValue}x`
                    : promoType === client_1.BankPromotionType.INSTALLMENTS
                        ? `${benefitValue}`
                        : `${currency === 'DOP' ? 'RD$' : currency === 'EUR' ? '€' : '$'}${benefitValue}`;
            const targetStr = merchant || categoryHint || '';
            title = targetStr
                ? `${valueStr} ${typeLabel} en ${targetStr}`
                : `${valueStr} ${typeLabel}${bankName ? ` (${bankName})` : ''}`;
        }
        else if (!title) {
            title = `Promoción ${typeLabel}${bankName ? ` - ${bankName}` : ''}`;
        }
        let confidence = 0.65;
        if (isFinancialSender)
            confidence += 0.1;
        if (bankName)
            confidence += 0.08;
        if (benefitValue !== undefined)
            confidence += 0.08;
        if (merchant)
            confidence += 0.05;
        if (validUntil)
            confidence += 0.03;
        return {
            isBankPromotion: true,
            bankName: bankName || 'Tu Banco',
            title: title.slice(0, 120),
            merchant,
            categoryHint,
            promoType,
            benefitValue,
            benefitUnit,
            maxBenefitCap: capInfo.value,
            minSpend: minSpendInfo.value,
            currency,
            cardHint,
            lastFourDigits,
            validUntil,
            cleanSnippet,
            confidence: Math.min(0.99, Number(confidence.toFixed(2))),
        };
    }
};
exports.BankEmailParserService = BankEmailParserService;
exports.BankEmailParserService = BankEmailParserService = __decorate([
    (0, common_1.Injectable)()
], BankEmailParserService);
//# sourceMappingURL=bank-email-parser.service.js.map