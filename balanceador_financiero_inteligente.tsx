import React, { useState, useMemo } from 'react';
import { 
  DollarSign, 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Sliders, 
  PieChart, 
  CheckCircle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Percent, 
  Activity,
  PlusCircle,
  X,
  Info
} from 'lucide-react';

const DEFAULT_TRANSACTIONS = [
  { id: 't1', description: 'Salario Tech Lead / Dev', amount: 3200, type: 'income', category: 'Ingresos', date: '2026-06-01', account: 'Cuenta Principal' },
  { id: 't2', description: 'Renta de Apartamento', amount: 850, type: 'expense', category: 'Necesidades', date: '2026-06-02', account: 'Cuenta Principal' },
  { id: 't3', description: 'Supermercado y Despensa', amount: 350, type: 'expense', category: 'Necesidades', date: '2026-06-05', account: 'Efectivo' },
  { id: 't4', description: 'Suscripción AWS / Copilot', amount: 45, type: 'expense', category: 'Necesidades', date: '2026-06-10', account: 'Tarjeta de Crédito' },
  { id: 't5', description: 'Teclado Mecánico Custom', amount: 180, type: 'expense', category: 'Deseos', date: '2026-06-12', account: 'Tarjeta de Crédito' },
  { id: 't6', description: 'Cafés y Restaurantes', amount: 120, type: 'expense', category: 'Deseos', date: '2026-06-15', account: 'Efectivo' },
  { id: 't7', description: 'Aporte ETF S&P 500', amount: 600, type: 'expense', category: 'Ahorro / Inversión', date: '2026-06-20', account: 'Broker' },
  { id: 't8', description: 'Fondo de Emergencia', amount: 200, type: 'expense', category: 'Ahorro / Inversión', date: '2026-06-22', account: 'Cuenta de Ahorros' }
];

const CATEGORIES = [
  { name: 'Necesidades', color: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/20', desc: 'Gastos vitales: Renta, comida, servicios, salud y deudas mínimas (Meta: 50%)' },
  { name: 'Deseos', color: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/20', desc: 'Estilo de vida, salidas, gadgets, entretenimiento y hobbies (Meta: 30%)' },
  { name: 'Ahorro / Inversión', color: 'bg-indigo-500', text: 'text-indigo-400', border: 'border-indigo-500/20', desc: 'Retiro, inversiones en bolsa, fondos de emergencia y amortización extra (Meta: 20%)' }
];

const ACCOUNTS = [
  'Cuenta Principal',
  'Cuenta de Ahorros',
  'Tarjeta de Crédito',
  'Broker',
  'Efectivo'
];

export default function App() {
  const [transactions, setTransactions] = useState(DEFAULT_TRANSACTIONS);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'transactions', 'sandbox'
  
  // Estado para el formulario de transacciones
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Necesidades');
  const [account, setAccount] = useState('Cuenta Principal');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Sistema de notificaciones propio (no-blocking UI alerts)
  const [toast, setToast] = useState(null);
  
  // Sandbox / Modulador "What-if"
  const [sandboxEnabled, setSandboxEnabled] = useState(false);
  const [sandboxExtraIncome, setSandboxExtraIncome] = useState(0);
  const [sandboxExtraNeeds, setSandboxExtraNeeds] = useState(0);
  const [sandboxExtraWants, setSandboxExtraWants] = useState(0);
  const [sandboxExtraSavings, setSandboxExtraSavings] = useState(0);

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const financialData = useMemo(() => {
    let rawIncome = 0;
    let rawNeeds = 0;
    let rawWants = 0;
    let rawSavings = 0;

    transactions.forEach(t => {
      const val = parseFloat(t.amount);
      if (t.type === 'income') {
        rawIncome += val;
      } else {
        if (t.category === 'Necesidades') rawNeeds += val;
        else if (t.category === 'Deseos') rawWants += val;
        else if (t.category === 'Ahorro / Inversión') rawSavings += val;
      }
    });

    // Aplicar moduladores del Sandbox en tiempo real si está activo
    const totalIncome = rawIncome + (sandboxEnabled ? parseFloat(sandboxExtraIncome || 0) : 0);
    const totalNeeds = rawNeeds + (sandboxEnabled ? parseFloat(sandboxExtraNeeds || 0) : 0);
    const totalWants = rawWants + (sandboxEnabled ? parseFloat(sandboxExtraWants || 0) : 0);
    const totalSavings = rawSavings + (sandboxEnabled ? parseFloat(sandboxExtraSavings || 0) : 0);

    const totalExpenses = totalNeeds + totalWants + totalSavings;
    const netSavings = totalIncome - totalExpenses; // Lo sobrante del flujo mensual

    // Cálculos de porcentajes sobre los ingresos totales para la Regla 50/30/20
    const pctNeeds = totalIncome > 0 ? (totalNeeds / totalIncome) * 100 : 0;
    const pctWants = totalIncome > 0 ? (totalWants / totalIncome) * 100 : 0;
    const pctSavings = totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0;
    
    // Balance Ideal vs Real Metrics
    // Desviaciones absolutas respecto a la meta ideal: 50% Necesidades, 30% Deseos, 20% Ahorro
    const deviationNeeds = pctNeeds - 50;
    const deviationWants = pctWants - 30;
    const deviationSavings = pctSavings - 20;

    // Puntuación de balance general (100% es perfecto equilibrio)
    const totalDeviation = Math.abs(deviationNeeds) + Math.abs(deviationWants) + Math.abs(deviationSavings);
    const balanceScore = Math.max(0, Math.min(100, Math.round(100 - totalDeviation)));

    return {
      income: totalIncome,
      expenses: totalExpenses,
      needs: totalNeeds,
      wants: totalWants,
      savings: totalSavings,
      net: netSavings,
      pcts: {
        needs: Math.round(pctNeeds),
        wants: Math.round(pctWants),
        savings: Math.round(pctSavings)
      },
      deviations: {
        needs: Math.round(deviationNeeds),
        wants: Math.round(deviationWants),
        savings: Math.round(deviationSavings)
      },
      score: balanceScore
    };
  }, [transactions, sandboxEnabled, sandboxExtraIncome, sandboxExtraNeeds, sandboxExtraWants, sandboxExtraSavings]);

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!desc.trim() || !amount || parseFloat(amount) <= 0) {
      triggerToast('Por favor, ingresa una descripción válida y un monto mayor a cero.', 'error');
      return;
    }

    const newTx = {
      id: 't-' + Date.now(),
      description: desc.trim(),
      amount: parseFloat(amount),
      type,
      category: type === 'income' ? 'Ingresos' : category,
      date,
      account
    };

    setTransactions([newTx, ...transactions]);
    setDesc('');
    setAmount('');
    triggerToast('Transacción agregada con éxito al sistema de balance.');
  };

  const handleDeleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
    triggerToast('Transacción eliminada del historial.', 'info');
  };

  const resetSandbox = () => {
    setSandboxExtraIncome(0);
    setSandboxExtraNeeds(0);
    setSandboxExtraWants(0);
    setSandboxExtraSavings(0);
    triggerToast('Sandbox reiniciado a valores base.', 'info');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col antialiased">
      {/* Toast Alert System */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl border shadow-2xl transition-all duration-300 transform translate-y-0 ${
          toast.type === 'error' ? 'bg-rose-950/80 border-rose-500/50 text-rose-200' :
          toast.type === 'info' ? 'bg-sky-950/80 border-sky-500/50 text-sky-200' :
          'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
        }`}>
          <div className="w-2 h-2 rounded-full animate-ping bg-current" />
          <p className="text-sm font-medium">{toast.message}</p>
        </div>
      )}

      {}
      <header className="border-b border-slate-900 bg-slate-900/40 backdrop-blur sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Activity className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">
                FinBalance <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">Core Engine</span>
              </h1>
              <p className="text-xs text-slate-400">Algoritmia y modelado de salud financiera</p>
            </div>
          </div>

          <nav className="flex bg-slate-900/95 p-1 rounded-xl border border-slate-800/80">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
                activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <PieChart className="w-4 h-4" />
              Tablero General
            </button>
            <button 
              onClick={() => setActiveTab('transactions')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
                activeTab === 'transactions' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wallet className="w-4 h-4" />
              Transacciones ({transactions.length})
            </button>
            <button 
              onClick={() => setActiveTab('sandbox')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
                activeTab === 'sandbox' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sliders className="w-4 h-4" />
              Modulador Sandbox
              {sandboxEnabled && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </button>
          </nav>
        </div>
      </header>

      {}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Banner de Sandbox Activo */}
        {sandboxEnabled && (
          <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in">
            <div className="flex items-start gap-3">
              <Sliders className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-amber-200">Simulación "What-If" Activa</h4>
                <p className="text-xs text-amber-300/80">Estás viendo una proyección modificada de tus finanzas. Modifica o apaga las variaciones para ver tus datos crudos.</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button 
                onClick={resetSandbox} 
                className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-medium border border-amber-500/20 transition-all"
              >
                Resetear Variaciones
              </button>
              <button 
                onClick={() => setSandboxEnabled(false)} 
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-all"
              >
                Desactivar Sandbox
              </button>
            </div>
          </div>
        )}

        {/* CONTENIDO DE PESTAÑA: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-5 hover:border-indigo-500/30 transition-all">
                <div className="flex justify-between items-start text-slate-400">
                  <span className="text-xs font-medium">Ingresos Totales (Flujo)</span>
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="text-2xl font-bold font-mono text-slate-100">${financialData.income.toLocaleString()}</h3>
                  <p className="text-xs text-slate-500 mt-1">Suma de ingresos del mes</p>
                </div>
              </div>

              <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-5 hover:border-indigo-500/30 transition-all">
                <div className="flex justify-between items-start text-slate-400">
                  <span className="text-xs font-medium">Gastos Consolidados</span>
                  <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
                    <TrendingDown className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="text-2xl font-bold font-mono text-slate-100">${financialData.expenses.toLocaleString()}</h3>
                  <p className="text-xs text-slate-500 mt-1">Suma de necesidades + deseos + ahorro</p>
                </div>
              </div>

              <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-5 hover:border-indigo-500/30 transition-all">
                <div className="flex justify-between items-start text-slate-400">
                  <span className="text-xs font-medium">Balance Disponible Neto</span>
                  <div className={`p-2 rounded-lg ${financialData.net >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className={`text-2xl font-bold font-mono ${financialData.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ${financialData.net.toLocaleString()}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Ingresos menos gastos agregados</p>
                </div>
              </div>

              {/* Puntuación de Equilibrio */}
              <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900/50 border border-indigo-900/30 rounded-2xl p-5 hover:border-indigo-500/30 transition-all">
                <div className="flex justify-between items-start text-slate-400">
                  <span className="text-xs font-medium">Ecoeficiencia de Balance 50/30/20</span>
                  <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-300">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold font-mono text-indigo-300">{financialData.score}%</h3>
                  <span className="text-xs text-slate-400">
                    {financialData.score >= 90 ? 'Excelente Balance' : financialData.score >= 75 ? 'Buen Nivel' : 'Ajustes Requeridos'}
                  </span>
                </div>
                {/* Micro barra indicadora */}
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-violet-500 to-indigo-400 h-full transition-all duration-1000" 
                    style={{ width: `${financialData.score}%` }} 
                  />
                </div>
              </div>
            </section>

            {}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Bloque Gráfico de Balanceador */}
              <div className="lg:col-span-2 bg-slate-900/40 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-indigo-400" />
                        Desglose de Distribución Empírica
                      </h3>
                      <p className="text-xs text-slate-400">Cómo se segmentan tus ingresos en función de la regla de oro financiera</p>
                    </div>
                    <span className="text-xs font-mono text-indigo-400 bg-indigo-500/5 border border-indigo-500/15 px-3 py-1 rounded-full">
                      Objetivo de Optimización
                    </span>
                  </div>

                  {/* Visualización mediante barras de comparación avanzada */}
                  <div className="space-y-6">
                    {CATEGORIES.map(cat => {
                      const currentPct = cat.name === 'Necesidades' ? financialData.pcts.needs :
                                        cat.name === 'Deseos' ? financialData.pcts.wants : financialData.pcts.savings;
                      const targetPct = cat.name === 'Necesidades' ? 50 :
                                       cat.name === 'Deseos' ? 30 : 20;
                      const deviation = currentPct - targetPct;
                      const absValue = cat.name === 'Necesidades' ? financialData.needs :
                                      cat.name === 'Deseos' ? financialData.wants : financialData.savings;

                      return (
                        <div key={cat.name} className="space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                              <span className={`w-2.5 h-2.5 rounded-full ${cat.color}`} />
                              {cat.name}
                            </span>
                            <div className="flex gap-2 text-slate-400 font-mono">
                              <span>Actual: <b className="text-slate-100">{currentPct}%</b> (${Math.round(absValue).toLocaleString()})</span>
                              <span>•</span>
                              <span>Meta: <b>{targetPct}%</b></span>
                            </div>
                          </div>

                          {/* Comparativa Visual de Barras */}
                          <div className="relative">
                            <div className="h-6 bg-slate-950 rounded-lg overflow-hidden flex relative items-center px-2">
                              {/* Barra de progreso */}
                              <div 
                                className={`absolute left-0 top-0 bottom-0 ${cat.color} opacity-20 transition-all duration-700`}
                                style={{ width: `${Math.min(100, currentPct)}%` }}
                              />
                              {/* Marcador del ideal */}
                              <div 
                                className="absolute top-0 bottom-0 w-0.5 bg-slate-600 z-10"
                                style={{ left: `${targetPct}%` }}
                                title={`Meta: ${targetPct}%`}
                              />
                              <span className="text-[10px] font-mono font-semibold z-20 text-slate-300 relative">
                                {currentPct}% de tus ingresos
                              </span>
                            </div>
                          </div>

                          {/* Análisis de Desviación */}
                          <div className="flex justify-between items-center text-[11px] text-slate-400">
                            <span className="italic max-w-sm">{cat.desc}</span>
                            {deviation === 0 ? (
                              <span className="text-emerald-400 font-medium">Equilibrado perfecto</span>
                            ) : deviation > 0 ? (
                              <span className="text-rose-400 font-medium flex items-center gap-0.5">
                                <ArrowUpRight className="w-3 h-3" /> Overbudget (+{deviation}%)
                              </span>
                            ) : (
                              <span className="text-amber-400 font-medium flex items-center gap-0.5">
                                <ArrowDownRight className="w-3 h-3" /> Sub-optimizado ({deviation}%)
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-900/60 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-indigo-400" />
                    <span>Calculado sobre flujo de caja neto en base a tus ingresos actuales.</span>
                  </div>
                  <button 
                    onClick={() => setActiveTab('sandbox')}
                    className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                  >
                    Simular presupuesto en Sandbox &rarr;
                  </button>
                </div>
              </div>

              {}
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2 mb-4">
                    <CheckCircle className="w-5 h-5 text-indigo-400" />
                    Diagnóstico Automático
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Alerta de Gastos Generales */}
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-900 space-y-1.5">
                      <span className="text-xs font-semibold text-slate-400 block">Flujo de Entrada vs Salida</span>
                      {financialData.net > 0 ? (
                        <p className="text-xs text-emerald-400 leading-relaxed">
                          ¡Positivo! Te quedan <b>${financialData.net.toLocaleString()}</b> libres este mes. Tu estrategia actual es sostenible y te permite realizar asignaciones adicionales.
                        </p>
                      ) : financialData.net === 0 ? (
                        <p className="text-xs text-amber-400 leading-relaxed">
                          Tu flujo está equilibrado a cero. No hay pérdidas, pero tampoco tienes margen de ahorro imprevisto. Considera recortar deseos.
                        </p>
                      ) : (
                        <p className="text-xs text-rose-400 leading-relaxed">
                          ¡Atención! Estás en déficit por <b>${Math.abs(financialData.net).toLocaleString()}</b>. Tus transacciones superan tus ingresos este mes. Requiere optimización urgente.
                        </p>
                      )}
                    </div>

                    {/* Alerta por categorías */}
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-900 space-y-1.5">
                      <span className="text-xs font-semibold text-slate-400 block">Optimización de Estilo de Vida (Deseos)</span>
                      {financialData.pcts.wants > 30 ? (
                        <p className="text-xs text-rose-300 leading-relaxed">
                          Tus <b>Deseos ({financialData.pcts.wants}%)</b> superan la meta del 30%. Te recomendamos revisar tus suscripciones tech, compras de gadgets o salidas para regularizar el balance general.
                        </p>
                      ) : (
                        <p className="text-xs text-emerald-300/90 leading-relaxed">
                          ¡Excelente control! Tus <b>Deseos ({financialData.pcts.wants}%)</b> están perfectamente dentro del margen del 30%. Sigue administrándote de este modo.
                        </p>
                      )}
                    </div>

                    {/* Meta de Inversión */}
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-900 space-y-1.5">
                      <span className="text-xs font-semibold text-slate-400 block">Tasa de Ahorro e Inversión</span>
                      {financialData.pcts.savings < 20 ? (
                        <p className="text-xs text-amber-300 leading-relaxed">
                          Tu ahorro está al <b>{financialData.pcts.savings}%</b>, por debajo del target recomendado (20%). Si reduces tus necesidades fijas o incrementas ingresos, podrás apalancarte mejor en el largo plazo.
                        </p>
                      ) : (
                        <p className="text-xs text-emerald-300/90 leading-relaxed">
                          Felicidades. Estás destinando el <b>{financialData.pcts.savings}%</b> de tus ingresos directos a construir tu riqueza de futuro y fondo de emergencias.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-center">
                    <p className="text-[11px] text-indigo-300 font-mono">
                      "Un algoritmo optimizado no sirve de nada sin ejecución rigurosa de las reglas."
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Formulario de Adición Rápida en Dashboard */}
            <section className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
              <div className="mb-4">
                <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-indigo-400" />
                  Registro de Flujo Financiero Rápido
                </h3>
                <p className="text-xs text-slate-400">Inserta transacciones directamente en tu flujo de caja de balance</p>
              </div>

              <form onSubmit={handleAddTransaction} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                <div className="lg:col-span-2">
                  <label className="block text-[11px] text-slate-400 mb-1">Descripción / Concepto</label>
                  <input 
                    type="text" 
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    placeholder="Ej. Suscripción Copilot, Renta, etc."
                    className="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Monto ($)</label>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    step="any"
                    className="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Tipo</label>
                  <select 
                    value={type} 
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all"
                  >
                    <option value="expense">Gasto / Egreso</option>
                    <option value="income">Ingreso</option>
                  </select>
                </div>

                {type === 'expense' ? (
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Categoría</label>
                    <select 
                      value={category} 
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat.name} value={cat.name}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Categoría</label>
                    <select disabled className="w-full bg-slate-950/50 border border-slate-900 rounded-lg px-3 py-2 text-xs text-slate-500 focus:outline-none">
                      <option>Ingresos directos</option>
                    </select>
                  </div>
                )}

                <div className="flex items-end">
                  <button 
                    type="submit" 
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-500/10"
                  >
                    <Plus className="w-4 h-4" /> Registrar
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {/* CONTENIDO DE PESTAÑA: TRANSACCIONES (HISTORIAL COMPLETO) */}
        {activeTab === 'transactions' && (
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-indigo-400" />
                  Historial de Registro Contable
                </h3>
                <p className="text-xs text-slate-400">Listado total de movimientos y flujos mensuales</p>
              </div>

              {/* Botón rápido para insertar mock de prueba adicional */}
              <button 
                onClick={() => {
                  const demo = {
                    id: 't-demo-' + Date.now(),
                    description: 'Reembolso o freelance adicional',
                    amount: 500,
                    type: 'income',
                    category: 'Ingresos',
                    date: new Date().toISOString().split('T')[0],
                    account: 'Cuenta Principal'
                  };
                  setTransactions([demo, ...transactions]);
                  triggerToast('Demo agregado: Freelance adicional por $500.');
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 border border-slate-700 transition-all"
              >
                + Añadir Ingreso Extra (Demo)
              </button>
            </div>

            {}
            <div className="overflow-x-auto rounded-xl border border-slate-900 bg-slate-950/40">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 text-slate-400 uppercase font-mono tracking-wider text-[10px]">
                    <th className="py-3 px-4">Fecha</th>
                    <th className="py-3 px-4">Concepto</th>
                    <th className="py-3 px-4">Cuenta / Depósito</th>
                    <th className="py-3 px-4">Tipo/Segmento</th>
                    <th className="py-3 px-4 text-right">Monto</th>
                    <th className="py-3 px-4 text-center w-16">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 text-slate-300">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-500 italic">
                        No hay transacciones registradas. Empieza registrando una arriba.
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-900/30 transition-all">
                        <td className="py-3 px-4 font-mono text-slate-400">{tx.date}</td>
                        <td className="py-3 px-4 font-medium text-slate-200">{tx.description}</td>
                        <td className="py-3 px-4">
                          <span className="bg-slate-900 text-slate-300 px-2 py-0.5 rounded border border-slate-800 font-mono text-[10px]">
                            {tx.account}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {tx.type === 'income' ? (
                            <span className="text-emerald-400 font-medium bg-emerald-500/5 border border-emerald-500/25 px-2 py-0.5 rounded text-[10px]">
                              Ingreso directo
                            </span>
                          ) : (
                            <span className={`font-medium px-2 py-0.5 rounded text-[10px] ${
                              tx.category === 'Necesidades' ? 'bg-emerald-500/5 text-emerald-400 border border-emerald-500/20' :
                              tx.category === 'Deseos' ? 'bg-amber-500/5 text-amber-400 border border-amber-500/20' :
                              'bg-indigo-500/5 text-indigo-400 border border-indigo-500/20'
                            } border`}>
                              {tx.category}
                            </span>
                          )}
                        </td>
                        <td className={`py-3 px-4 text-right font-mono font-semibold ${tx.type === 'income' ? 'text-emerald-400' : 'text-slate-100'}`}>
                          {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button 
                            onClick={() => handleDeleteTransaction(tx.id)}
                            className="p-1 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-lg transition-all"
                            title="Eliminar Registro"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {}
        {activeTab === 'sandbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Panel de Controles Sandbox */}
            <div className="lg:col-span-2 bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-amber-400 animate-spin" />
                    Modelador Predictivo Sandbox
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-mono">Simulador</span>
                    <button 
                      onClick={() => setSandboxEnabled(!sandboxEnabled)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${
                        sandboxEnabled ? 'bg-indigo-600' : 'bg-slate-800'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                        sandboxEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-400">
                  Modifica artificialmente tus flujos usando los deslizadores. Comprueba instantáneamente cómo repercute un incremento salarial, un aumento de renta o una nueva meta de inversión sin afectar tu historial real.
                </p>
              </div>

              <div className="space-y-6 p-4 bg-slate-950 rounded-xl border border-slate-900">
                
                {/* Ingreso Extra Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-300 flex items-center gap-1">
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                      Variación de Ingresos Adicionales
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">+${sandboxExtraIncome} /mes</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="5000" 
                    step="50"
                    value={sandboxExtraIncome} 
                    onChange={(e) => {
                      setSandboxExtraIncome(parseInt(e.target.value));
                      setSandboxEnabled(true);
                    }}
                    className="w-full accent-emerald-500 bg-slate-900 rounded-lg appearance-none h-2 cursor-pointer"
                  />
                </div>

                {/* Gastos Necesarios Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-300 flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      Incremento en Necesidades Básicas (Renta, salud...)
                    </span>
                    <span className="font-mono text-slate-100 font-bold">+${sandboxExtraNeeds} /mes</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="2000" 
                    step="25"
                    value={sandboxExtraNeeds} 
                    onChange={(e) => {
                      setSandboxExtraNeeds(parseInt(e.target.value));
                      setSandboxEnabled(true);
                    }}
                    className="w-full accent-emerald-500 bg-slate-900 rounded-lg appearance-none h-2 cursor-pointer"
                  />
                </div>

                {/* Gastos en Deseos Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-300 flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      Incremento de Deseos (Viajes, compras...)
                    </span>
                    <span className="font-mono text-slate-100 font-bold">+${sandboxExtraWants} /mes</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="2000" 
                    step="25"
                    value={sandboxExtraWants} 
                    onChange={(e) => {
                      setSandboxExtraWants(parseInt(e.target.value));
                      setSandboxEnabled(true);
                    }}
                    className="w-full accent-amber-500 bg-slate-900 rounded-lg appearance-none h-2 cursor-pointer"
                  />
                </div>

                {/* Inversión Ahorro Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-300 flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      Inversión y Ahorro Adicional
                    </span>
                    <span className="font-mono text-indigo-400 font-bold">+${sandboxExtraSavings} /mes</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="2000" 
                    step="50"
                    value={sandboxExtraSavings} 
                    onChange={(e) => {
                      setSandboxExtraSavings(parseInt(e.target.value));
                      setSandboxEnabled(true);
                    }}
                    className="w-full accent-indigo-500 bg-slate-900 rounded-lg appearance-none h-2 cursor-pointer"
                  />
                </div>

              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={resetSandbox} 
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-850 text-xs font-semibold text-slate-300 transition-all border border-slate-800"
                >
                  Reiniciar Deslizadores
                </button>
              </div>
            </div>

            {}
            <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-100 mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400" />
                  Métricas de Proyección
                </h3>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-900">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500 block">Proyección de Ingresos</span>
                    <span className="text-xl font-bold font-mono text-slate-100">${financialData.income.toLocaleString()}</span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-900">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500 block">Proyección de Egresos</span>
                    <span className="text-xl font-bold font-mono text-slate-100">${financialData.expenses.toLocaleString()}</span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-900">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500 block">Sobrante de Caja</span>
                    <span className={`text-xl font-bold font-mono ${financialData.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      ${financialData.net.toLocaleString()}
                    </span>
                  </div>

                  {/* Impacto en el Balance Score */}
                  <div className="p-4 rounded-xl bg-indigo-950/10 border border-indigo-500/20 text-center">
                    <span className="text-xs text-indigo-300 block mb-1">Índice de Balance 50/30/20 Estimado</span>
                    <span className="text-3xl font-extrabold text-indigo-200">{financialData.score}%</span>
                    <p className="text-[10px] text-slate-400 mt-2">
                      {financialData.score >= 90 ? 'Esta configuración mantiene tus finanzas en perfecto estado.' : 'Las desviaciones podrían comprometer tu capacidad de ahorro o liquidez.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button 
                  onClick={() => {
                    setSandboxEnabled(true);
                    triggerToast('El Sandbox simula flujos instantáneos sobre la interfaz.');
                  }}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-lg shadow-indigo-600/10"
                >
                  Aplicar Simulación Temporal
                </button>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* Footer Tecnológico */}
      <footer className="border-t border-slate-900 py-6 px-6 text-center text-xs text-slate-500">
        <p>© 2026 FinBalance Core System. Arquitectura de Datos de Alta Fidelidad para Finanzas Personales.</p>
        <p className="mt-1">Desarrollado para Ingeniería de Software y Autocontrol.</p>
      </footer>
    </div>
  );
}