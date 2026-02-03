import { useState } from 'react';
import { useData } from '@/app/context/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Badge } from '@/app/components/ui/badge';
import { FileDown, FileSpreadsheet, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';

export function ReportsPage() {
  const { payments, tenants, properties, expenses, electricityBills } = useData();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState('');

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from(new Set(payments.map(p => p.year))).sort((a, b) => b - a);

  // Calculate defaulters
  const defaulters = tenants.filter(tenant => {
    if (tenant.status !== 'active') return false;
    const tenantPayments = payments.filter(p => p.tenantId === tenant.id);
    const hasPartialPayment = tenantPayments.some(p => p.type === 'partial');
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const hasCurrentMonthPayment = tenantPayments.some(
      p => p.month === months[currentMonth] && p.year === currentYear
    );
    return hasPartialPayment || !hasCurrentMonthPayment;
  });

  // Monthly summary
  const getMonthlySummary = () => {
    if (!selectedMonth || !selectedYear) return null;

    const monthPayments = payments.filter(
      p => p.month === selectedMonth && p.year === parseInt(selectedYear)
    );
    const monthExpenses = expenses.filter(e => {
      const expenseDate = new Date(e.date);
      return expenseDate.getMonth() === months.indexOf(selectedMonth) &&
        expenseDate.getFullYear() === parseInt(selectedYear);
    });
    const monthElectricity = electricityBills.filter(
      b => b.month === selectedMonth && b.year === parseInt(selectedYear)
    );

    const totalIncome = monthPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalExpenses = monthExpenses.reduce((sum, e) => sum + e.amount, 0) +
      monthElectricity.reduce((sum, b) => sum + b.amount, 0);
    const profit = totalIncome - totalExpenses;

    return {
      income: totalIncome,
      expenses: totalExpenses,
      profit,
      payments: monthPayments,
      expenseItems: monthExpenses,
      electricityItems: monthElectricity,
    };
  };

  // Annual summary
  const getAnnualSummary = () => {
    const yearPayments = payments.filter(p => p.year === parseInt(selectedYear));
    const yearExpenses = expenses.filter(e => {
      const expenseDate = new Date(e.date);
      return expenseDate.getFullYear() === parseInt(selectedYear);
    });
    const yearElectricity = electricityBills.filter(b => b.year === parseInt(selectedYear));

    const totalIncome = yearPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalExpenses = yearExpenses.reduce((sum, e) => sum + e.amount, 0) +
      yearElectricity.reduce((sum, b) => sum + b.amount, 0);
    const profit = totalIncome - totalExpenses;

    // Monthly breakdown
    const monthlyData = months.map(month => {
      const monthPayments = yearPayments.filter(p => p.month === month);
      const monthExpenses = yearExpenses.filter(e => {
        const expenseDate = new Date(e.date);
        return expenseDate.getMonth() === months.indexOf(month);
      });
      const monthElectricity = yearElectricity.filter(b => b.month === month);

      const income = monthPayments.reduce((sum, p) => sum + p.amount, 0);
      const expense = monthExpenses.reduce((sum, e) => sum + e.amount, 0) +
        monthElectricity.reduce((sum, b) => sum + b.amount, 0);

      return {
        month,
        income,
        expense,
        profit: income - expense,
      };
    });

    return {
      totalIncome,
      totalExpenses,
      profit,
      monthlyData,
    };
  };

  const handleExportPDF = () => {
    toast.info('PDF export would be generated here (requires backend)');
  };

  const handleExportExcel = () => {
    toast.info('Excel export would be generated here (requires backend)');
  };

  const monthlySummary = getMonthlySummary();
  const annualSummary = getAnnualSummary();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="mb-2">Reports & Analytics</h1>
          <p className="text-muted-foreground">View financial reports and insights</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportPDF}>
            <FileDown className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={handleExportExcel}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Defaulters */}
      {defaulters.length > 0 && (
        <Card className="border-orange-200 dark:border-orange-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
              <AlertCircle className="h-5 w-5" />
              Defaulter Tenants ({defaulters.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {defaulters.map(tenant => {
                const property = properties.find(p => p.id === tenant.propertyId);
                const tenantPayments = payments.filter(p => p.tenantId === tenant.id);
                const pendingAmount = tenantPayments
                  .filter(p => p.type === 'partial')
                  .reduce((sum, p) => sum + p.remainingBalance, 0);

                return (
                  <div key={tenant.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                    <div>
                      <p className="font-medium">{tenant.name}</p>
                      <p className="text-sm text-muted-foreground">{property?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-orange-600">₹{pendingAmount.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">Pending</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Report Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium mb-2 block">Year</label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map(year => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Month (Optional)</label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue placeholder="Select month for detailed report" />
                </SelectTrigger>
                <SelectContent>
                  {months.map(month => (
                    <SelectItem key={month} value={month}>{month}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={() => setSelectedMonth('')} className="w-full">
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Summary */}
      {monthlySummary && (
        <div>
          <h2 className="mb-4">Monthly Report - {selectedMonth} {selectedYear}</h2>
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">₹{monthlySummary.income.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">{monthlySummary.payments.length} payments</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">₹{monthlySummary.expenses.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {monthlySummary.expenseItems.length + monthlySummary.electricityItems.length} items
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
                {monthlySummary.profit >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600" />
                )}
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${monthlySummary.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{monthlySummary.profit.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  {monthlySummary.profit >= 0 ? 'Profit' : 'Loss'}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tenant</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthlySummary.payments.map(payment => {
                    const tenant = tenants.find(t => t.id === payment.tenantId);
                    const property = properties.find(p => p.id === payment.propertyId);
                    return (
                      <TableRow key={payment.id}>
                        <TableCell>{tenant?.name}</TableCell>
                        <TableCell>{property?.name}</TableCell>
                        <TableCell>{payment.paymentDate}</TableCell>
                        <TableCell>₹{payment.amount.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={payment.type === 'full' ? 'default' : 'secondary'}>
                            {payment.type === 'full' ? 'Full' : 'Partial'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Annual Summary */}
      {!selectedMonth && annualSummary && (
        <div>
          <h2 className="mb-4">Annual Report - {selectedYear}</h2>
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Annual Income</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">₹{annualSummary.totalIncome.toLocaleString()}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Annual Expenses</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">₹{annualSummary.totalExpenses.toLocaleString()}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Annual Profit</CardTitle>
                {annualSummary.profit >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600" />
                )}
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${annualSummary.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{annualSummary.profit.toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Income</TableHead>
                    <TableHead>Expenses</TableHead>
                    <TableHead>Profit/Loss</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {annualSummary.monthlyData.map(data => (
                    <TableRow key={data.month}>
                      <TableCell>{data.month}</TableCell>
                      <TableCell className="text-green-600">₹{data.income.toLocaleString()}</TableCell>
                      <TableCell className="text-red-600">₹{data.expense.toLocaleString()}</TableCell>
                      <TableCell className={data.profit >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                        ₹{data.profit.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Property-wise Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Property-wise Income Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Active Tenant</TableHead>
                <TableHead>Monthly Rent</TableHead>
                <TableHead>Total Collected</TableHead>
                <TableHead>Total Expenses</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {properties.map(property => {
                const activeTenant = tenants.find(t => t.propertyId === property.id && t.status === 'active');
                const propertyPayments = payments.filter(p => p.propertyId === property.id);
                const propertyExpenses = expenses.filter(e => e.propertyId === property.id);
                const propertyElectricity = electricityBills.filter(b => b.propertyId === property.id);

                const totalCollected = propertyPayments.reduce((sum, p) => sum + p.amount, 0);
                const totalExpenses = propertyExpenses.reduce((sum, e) => sum + e.amount, 0) +
                  propertyElectricity.reduce((sum, b) => sum + b.amount, 0);

                return (
                  <TableRow key={property.id}>
                    <TableCell>{property.name}</TableCell>
                    <TableCell>{activeTenant?.name || 'Vacant'}</TableCell>
                    <TableCell>₹{activeTenant?.monthlyRent.toLocaleString() || '0'}</TableCell>
                    <TableCell className="text-green-600">₹{totalCollected.toLocaleString()}</TableCell>
                    <TableCell className="text-red-600">₹{totalExpenses.toLocaleString()}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}