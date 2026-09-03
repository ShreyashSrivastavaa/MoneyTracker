// LocalStorage-based Khata & Transaction Management Engine
// Zero Backend, 100% Client-side & Offline Ready

const USERS_KEY = 'khata_users_db';
const CURRENT_USER_KEY = 'khata_active_user';
const TRANSACTIONS_KEY = 'khata_transactions_db';

export const storageService = {
  // Initialize storage if empty
  init() {
    if (!localStorage.getItem(TRANSACTIONS_KEY)) {
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([]));
    }
  },

  // Clear all transactions for clean reset
  clearAllTransactions(userId) {
    if (!userId) {
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([]));
      return;
    }
    let all = JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
    all = all.filter((tx) => tx.userId !== userId && tx.userId !== 'demo-user');
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(all));
  },

  // ---------------- AUTH METHODS ----------------
  signup({ name, email, password, businessName }) {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    if (existing) {
      throw new Error('Is email se pehle se account bana hua hai.');
    }

    const newUser = {
      id: 'user-' + Date.now(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password, // Local storage mock
      businessName: businessName?.trim() || `${name.trim()}'s Khata`,
      currency: 'INR',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return newUser;
  },

  login(email, password) {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    
    // Auto-create demo user if users list is empty
    if (users.length === 0 && email.toLowerCase() === 'demo@khata.com') {
      const demoUser = {
        id: 'demo-user',
        name: 'Shop Owner',
        email: 'demo@khata.com',
        businessName: 'Gupta Kirana Store',
        currency: 'INR',
        createdAt: new Date().toISOString()
      };
      users.push(demoUser);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(demoUser));
      return demoUser;
    }

    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password
    );

    if (!user) {
      throw new Error('Galat email ya password. Kripya check karein.');
    }

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  },

  getCurrentUser() {
    const saved = localStorage.getItem(CURRENT_USER_KEY);
    return saved ? JSON.parse(saved) : null;
  },

  logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  // ---------------- TRANSACTIONS CRUD ----------------
  getTransactions(userId, { search = '', type = 'ALL', category = 'All', startDate = '', endDate = '', page = 1, limit = 15 } = {}) {
    this.init();
    let all = JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
    
    // Filter strictly by current logged-in user
    let filtered = all.filter((tx) => tx.userId === userId);

    if (type && type !== 'ALL') {
      filtered = filtered.filter((tx) => tx.type === type);
    }

    if (category && category !== 'All') {
      filtered = filtered.filter((tx) => tx.category === category);
    }

    if (search && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (tx) =>
          (tx.description && tx.description.toLowerCase().includes(q)) ||
          (tx.category && tx.category.toLowerCase().includes(q))
      );
    }

    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      filtered = filtered.filter((tx) => new Date(tx.date) >= start);
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter((tx) => new Date(tx.date) <= end);
    }

    // Sort by date desc
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    const total = filtered.length;
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 15;
    const totalPages = Math.ceil(total / limitNum) || 1;
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = filtered.slice(startIndex, startIndex + limitNum);

    return {
      transactions: paginated,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages
      }
    };
  },

  createTransaction(userId, { amount, type, category, description, date }) {
    this.init();
    const all = JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
    const newTx = {
      id: 'tx-' + Date.now(),
      userId,
      amount: parseFloat(amount),
      type,
      category: category || 'General / Other',
      description: description || null,
      date: date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    all.unshift(newTx);
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(all));
    return newTx;
  },

  updateTransaction(id, updateData) {
    const all = JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
    const idx = all.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Transaction nahi mila.');

    all[idx] = {
      ...all[idx],
      ...updateData,
      amount: updateData.amount !== undefined ? parseFloat(updateData.amount) : all[idx].amount,
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(all));
    return all[idx];
  },

  deleteTransaction(id) {
    let all = JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
    all = all.filter((t) => t.id !== id);
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(all));
    return true;
  },

  // ---------------- DASHBOARD STATS ----------------
  getDashboardStats(userId) {
    this.init();
    const all = JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
    const userTxs = all.filter((tx) => tx.userId === userId);

    let totalReceived = 0;
    let totalPaid = 0;
    let countReceived = 0;
    let countPaid = 0;

    const categoryMap = {};

    userTxs.forEach((tx) => {
      if (tx.type === 'RECEIVED') {
        totalReceived += tx.amount;
        countReceived += 1;
      } else {
        totalPaid += tx.amount;
        countPaid += 1;
      }

      const key = `${tx.category}_${tx.type}`;
      if (!categoryMap[key]) {
        categoryMap[key] = { category: tx.category, type: tx.type, _sum: { amount: 0 }, _count: { id: 0 } };
      }
      categoryMap[key]._sum.amount += tx.amount;
      categoryMap[key]._count.id += 1;
    });

    const netBalance = totalReceived - totalPaid;
    const categoryStats = Object.values(categoryMap).sort((a, b) => b._sum.amount - a._sum.amount);

    // Monthly trends
    const monthlyMap = {};
    userTxs.forEach((tx) => {
      const d = new Date(tx.date);
      const monthYear = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      if (!monthlyMap[monthYear]) {
        monthlyMap[monthYear] = { month: monthYear, received: 0, paid: 0, net: 0 };
      }
      if (tx.type === 'RECEIVED') {
        monthlyMap[monthYear].received += tx.amount;
      } else {
        monthlyMap[monthYear].paid += tx.amount;
      }
      monthlyMap[monthYear].net = monthlyMap[monthYear].received - monthlyMap[monthYear].paid;
    });

    const monthlyTrends = Object.values(monthlyMap).slice(-6);

    return {
      summary: {
        totalReceived: parseFloat(totalReceived.toFixed(2)),
        totalPaid: parseFloat(totalPaid.toFixed(2)),
        netBalance: parseFloat(netBalance.toFixed(2)),
        countReceived,
        countPaid,
        totalTransactions: countReceived + countPaid,
        currency: 'INR'
      },
      categoryStats,
      monthlyTrends,
      recentTransactions: userTxs.slice(0, 6)
    };
  },

  // ---------------- CSV EXPORT ----------------
  exportCSV(userId, filters = {}) {
    const { transactions } = this.getTransactions(userId, { ...filters, limit: 10000 });
    const headers = ['ID', 'Date', 'Type', 'Amount (INR)', 'Category', 'Description'];
    const rows = transactions.map((t) => [
      `"${t.id}"`,
      `"${new Date(t.date).toISOString().split('T')[0]}"`,
      `"${t.type}"`,
      t.amount.toFixed(2),
      `"${(t.category || '').replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Khata_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
};
