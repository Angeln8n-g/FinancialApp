import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { KeyboardAwareModal } from '@/components/KeyboardAwareModal';
import * as DocumentPicker from 'expo-document-picker';
import {
  FileSpreadsheet,
  X,
  Upload,
  CheckSquare,
  Square,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react-native';
import { fetchWithAuth } from '@/constants/Api';
import { suggestCategory } from '@/constants/categorizer';
import { useTheme, AppTheme } from '@/contexts/ThemeContext';

interface ImportModalProps {
  visible: boolean;
  onClose: () => void;
  accounts: any[];
  categories: any[];
  onImportComplete: () => Promise<void> | void;
}

interface ParsedTransactionRow {
  id: string;
  selected: boolean;
  date: string;
  description: string;
  amount: number;
  type: 'EXPENSE' | 'INCOME';
  categoryId: string;
}

export default function ImportModal({
  visible,
  onClose,
  accounts,
  categories,
  onImportComplete,
}: ImportModalProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [step, setStep] = useState<'upload' | 'map' | 'preview'>('upload');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [rawCsvText, setRawCsvText] = useState('');
  const [fileName, setFileName] = useState('');
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [csvRawRows, setCsvRawRows] = useState<string[][]>([]);

  const [dateColIdx, setDateColIdx] = useState(0);
  const [descColIdx, setDescColIdx] = useState(1);
  const [amountColIdx, setAmountColIdx] = useState(2);

  const [parsedRows, setParsedRows] = useState<ParsedTransactionRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [resultMessage, setResultMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const adultAccounts = (accounts || []).filter((a) => !a.isChildAccount);

  useEffect(() => {
    if (visible && adultAccounts.length > 0 && !selectedAccountId) {
      setSelectedAccountId(adultAccounts[0].id);
    }
    if (!visible) {
      setStep('upload');
      setResultMessage(null);
    }
  }, [visible, adultAccounts, selectedAccountId]);

  const parseCSVText = (text: string) => {
    const allLines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (allLines.length < 2) {
      Alert.alert('Archivo Incompleto', 'El CSV debe tener al menos una fila de encabezados y una fila de datos.');
      return;
    }

    const firstLine = allLines[0];
    const commaCount = (firstLine.match(/,/g) || []).length;
    const semiCount = (firstLine.match(/;/g) || []).length;
    const tabCount = (firstLine.match(/\t/g) || []).length;
    const delimiter = semiCount > commaCount && semiCount >= tabCount ? ';' : tabCount > commaCount ? '\t' : ',';

    const parseLine = (line: string): string[] => {
      const row: string[] = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === delimiter && !inQuotes) {
          row.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      row.push(cur.trim());
      return row;
    };

    const headerRow = parseLine(allLines[0]);
    const dataRows = allLines.slice(1).map(parseLine);

    setCsvHeaders(headerRow);
    setCsvRawRows(dataRows);

    let dIdx = 0;
    let descIdx = 1;
    let aIdx = headerRow.length > 2 ? 2 : 1;

    headerRow.forEach((h, idx) => {
      const lower = h.toLowerCase();
      if (/fecha|date|dia|operaci|valor/i.test(lower)) dIdx = idx;
      if (/concepto|descrip|detalle|beneficiario|payee|comercio/i.test(lower)) descIdx = idx;
      if (/importe|monto|cantidad|amount|total|saldo/i.test(lower)) aIdx = idx;
    });

    setDateColIdx(dIdx);
    setDescColIdx(descIdx);
    setAmountColIdx(aIdx);
    setStep('map');
  };

  const handlePickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'text/plain', '*/*'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.length) return;

      const asset = res.assets[0];
      setFileName(asset.name || 'archivo.csv');
      const response = await fetch(asset.uri);
      const text = await response.text();
      setRawCsvText(text);
      parseCSVText(text);
    } catch (err: any) {
      Alert.alert('Error leyendo archivo', err?.message || 'Pega el contenido CSV manualmente.');
    }
  };

  const generatePreview = () => {
    const rows: ParsedTransactionRow[] = [];

    csvRawRows.forEach((row, i) => {
      const rawDate = row[dateColIdx]?.trim() || '';
      const rawDesc = row[descColIdx]?.trim() || 'Movimiento sin concepto';
      let rawAmountStr = row[amountColIdx]?.trim() || '0';

      rawAmountStr = rawAmountStr.replace(/[$€\s]/g, '');
      const isNegative = rawAmountStr.includes('-');

      if (rawAmountStr.includes(',') && !rawAmountStr.includes('.')) {
        rawAmountStr = rawAmountStr.replace(',', '.');
      } else if (rawAmountStr.includes(',') && rawAmountStr.includes('.')) {
        rawAmountStr = rawAmountStr.replace(/\./g, '').replace(',', '.');
      }

      const numVal = Math.abs(parseFloat(rawAmountStr));
      if (isNaN(numVal) || numVal <= 0) return;

      let parsedDate = new Date().toISOString().split('T')[0];
      if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(rawDate)) {
        const parts = rawDate.split(/[/-]/);
        if (parts.length === 3) {
          const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
          const month = parts[1].padStart(2, '0');
          const day = parts[0].padStart(2, '0');
          parsedDate = `${year}-${month}-${day}`;
        }
      } else if (/^\d{4}[/-]\d{1,2}[/-]\d{1,2}$/.test(rawDate)) {
        parsedDate = rawDate.replace(/\//g, '-');
      }

      const type: 'EXPENSE' | 'INCOME' = isNegative ? 'EXPENSE' : 'INCOME';
      const suggested = suggestCategory(rawDesc, categories);

      rows.push({
        id: `row-${i}-${Date.now()}`,
        selected: true,
        date: parsedDate,
        description: rawDesc,
        amount: numVal,
        type,
        categoryId: suggested?.id || '',
      });
    });

    if (rows.length === 0) {
      Alert.alert('Sin filas válidas', 'Verifica que la columna de Monto tenga valores numéricos.');
      return;
    }

    setParsedRows(rows);
    setStep('preview');
  };

  const toggleRow = (id: string) => {
    setParsedRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, selected: !r.selected } : r)),
    );
  };

  const toggleType = (id: string) => {
    setParsedRows((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, type: r.type === 'EXPENSE' ? 'INCOME' : 'EXPENSE' } : r,
      ),
    );
  };

  const handleConfirmImport = async () => {
    const selected = parsedRows.filter((r) => r.selected);
    if (selected.length === 0 || !selectedAccountId) return;

    setImporting(true);
    setResultMessage(null);
    try {
      const r = await fetchWithAuth('/api/transactions/import', {
        method: 'POST',
        body: JSON.stringify({
          accountId: selectedAccountId,
          transactions: selected.map((row) => ({
            accountId: selectedAccountId,
            date: new Date(row.date).toISOString(),
            description: row.description,
            amount: row.amount,
            type: row.type,
            categoryId: row.categoryId || undefined,
          })),
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.message || 'No se pudo completar la importación.');

      setResultMessage({
        type: 'ok',
        text: `¡Éxito! Se importaron ${data.importedCount || selected.length} transacciones${
          data.skippedCount ? ` (${data.skippedCount} duplicadas omitidas)` : ''
        }.`,
      });
      await onImportComplete();
      setTimeout(() => onClose(), 1200);
    } catch (err: any) {
      setResultMessage({ type: 'err', text: err?.message || 'Error importando transacciones.' });
    } finally {
      setImporting(false);
    }
  };

  const selectedCount = parsedRows.filter((r) => r.selected).length;

  return (
    <KeyboardAwareModal visible={visible} onRequestClose={onClose} overlayStyle={styles.overlay}>
      <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.iconBadge, { backgroundColor: theme.primaryMuted }]}>
                <FileSpreadsheet size={18} color={theme.primary} />
              </View>
              <View>
                <Text style={styles.title}>Importar Estado de Cuenta (CSV)</Text>
                <Text style={styles.subtitle}>Auto-categorización y control de duplicados</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={theme.foregroundMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
            {resultMessage && (
              <View
                style={[
                  styles.feedbackBox,
                  {
                    backgroundColor: resultMessage.type === 'ok' ? theme.incomeBg : theme.expenseBg,
                    borderColor: resultMessage.type === 'ok' ? theme.income : theme.expense,
                  },
                ]}
              >
                {resultMessage.type === 'ok' ? (
                  <CheckCircle2 size={16} color={theme.income} />
                ) : (
                  <AlertTriangle size={16} color={theme.expense} />
                )}
                <Text
                  style={{
                    flex: 1,
                    fontSize: 12,
                    fontWeight: '600',
                    color: resultMessage.type === 'ok' ? theme.income : theme.expense,
                  }}
                >
                  {resultMessage.text}
                </Text>
              </View>
            )}

            {step === 'upload' && (
              <View style={{ gap: 12 }}>
                <Text style={styles.label}>Cuenta Destino</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {adultAccounts.map((acc) => {
                      const active = selectedAccountId === acc.id;
                      return (
                        <TouchableOpacity
                          key={acc.id}
                          onPress={() => setSelectedAccountId(acc.id)}
                          style={[
                            styles.chip,
                            active && { backgroundColor: theme.primaryMuted, borderColor: theme.primary },
                          ]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              { color: active ? theme.primary : theme.foregroundMuted },
                            ]}
                          >
                            {acc.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>

                <TouchableOpacity onPress={handlePickFile} style={styles.uploadBox}>
                  <Upload size={26} color={theme.primary} />
                  <Text style={styles.uploadTitle}>
                    {fileName ? `Archivo: ${fileName}` : 'Seleccionar Archivo CSV'}
                  </Text>
                  <Text style={styles.uploadSub}>
                    Compatible con extractos bancarios en CSV o texto separado por comas / punto y coma
                  </Text>
                </TouchableOpacity>

                <Text style={styles.label}>O pega el contenido CSV directamente</Text>
                <TextInput
                  style={[styles.input, { minHeight: 110, textAlignVertical: 'top' }]}
                  value={rawCsvText}
                  onChangeText={setRawCsvText}
                  placeholder={'Fecha,Concepto,Monto\n2026-12-01,Supermercado,-45.50\n2026-12-02,Nómina,1200.00'}
                  placeholderTextColor={theme.foregroundSubtle}
                  multiline
                />

                <TouchableOpacity
                  onPress={() => parseCSVText(rawCsvText)}
                  disabled={!rawCsvText.trim()}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: theme.primary, opacity: rawCsvText.trim() ? 1 : 0.5 },
                  ]}
                >
                  <Text style={styles.primaryBtnText}>Analizar Columnas</Text>
                  <ArrowRight size={16} color="#FFF" />
                </TouchableOpacity>
              </View>
            )}

            {step === 'map' && (
              <View style={{ gap: 12 }}>
                <Text style={styles.sectionTitle}>
                  Mapea las columnas detectadas ({csvRawRows.length} filas)
                </Text>

                {[
                  { label: 'Columna de Fecha', value: dateColIdx, setter: setDateColIdx },
                  { label: 'Columna de Concepto / Descripción', value: descColIdx, setter: setDescColIdx },
                  { label: 'Columna de Monto / Importe', value: amountColIdx, setter: setAmountColIdx },
                ].map((col, idx) => (
                  <View key={idx} style={{ gap: 6 }}>
                    <Text style={styles.label}>{col.label}</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        {csvHeaders.map((h, hIdx) => {
                          const active = col.value === hIdx;
                          return (
                            <TouchableOpacity
                              key={hIdx}
                              onPress={() => col.setter(hIdx)}
                              style={[
                                styles.chip,
                                active && { backgroundColor: theme.primaryMuted, borderColor: theme.primary },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  { color: active ? theme.primary : theme.foregroundMuted },
                                ]}
                              >
                                {h || `Col ${hIdx + 1}`}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </ScrollView>
                  </View>
                ))}

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                  <TouchableOpacity
                    onPress={() => setStep('upload')}
                    style={[styles.secondaryBtn, { flex: 1 }]}
                  >
                    <Text style={styles.secondaryBtnText}>Atrás</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={generatePreview}
                    style={[styles.primaryBtn, { flex: 2, backgroundColor: theme.primary }]}
                  >
                    <Text style={styles.primaryBtnText}>Previsualizar</Text>
                    <ArrowRight size={16} color="#FFF" />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {step === 'preview' && (
              <View style={{ gap: 10 }}>
                <Text style={styles.sectionTitle}>
                  {selectedCount} de {parsedRows.length} movimientos seleccionados
                </Text>

                {parsedRows.slice(0, 60).map((row) => (
                  <View key={row.id} style={styles.previewRow}>
                    <TouchableOpacity onPress={() => toggleRow(row.id)}>
                      {row.selected ? (
                        <CheckSquare size={18} color={theme.primary} />
                      ) : (
                        <Square size={18} color={theme.foregroundSubtle} />
                      )}
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowDesc} numberOfLines={1}>
                        {row.description}
                      </Text>
                      <Text style={styles.rowMeta}>
                        {row.date} •{' '}
                        {categories.find((c) => c.id === row.categoryId)?.name || 'Sin categoría'}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => toggleType(row.id)}
                      style={[
                        styles.typeBadge,
                        { backgroundColor: row.type === 'EXPENSE' ? theme.expenseBg : theme.incomeBg },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '700',
                          color: row.type === 'EXPENSE' ? theme.expense : theme.income,
                        }}
                      >
                        {row.type === 'EXPENSE' ? '-' : '+'}${row.amount.toFixed(2)}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                  <TouchableOpacity
                    onPress={() => setStep('map')}
                    style={[styles.secondaryBtn, { flex: 1 }]}
                  >
                    <Text style={styles.secondaryBtnText}>Atrás</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleConfirmImport}
                    disabled={importing || selectedCount === 0}
                    style={[styles.primaryBtn, { flex: 2, backgroundColor: theme.primary }]}
                  >
                    {importing ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <Text style={styles.primaryBtnText}>Importar ({selectedCount})</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
      </View>
    </KeyboardAwareModal>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: theme.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '92%',
      borderTopWidth: 1,
      borderColor: theme.border,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    iconBadge: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 15, fontWeight: '800', color: theme.foreground },
    subtitle: { fontSize: 11, color: theme.foregroundMuted },
    closeBtn: { padding: 8, borderRadius: 10, backgroundColor: theme.surfaceElevated },
    body: { padding: 16, gap: 12, paddingBottom: 36 },
    feedbackBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
    },
    label: { fontSize: 11, fontWeight: '700', color: theme.foregroundMuted, textTransform: 'uppercase' },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: theme.foreground },
    chip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    chipText: { fontSize: 12, fontWeight: '600' },
    uploadBox: {
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: theme.primary,
      backgroundColor: theme.primaryMuted,
      borderRadius: 16,
      padding: 20,
      alignItems: 'center',
      gap: 6,
    },
    uploadTitle: { fontSize: 14, fontWeight: '700', color: theme.foreground },
    uploadSub: { fontSize: 11, color: theme.foregroundMuted, textAlign: 'center' },
    input: {
      backgroundColor: theme.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 12,
      fontSize: 12,
      color: theme.foreground,
    },
    previewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 10,
      borderRadius: 12,
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
    },
    rowDesc: { fontSize: 13, fontWeight: '700', color: theme.foreground },
    rowMeta: { fontSize: 11, color: theme.foregroundMuted },
    typeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    secondaryBtn: {
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryBtnText: { fontSize: 13, fontWeight: '700', color: theme.foreground },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 12,
      borderRadius: 12,
    },
    primaryBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  });
