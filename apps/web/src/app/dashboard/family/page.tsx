'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useCurrency } from '@/components/CurrencyProvider';
import { MissionTrophyIllustration } from '@/components/kids/KidsIllustrations';
import {
  Users,
  Handshake,
  ArrowRightLeft,
  CheckCircle2,
  AlertCircle,
  Zap,
  X,
  Plus,
  RefreshCw,
  Wallet,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
} from 'lucide-react';

export default function FamilyPage() {
  const router = useRouter();
  const { symbol: sym } = useCurrency();

  const [members, setMembers] = useState<any[]>([]);
  const [allowances, setAllowances] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [household, setHousehold] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Formulario Invitación & Unirme
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('COLLABORATOR');
  const [inviteParentEmail, setInviteParentEmail] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Estados Cuentas de Niños & Control Parental
  const [parentalChildren, setParentalChildren] = useState<any[]>([]);
  const [showCreateChildModal, setShowCreateChildModal] = useState(false);
  const [childFullName, setChildFullName] = useState('');
  const [childEmail, setChildEmail] = useState('');
  const [childPassword, setChildPassword] = useState('');
  const [childParentEmail, setChildParentEmail] = useState('');
  const [childInitialBalance, setChildInitialBalance] = useState('25.00');
  const [childAllowanceAmount, setChildAllowanceAmount] = useState('50.00');
  const [childMaxSingle, setChildMaxSingle] = useState('25.00');
  const [childMaxDaily, setChildMaxDaily] = useState('50.00');
  const [creatingChild, setCreatingChild] = useState(false);

  // Modal Editar Límites de Control Parental
  const [showEditParentalModal, setShowEditParentalModal] = useState(false);
  const [selectedChildControl, setSelectedChildControl] = useState<any>(null);
  const [editParentEmail, setEditParentEmail] = useState('');
  const [editMaxSingle, setEditMaxSingle] = useState('25');
  const [editMaxDaily, setEditMaxDaily] = useState('50');
  const [editRequireApproval, setEditRequireApproval] = useState('20');
  const [savingParental, setSavingParental] = useState(false);

  // Modal Recargar Saldo a Cuenta de Niño
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [selectedChildForTopUp, setSelectedChildForTopUp] = useState<any>(null);
  const [topUpAmount, setTopUpAmount] = useState('20.00');
  const [topUpFromAccountId, setTopUpFromAccountId] = useState('');
  const [topUpNotes, setTopUpNotes] = useState('Recarga de saldo de control parental');
  const [toppingUp, setToppingUp] = useState(false);

  // Alcancías Infantiles y Abono Directo a Ahorro (Padre -> Objetivo del Niño)
  const [piggyBanksByChild, setPiggyBanksByChild] = useState<Record<string, any>>({});
  const [showChildSavingsDepositModal, setShowChildSavingsDepositModal] = useState(false);
  const [selectedChildForSavings, setSelectedChildForSavings] = useState<any>(null);
  const [savingsFromAccountId, setSavingsFromAccountId] = useState('');
  const [savingsGoalId, setSavingsGoalId] = useState('');
  const [savingsNewGoalName, setSavingsNewGoalName] = useState('');
  const [savingsNewGoalTarget, setSavingsNewGoalTarget] = useState('100');
  const [savingsDepositAmount, setSavingsDepositAmount] = useState('15.00');
  const [savingsDepositNote, setSavingsDepositNote] = useState('Abono directo a tu alcancía de ahorro');
  const [depositingSavings, setDepositingSavings] = useState(false);

  // Modal Solicitud de Permiso / Dinero Extra (Para Niños)
  const [showChildRequestModal, setShowChildRequestModal] = useState(false);
  const [selectedAllowanceForRequest, setSelectedAllowanceForRequest] = useState<any>(null);
  const [reqAmount, setReqAmount] = useState('');
  const [reqReason, setReqReason] = useState('');
  const [sendingRequest, setSendingRequest] = useState(false);

  // Formulario Crear Mesada
  const [showAllowModal, setShowAllowModal] = useState(false);
  const [allowMemberId, setAllowMemberId] = useState('');
  const [allowTitle, setAllowTitle] = useState('Mesada Mensual');
  const [allowAmount, setAllowAmount] = useState('150');
  const [allowPeriod, setAllowPeriod] = useState('MONTHLY');

  // Formulario Registrar Gasto en Mesada
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [selectedAllowance, setSelectedAllowance] = useState<any>(null);
  const [expenseAmount, setExpenseAmount] = useState('');

  // Formulario Desembolsar Mesada desde Cuenta
  const [showDisburseModal, setShowDisburseModal] = useState(false);
  const [disburseAccountId, setDisburseAccountId] = useState('');
  const [disburseAmount, setDisburseAmount] = useState('');

  // Estados Actividad & Invitaciones por Link
  const [activities, setActivities] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [allowanceRequests, setAllowanceRequests] = useState<any[]>([]);
  const [lastInviteLink, setLastInviteLink] = useState('');

  // Estados Gastos Compartidos (Splitwise)
  const [splitSummary, setSplitSummary] = useState<any>(null);
  const [splitLoading, setSplitLoading] = useState(false);
  const [settling, setSettling] = useState(false);
  const [settleModalOpen, setSettleModalOpen] = useState(false);
  const [settleTarget, setSettleTarget] = useState<{
    fromUserId: string;
    fromName: string;
    toUserId: string;
    toName: string;
    amount: number;
  } | null>(null);
  const [settleFromAccount, setSettleFromAccount] = useState('');
  const [settleToAccount, setSettleToAccount] = useState('');
  const [settleCreateTransfer, setSettleCreateTransfer] = useState(false);
  const [settleNote, setSettleNote] = useState('');

  // Estados Misiones Familiares & Gamificación
  const [missions, setMissions] = useState<any[]>([]);
  const [savingsMatching, setSavingsMatching] = useState<any>({ matchPercentage: 50, maxMonthlyBonus: 50, active: true, totalMatchedThisMonth: 15.0 });
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [showApproveMissionModal, setShowApproveMissionModal] = useState(false);
  const [selectedMission, setSelectedMission] = useState<any>(null);
  const [missionMemberId, setMissionMemberId] = useState('');
  const [missionTitle, setMissionTitle] = useState('');
  const [missionAmount, setMissionAmount] = useState('5.00');
  const [missionDesc, setMissionDesc] = useState('');
  const [missionPayAccountId, setMissionPayAccountId] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  const getToken = () => localStorage.getItem('hogariq_token');

  const fetchMembers = async () => {
    const token = getToken();
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/household/members`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch (err) {
      console.error('Error cargando miembros:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivity = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/household/activity`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setActivities(await res.json());
    } catch (e) {
      console.log('Error cargando actividad:', e);
    }
  };

  const fetchInvitations = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/household/invitations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setInvitations(await res.json());
    } catch (e) {
      console.log('Error cargando invitaciones:', e);
    }
  };

  const fetchAllowanceRequests = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/allowances/requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setAllowanceRequests(await res.json());
    } catch (e) {
      console.log('Error cargando solicitudes:', e);
    }
  };

  const fetchAllowances = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/allowances`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setAllowances(await res.json());
      }
    } catch (e) {
      console.log('Error cargando mesadas:', e);
    }
  };

  const fetchAccounts = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/accounts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const accs = await res.json();
        setAccounts(accs);
        if (accs.length > 0 && !disburseAccountId) setDisburseAccountId(accs[0].id);
      }
    } catch (e) {
      console.log('Error cargando cuentas:', e);
    }
  };

  const fetchSplitSummary = async () => {
    const token = getToken();
    if (!token) return;
    setSplitLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/household/split-summary`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setSplitSummary(await res.json());
      }
    } catch (e) {
      console.log('Error cargando balance compartido:', e);
    } finally {
      setSplitLoading(false);
    }
  };

  const handleOpenSettleModal = (s: { fromUserId: string; fromName: string; toUserId: string; toName: string; amount: number }) => {
    setSettleTarget(s);
    setSettleNote(`Liquidación 50/50: ${s.fromName} saldó ${sym}${s.amount.toFixed(2)} a favor de ${s.toName}`);
    if (accounts.length > 0) {
      setSettleFromAccount(accounts[0].id);
      if (accounts.length > 1) {
        setSettleToAccount(accounts[1].id);
        setSettleCreateTransfer(true);
      } else {
        setSettleToAccount(accounts[0].id);
        setSettleCreateTransfer(false);
      }
    }
    setSettleModalOpen(true);
  };

  const handleConfirmSettle = async () => {
    if (!settleTarget) return;
    setSettling(true);
    const token = getToken();
    try {
      if (settleCreateTransfer && settleFromAccount && settleToAccount && settleFromAccount !== settleToAccount) {
        await fetch(`${API_URL}/api/transactions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            accountId: settleFromAccount,
            destinationAccountId: settleToAccount,
            type: 'TRANSFER',
            amount: settleTarget.amount,
            description: `[🤝 Liquidación 50/50] ${settleTarget.fromName} saldó a ${settleTarget.toName}`,
            date: new Date().toISOString(),
          }),
        });
      }

      const res = await fetch(`${API_URL}/api/household/split-settle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          note: settleNote || `Liquidación de saldo común: ${settleTarget.fromName} saldó ${sym}${settleTarget.amount.toFixed(2)} a ${settleTarget.toName}`,
        }),
      });

      if (res.ok) {
        setMsg({ type: 'success', text: `¡Cuentas saldadas exitosamente! ${settleTarget.fromName} liquidó ${sym}${settleTarget.amount.toFixed(2)} con ${settleTarget.toName}.` });
        setSettleModalOpen(false);
        setSettleTarget(null);
        await Promise.all([fetchSplitSummary(), fetchActivity(), fetchAccounts()]);
      } else {
        const err = await res.json();
        setMsg({ type: 'error', text: err.message || 'Error al saldar la cuenta.' });
      }
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message || 'Error de conexión al saldar.' });
    } finally {
      setSettling(false);
    }
  };

  const fetchMissions = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/allowances/missions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setMissions(await res.json());
    } catch (e) {
      console.log('Error cargando misiones:', e);
    }
  };

  const fetchSavingsMatching = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/allowances/savings-matching`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setSavingsMatching(await res.json());
    } catch (e) {
      console.log('Error cargando matching:', e);
    }
  };

  const handleCreateMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!missionTitle.trim() || !missionAmount) return;
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/missions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          memberId: missionMemberId || (members.length > 0 ? members[0].id : ''),
          title: missionTitle.trim(),
          rewardAmount: parseFloat(missionAmount),
          description: missionDesc.trim() || undefined,
        }),
      });
      if (res.ok) {
        setShowMissionModal(false);
        setMissionTitle('');
        setMissionDesc('');
        setMissionAmount('5.00');
        fetchMissions();
      }
    } catch (e) {
      console.error('Error creando misión:', e);
    }
  };

  const handleCompleteMission = async (id: string) => {
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/missions/${id}/complete`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchMissions();
        fetchActivity();
        alert('¡Misión marcada como completada! Notificación enviada a los administradores para aprobación.');
      }
    } catch (e) {
      console.error('Error completando misión:', e);
    }
  };

  const handleApproveMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMission || !missionPayAccountId) return;
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/missions/${selectedMission.id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ accountId: missionPayAccountId }),
      });
      if (res.ok) {
        setShowApproveMissionModal(false);
        setSelectedMission(null);
        fetchMissions();
        fetchAccounts();
        fetchActivity();
        alert('¡Recompensa aprobada y acreditada con éxito!');
      }
    } catch (e) {
      console.error('Error aprobando misión:', e);
    }
  };

  const handleDeleteMission = async (id: string) => {
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/missions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) fetchMissions();
    } catch (e) {
      console.error('Error eliminando misión:', e);
    }
  };

  const handleUpdateMatching = async (matchPercentage: number, maxMonthlyBonus: number, active: boolean) => {
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/savings-matching`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ matchPercentage, maxMonthlyBonus, active }),
      });
      if (res.ok) setSavingsMatching(await res.json());
    } catch (e) {
      console.error('Error actualizando matching:', e);
    }
  };

  const fetchParentalControls = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const [res, piggyRes] = await Promise.all([
        fetch(`${API_URL}/api/household/parental-controls`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/goals/piggy-bank`, {
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => null),
      ]);
      if (res.ok) {
        const data = await res.json();
        setParentalChildren(Array.isArray(data) ? data : []);
      }
      if (piggyRes && piggyRes.ok) {
        const piggyData = await piggyRes.json();
        if (Array.isArray(piggyData?.childrenPiggyBanks)) {
          const map: Record<string, any> = {};
          for (const item of piggyData.childrenPiggyBanks) {
            map[item.childUserId] = item;
          }
          setPiggyBanksByChild(map);
        }
      }
    } catch (e) {
      console.log('Error cargando controles parentales:', e);
    }
  };

  const handleCreateChildAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childFullName.trim() || !childEmail.trim() || !childParentEmail.trim()) return;
    setCreatingChild(true);
    setMsg(null);
    const token = getToken();

    try {
      const res = await fetch(`${API_URL}/api/household/child-account`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          childName: childFullName.trim(),
          childFullName: childFullName.trim(),
          childEmail: childEmail.trim().toLowerCase(),
          childPassword: childPassword.trim() || undefined,
          parentEmail: childParentEmail.trim().toLowerCase(),
          initialBalance: parseFloat(childInitialBalance) || 0,
          allowanceAmount: parseFloat(childAllowanceAmount) || 50,
          maxSingleTransaction: parseFloat(childMaxSingle) || 25,
          maxDailySpend: parseFloat(childMaxDaily) || 50,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Error al crear la cuenta de niño');
      }

      setMsg({
        type: 'success',
        text: data.message || `¡Cuenta de niño para ${childFullName} creada y enlazada con ${childParentEmail}!`,
      });
      setShowCreateChildModal(false);
      setChildFullName('');
      setChildEmail('');
      setChildPassword('');
      await Promise.all([
        fetchParentalControls(),
        fetchMembers(),
        fetchAccounts(),
        fetchAllowances(),
        fetchActivity(),
      ]);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setCreatingChild(false);
    }
  };

  const handleToggleFreezeChild = async (child: any) => {
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/household/parental-controls/${child.childUserId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isFrozen: !child.isFrozen }),
      });
      if (res.ok) {
        await Promise.all([fetchParentalControls(), fetchMembers(), fetchActivity()]);
      }
    } catch (e) {
      console.error('Error al pausar/reactivar cuenta de niño:', e);
    }
  };

  const handleSaveParentalLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildControl) return;
    setSavingParental(true);
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/household/parental-controls/${selectedChildControl.childUserId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          parentEmail: editParentEmail.trim().toLowerCase() || undefined,
          maxSingleTransaction: parseFloat(editMaxSingle) || 25,
          maxDailySpend: parseFloat(editMaxDaily) || 50,
          requireApprovalAbove: parseFloat(editRequireApproval) || 20,
        }),
      });
      if (res.ok) {
        setShowEditParentalModal(false);
        setSelectedChildControl(null);
        await Promise.all([fetchParentalControls(), fetchMembers(), fetchActivity()]);
      }
    } catch (e) {
      console.error('Error actualizando límites parentales:', e);
    } finally {
      setSavingParental(false);
    }
  };

  const handleTopUpChildAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildForTopUp || !topUpAmount) return;
    setToppingUp(true);
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/household/parental-controls/${selectedChildForTopUp.childUserId}/topup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: parseFloat(topUpAmount),
          fromAccountId: topUpFromAccountId || undefined,
          notes: topUpNotes.trim() || undefined,
        }),
      });
      if (res.ok) {
        setShowTopUpModal(false);
        setSelectedChildForTopUp(null);
        setTopUpAmount('20.00');
        await Promise.all([fetchParentalControls(), fetchAccounts(), fetchActivity()]);
      }
    } catch (e) {
      console.error('Error recargando cuenta de niño:', e);
    } finally {
      setToppingUp(false);
    }
  };

  const handleDirectDepositToChildSavings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildForSavings || !savingsFromAccountId || !savingsDepositAmount) return;
    setDepositingSavings(true);
    setMsg(null);
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/goals/child-direct-deposit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          childUserId: selectedChildForSavings.childUserId,
          fromAccountId: savingsFromAccountId,
          amount: parseFloat(savingsDepositAmount),
          goalId: savingsGoalId && savingsGoalId !== '__NEW__' ? savingsGoalId : undefined,
          newGoalName:
            savingsGoalId === '__NEW__' || !savingsGoalId
              ? savingsNewGoalName.trim() || `Alcancía de ${selectedChildForSavings.childName}`
              : undefined,
          targetAmount:
            savingsGoalId === '__NEW__' || !savingsGoalId
              ? parseFloat(savingsNewGoalTarget) || 100
              : undefined,
          note: savingsDepositNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Error al realizar el abono a ahorro.');
      }
      setShowChildSavingsDepositModal(false);
      setSelectedChildForSavings(null);
      setSavingsDepositAmount('15.00');
      setMsg({
        type: 'success',
        text: data?.message || 'Abono directo acreditado en la alcancía del niño.',
      });
      await Promise.all([fetchParentalControls(), fetchAccounts(), fetchActivity()]);
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.message || 'Error al abonar al ahorro.' });
    } finally {
      setDepositingSavings(false);
    }
  };

  const handleSendChildRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAllowanceForRequest || !reqAmount || !reqReason.trim()) return;
    setSendingRequest(true);
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/${selectedAllowanceForRequest.id}/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          memberId: selectedAllowanceForRequest.memberId,
          amount: parseFloat(reqAmount),
          reason: reqReason.trim(),
        }),
      });
      if (res.ok) {
        setShowChildRequestModal(false);
        setReqAmount('');
        setReqReason('');
        await Promise.all([fetchAllowanceRequests(), fetchActivity()]);
        alert('¡Solicitud enviada a tu padre/tutor para aprobación!');
      } else {
        const errData = await res.json().catch(() => null);
        alert(errData?.message || 'No se pudo enviar la solicitud.');
      }
    } catch (e) {
      console.error('Error enviando solicitud:', e);
    } finally {
      setSendingRequest(false);
    }
  };

  useEffect(() => {
    const uStr = localStorage.getItem('hogariq_user');
    const hStr = localStorage.getItem('hogariq_household');

    if (!uStr || !getToken()) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(uStr);
    setCurrentUser(parsedUser);
    if (parsedUser?.email) {
      setInviteParentEmail(parsedUser.email);
      setChildParentEmail(parsedUser.email);
    }
    if (hStr) setHousehold(JSON.parse(hStr));

    fetchMembers();
    fetchParentalControls();
    fetchAllowances();
    fetchAccounts();
    fetchActivity();
    fetchInvitations();
    fetchAllowanceRequests();
    fetchSplitSummary();
    fetchMissions();
    fetchSavingsMatching();
  }, []);

  const handleCreateAllowance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allowMemberId || !allowTitle || !allowAmount) return;
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          memberId: allowMemberId,
          title: allowTitle,
          limitAmount: parseFloat(allowAmount),
          period: allowPeriod,
        }),
      });
      if (res.ok) {
        setShowAllowModal(false);
        fetchAllowances();
      }
    } catch (err) {
      console.error('Error creando mesada:', err);
    }
  };

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAllowance || !expenseAmount) return;
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/${selectedAllowance.id}/expense`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: parseFloat(expenseAmount) }),
      });
      if (res.ok) {
        setShowExpenseModal(false);
        setExpenseAmount('');
        setSelectedAllowance(null);
        fetchAllowances();
      }
    } catch (err) {
      console.error('Error registrando gasto de mesada:', err);
    }
  };

  const handleDisburseAllowance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAllowance || !disburseAccountId) return;
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/${selectedAllowance.id}/disburse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          accountId: disburseAccountId,
          amount: parseFloat(disburseAmount || selectedAllowance.limitAmount.toString()),
        }),
      });
      if (res.ok) {
        setShowDisburseModal(false);
        setDisburseAmount('');
        setSelectedAllowance(null);
        fetchAllowances();
        fetchAccounts();
        alert('¡Desembolso registrado con éxito en la cuenta!');
      }
    } catch (err) {
      console.error('Error al desembolsar mesada:', err);
    }
  };

  const handleResetAllowance = async (id: string) => {
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/${id}/reset`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) fetchAllowances();
    } catch (err) {
      console.error('Error reiniciando mesada:', err);
    }
  };

  const handleDeleteAllowance = async (id: string) => {
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) fetchAllowances();
    } catch (err) {
      console.error('Error eliminando mesada:', err);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    setInviteLoading(true);
    setMsg(null);
    const token = getToken();

    try {
      const res = await fetch(`${API_URL}/api/household/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: inviteEmail,
          role: inviteRole,
          isChildAccount: inviteRole === 'DEPENDENT',
          parentEmail: inviteRole === 'DEPENDENT' ? (inviteParentEmail || currentUser?.email) : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al invitar al familiar');
      }

      setMsg({ type: 'success', text: data.message || `¡Invitación enviada a ${inviteEmail}! Código: ${data.invitationCode}` });
      if (data.inviteLink) {
        setLastInviteLink(data.inviteLink);
      }
      setInviteEmail('');
      fetchMembers();
      fetchParentalControls();
      fetchAccounts();
      fetchAllowances();
      fetchInvitations();
      fetchActivity();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setInviteLoading(false);
    }
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;

    setJoinLoading(true);
    setMsg(null);
    const token = getToken();

    try {
      const formattedCode = joinCode.trim().toUpperCase();
      const res = await fetch(`${API_URL}/api/household/join/${formattedCode}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Código de invitación inválido o expirado');
      }

      setMsg({ type: 'success', text: '🎉 ¡Te has unido con éxito al hogar!' });
      setJoinCode('');
      fetchMembers();
      fetchActivity();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setJoinLoading(false);
    }
  };

  const handleRespondRequest = async (requestId: string, status: 'APPROVED' | 'REJECTED') => {
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/allowances/requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchAllowanceRequests();
        fetchAllowances();
        fetchActivity();
      }
    } catch (e) {
      console.error('Error respondiendo solicitud:', e);
    }
  };

  const handleChangeRole = async (memberId: string, newRole: string) => {
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/household/members/${memberId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (res.ok) {
        fetchMembers();
        fetchActivity();
      }
    } catch (err) {
      console.error('Error al cambiar rol:', err);
    }
  };

  const handleChangeCustomTitle = async (memberId: string, customTitle: string) => {
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/household/members/${memberId}/title`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ customTitle }),
      });
      if (res.ok) {
        fetchMembers();
        fetchActivity();
      }
    } catch (err) {
      console.error('Error al cambiar título personalizado:', err);
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar a ${memberName} de este hogar?`)) return;

    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/api/household/members/${memberId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        fetchMembers();
        fetchActivity();
        alert('Integrante eliminado del hogar correctamente.');
      } else {
        const data = await res.json();
        alert(data.message || 'No se pudo eliminar al integrante.');
      }
    } catch (err) {
      console.error('Error al eliminar integrante:', err);
    }
  };

  const isChildAccount = Boolean(
    household?.role === 'DEPENDENT' ||
      household?.isChildAccount ||
      currentUser?.isChildAccount,
  );
  const myParentalControl =
    parentalChildren.find((c) => c.childUserId === currentUser?.id) ||
    household?.parentalControls ||
    currentUser?.parentalControls ||
    null;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A1128] text-slate-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-3 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className={isChildAccount ? 'kids-stage pb-24 lg:pb-14' : 'min-h-screen bg-[#0A1128] text-slate-100 pb-20 lg:pb-12'}>
      <Navbar user={currentUser} household={household} />

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-8">
        {isChildAccount ? (
          /* 👦 VISTA EXCLUSIVA PARA CUENTA DE NIÑO EN SECCIÓN MISIONES Y MESADA */
          <section className="kids-hero-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-4">
                <MissionTrophyIllustration className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" />
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E1B4B] tracking-tight">
                    Misiones, Mesada y Premios
                  </h1>
                  <p className="text-sm text-slate-700 mt-1">
                    Cuenta protegida por{' '}
                    <strong className="text-[#0369A1]">
                      {myParentalControl?.parentEmail || household?.parentEmail || currentUser?.parentEmail || 'tu tutor familiar'}
                    </strong>
                    .
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard"
                className="kids-btn-primary px-4 py-2.5 text-sm font-bold self-start sm:self-auto"
              >
                ← Volver a Mi Alcancía
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t-2 border-amber-200/80">
              <div className="p-4 rounded-2xl bg-emerald-50/95">
                <span className="text-[13px] font-bold text-emerald-900">Estado de cuenta</span>
                <p className={`text-base font-extrabold mt-1 ${myParentalControl?.isFrozen ? 'text-rose-700' : 'text-emerald-700'}`}>
                  {myParentalControl?.isFrozen ? 'Pausada por tutor' : 'Activa para usar'}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-sky-50/95">
                <span className="text-[13px] font-bold text-sky-900">Límite por compra</span>
                <p className="text-base font-extrabold text-[#1E1B4B] tabular-nums mt-1">
                  {sym}{Number(myParentalControl?.maxSingleTransaction || 25).toFixed(2)}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50/95">
                <span className="text-[13px] font-bold text-amber-900">Límite diario</span>
                <p className="text-base font-extrabold text-[#1E1B4B] tabular-nums mt-1">
                  {sym}{Number(myParentalControl?.maxDailySpend || 50).toFixed(2)}
                </p>
              </div>
            </div>
          </section>
        ) : (
        <>
        {/* Formulario Invitación */}
        <div className="glass-card p-6 border border-[#1E2B4D]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold text-white mb-1">Invitar a un nuevo Integrante</h2>
              <p className="text-xs text-slate-400">
                Agrega parejas, hijos o colaboradores a las finanzas familiares con permisos específicos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (currentUser?.email && !childParentEmail) setChildParentEmail(currentUser.email);
                setShowCreateChildModal(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all shrink-0"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>+ Crear Cuenta de Niño con Control Parental</span>
            </button>
          </div>

          {msg && (
            <div className={`mb-4 p-3 rounded-xl text-xs font-semibold ${msg.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'}`}>
              {msg.text}
            </div>
          )}

          <form onSubmit={handleInvite} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder={inviteRole === 'DEPENDENT' ? 'correo.hijo@ejemplo.com' : 'familiar@ejemplo.com'}
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
              />

              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-400"
              >
                <option value="COLLABORATOR">Colaborador (Editar)</option>
                <option value="ADMIN">Administrador (Control Total)</option>
                <option value="VIEWER">Espectador (Solo Ver)</option>
                <option value="DEPENDENT">👦 Cuenta para Niño (Con Control Parental)</option>
              </select>

              <button
                type="submit"
                disabled={inviteLoading}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-all text-xs font-bold text-white rounded-xl cursor-pointer disabled:opacity-50 shrink-0"
              >
                {inviteLoading ? 'Enviando...' : inviteRole === 'DEPENDENT' ? 'Enlazar Cuenta de Niño' : 'Generar Invitación'}
              </button>
            </div>

            {inviteRole === 'DEPENDENT' && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Enlace Automático de Control Parental</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Especifica el correo del padre o madre que tendrá el control parental. El niño solo tendrá acceso a su propia cuenta de niño y quedará enlazado automáticamente.
                </p>
                <div>
                  <label className="block text-[10px] font-bold text-amber-300 uppercase tracking-wider mb-1">
                    Correo del Padre / Madre con Control Parental *
                  </label>
                  <input
                    type="email"
                    required
                    value={inviteParentEmail}
                    onChange={(e) => setInviteParentEmail(e.target.value)}
                    placeholder="padre@ejemplo.com"
                    className="w-full sm:max-w-md px-3.5 py-2 rounded-xl bg-slate-950 border border-amber-500/40 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            )}
          </form>

          {lastInviteLink && (
            <div className="p-3 mt-4 bg-[#101A36] border border-emerald-500/30 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase">Enlace Directo de Invitación</span>
                <p className="text-xs text-emerald-200 font-mono font-bold">{lastInviteLink}</p>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(lastInviteLink);
                  alert('¡Enlace copiado al portapapeles! Puedes enviarlo por WhatsApp.');
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
              >
                📋 Copiar Link
              </button>
            </div>
          )}

          {/* Formulario Unirme a un Hogar con Código */}
          <div className="pt-6 mt-6 border-t border-slate-800">
            <h3 className="text-sm font-bold text-white mb-1">🔑 ¿Te invitaron a un Hogar? Únete con un Código</h3>
            <p className="text-xs text-slate-400 mb-3">
              Ingresa el código de 6 caracteres que te compartió el administrador (ej: <code className="text-emerald-300 font-mono">HIQ-A7X9</code>).
            </p>
            <form onSubmit={handleJoinByCode} className="flex gap-3 max-w-md">
              <input
                type="text"
                required
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="HIQ-XXXXXX"
                className="flex-1 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-emerald-400 uppercase"
              />
              <button
                type="submit"
                disabled={joinLoading || !joinCode.trim()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50"
              >
                {joinLoading ? 'Uniéndote...' : 'Unirme al Hogar'}
              </button>
            </form>
          </div>
        </div>

        {/* 🛡️ CUENTAS DE NIÑOS & CONTROL PARENTAL */}
        <section className="glass-card p-6 border border-amber-500/30 bg-gradient-to-br from-[#101A36] via-[#101A36] to-amber-950/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white">
                  Cuentas de Niños con Control Parental ({parentalChildren.length})
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Cada cuenta de niño tiene acceso exclusivo a su propio saldo y está enlazada automáticamente con el correo del padre/madre tutor.
              </p>
            </div>
            <button
              onClick={() => {
                if (currentUser?.email && !childParentEmail) setChildParentEmail(currentUser.email);
                setShowCreateChildModal(true);
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer shadow-md transition-all self-start sm:self-auto"
            >
              + Nueva Cuenta para Niño
            </button>
          </div>

          {parentalChildren.length === 0 ? (
            <div className="p-6 rounded-2xl border border-dashed border-amber-500/30 bg-[#0A1128]/50 text-center space-y-2">
              <p className="text-xs text-slate-300 font-semibold">
                Aún no hay cuentas de niños con control parental en este hogar.
              </p>
              <p className="text-[11px] text-slate-400 max-w-lg mx-auto">
                Crea una cuenta para tu hijo/a especificando el correo del padre tutor. Quedarán automáticamente enlazados y el niño solo tendrá acceso a su cuenta de niño.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {parentalChildren.map((child) => {
                const dailyPct =
                  child.maxDailySpend > 0
                    ? Math.min(100, Math.round((Number(child.todaySpent || 0) / Number(child.maxDailySpend)) * 100))
                    : 0;

                return (
                  <div
                    key={child.childUserId}
                    className={`p-5 rounded-2xl border space-y-4 transition-all ${
                      child.isFrozen
                        ? 'bg-rose-950/15 border-rose-500/40'
                        : 'bg-[#0A1128]/90 border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white">👦 {child.childName}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              child.isFrozen
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            }`}
                          >
                            {child.isFrozen ? '🔒 Congelada' : '🛡️ Control Activo'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{child.childEmail}</p>
                        <p className="text-[11px] text-amber-300 font-semibold mt-1">
                          Tutor enlazado: {child.parentEmail}
                        </p>
                      </div>

                      <div className="text-right space-y-1">
                        <div>
                          <span className="text-[10px] uppercase text-slate-400 font-bold block">
                            Saldo Disponible
                          </span>
                          <span className="text-lg font-extrabold text-emerald-400 tabular-nums">
                            {sym}{Number(child.account?.balance ?? 0).toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase text-violet-300 font-bold block">
                            🐷 Alcancía ({piggyBanksByChild[child.childUserId]?.goalsCount || 0} metas)
                          </span>
                          <span className="text-sm font-extrabold text-violet-300 tabular-nums">
                            {sym}{Number(piggyBanksByChild[child.childUserId]?.totalSavedInPiggyBank || 0).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Límites y Consumo de Hoy */}
                    <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">
                          Máx. por compra: <strong className="text-white tabular-nums">{sym}{Number(child.maxSingleTransaction).toFixed(2)}</strong>
                        </span>
                        <span className="text-slate-400">
                          Tope diario: <strong className="text-amber-300 tabular-nums">{sym}{Number(child.maxDailySpend).toFixed(2)}</strong>
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${dailyPct >= 90 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                          style={{ width: `${dailyPct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Gastado hoy: {sym}{Number(child.todaySpent || 0).toFixed(2)} ({dailyPct}%)</span>
                        <span>Acceso: Solo Cuenta de Niño</span>
                      </div>
                    </div>

                    {/* Botones de Control Parental */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        onClick={() => {
                          setSelectedChildForTopUp(child);
                          if (accounts.length > 0 && !topUpFromAccountId) {
                            const adultAcc = accounts.find((a) => !a.isChildAccount) || accounts[0];
                            setTopUpFromAccountId(adultAcc.id);
                          }
                          setShowTopUpModal(true);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/30 text-xs font-bold cursor-pointer transition-colors"
                      >
                        💵 Recargar
                      </button>

                      <button
                        onClick={() => {
                          setSelectedChildForSavings(child);
                          const adultAcc = accounts.find((a) => !a.isChildAccount) || accounts[0];
                          if (adultAcc) setSavingsFromAccountId(adultAcc.id);
                          const childGoals = piggyBanksByChild[child.childUserId]?.goals || [];
                          setSavingsGoalId(childGoals[0]?.id || '__NEW__');
                          setSavingsNewGoalName(`Alcancía de ${child.childName}`);
                          setSavingsDepositAmount('15.00');
                          setSavingsDepositNote('Abono directo a tu ahorro');
                          setShowChildSavingsDepositModal(true);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-violet-600/25 hover:bg-violet-600/40 text-violet-200 border border-violet-500/35 text-xs font-bold cursor-pointer transition-colors"
                      >
                        🐷 Abonar ahorro
                      </button>

                      <button
                        onClick={() => {
                          setSelectedChildControl(child);
                          setEditParentEmail(child.parentEmail || currentUser?.email || '');
                          setEditMaxSingle(String(child.maxSingleTransaction || 25));
                          setEditMaxDaily(String(child.maxDailySpend || 50));
                          setEditRequireApproval(String(child.requireApprovalAbove || 20));
                          setShowEditParentalModal(true);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold cursor-pointer transition-colors"
                      >
                        ⚙️ Límites / Tutor
                      </button>

                      <button
                        onClick={() => handleToggleFreezeChild(child)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                          child.isFrozen
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                            : 'bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 border-rose-500/30'
                        }`}
                        title={child.isFrozen ? 'Descongelar cuenta del niño' : 'Congelar compras del niño'}
                      >
                        {child.isFrozen ? '🔓 Activar' : '🔒 Pausar'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Solicitudes de Permiso / Dinero Extra de los Niños */}
          {allowanceRequests.filter((r) => r.status === 'PENDING').length > 0 && (
            <div className="pt-4 border-t border-slate-800 space-y-2.5">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>🙋‍♂️ Solicitudes de Permiso / Dinero Extra Pendientes</span>
              </h4>
              <div className="space-y-2">
                {allowanceRequests
                  .filter((r) => r.status === 'PENDING')
                  .map((req) => (
                    <div
                      key={req.id}
                      className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">
                          👦 {req.memberName} solicita{' '}
                          <span className="text-emerald-400 tabular-nums">+{sym}{Number(req.amount).toFixed(2)}</span>
                        </p>
                        <p className="text-slate-300 text-[11px] mt-0.5">Motivo: "{req.reason}"</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleRespondRequest(req.id, 'APPROVED')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                        >
                          ✓ Aprobar y Acreditar
                        </button>
                        <button
                          onClick={() => handleRespondRequest(req.id, 'REJECTED')}
                          className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-500/30 font-bold cursor-pointer"
                        >
                          ✕ Rechazar
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </section>

        {/* Lista de Miembros */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">Miembros Activos ({members.length})</h3>

          <div className="space-y-3">
            {members.map((m) => (
              <div key={m.id} className="glass-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-800/40 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-[#1E2B4D] flex items-center justify-center font-bold text-emerald-300">
                    {m.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-white">{m.fullName}</p>
                      {m.customTitle && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          {m.customTitle}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{m.email}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Selector Título Personalizado */}
                  <select
                    value={m.customTitle || ''}
                    onChange={(e) => handleChangeCustomTitle(m.id, e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-500"
                  >
                    <option value="">+ Título Personalizado</option>
                    <option value="👑 Esposa (Jefa de Finanzas)">👑 Esposa (Jefa de Finanzas)</option>
                    <option value="👨‍💼 Esposo (Co-Administrador)">👨‍💼 Esposo (Co-Administrador)</option>
                    <option value="👦 Hijo/a (Estudiante)">👦 Hijo/a (Estudiante)</option>
                    <option value="👨‍👩‍👧 Integrante del Hogar">👨‍👩‍👧 Integrante del Hogar</option>
                  </select>

                  {household?.role === 'ADMIN' && m.userId !== currentUser?.id ? (
                    <select
                      value={m.role}
                      onChange={(e) => handleChangeRole(m.id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="COLLABORATOR">COLLABORATOR</option>
                      <option value="VIEWER">VIEWER</option>
                      <option value="DEPENDENT">DEPENDENT</option>
                    </select>
                  ) : (
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${m.role === 'ADMIN' ? 'bg-emerald-500/15 text-emerald-300 border border-[#1E2B4D]' : m.role === 'DEPENDENT' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                      {m.role === 'DEPENDENT' ? '👦 DEPENDIENTE' : m.role}
                    </span>
                  )}

                  {household?.role === 'ADMIN' && m.userId !== currentUser?.id && (
                    <button
                      onClick={() => handleRemoveMember(m.id, m.fullName || m.email)}
                      className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
                      title="Eliminar Integrante del Hogar"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 🤝 GASTOS COMPARTIDOS EN PAREJA / HOGAR (SPLIT 50/50) */}
        <section className="mint-card p-6 border border-[#1E2B4D] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Handshake className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-slate-100">Gastos Compartidos en Pareja / Hogar (Split 50/50)</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                División transparente y automática estilo Splitwise para gastos comunes del mes en curso.
              </p>
            </div>
            <button
              onClick={fetchSplitSummary}
              disabled={splitLoading}
              className="px-3 py-1.5 rounded-xl bg-[#162347] hover:bg-[#1D2D5A] text-xs font-semibold text-slate-200 border border-[#1E2B4D] flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${splitLoading ? 'animate-spin text-emerald-400' : 'text-slate-400'}`} />
              <span>{splitLoading ? 'Calculando...' : 'Actualizar Balance'}</span>
            </button>
          </div>

          {(() => {
            const total = splitSummary?.totalPool ?? splitSummary?.totalShared ?? 0;
            const fairShare = splitSummary?.fairSharePerMember ?? splitSummary?.fairSharePerAdult ?? 0;
            const memberList = splitSummary?.membersSummary ?? splitSummary?.memberBalances ?? [];
            const txList = splitSummary?.splitTransactions ?? splitSummary?.sharedTransactions ?? [];
            const adultsCount = splitSummary?.adultsCount ?? (memberList.filter((m: any) => m.role !== 'DEPENDENT').length || 1);
            const myBal = memberList.find((b: any) => b.userId === currentUser?.id);
            const net = myBal ? (myBal.netBalance ?? 0) : 0;

            return (
              <>
                {/* KPI Strip de División */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl mint-card border border-[#1E2B4D]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Gastado en Común</span>
                    <p className="text-2xl font-bold text-slate-100 mt-1 tabular-nums">
                      {sym}{Number(total).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span className="text-[11px] text-slate-400">{txList.length} compras compartidas registradas</span>
                  </div>

                  <div className="p-4 rounded-xl mint-card border border-[#1E2B4D]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cuota Justa por Adulto</span>
                    <p className="text-2xl font-bold text-emerald-400 mt-1 tabular-nums">
                      {sym}{Number(fairShare).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span className="text-[11px] text-slate-400">Dividido entre {adultsCount} integrante(s) adulto(s)</span>
                  </div>

                  <div className="p-4 rounded-xl mint-card border border-[#1E2B4D]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tu Balance Personal</span>
                    {net > 0.01 ? (
                      <>
                        <p className="text-2xl font-bold text-emerald-400 mt-1 tabular-nums">+{sym}{net.toFixed(2)}</p>
                        <span className="text-[11px] text-emerald-400/90 font-medium">Te deben dinero 🎉</span>
                      </>
                    ) : net < -0.01 ? (
                      <>
                        <p className="text-2xl font-bold text-rose-400 mt-1 tabular-nums">-{sym}{Math.abs(net).toFixed(2)}</p>
                        <span className="text-[11px] text-rose-400/90 font-medium">Debes transferir al hogar</span>
                      </>
                    ) : (
                      <>
                        <p className="text-2xl font-bold text-slate-200 mt-1 tabular-nums">{sym}0.00</p>
                        <span className="text-[11px] text-slate-400">Estás al día (cuentas claras) 👌</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Liquidaciones / Quién le debe a Quién */}
                {splitSummary?.settlements && splitSummary.settlements.length > 0 ? (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
                    <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>Liquidaciones pendientes para estar a mano:</span>
                    </div>
                    <div className="space-y-2">
                      {splitSummary.settlements.map((s: any, idx: number) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl mint-card border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-rose-400">{s.fromName}</span>
                            <span className="text-slate-400">le debe</span>
                            <span className="text-emerald-400 font-bold tabular-nums">{sym}{Number(s.amount).toFixed(2)}</span>
                            <span className="text-slate-400">a</span>
                            <span className="font-semibold text-emerald-400">{s.toName}</span>
                          </div>

                          <button
                            onClick={() => handleOpenSettleModal(s)}
                            disabled={settling}
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-sm transition-all shrink-0 self-end sm:self-auto flex items-center gap-1.5"
                          >
                            <Zap className="w-3.5 h-3.5 text-emerald-200" />
                            <span>1-Click Saldar</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>¡Cuentas totalmente equilibradas! Ningún integrante adulto tiene deudas comunes pendientes.</span>
                  </div>
                )}

                {/* Desglose de aportes de cada adulto */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Aportes individuales este mes</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {memberList.map((mb: any) => {
                      const memberName = mb.fullName || mb.name || mb.email?.split('@')[0] || 'Miembro';
                      const paid = mb.paidAmount ?? mb.paidTotal ?? 0;
                      const netBal = mb.netBalance ?? 0;
                      return (
                        <div key={mb.memberId || mb.userId} className="p-3.5 rounded-xl mint-card border border-[#1E2B4D] flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center text-xs">
                              {memberName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-100">{memberName}</p>
                              <p className="text-[11px] text-slate-400">Pagó: {sym}{Number(paid).toFixed(2)}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`text-xs font-extrabold tabular-nums ${netBal >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {netBal >= 0 ? `+${sym}${netBal.toFixed(2)}` : `-${sym}${Math.abs(netBal).toFixed(2)}`}
                            </span>
                            <p className="text-[10px] text-slate-400">
                              {netBal >= 0 ? 'a favor' : 'por aportar'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Últimos Gastos Compartidos Registrados */}
                {txList.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#1E2B4D]">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Últimos Gastos Compartidos</h4>
                      <span className="text-[11px] text-slate-400 font-medium">Marcados con 🤝 50/50</span>
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                      {txList.map((tx: any) => {
                        const payer = tx.payerName || tx.memberName || tx.paidBy || 'Miembro';
                        const category = tx.categoryName || tx.category || 'General';
                        return (
                          <div key={tx.id} className="p-2.5 rounded-xl mint-card border border-[#1E2B4D] flex items-center justify-between text-xs">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-slate-100 font-medium">{tx.description}</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                                  {category}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                Pagado por <strong className="text-slate-200">{payer}</strong> {tx.accountName ? `(${tx.accountName})` : ''} • {new Date(tx.date).toLocaleDateString()}
                              </p>
                            </div>
                            <span className="text-rose-400 font-bold tabular-nums text-sm shrink-0">
                              -{sym}{Number(tx.amount).toFixed(2)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            );
          })()}

          {/* Banner explicativo rápido */}
          <div className="p-3.5 rounded-xl mint-card border border-[#1E2B4D] text-[11px] text-slate-400 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>¿Cómo funciona?</strong> Al registrar cualquier gasto en el Dashboard (o vía atajos rápidos), activa la casilla <em>"🤝 Gasto Común en Pareja / Hogar (50/50)"</em>. HogarIQ calcula automáticamente las cuotas justas de los adultos del hogar y te permite liquidarlas en 1-Click con o sin transferencia bancaria.
            </span>
          </div>
        </section>

        {/* 📜 Historial de Actividad Reciente del Hogar */}
        <div className="glass-card p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              📜 Feed de Actividad Reciente ("Quién Hizo Qué")
            </h3>
            <span className="text-xs text-slate-400">{activities.length} registros</span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {activities.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No hay actividad reciente registrada.</p>
            ) : (
              activities.map((act) => (
                <div key={act.id} className="mint-card p-3 rounded-xl border border-[#1E2B4D] flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <span className="w-7 h-7 rounded-full bg-[var(--primary-muted)] border border-[var(--primary-border)] flex items-center justify-center font-bold text-[var(--primary)]">
                      {act.userName.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-slate-200 font-semibold">
                        <strong className="text-slate-100">{act.userName}</strong>: {act.details}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
        </>
        )}

        {/* 💸 2. CONTROL DE MESADAS & PRESUPUESTOS FAMILIARES */}
        <section className={isChildAccount ? 'kids-card p-6 sm:p-7 space-y-6' : 'glass-card p-6 border border-[#1E2B4D] space-y-6'}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className={isChildAccount ? 'text-xl font-extrabold text-[#1E1B4B]' : 'text-lg font-bold text-white'}>
                {isChildAccount ? 'Mi mesada y presupuesto' : '💸 Mesadas & Presupuestos para Integrantes'}
              </h2>
              <p className={isChildAccount ? 'text-sm text-slate-600 mt-1' : 'text-xs text-slate-400'}>
                {isChildAccount
                  ? 'Mira cuánto llevas usado de tu mesada y pide permiso o dinero extra si lo necesitas.'
                  : 'Asigna presupuestos periódicos a tus hijos o familiares dependientes con seguimiento de consumo.'}
              </p>
            </div>
            {!isChildAccount && (
              <button
                onClick={() => {
                  if (members.length > 0 && !allowMemberId) setAllowMemberId(members[0].id);
                  setShowAllowModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-all text-xs font-bold text-white cursor-pointer shadow-md"
              >
                + Asignar Mesada
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allowances.filter((a) => !isChildAccount || a.member?.userId === currentUser?.id).length === 0 ? (
              <div className={`col-span-2 text-center py-6 rounded-2xl ${isChildAccount ? 'bg-sky-50 border-2 border-dashed border-sky-200' : 'border border-dashed border-slate-800'}`}>
                <p className={isChildAccount ? 'text-sm font-medium text-slate-600' : 'text-xs text-slate-400'}>
                  No hay mesadas ni límites asignados aún.
                </p>
              </div>
            ) : (
              allowances
                .filter((a) => !isChildAccount || a.member?.userId === currentUser?.id)
                .map((a) => {
                const pct = a.percentageUsed || 0;
                const barColor = pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-500' : 'bg-emerald-500';
                const badgeColor = pct >= 90 ? 'text-rose-400 bg-rose-500/10 border-rose-500/30' : pct >= 70 ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';

                if (isChildAccount) {
                  return (
                    <div key={a.id} className="p-5 rounded-3xl bg-sky-50/90 space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-extrabold text-[#1E1B4B]">{a.title}</h3>
                          <p className="text-sm text-sky-800 font-medium">
                            Periodo {a.period === 'WEEKLY' ? 'semanal' : 'mensual'}
                          </p>
                        </div>
                        <span className="text-sm font-extrabold text-emerald-700 tabular-nums">
                          Disponible: {sym}{Number(a.remainingAmount).toFixed(2)}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm font-semibold text-slate-700">
                          <span>Gastado: <strong className="text-[#1E1B4B] tabular-nums">{sym}{Number(a.spentAmount).toFixed(2)}</strong></span>
                          <span>Límite: <strong className="text-emerald-700 tabular-nums">{sym}{Number(a.limitAmount).toFixed(2)}</strong></span>
                        </div>
                        <div className="w-full bg-white h-3.5 rounded-full overflow-hidden border border-sky-200">
                          <div
                            className={`w-full h-full transition-transform duration-200 ease-out motion-reduce:transition-none ${barColor}`}
                            style={{
                              transform: `scaleX(${Math.min(1, Math.max(0, pct / 100))})`,
                              transformOrigin: 'left',
                            }}
                          />
                        </div>
                        <p className={`text-sm font-bold tabular-nums ${pct >= 90 ? 'text-rose-700' : 'text-slate-600'}`}>
                          {pct}% usado {pct >= 100 ? '· Límite alcanzado' : ''}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedAllowanceForRequest(a);
                          setReqAmount('10.00');
                          setReqReason('');
                          setShowChildRequestModal(true);
                        }}
                        className="kids-btn-sunny w-full py-3 px-4 text-sm font-extrabold cursor-pointer"
                      >
                        Pedir permiso o dinero extra a Papá o Mamá
                      </button>
                    </div>
                  );
                }

                return (
                  <div key={a.id} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                          👤 {a.member?.user?.fullName || 'Familiar'}
                        </span>
                        <h4 className="text-base font-bold text-white mt-0.5">{a.title}</h4>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                          {a.period === 'WEEKLY' ? 'Semanal' : 'Mensual'}
                        </span>
                        {!isChildAccount && (
                          <button
                            onClick={() => handleDeleteAllowance(a.id)}
                            className="text-slate-500 hover:text-rose-400 text-xs font-bold cursor-pointer"
                            title="Eliminar Mesada"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Barra de Progreso */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-400">Gastado: <strong className="text-white">{sym}{Number(a.spentAmount).toFixed(2)}</strong></span>
                        <span className="text-slate-400">Límite: <strong className="text-emerald-300">{sym}{Number(a.limitAmount).toFixed(2)}</strong></span>
                      </div>
                      <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                        <div className={`h-full ${barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between items-center text-[11px] pt-0.5">
                        <span className={`font-bold ${pct >= 90 ? 'text-rose-400' : 'text-slate-400'}`}>
                          {pct}% consumido {pct >= 100 ? '⚠️ Excedido' : ''}
                        </span>
                        <span className="text-emerald-400 font-extrabold">
                          Disponible: {sym}{Number(a.remainingAmount).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Acciones de Mesada */}
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                      <button
                        onClick={() => {
                          setSelectedAllowance(a);
                          setExpenseAmount('');
                          setShowExpenseModal(true);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer border border-slate-700 transition-colors"
                      >
                        📉 Gasto
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAllowance(a);
                          setDisburseAmount(a.limitAmount.toString());
                          setShowDisburseModal(true);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 text-xs font-bold cursor-pointer border border-emerald-500/30 transition-colors"
                      >
                        💵 Desembolsar
                      </button>
                      <button
                        onClick={() => handleResetAllowance(a.id)}
                        className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-bold cursor-pointer border border-slate-700"
                        title={`Reiniciar consumo a ${sym}0`}
                      >
                        🔄
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Historial de Solicitudes del Niño */}
          {isChildAccount && allowanceRequests.filter((r) => r.member?.userId === currentUser?.id).length > 0 && (
            <div className="pt-4 border-t-2 border-sky-100 space-y-3">
              <h3 className="text-base font-extrabold text-[#1E1B4B]">
                Tus solicitudes de dinero extra
              </h3>
              <div className="space-y-2.5">
                {allowanceRequests
                  .filter((r) => r.member?.userId === currentUser?.id)
                  .slice(0, 5)
                  .map((r) => (
                    <div
                      key={r.id}
                      className="p-3.5 rounded-2xl bg-amber-50/70 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#1E1B4B]">{r.reason}</p>
                        <p className="text-sm text-slate-600 tabular-nums">
                          {new Date(r.createdAt).toLocaleDateString()} · {r.status === 'APPROVED' ? 'Aprobada' : r.status === 'REJECTED' ? 'No aprobada' : 'Esperando respuesta de tu tutor'}
                        </p>
                      </div>
                      <span
                        className={`text-base font-extrabold tabular-nums shrink-0 ${
                          r.status === 'APPROVED'
                            ? 'text-emerald-700'
                            : r.status === 'REJECTED'
                            ? 'text-rose-600'
                            : 'text-amber-700'
                        }`}
                      >
                        {sym}{Number(r.amount).toFixed(2)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </section>

        {/* 🏆 3. MISIONES FAMILIARES & GAMIFICACIÓN DE TAREAS (AHORRO CON PROPÓSITO) */}
        <section className={isChildAccount ? 'kids-card p-6 sm:p-7 space-y-6' : 'glass-card p-6 border border-[#1E2B4D] space-y-6'}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className={isChildAccount ? 'text-xl font-extrabold text-[#1E1B4B]' : 'text-lg font-bold text-white'}>
                {isChildAccount ? 'Tus misiones y recompensas' : '🏆 Misiones Familiares & Tareas Remuneradas'}
              </h2>
              <p className={isChildAccount ? 'text-sm text-slate-600 mt-1' : 'text-xs text-slate-400 mt-1'}>
                {isChildAccount
                  ? 'Completa tus misiones en casa y gana recompensas directas en tu alcancía.'
                  : 'Gamificación financiera: Completa misiones y recibe recompensas directamente en tu cuenta.'}
              </p>
            </div>
            {!isChildAccount && (
              <button
                onClick={() => {
                  if (members.length > 0 && !missionMemberId) setMissionMemberId(members[0].id);
                  setShowMissionModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-400 hover:to-emerald-500 text-white font-bold text-xs cursor-pointer shadow-md self-start sm:self-auto transition-all"
              >
                + Nueva Misión
              </button>
            )}
          </div>

          {/* Grid de Misiones */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {missions.length === 0 ? (
              <div className={`col-span-3 text-center py-6 rounded-2xl ${isChildAccount ? 'bg-amber-50 border-2 border-dashed border-amber-200' : 'border border-dashed border-slate-800'}`}>
                <p className={isChildAccount ? 'text-sm font-medium text-slate-600' : 'text-xs text-slate-400'}>
                  No hay misiones asignadas actualmente.
                </p>
              </div>
            ) : (
              missions.map((m) => {
                const isPaid = m.status === 'APPROVED_AND_PAID';
                const isDone = m.status === 'COMPLETED';

                if (isChildAccount) {
                  return (
                    <div
                      key={m.id}
                      className={`p-5 rounded-3xl space-y-4 flex flex-col justify-between ${
                        isPaid
                          ? 'bg-emerald-50'
                          : isDone
                          ? 'bg-amber-50'
                          : 'bg-sky-50'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <p
                          className={`text-sm font-bold ${
                            isPaid ? 'text-emerald-700' : isDone ? 'text-amber-700' : 'text-sky-700'
                          }`}
                        >
                          {isPaid ? 'Recompensa acreditada' : isDone ? 'Esperando aprobación' : 'Misión disponible'}
                        </p>
                        <h3 className="text-base font-extrabold text-[#1E1B4B] leading-snug">{m.title}</h3>
                        {m.description && (
                          <p className="text-sm text-slate-600 line-clamp-2">{m.description}</p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-white/80 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-sm text-slate-600 block">Premio</span>
                          <p className="text-lg font-extrabold text-amber-700 tabular-nums">+${m.rewardAmount.toFixed(2)}</p>
                        </div>

                        {m.status === 'PENDING' && (
                          <button
                            onClick={() => handleCompleteMission(m.id)}
                            className="kids-btn-primary px-3.5 py-2 text-sm font-bold cursor-pointer"
                          >
                            ¡La completé!
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded-2xl border space-y-3 transition-all relative overflow-hidden ${
                      isPaid
                        ? 'bg-slate-900/60 border-emerald-500/30'
                        : isDone
                        ? 'bg-amber-500/10 border-amber-500/40'
                        : 'bg-slate-900/90 border-[#1E2B4D]'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                        👤 {m.memberName}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            isPaid
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : isDone
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}
                        >
                          {isPaid ? '✓ Pagada' : isDone ? '⚡ Por Aprobar' : '⏳ Pendiente'}
                        </span>
                        {!isChildAccount && (
                          <button
                            onClick={() => handleDeleteMission(m.id)}
                            className="text-slate-500 hover:text-rose-400 text-xs p-0.5"
                            title="Eliminar misión"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-white leading-snug">{m.title}</h4>
                      {m.description && (
                        <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{m.description}</p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase">Recompensa</span>
                        <p className="text-lg font-bold text-amber-400 tabular-nums">+${m.rewardAmount.toFixed(2)}</p>
                      </div>

                      <div>
                        {m.status === 'PENDING' && (
                          <button
                            onClick={() => handleCompleteMission(m.id)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300 border border-emerald-500/30 cursor-pointer transition-colors"
                          >
                            ✓ Hecha
                          </button>
                        )}

                        {m.status === 'COMPLETED' && !isChildAccount && (
                          <button
                            onClick={() => {
                              setSelectedMission(m);
                              if (accounts.length > 0 && !missionPayAccountId) setMissionPayAccountId(accounts[0].id);
                              setShowApproveMissionModal(true);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-md transition-all"
                          >
                            💵 Pagar
                          </button>
                        )}

                        {m.status === 'APPROVED_AND_PAID' && (
                          <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                            <span>✓ Acreditada</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Tarjeta de Matching de Ahorro para Hijos */}
          {isChildAccount ? (
            <div className="p-5 rounded-3xl bg-emerald-50 space-y-2">
              <h3 className="text-base font-extrabold text-[#1E1B4B]">
                Premio al ahorro familiar (+{savingsMatching.matchPercentage}%)
              </h3>
              <p className="text-sm text-slate-700">
                Por cada {sym}1 que ahorres en tus metas, tu hogar agrega un{' '}
                <strong className="text-emerald-700">+{savingsMatching.matchPercentage}% adicional</strong>{' '}
                (tope mensual de ${savingsMatching.maxMonthlyBonus}). Este mes llevas bonificado{' '}
                <strong className="text-emerald-700 tabular-nums">
                  {sym}{Number(savingsMatching.totalMatchedThisMonth || 0).toFixed(2)}
                </strong>.
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#0A1128] border border-[#1E2B4D] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg">💡</span>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-white">
                      Matching de Ahorro Educativo ("Premio al Ahorro")
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Incentiva a tus hijos: Por cada {sym}1 que ahorren en sus metas, el hogar bonifica un porcentaje adicional.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateMatching(25, savingsMatching.maxMonthlyBonus, true)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${savingsMatching.matchPercentage === 25 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                  >
                    +25%
                  </button>
                  <button
                    onClick={() => handleUpdateMatching(50, savingsMatching.maxMonthlyBonus, true)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${savingsMatching.matchPercentage === 50 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                  >
                    +50%
                  </button>
                  <button
                    onClick={() => handleUpdateMatching(100, savingsMatching.maxMonthlyBonus, true)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${savingsMatching.matchPercentage === 100 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                  >
                    +100% (Duplicar)
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
                <span className="text-slate-400">
                  Regla activa: <strong>+{savingsMatching.matchPercentage}% de aporte adicional</strong> (Tope máx: ${savingsMatching.maxMonthlyBonus}/mes).
                </span>
                <span className="text-emerald-400 font-bold">
                  Total bonificado este mes: {sym}{Number(savingsMatching.totalMatchedThisMonth || 0).toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Modal Crear Misión Familiar */}
        {showMissionModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md p-6 relative border border-amber-500/30">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>🏆 Asignar Misión o Tarea Remunerada</span>
                </h3>
                <button onClick={() => setShowMissionModal(false)} className="text-slate-400 hover:text-white cursor-pointer text-xl">✕</button>
              </div>

              <form onSubmit={handleCreateMission} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Familiar Asignado</label>
                  <select
                    value={missionMemberId}
                    onChange={(e) => setMissionMemberId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Título de la Misión</label>
                  <input
                    type="text"
                    required
                    value={missionTitle}
                    onChange={(e) => setMissionTitle(e.target.value)}
                    placeholder="ej. Lavar el coche familiar"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Descripción / Criterio de Éxito</label>
                  <input
                    type="text"
                    value={missionDesc}
                    onChange={(e) => setMissionDesc(e.target.value)}
                    placeholder="ej. Limpiar interior, tapetes y vidrios"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Recompensa ({sym})</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.50"
                    required
                    value={missionAmount}
                    onChange={(e) => setMissionAmount(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-base font-bold text-white tabular-nums focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowMissionModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-400 hover:to-emerald-500 text-white font-bold text-xs rounded-xl"
                  >
                    Guardar Misión
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Aprobar y Pagar Misión */}
        {showApproveMissionModal && selectedMission && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md p-6 relative border border-emerald-500/40">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>💵 Aprobar & Pagar Recompensa</span>
                </h3>
                <button onClick={() => setShowApproveMissionModal(false)} className="text-slate-400 hover:text-white cursor-pointer text-xl">✕</button>
              </div>

              <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 mb-4 text-xs space-y-1">
                <p className="text-slate-400">Misión completada por: <strong className="text-white">{selectedMission.memberName}</strong></p>
                <p className="text-slate-200 font-bold">"{selectedMission.title}"</p>
                <p className="text-amber-400 font-extrabold text-sm pt-1">Recompensa: ${selectedMission.rewardAmount.toFixed(2)}</p>
              </div>

              <form onSubmit={handleApproveMission} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                    ¿Desde cuál cuenta transferir la recompensa?
                  </label>
                  <select
                    value={missionPayAccountId}
                    onChange={(e) => setMissionPayAccountId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.type}) - Saldo: ${Number(acc.balance).toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowApproveMissionModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-xs font-bold text-white rounded-xl cursor-pointer shadow-md"
                  >
                    ✓ Acreditar ${selectedMission.rewardAmount.toFixed(2)}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Crear Mesada */}
        {showAllowModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md p-6 relative border border-emerald-500/30">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Asignar Mesada Familiar</h3>
                <button onClick={() => setShowAllowModal(false)} className="text-slate-400 hover:text-white cursor-pointer text-xl">✕</button>
              </div>

              <form onSubmit={handleCreateAllowance} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Familiar / Integrante</label>
                  <select
                    value={allowMemberId}
                    onChange={(e) => setAllowMemberId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-400"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Título de la Mesada</label>
                  <input
                    type="text"
                    required
                    value={allowTitle}
                    onChange={(e) => setAllowTitle(e.target.value)}
                    placeholder="Ej. Mesada Universidad / Colegio"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Límite ({sym})</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={allowAmount}
                      onChange={(e) => setAllowAmount(e.target.value)}
                      placeholder="150.00"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-base font-bold text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Frecuencia</label>
                    <select
                      value={allowPeriod}
                      onChange={(e) => setAllowPeriod(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
                    >
                      <option value="MONTHLY">Mensual</option>
                      <option value="WEEKLY">Semanal</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAllowModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-all text-xs font-bold text-white rounded-xl"
                  >
                    Guardar Mesada
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Registrar Gasto en Mesada */}
        {showExpenseModal && selectedAllowance && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md p-6 relative border border-emerald-500/30">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">📉 Registrar Gasto en Mesada</h3>
                <button onClick={() => setShowExpenseModal(false)} className="text-slate-400 hover:text-white cursor-pointer text-xl">✕</button>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 mb-4 text-xs">
                <p className="text-slate-400">Mesada de: <strong className="text-white">{selectedAllowance.member?.user?.fullName}</strong></p>
                <p className="text-emerald-300 font-bold mt-0.5">{selectedAllowance.title}</p>
              </div>

              <form onSubmit={handleRecordExpense} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Monto consumido ({sym})</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    placeholder="Ej. 15.00"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-lg focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowExpenseModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white rounded-xl cursor-pointer"
                  >
                    Imputar Gasto
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Desembolsar Mesada */}
        {showDisburseModal && selectedAllowance && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md p-6 relative border border-emerald-500/40">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">💵 Desembolsar Mesada</h3>
                <button onClick={() => setShowDisburseModal(false)} className="text-slate-400 hover:text-white cursor-pointer text-xl">✕</button>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 mb-4 text-xs">
                <p className="text-slate-400">Integrante: <strong className="text-white">{selectedAllowance.member?.user?.fullName}</strong></p>
                <p className="text-emerald-400 font-bold mt-0.5">{selectedAllowance.title}</p>
              </div>

              <form onSubmit={handleDisburseAllowance} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">¿Desde cuál cuenta enviar dinero?</label>
                  <select
                    value={disburseAccountId}
                    onChange={(e) => setDisburseAccountId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.type}) - Saldo: ${Number(acc.balance).toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Monto del Desembolso ({sym})</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={disburseAmount}
                    onChange={(e) => setDisburseAmount(e.target.value)}
                    placeholder="Monto"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-lg focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDisburseModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-xs font-bold text-white rounded-xl cursor-pointer"
                  >
                    ✓ Transferir Mesada
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Modal 1-Click Liquidar Gasto Compartido */}
        {settleModalOpen && settleTarget && (
          <div className="fixed inset-0 bg-[#0A1128]/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="mint-card w-full max-w-md p-6 relative border border-[#1E2B4D] shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1E2B4D]">
                <div className="flex items-center gap-2">
                  <Handshake className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-base font-bold text-slate-100">Liquidar Gasto Compartido</h3>
                </div>
                <button
                  onClick={() => setSettleModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-[#162347] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tarjeta de Resumen de Deuda */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-amber-300 block">Acuerdo de Liquidación</span>
                  <p className="text-xs text-slate-300 mt-0.5">
                    <strong className="text-rose-400">{settleTarget.fromName}</strong> paga a <strong className="text-emerald-400">{settleTarget.toName}</strong>
                  </p>
                </div>
                <span className="text-2xl font-bold text-emerald-400 tabular-nums">
                  ${Number(settleTarget.amount).toFixed(2)}
                </span>
              </div>

              <div className="space-y-3">
                {/* Opción de registrar movimiento contable */}
                <div
                  onClick={() => setSettleCreateTransfer(!settleCreateTransfer)}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                    settleCreateTransfer
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                      : 'bg-[#0A1128] border-[#1E2B4D] text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ArrowRightLeft className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="text-xs font-semibold block text-slate-100">
                        Crear Transferencia entre Cuentas del Hogar
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Debita de la cuenta emisora y acredita a la cuenta receptora
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settleCreateTransfer}
                    onChange={() => setSettleCreateTransfer(!settleCreateTransfer)}
                    className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                  />
                </div>

                {settleCreateTransfer && accounts.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#0A1128] border border-[#1E2B4D]">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Cuenta Emisora (Origen)
                      </label>
                      <select
                        value={settleFromAccount}
                        onChange={(e) => setSettleFromAccount(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#162347] border border-[#1E2B4D] text-slate-100 text-xs focus:outline-none focus:border-emerald-400"
                      >
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} (${Number(a.balance).toFixed(2)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Cuenta Receptora (Destino)
                      </label>
                      <select
                        value={settleToAccount}
                        onChange={(e) => setSettleToAccount(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#162347] border border-[#1E2B4D] text-slate-100 text-xs focus:outline-none focus:border-emerald-400"
                      >
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} (${Number(a.balance).toFixed(2)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                    Nota o Referencia
                  </label>
                  <input
                    type="text"
                    value={settleNote}
                    onChange={(e) => setSettleNote(e.target.value)}
                    placeholder="Ej. Transferencia Bizum / SPEI / Efectivo"
                    className="w-full px-3 py-2 rounded-xl bg-[#0A1128] border border-[#1E2B4D] text-slate-100 text-xs focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2 border-t border-[#1E2B4D]">
                <button
                  type="button"
                  onClick={() => setSettleModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#162347] hover:bg-[#1D2D5A] text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSettle}
                  disabled={settling}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {settling ? (
                    <span>Liquidando...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Confirmar Liquidación</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Crear y Enlazar Cuenta de Niño con Control Parental */}
        {showCreateChildModal && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="glass-card w-full max-w-lg p-6 relative border border-amber-500/40 my-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                  <h3 className="text-base font-bold text-white">
                    Crear Cuenta para Niño con Control Parental
                  </h3>
                </div>
                <button
                  onClick={() => setShowCreateChildModal(false)}
                  className="text-slate-400 hover:text-white cursor-pointer text-xl"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                El niño solo tendrá acceso a su propia cuenta de niño y quedará enlazado automáticamente con el correo del padre o madre tutor.
              </p>

              <form onSubmit={handleCreateChildAccount} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Nombre del Niño/a *
                    </label>
                    <input
                      type="text"
                      required
                      value={childFullName}
                      onChange={(e) => setChildFullName(e.target.value)}
                      placeholder="Ej. Mateo Pérez"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Correo de la Cuenta del Niño *
                    </label>
                    <input
                      type="email"
                      required
                      value={childEmail}
                      onChange={(e) => setChildEmail(e.target.value)}
                      placeholder="mateo@ejemplo.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-amber-300 uppercase mb-1">
                      Correo del Padre con Control Parental *
                    </label>
                    <input
                      type="email"
                      required
                      value={childParentEmail}
                      onChange={(e) => setChildParentEmail(e.target.value)}
                      placeholder="padre@ejemplo.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-amber-500/40 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Contraseña de Acceso del Niño
                    </label>
                    <input
                      type="password"
                      value={childPassword}
                      onChange={(e) => setChildPassword(e.target.value)}
                      placeholder="Mín. 6 caracteres"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Saldo Inicial ({sym})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={childInitialBalance}
                      onChange={(e) => setChildInitialBalance(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-emerald-400 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Mesada ({sym})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={childAllowanceAmount}
                      onChange={(e) => setChildAllowanceAmount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Máx Compra ({sym})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={childMaxSingle}
                      onChange={(e) => setChildMaxSingle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Tope Diario ({sym})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={childMaxDaily}
                      onChange={(e) => setChildMaxDaily(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300 tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateChildModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={creatingChild}
                    className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer shadow-md"
                  >
                    {creatingChild ? 'Enlazando Cuenta...' : '🛡️ Crear y Enlazar Cuenta de Niño'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Editar Límites de Control Parental */}
        {showEditParentalModal && selectedChildControl && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md p-6 relative border border-amber-500/40">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">
                  ⚙️ Control Parental: {selectedChildControl.childName}
                </h3>
                <button
                  onClick={() => setShowEditParentalModal(false)}
                  className="text-slate-400 hover:text-white cursor-pointer text-xl"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveParentalLimits} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-amber-300 uppercase mb-1">
                    Correo del Padre / Madre con Control Parental
                  </label>
                  <input
                    type="email"
                    required
                    value={editParentEmail}
                    onChange={(e) => setEditParentEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-amber-500/40 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Máximo por Compra ({sym})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editMaxSingle}
                      onChange={(e) => setEditMaxSingle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-bold text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Límite Diario ({sym})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editMaxDaily}
                      onChange={(e) => setEditMaxDaily(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-bold text-white tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEditParentalModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingParental}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                  >
                    {savingParental ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Recargar Saldo a Cuenta de Niño */}
        {showTopUpModal && selectedChildForTopUp && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md p-6 relative border border-emerald-500/40">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">
                  💵 Recargar Cuenta de {selectedChildForTopUp.childName}
                </h3>
                <button
                  onClick={() => setShowTopUpModal(false)}
                  className="text-slate-400 hover:text-white cursor-pointer text-xl"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleTopUpChildAccount} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Cuenta de Origen (Opcional)
                  </label>
                  <select
                    value={topUpFromAccountId}
                    onChange={(e) => setTopUpFromAccountId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                  >
                    <option value="">Recarga directa (Sin descontar de otra cuenta)</option>
                    {accounts
                      .filter((a) => !a.isChildAccount)
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} (${Number(a.balance).toFixed(2)})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Monto a Recargar ({sym}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.50"
                    required
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-900 border border-slate-700 text-lg font-extrabold text-emerald-400 tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Concepto / Nota
                  </label>
                  <input
                    type="text"
                    value={topUpNotes}
                    onChange={(e) => setTopUpNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowTopUpModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={toppingUp}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                  >
                    {toppingUp ? 'Recargando...' : `✓ Acreditar ${sym}${Number(topUpAmount || 0).toFixed(2)}`}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Abonar Directo a Alcancía de Ahorro del Niño */}
        {showChildSavingsDepositModal && selectedChildForSavings && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md p-6 relative border border-violet-500/40">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">
                  🐷 Abonar a Alcancía de {selectedChildForSavings.childName}
                </h3>
                <button
                  onClick={() => setShowChildSavingsDepositModal(false)}
                  className="text-slate-400 hover:text-white cursor-pointer text-xl"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-slate-400 mb-4">
                Este abono va directo al ahorro de tu hijo (no al saldo gastable) para impulsar sus metas.
              </p>

              <form onSubmit={handleDirectDepositToChildSavings} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Cuenta de Origen (Tutor) *
                  </label>
                  <select
                    required
                    value={savingsFromAccountId}
                    onChange={(e) => setSavingsFromAccountId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                  >
                    {accounts
                      .filter((a) => !a.isChildAccount)
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} (${Number(a.balance).toFixed(2)})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Objetivo de Alcancía Destino
                  </label>
                  <select
                    value={savingsGoalId}
                    onChange={(e) => setSavingsGoalId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                  >
                    {(piggyBanksByChild[selectedChildForSavings.childUserId]?.goals || []).map((g: any) => (
                      <option key={g.id} value={g.id}>
                        {g.emoji || '🐷'} {g.name} (${Number(g.currentAmount).toFixed(2)} / ${Number(g.targetAmount).toFixed(2)})
                      </option>
                    ))}
                    <option value="__NEW__">+ Crear nuevo objetivo para {selectedChildForSavings.childName}</option>
                  </select>
                </div>

                {savingsGoalId === '__NEW__' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                        Nombre de Meta
                      </label>
                      <input
                        type="text"
                        required
                        value={savingsNewGoalName}
                        onChange={(e) => setSavingsNewGoalName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                        Meta ({sym})
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        required
                        value={savingsNewGoalTarget}
                        onChange={(e) => setSavingsNewGoalTarget(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Monto a Abonar ({sym}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.50"
                    required
                    value={savingsDepositAmount}
                    onChange={(e) => setSavingsDepositAmount(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-900 border border-slate-700 text-lg font-extrabold text-violet-300 tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Mensaje / Concepto
                  </label>
                  <input
                    type="text"
                    value={savingsDepositNote}
                    onChange={(e) => setSavingsDepositNote(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowChildSavingsDepositModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={depositingSavings}
                    className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs cursor-pointer"
                  >
                    {depositingSavings ? 'Abonando...' : `✓ Abonar ${sym}${Number(savingsDepositAmount || 0).toFixed(2)}`}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Solicitar Permiso / Dinero Extra al Padre (Vista Niño) */}
        {showChildRequestModal && selectedAllowanceForRequest && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(14, 116, 144, 0.35)', backdropFilter: 'blur(6px)' }}
          >
            <div className="kids-hero-card w-full max-w-md p-6 sm:p-7 relative">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-extrabold text-[#1E1B4B]">
                  Pedir dinero extra a Papá o Mamá
                </h3>
                <button
                  onClick={() => setShowChildRequestModal(false)}
                  className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 text-[#1E1B4B] font-bold flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSendChildRequest} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-[#1E1B4B] mb-1.5">
                    ¿Cuánto dinero necesitas? ({sym})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.50"
                    required
                    value={reqAmount}
                    onChange={(e) => setReqAmount(e.target.value)}
                    placeholder="10.00"
                    className="w-full px-4 py-3 rounded-2xl border-2 border-sky-200 text-xl font-extrabold text-emerald-700 tabular-nums focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#1E1B4B] mb-1.5">
                    ¿Para qué lo vas a usar?
                  </label>
                  <input
                    type="text"
                    required
                    value={reqReason}
                    onChange={(e) => setReqReason(e.target.value)}
                    placeholder="Ej. Libro del colegio o salida con amigos"
                    className="w-full px-4 py-3 rounded-2xl border-2 border-sky-200 text-sm font-medium text-[#1E1B4B] focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowChildRequestModal(false)}
                    className="flex-1 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-sm font-bold text-slate-700 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={sendingRequest}
                    className="kids-btn-sunny flex-1 py-3 font-extrabold text-sm cursor-pointer disabled:opacity-60"
                  >
                    {sendingRequest ? 'Enviando...' : 'Enviar solicitud'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
