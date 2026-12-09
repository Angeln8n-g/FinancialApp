import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  Alert,
  RefreshControl,
  Platform,
} from 'react-native';
import {
  Download,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Percent,
  ShieldCheck,
  FileText,
  Sliders,
  Plus,
  Minus,
} from 'lucide-react-native';
import { fetchWithAuth } from '@/constants/Api';
import { useTheme, AppTheme } from '@/contexts/ThemeContext';

export default function MobileReportsScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<any>(null);
  const [distribution, setDistribution] = useState<any>({ totalExpense: 0, categoriesDistribution: [] });
  const [cashflow, setCashflow] = useState<any>(null);
  const [projectionDays, setProjectionDays] = useState<30 | 60>(30);
  const [exporting, setExporting] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  // Simulador What-If
  const [extraMonthlyIncome, setExtraMonthlyIncome] = useState(0);
  const [expenseCutPct, setExpenseCutPct] = useState(0);

  const loadData = async (days: 30 | 60 = projectionDays) => {
    try {
      const [resSum, resDist, resFlow] = await Promise.all([
        fetchWithAuth('/api/transactions/summary'),
        fetchWithAuth('/api/reports/expense-distribution'),
        fetchWithAuth(`/api/reports/cashflow-projection?days=${days}`),
      ]);

      if (resSum.ok) setSummary(await resSum.json());
      if (resDist.ok) setDistribution(await resDist.json());
      if (resFlow.ok) setCashflow(await resFlow.json());
    } catch (e) {
      console.log('Error cargando reportes:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(projectionDays);
  }, [projectionDays]);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await fetchWithAuth('/api/reports/export');
      if (!res.ok) throw new Error('No se pudo generar la exportación CSV.');
      const csvData = await res.text();
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `hogariq-reporte-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        await Share.share({
          title: 'Exportación Financiera HogarIQ (CSV)',
          message: csvData,
        });
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Error al exportar datos.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const res = await fetchWithAuth('/api/reports/pdf');
      if (!res.ok) throw new Error('No se pudo generar el reporte PDF/HTML.');
      const htmlText = await res.text();
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const win = window.open('', '_blank');
        if (win) {
          win.document.write(htmlText);
          win.document.close();
          win.focus();
          win.print();
        }
      } else {
        await Share.share({
          title: 'Reporte Ejecutivo HogarIQ (HTML)',
          message: htmlText,
        });
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Error al generar el reporte.');
    } finally {
      setExportingPdf(false);
    }
  };

  const fmt = (n: any) => {
    const val = Number(n);
    return isNaN(val)
      ? '0.00'
      : val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const totalIncome = summary?.monthlyIncome || 0;
  const totalExpense = summary?.monthlyExpense || 0;
  const netSavings = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0 ? Math.max(0, Math.round((netSavings / totalIncome) * 100)) : 0;

  // Score de Salud Financiera (0-100)
  const healthScore = useMemo(() => {
    let score = 50;
    if (savingsRate >= 20) score += 25;
    else if (savingsRate > 0) score += Math.round((savingsRate / 20) * 20);
    else if (netSavings < 0) score -= 20;

    if (cashflow) {
      if (cashflow.alert === 'HEALTHY') score += 20;
      else if (cashflow.alert === 'DEFICIT_RISK') score -= 10;
      else score -= 25;

      if ((cashflow.runwayDays || 0) >= 90) score += 5;
    }
    return Math.max(0, Math.min(100, score));
  }, [savingsRate, netSavings, cashflow]);

  const healthColor =
    healthScore >= 75 ? theme.income : healthScore >= 45 ? theme.warning : theme.expense;

  // Cálculo Simulador What-If
  const baseBurn = Number(cashflow?.dailyBurnRate || 0);
  const simDailyBurn = Math.max(0, baseBurn * (1 - expenseCutPct / 100) - extraMonthlyIncome / 30);
  const baseMinBalance = Number(cashflow?.projectedMinBalance || 0);
  const simDeltaPeriod =
    (baseBurn * (expenseCutPct / 100) + extraMonthlyIncome / 30) * projectionDays;
  const simProjectedMin = baseMinBalance + simDeltaPeriod;
  const simRunway =
    simDailyBurn > 0 && cashflow?.runwayDays
      ? Math.min(365, Math.round((Number(cashflow.runwayDays) * baseBurn) / simDailyBurn))
      : cashflow?.runwayDays || 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadData(projectionDays);
          }}
          tintColor={theme.primary}
        />
      }
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.screenTitle}>Reportes Financieros</Text>
          <Text style={styles.screenSub}>Salud financiera, simulador y exportación</Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 6 }}>
          <TouchableOpacity
            style={[styles.exportBtn, { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }]}
            disabled={exportingPdf}
            onPress={handleExportPdf}
          >
            {exportingPdf ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
              <>
                <FileText size={14} color={theme.primary} />
                <Text style={[styles.exportBtnText, { color: theme.foreground }]}>PDF</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.exportBtn}
            disabled={exporting}
            onPress={handleExportCsv}
          >
            {exporting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Download size={14} color="#FFFFFF" />
                <Text style={styles.exportBtnText}>CSV</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* Score de Salud Financiera (0-100) */}
          <View style={styles.sectionCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={18} color={healthColor} />
                <Text style={styles.sectionTitle}>Salud Financiera del Hogar</Text>
              </View>
              <View style={{ backgroundColor: `${healthColor}22`, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: healthColor }}>
                  {healthScore} / 100
                </Text>
              </View>
            </View>
            <View style={[styles.progressBg, { marginTop: 10 }]}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${healthScore}%`, backgroundColor: healthColor },
                ]}
              />
            </View>
            <Text style={[styles.sectionSubText, { marginBottom: 0 }]}>
              {healthScore >= 75
                ? 'Nivel óptimo: flujo positivo y reserva saludable frente a compromisos.'
                : healthScore >= 45
                ? 'Nivel moderado: optimiza gastos variables para ampliar tu colchón.'
                : 'Alerta de liquidez: prioriza reducir egresos o cubrir compromisos próximos.'}
            </Text>
          </View>

          {/* Tarjetas Resumen */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statIconRow}>
                <Text style={styles.statLabel}>Ingresos del Mes</Text>
                <TrendingUp size={14} color={theme.income} />
              </View>
              <Text style={[styles.statValue, { color: theme.income }]}>
                +${fmt(totalIncome)}
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconRow}>
                <Text style={styles.statLabel}>Gastos del Mes</Text>
                <TrendingDown size={14} color={theme.expense} />
              </View>
              <Text style={[styles.statValue, { color: theme.expense }]}>
                -${fmt(totalExpense)}
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconRow}>
                <Text style={styles.statLabel}>Superávit Neto</Text>
                <PiggyBank size={14} color={netSavings >= 0 ? theme.primary : theme.expense} />
              </View>
              <Text
                style={[
                  styles.statValue,
                  { color: netSavings >= 0 ? theme.primary : theme.expense },
                ]}
              >
                {netSavings >= 0 ? '+' : ''}${fmt(netSavings)}
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconRow}>
                <Text style={styles.statLabel}>Tasa de Ahorro</Text>
                <Percent size={14} color={theme.accentSaving} />
              </View>
              <Text style={[styles.statValue, { color: theme.accentSaving }]}>
                {savingsRate}%
              </Text>
            </View>
          </View>

          {/* Proyección de Flujo 30 / 60 Días + Simulador What-If */}
          {cashflow && (
            <View style={styles.sectionCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <TrendingUp size={16} color={theme.primary} />
                  <Text style={styles.sectionTitle}>Pista de Flujo ({projectionDays}d)</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {([30, 60] as const).map((d) => {
                    const active = projectionDays === d;
                    return (
                      <TouchableOpacity
                        key={d}
                        onPress={() => setProjectionDays(d)}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: 8,
                          backgroundColor: active ? theme.primary : theme.surfaceElevated,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '700',
                            color: active ? '#FFFFFF' : theme.foregroundMuted,
                          }}
                        >
                          {d}d
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <Text style={styles.sectionSubText}>
                {cashflow.alert === 'HEALTHY'
                  ? `Tu liquidez cubre cómodamente los compromisos de los próximos ${projectionDays} días.`
                  : `Punto mínimo proyectado de $${fmt(cashflow.projectedMinBalance)} el ${new Date(cashflow.projectedMinDate).toLocaleDateString()}.`}
              </Text>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 8, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.border }}>
                <View>
                  <Text style={styles.statLabel}>Burn Diario</Text>
                  <Text style={[styles.statValue, { fontSize: 14, color: theme.expense }]}>
                    -${fmt(simDailyBurn)}
                  </Text>
                </View>
                <View>
                  <Text style={styles.statLabel}>Mínimo Simulado</Text>
                  <Text
                    style={[
                      styles.statValue,
                      {
                        fontSize: 14,
                        color: simProjectedMin >= 0 ? theme.primary : theme.expense,
                      },
                    ]}
                  >
                    ${fmt(simProjectedMin)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.statLabel}>Runway</Text>
                  <Text style={[styles.statValue, { fontSize: 14, color: theme.income }]}>
                    {simRunway > 180 ? '> 180d' : `${simRunway}d`}
                  </Text>
                </View>
              </View>

              {/* Controles Simulador What-If */}
              <View style={{ marginTop: 8, gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Sliders size={14} color={theme.primary} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: theme.foreground }}>
                    Simulador What-If
                  </Text>
                </View>

                <View style={styles.simRow}>
                  <Text style={styles.simLabel}>Recorte de gastos: {expenseCutPct}%</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                      onPress={() => setExpenseCutPct((v) => Math.max(0, v - 5))}
                      style={styles.simBtn}
                    >
                      <Minus size={14} color={theme.foreground} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setExpenseCutPct((v) => Math.min(50, v + 5))}
                      style={styles.simBtn}
                    >
                      <Plus size={14} color={theme.foreground} />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.simRow}>
                  <Text style={styles.simLabel}>Ingreso extra/mes: +${extraMonthlyIncome}</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                      onPress={() => setExtraMonthlyIncome((v) => Math.max(0, v - 100))}
                      style={styles.simBtn}
                    >
                      <Minus size={14} color={theme.foreground} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setExtraMonthlyIncome((v) => v + 100)}
                      style={styles.simBtn}
                    >
                      <Plus size={14} color={theme.foreground} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Distribución Real por Categorías */}
          <View style={styles.distributionHeaderRow}>
            <Text style={styles.sectionHeader}>Distribución de Gastos</Text>
            <Text style={styles.totalDistributionText}>
              Total: ${fmt(distribution.totalExpense || totalExpense)}
            </Text>
          </View>

          {(!distribution.categoriesDistribution ||
            distribution.categoriesDistribution.length === 0) ? (
            <Text style={styles.emptyText}>No hay gastos registrados para generar desglose.</Text>
          ) : (
            distribution.categoriesDistribution.map((item: any, idx: number) => {
              const pct = Number(item.percentage || 0);
              const amount = Number(item.totalAmount || 0);

              return (
                <View key={item.categoryId || idx} style={styles.catCard}>
                  <View style={styles.catTopRow}>
                    <Text style={styles.catName}>{item.categoryName || 'General'}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.catPct}>{pct.toFixed(1)}%</Text>
                      <Text style={styles.catAmount}>${fmt(amount)}</Text>
                    </View>
                  </View>

                  <View style={styles.catProgressBg}>
                    <View
                      style={[
                        styles.catProgressFill,
                        {
                          width: `${Math.min(100, Math.max(2, pct))}%`,
                          backgroundColor:
                            pct > 35
                              ? theme.expense
                              : pct > 15
                              ? theme.accentSaving
                              : theme.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })
          )}
        </>
      )}
    </ScrollView>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    contentContainer: { padding: 16, paddingTop: 48, paddingBottom: 40 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    screenTitle: { fontSize: 20, fontWeight: '800', color: theme.foreground },
    screenSub: { fontSize: 12, color: theme.foregroundSubtle, marginTop: 2 },
    exportBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: theme.primary,
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: 10,
    },
    exportBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
    statCard: {
      width: '48%',
      backgroundColor: theme.surface,
      borderRadius: 14,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.border,
    },
    statIconRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    statLabel: { fontSize: 10, color: theme.foregroundSubtle, fontWeight: '700', textTransform: 'uppercase' },
    statValue: { fontSize: 16, fontWeight: '800', marginTop: 6 },
    sectionCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    sectionTitle: { fontSize: 15, fontWeight: '700', color: theme.foreground },
    sectionSubText: { fontSize: 12, color: theme.foregroundMuted, marginVertical: 8 },
    progressBg: { height: 8, backgroundColor: theme.surfaceElevated, borderRadius: 4, overflow: 'hidden' },
    progressFill: { height: '100%', borderRadius: 4 },
    simRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.background,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
    simLabel: { fontSize: 12, fontWeight: '600', color: theme.foreground },
    simBtn: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: theme.surfaceElevated,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },
    distributionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionHeader: { fontSize: 15, fontWeight: '700', color: theme.foreground },
    totalDistributionText: { fontSize: 12, color: theme.foregroundSubtle },
    catCard: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.border,
    },
    catTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    catName: { color: theme.foreground, fontSize: 13, fontWeight: '600' },
    catPct: { color: theme.foregroundSubtle, fontSize: 12, fontWeight: '700' },
    catAmount: { color: theme.foreground, fontSize: 13, fontWeight: '700' },
    catProgressBg: { height: 6, backgroundColor: theme.surfaceElevated, borderRadius: 3, overflow: 'hidden' },
    catProgressFill: { height: '100%', borderRadius: 3 },
    emptyText: {
      color: theme.foregroundSubtle,
      fontSize: 13,
      textAlign: 'center',
      marginVertical: 24,
    },
  });
