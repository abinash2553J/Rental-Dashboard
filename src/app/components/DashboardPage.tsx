import { useData } from '@/app/context/DataContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/app/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { IndianRupee, TrendingUp, TrendingDown, Users, Wallet, AlertCircle, Download } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { generateRentReceipt } from '@/app/utils/generateReceipt';
import { toast } from 'sonner';

export function DashboardPage() {
  const { properties, tenants, payments, expenses, electricityBills } = useData();

  // Helper to get totals for a specific month/year
  const getTotalsForMonth = (targetMonth: string, targetYear: number) => {
    const rent = payments
      .filter(p => p.month === targetMonth && p.year === targetYear)
      .reduce((sum, p) => sum + p.amount, 0);

    const exp = expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.toLocaleString('default', { month: 'long' }) === targetMonth && d.getFullYear() === targetYear;
      })
      .reduce((sum, e) => sum + e.amount, 0);

    const bills = electricityBills
      .filter(b => b.month === targetMonth && b.year === targetYear)
      .reduce((sum, b) => sum + b.amount, 0);

    return { rent, expenses: exp + bills };
  };

  const today = new Date();
  const currentMonth = today.toLocaleString('default', { month: 'long' });
  const currentYear = today.getFullYear();

  const lastMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonth = lastMonthDate.toLocaleString('default', { month: 'long' });
  const lastYear = lastMonthDate.getFullYear();

  const currentStats = getTotalsForMonth(currentMonth, currentYear);
  const lastStats = getTotalsForMonth(lastMonth, lastYear);

  // Calculate Trends
  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return { value: current > 0 ? '+100%' : '0%', isUp: true };
    const diff = current - previous;
    const percent = (diff / previous) * 100;
    return {
      value: `${percent > 0 ? '+' : ''}${percent.toFixed(1)}%`,
      isUp: percent >= 0
    };
  };

  const revenueTrend = calculateTrend(currentStats.rent, lastStats.rent);
  const expenseTrend = calculateTrend(currentStats.expenses, lastStats.expenses);

  // 1. Calculate Summary Stats (Lifetime or YTD depending on preference, using Lifetime for totals as per standard dashboards)
  const totalRentCollected = payments.reduce((sum, p) => sum + p.amount, 0);

  const pendingRent = payments
    .filter(p => p.type === 'partial')
    .reduce((sum, p) => sum + (p.remaining_balance || 0), 0);

  const totalExpenses =
    expenses.reduce((sum, e) => sum + e.amount, 0) +
    electricityBills.reduce((sum, b) => sum + b.amount, 0);

  const activeTenants = tenants.filter(t => t.status === 'active').length;
  const occupancyRate = properties.length > 0
    ? Math.round((activeTenants / properties.length) * 100)
    : 0;

  // 2. Dynamic Chart Data Aggregation
  const getLast6Months = () => {
    const months = [];
    const date = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(date.getFullYear(), date.getMonth() - i, 1);
      months.push({
        month: d.toLocaleString('default', { month: 'short' }),
        fullName: d.toLocaleString('default', { month: 'long' }),
        year: d.getFullYear(),
      });
    }
    return months;
  };

  const last6Months = getLast6Months();

  const monthlyData = last6Months.map(m => {
    const totals = getTotalsForMonth(m.fullName, m.year);
    return {
      name: m.month,
      income: totals.rent,
      expenses: totals.expenses
    };
  });

  // 3. Expense Breakdown
  const expenseByCategory = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>);

  // Add Electricity as a category
  const totalElectricity = electricityBills.reduce((sum, b) => sum + b.amount, 0);
  if (totalElectricity > 0) expenseByCategory['Electricity'] = totalElectricity;

  const expenseChartData = Object.entries(expenseByCategory).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  const handleDownloadReceipt = (e: React.MouseEvent, payment: any) => {
    e.stopPropagation();
    const tenant = tenants.find(t => t.id === payment.tenant_id);
    const property = properties.find(p => p.id === payment.property_id);

    if (!tenant || !property) {
      toast.error('Cannot generate receipt: Missing tenant or property info');
      return;
    }

    try {
      generateRentReceipt(
        { ...payment, payment_date: payment.created_at || payment.payment_date || new Date().toISOString() },
        { name: tenant.name, email: tenant.email || '', phone: tenant.phone || '' },
        { name: property.name, address: property.address }
      );
      toast.success('Receipt downloaded successfully');
    } catch (error) {
      console.error('Receipt error:', error);
      toast.error('Failed to generate receipt');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Web App</h1>
          <p className="text-muted-foreground mt-1">Overview of your rental business performance.</p>
        </div>
        <div className="flex items-center gap-2 bg-muted/50 p-2 rounded-lg">
          <span className="text-sm font-medium px-2">Total Properties: {properties.length}</span>
          <span className="h-4 w-[1px] bg-border" />
          <span className="text-sm font-medium px-2">Occupancy: {occupancyRate}%</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Revenue (All Time)"
          value={`₹${totalRentCollected.toLocaleString()}`}
          icon={IndianRupee}
          trend={revenueTrend.value}
          trendUp={revenueTrend.isUp}
          trendIsGood={revenueTrend.isUp}
          description="vs last month"
        />
        <StatsCard
          title="Pending Dues"
          value={`₹${pendingRent.toLocaleString()}`}
          icon={AlertCircle}
          className="text-orange-600"
          description="Unpaid rent balances"
        />
        <StatsCard
          title="Total Expenses"
          value={`₹${totalExpenses.toLocaleString()}`}
          icon={TrendingDown}
          trend={expenseTrend.value}
          trendUp={expenseTrend.isUp}
          trendIsGood={!expenseTrend.isUp && expenseTrend.value !== '0%'} // Down is good for expenses
          description="vs last month"
        />
        <StatsCard
          title="Active Tenants"
          value={activeTenants.toString()}
          icon={Users}
          description="Currently occupied units"
        />
      </div>

      {/* Main Charts Section */}
      <div className="grid gap-4 md:grid-cols-7">
        <Card className="md:col-span-4 shadow-sm border-muted/60">
          <CardHeader>
            <CardTitle>Financial Overview</CardTitle>
            <CardDescription>Income vs Expenses over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted" />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--background)', borderRadius: '8px', border: '1px solid var(--border)' }}
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, '']}
                />
                <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={2} name="Income" />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={2} name="Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="md:col-span-3 shadow-sm border-muted/60">
          <CardHeader>
            <CardTitle>Expense Distribution</CardTitle>
            <CardDescription>Where your money is going</CardDescription>
          </CardHeader>
          <CardContent>
            {expenseChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={expenseChartData} layout="vertical" margin={{ left: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ backgroundColor: 'var(--background)', borderRadius: '8px', border: '1px solid var(--border)' }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
                <Wallet className="h-12 w-12 mb-4 opacity-20" />
                <p>No expense data yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="shadow-sm border-muted/60">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest payments received</CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length > 0 ? (
            <div className="space-y-6">
              {payments.slice(-5).reverse().map(payment => {
                const tenant = tenants.find(t => t.id === payment.tenant_id);
                const property = properties.find(p => p.id === payment.property_id);
                return (
                  <div key={payment.id} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <IndianRupee className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium leading-none">{tenant?.name || 'Unknown Tenant'}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {property?.name} • {payment.month}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold">+₹{payment.amount.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(payment.created_at || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                        onClick={(e) => handleDownloadReceipt(e, payment)}
                        title="Download Receipt"
                      >
                        <Download className="h-4 w-4 text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No recent payments recorded.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, trend, trendUp, trendIsGood, className, description }: any) {
  // Determine color based on trendIsGood prop if provided, otherwise default to trendUp logic
  const isGood = trendIsGood !== undefined ? trendIsGood : trendUp;
  // If trend is "0%", default to neutral/gray or standard text color, otherwise Green/Red
  const trendColor = trend === '0%' ? 'text-muted-foreground' : (isGood ? 'text-green-600' : 'text-red-600');

  // Icon points up/down strictly based on numerical value
  const TrendIcon = trendUp ? TrendingUp : TrendingDown;

  return (
    <Card className="shadow-sm border-muted/60 hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 text-muted-foreground ${className}`} />
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${className}`}>{value}</div>
        <div className="flex items-center text-xs text-muted-foreground mt-1">
          {trend && (
            <span className={`flex items-center mr-2 ${trendColor}`}>
              <TrendIcon className="h-3 w-3 mr-1" />
              {trend}
            </span>
          )}
          <span>{description}</span>
        </div>
      </CardContent>
    </Card>
  )
}
