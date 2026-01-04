import React, { useState, useEffect } from 'react';
import { PieChart, Pie, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell, ResponsiveContainer } from 'recharts';
import { Wallet, TrendingUp, TrendingDown, Target, Download, Plus, Trash2, Edit2, Save, X, Home, Receipt, DollarSign, BarChart3, Menu } from 'lucide-react';

const FinanceApp = () => {
  const [transactions, setTransactions] = useState([]);
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showMenu, setShowMenu] = useState(false);

  const [newTransaction, setNewTransaction] = useState({
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [newGoal, setNewGoal] = useState({
    name: '',
    targetAmount: '',
    currentAmount: 0,
    deadline: ''
  });

  const expenseCategories = [
    'Alimentari', 'Trasporti', 'Abitazione', 'Utenze', 'Salute',
    'Intrattenimento', 'Abbigliamento', 'Istruzione', 'Altro'
  ];

  const incomeCategories = [
    'Stipendio', 'Freelance', 'Investimenti', 'Bonus', 'Regalo', 'Altro'
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1'];

  // Load data from storage
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const transactionsResult = await window.storage.get('finance_transactions', false);
      const goalsResult = await window.storage.get('finance_goals', false);
      
      if (transactionsResult && transactionsResult.value) {
        setTransactions(JSON.parse(transactionsResult.value));
      }
      if (goalsResult && goalsResult.value) {
        setSavingsGoals(JSON.parse(goalsResult.value));
      }
    } catch (error) {
      console.log('No previous data found, starting fresh');
    }
  };

  const saveData = async (newTransactions, newGoals) => {
    try {
      await window.storage.set('finance_transactions', JSON.stringify(newTransactions), false);
      await window.storage.set('finance_goals', JSON.stringify(newGoals), false);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const addTransaction = () => {
    if (!newTransaction.amount || !newTransaction.category) {
      alert('Inserisci almeno importo e categoria');
      return;
    }

    const transaction = {
      id: Date.now(),
      ...newTransaction,
      amount: parseFloat(newTransaction.amount)
    };

    const updatedTransactions = [...transactions, transaction];
    setTransactions(updatedTransactions);
    saveData(updatedTransactions, savingsGoals);
    
    setNewTransaction({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
    setShowAddTransaction(false);
  };

  const deleteTransaction = (id) => {
    const updatedTransactions = transactions.filter(t => t.id !== id);
    setTransactions(updatedTransactions);
    saveData(updatedTransactions, savingsGoals);
  };

  const startEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setNewTransaction(transaction);
    setShowAddTransaction(true);
  };

  const updateTransaction = () => {
    const updatedTransactions = transactions.map(t => 
      t.id === editingTransaction.id 
        ? { ...newTransaction, id: t.id, amount: parseFloat(newTransaction.amount) }
        : t
    );
    setTransactions(updatedTransactions);
    saveData(updatedTransactions, savingsGoals);
    
    setEditingTransaction(null);
    setNewTransaction({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
    setShowAddTransaction(false);
  };

  const addGoal = () => {
    if (!newGoal.name || !newGoal.targetAmount) {
      alert('Inserisci nome e obiettivo');
      return;
    }

    const goal = {
      id: Date.now(),
      ...newGoal,
      targetAmount: parseFloat(newGoal.targetAmount),
      currentAmount: 0
    };

    const updatedGoals = [...savingsGoals, goal];
    setSavingsGoals(updatedGoals);
    saveData(transactions, updatedGoals);
    
    setNewGoal({ name: '', targetAmount: '', currentAmount: 0, deadline: '' });
    setShowAddGoal(false);
  };

  const updateGoalProgress = (id, amount) => {
    const updatedGoals = savingsGoals.map(g => 
      g.id === id 
        ? { ...g, currentAmount: Math.min(g.currentAmount + parseFloat(amount), g.targetAmount) }
        : g
    );
    setSavingsGoals(updatedGoals);
    saveData(transactions, updatedGoals);
  };

  const deleteGoal = (id) => {
    const updatedGoals = savingsGoals.filter(g => g.id !== id);
    setSavingsGoals(updatedGoals);
    saveData(transactions, updatedGoals);
  };

  // Calculations
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2))
  }));

  const incomeByCategory = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const incomeData = Object.entries(incomeByCategory).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2))
  }));

  // Monthly trend
  const monthlyData = transactions.reduce((acc, t) => {
    const month = t.date.substring(0, 7);
    if (!acc[month]) {
      acc[month] = { month, income: 0, expenses: 0 };
    }
    if (t.type === 'income') {
      acc[month].income += t.amount;
    } else {
      acc[month].expenses += t.amount;
    }
    return acc;
  }, {});

  const trendData = Object.values(monthlyData).sort((a, b) => 
    a.month.localeCompare(b.month)
  );

  // Export functions
  const exportToExcel = () => {
    const header = 'Data,Tipo,Categoria,Descrizione,Importo\n';
    const rows = transactions.map(t => 
      `${t.date},${t.type === 'income' ? 'Entrata' : 'Spesa'},${t.category},${t.description || ''},${t.amount}`
    ).join('\n');
    
    const csv = header + rows;
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `finanze_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToPDF = () => {
    const printWindow = window.open('', '', 'width=800,height=600');
    const doc = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Report Finanze Personali</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #1e40af; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #3b82f6; color: white; }
          .summary { background-color: #f0f9ff; padding: 15px; margin: 20px 0; border-radius: 8px; }
          .positive { color: #10b981; font-weight: bold; }
          .negative { color: #ef4444; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>Report Finanze Personali</h1>
        <p>Generato il: ${new Date().toLocaleDateString('it-IT')}</p>
        
        <div class="summary">
          <h2>Riepilogo</h2>
          <p><strong>Totale Entrate:</strong> <span class="positive">€${totalIncome.toFixed(2)}</span></p>
          <p><strong>Totale Spese:</strong> <span class="negative">€${totalExpenses.toFixed(2)}</span></p>
          <p><strong>Saldo:</strong> <span class="${balance >= 0 ? 'positive' : 'negative'}">€${balance.toFixed(2)}</span></p>
        </div>

        <h2>Transazioni</h2>
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Tipo</th>
              <th>Categoria</th>
              <th>Descrizione</th>
              <th>Importo</th>
            </tr>
          </thead>
          <tbody>
            ${transactions.map(t => `
              <tr>
                <td>${new Date(t.date).toLocaleDateString('it-IT')}</td>
                <td>${t.type === 'income' ? 'Entrata' : 'Spesa'}</td>
                <td>${t.category}</td>
                <td>${t.description || '-'}</td>
                <td class="${t.type === 'income' ? 'positive' : 'negative'}">€${t.amount.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h2>Obiettivi di Risparmio</h2>
        <table>
          <thead>
            <tr>
              <th>Obiettivo</th>
              <th>Progresso</th>
              <th>Target</th>
              <th>Scadenza</th>
            </tr>
          </thead>
          <tbody>
            ${savingsGoals.map(g => `
              <tr>
                <td>${g.name}</td>
                <td>€${g.currentAmount.toFixed(2)}</td>
                <td>€${g.targetAmount.toFixed(2)}</td>
                <td>${g.deadline ? new Date(g.deadline).toLocaleDateString('it-IT') : '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
    printWindow.document.write(doc);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 pb-20">
      <div className="max-w-md mx-auto">
        {/* Mobile Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 sticky top-0 z-40 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Wallet className="w-8 h-8 text-white" />
              <div>
                <h1 className="text-xl font-bold text-white">Le Mie Finanze</h1>
                <p className="text-blue-100 text-xs">Saldo: €{balance.toFixed(2)}</p>
              </div>
            </div>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="text-white p-2"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Export Menu */}
        {showMenu && (
          <div className="bg-white shadow-lg mx-4 mt-2 rounded-lg overflow-hidden absolute right-4 left-4 z-50">
            <button
              onClick={() => {
                exportToExcel();
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 border-b"
            >
              <Download className="w-5 h-5 text-green-600" />
              <span className="text-gray-700">Esporta Excel</span>
            </button>
            <button
              onClick={() => {
                exportToPDF();
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50"
            >
              <Download className="w-5 h-5 text-red-600" />
              <span className="text-gray-700">Esporta PDF</span>
            </button>
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="p-4 space-y-4">
            {/* Summary Cards */}
            <div className="space-y-3">
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium">Entrate</p>
                    <p className="text-3xl font-bold mt-1">€{totalIncome.toFixed(2)}</p>
                  </div>
                  <TrendingUp className="w-10 h-10 text-green-200" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl shadow-lg p-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-100 text-sm font-medium">Spese</p>
                    <p className="text-3xl font-bold mt-1">€{totalExpenses.toFixed(2)}</p>
                  </div>
                  <TrendingDown className="w-10 h-10 text-red-200" />
                </div>
              </div>

              <div className={`bg-gradient-to-br ${balance >= 0 ? 'from-blue-500 to-blue-600' : 'from-orange-500 to-orange-600'} rounded-2xl shadow-lg p-5 text-white`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium">Saldo Totale</p>
                    <p className="text-3xl font-bold mt-1">€{balance.toFixed(2)}</p>
                  </div>
                  <Wallet className="w-10 h-10 text-blue-200" />
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-3">Spese per Categoria</h3>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={70}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 text-center py-8 text-sm">Nessuna spesa registrata</p>
              )}
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-3">Ultime Transazioni</h3>
              <div className="space-y-2">
                {transactions.slice(-5).reverse().map(transaction => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 text-sm">{transaction.category}</p>
                      <p className="text-xs text-gray-500">{new Date(transaction.date).toLocaleDateString('it-IT')}</p>
                    </div>
                    <p className={`font-bold text-lg ${
                      transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}€{transaction.amount.toFixed(2)}
                    </p>
                  </div>
                ))}
                {transactions.length === 0 && (
                  <p className="text-gray-500 text-center py-8 text-sm">Nessuna transazione</p>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setEditingTransaction(null);
                  setShowAddTransaction(true);
                }}
                className="bg-blue-600 rounded-2xl shadow-lg p-4 hover:bg-blue-700 active:scale-95 transition-all"
              >
                <Plus className="w-8 h-8 text-white mx-auto mb-2" />
                <p className="text-white font-semibold text-sm">Transazione</p>
              </button>

              <button
                onClick={() => setShowAddGoal(true)}
                className="bg-purple-600 rounded-2xl shadow-lg p-4 hover:bg-purple-700 active:scale-95 transition-all"
              >
                <Target className="w-8 h-8 text-white mx-auto mb-2" />
                <p className="text-white font-semibold text-sm">Obiettivo</p>
              </button>
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="p-4">
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Transazioni</h2>
                <button
                  onClick={() => {
                    setEditingTransaction(null);
                    setShowAddTransaction(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:scale-95 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Aggiungi
                </button>
              </div>

              <div className="space-y-2">
                {transactions.slice().reverse().map(transaction => (
                  <div key={transaction.id} className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                            transaction.type === 'income' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {transaction.type === 'income' ? 'Entrata' : 'Spesa'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(transaction.date).toLocaleDateString('it-IT')}
                          </span>
                        </div>
                        <p className="font-semibold text-gray-800">{transaction.category}</p>
                        {transaction.description && (
                          <p className="text-sm text-gray-600 mt-1">{transaction.description}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <p className={`text-xl font-bold ${
                          transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          €{transaction.amount.toFixed(2)}
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditTransaction(transaction)}
                            className="text-blue-600 hover:text-blue-800 p-1"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => deleteTransaction(transaction.id)}
                            className="text-red-600 hover:text-red-800 p-1"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {transactions.length === 0 && (
                  <p className="text-gray-500 text-center py-10">Nessuna transazione registrata</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Goals Tab */}
        {activeTab === 'goals' && (
          <div className="p-4 space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-xl font-bold text-gray-800">Obiettivi</h2>
              <button
                onClick={() => setShowAddGoal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4" />
                Nuovo
              </button>
            </div>

            <div className="space-y-4">
              {savingsGoals.map(goal => {
                const progress = (goal.currentAmount / goal.targetAmount) * 100;
                const daysLeft = goal.deadline 
                  ? Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24))
                  : null;

                return (
                  <div key={goal.id} className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-4 border-2 border-purple-200 shadow-lg">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">{goal.name}</h3>
                        {goal.deadline && (
                          <p className="text-sm text-gray-600 mt-1">
                            {daysLeft > 0 ? `${daysLeft} giorni rimanenti` : 'Scaduto'}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-700 mb-2">
                        <span className="font-semibold">€{goal.currentAmount.toFixed(2)}</span>
                        <span className="font-semibold">€{goal.targetAmount.toFixed(2)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-4">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-4 rounded-full transition-all duration-500 flex items-center justify-center"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        >
                          {progress > 10 && (
                            <span className="text-xs font-bold text-white">{progress.toFixed(0)}%</span>
                          )}
                        </div>
                      </div>
                      {progress <= 10 && (
                        <p className="text-center text-sm text-gray-600 mt-2">
                          {progress.toFixed(1)}%
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Importo da aggiungere"
                        className="flex-1 px-3 py-3 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && e.target.value) {
                            updateGoalProgress(goal.id, e.target.value);
                            e.target.value = '';
                          }
                        }}
                      />
                      <button
                        onClick={(e) => {
                          const input = e.target.previousSibling;
                          if (input.value) {
                            updateGoalProgress(goal.id, input.value);
                            input.value = '';
                          }
                        }}
                        className="px-5 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 active:scale-95 transition-all font-semibold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {savingsGoals.length === 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                <Target className="w-16 h-16 text-purple-300 mx-auto mb-3" />
                <p className="text-gray-500">Nessun obiettivo di risparmio</p>
                <p className="text-sm text-gray-400 mt-1">Crea il tuo primo obiettivo!</p>
              </div>
            )}
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Andamento Mensile</h2>
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} name="Entrate" />
                    <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} name="Spese" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 text-center py-10 text-sm">Nessun dato disponibile</p>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-3">Statistiche</h3>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-xl">
                  <p className="text-xs text-gray-600 mb-1">Spesa Media Mensile</p>
                  <p className="text-2xl font-bold text-blue-600">
                    €{trendData.length > 0 
                      ? (trendData.reduce((sum, d) => sum + d.expenses, 0) / trendData.length).toFixed(2)
                      : '0.00'
                    }
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-xl">
                  <p className="text-xs text-gray-600 mb-1">Entrata Media Mensile</p>
                  <p className="text-2xl font-bold text-green-600">
                    €{trendData.length > 0 
                      ? (trendData.reduce((sum, d) => sum + d.income, 0) / trendData.length).toFixed(2)
                      : '0.00'
                    }
                  </p>
                </div>
                <div className="p-3 bg-purple-50 rounded-xl">
                  <p className="text-xs text-gray-600 mb-1">Risparmio Mensile Medio</p>
                  <p className="text-2xl font-bold text-purple-600">
                    €{trendData.length > 0 
                      ? (trendData.reduce((sum, d) => sum + (d.income - d.expenses), 0) / trendData.length).toFixed(2)
                      : '0.00'
                    }
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-3">Top 5 Spese</h3>
              <div className="space-y-2">
                {Object.entries(expensesByCategory)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([category, amount], index) => (
                    <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                          {index + 1}
                        </div>
                        <span className="font-medium text-gray-700 text-sm">{category}</span>
                      </div>
                      <span className="font-bold text-red-600">€{amount.toFixed(2)}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
          <div className="max-w-md mx-auto flex justify-around">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 flex flex-col items-center py-3 ${
                activeTab === 'dashboard' ? 'text-blue-600' : 'text-gray-400'
              }`}
            >
              <Home className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">Home</span>
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`flex-1 flex flex-col items-center py-3 ${
                activeTab === 'transactions' ? 'text-blue-600' : 'text-gray-400'
              }`}
            >
              <Receipt className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">Transazioni</span>
            </button>
            <button
              onClick={() => setActiveTab('goals')}
              className={`flex-1 flex flex-col items-center py-3 ${
                activeTab === 'goals' ? 'text-blue-600' : 'text-gray-400'
              }`}
            >
              <Target className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">Obiettivi</span>
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex-1 flex flex-col items-center py-3 ${
                activeTab === 'reports' ? 'text-blue-600' : 'text-gray-400'
              }`}
            >
              <BarChart3 className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">Report</span>
            </button>
          </div>
        </div>

        {/* Add Transaction Modal - Mobile Optimized */}
        {showAddTransaction && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center z-50">
            <div className="bg-white rounded-t-3xl max-w-md w-full p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-800">
                  {editingTransaction ? 'Modifica' : 'Nuova Transazione'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddTransaction(false);
                    setEditingTransaction(null);
                    setNewTransaction({
                      type: 'expense',
                      amount: '',
                      category: '',
                      description: '',
                      date: new Date().toISOString().split('T')[0]
                    });
                  }}
                  className="text-gray-500 hover:text-gray-700 p-2"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Tipo</label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setNewTransaction({ ...newTransaction, type: 'expense', category: '' })}
                      className={`flex-1 py-4 px-4 rounded-2xl font-semibold text-base ${
                        newTransaction.type === 'expense'
                          ? 'bg-red-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      Spesa
                    </button>
                    <button
                      onClick={() => setNewTransaction({ ...newTransaction, type: 'income', category: '' })}
                      className={`flex-1 py-4 px-4 rounded-2xl font-semibold text-base ${
                        newTransaction.type === 'income'
                          ? 'bg-green-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      Entrata
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Importo (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newTransaction.amount}
                    onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Categoria</label>
                  <select
                    value={newTransaction.category}
                    onChange={(e) => setNewTransaction({ ...newTransaction, category: e.target.value })}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                  >
                    <option value="">Seleziona categoria</option>
                    {(newTransaction.type === 'expense' ? expenseCategories : incomeCategories).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Data</label>
                  <input
                    type="date"
                    value={newTransaction.date}
                    onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Descrizione (opzionale)</label>
                  <input
                    type="text"
                    value={newTransaction.description}
                    onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                    placeholder="Aggiungi una nota..."
                  />
                </div>

                <button
                  onClick={editingTransaction ? updateTransaction : addTransaction}
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <Save className="w-5 h-5" />
                  {editingTransaction ? 'Aggiorna' : 'Salva'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Goal Modal - Mobile Optimized */}
        {showAddGoal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center z-50">
            <div className="bg-white rounded-t-3xl max-w-md w-full p-6 animate-slide-up">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-800">Nuovo Obiettivo</h3>
                <button
                  onClick={() => {
                    setShowAddGoal(false);
                    setNewGoal({ name: '', targetAmount: '', currentAmount: 0, deadline: '' });
                  }}
                  className="text-gray-500 hover:text-gray-700 p-2"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nome Obiettivo</label>
                  <input
                    type="text"
                    value={newGoal.name}
                    onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base"
                    placeholder="es. Vacanza estiva"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Importo Target (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newGoal.targetAmount}
                    onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-lg"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Scadenza (opzionale)</label>
                  <input
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base"
                  />
                </div>

                <button
                  onClick={addGoal}
                  className="w-full py-4 bg-purple-600 text-white rounded-2xl font-bold text-lg hover:bg-purple-700 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <Target className="w-5 h-5" />
                  Crea Obiettivo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinanceApp;