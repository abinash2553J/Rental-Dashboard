import { useState } from 'react';
import { useData } from '@/app/context/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Textarea } from '@/app/components/ui/textarea';
import { Badge } from '@/app/components/ui/badge';
import { Plus, IndianRupee, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export function PaymentsPage() {
  const { payments, tenants, properties, addPayment } = useData();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    tenant_id: '',
    amount: '',
    payment_date: '',
    month: '',
    year: new Date().getFullYear().toString(),
    notes: '',
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleAdd = () => {
    if (!formData.tenant_id || !formData.amount || !formData.payment_date || !formData.month || !formData.year) {
      toast.error('Please fill in all required fields');
      return;
    }

    const tenant = tenants.find(t => t.id === formData.tenant_id);
    if (!tenant) {
      toast.error('Invalid tenant selected');
      return;
    }

    const amount = parseFloat(formData.amount);
    const monthlyRent = tenant.monthly_rent;
    const type = amount >= monthlyRent ? 'full' : 'partial';
    const remainingBalance = type === 'partial' ? monthlyRent - amount : 0;

    addPayment({
      tenant_id: formData.tenant_id,
      property_id: tenant.property_id,
      amount,
      payment_date: formData.payment_date,
      month: formData.month,
      year: parseInt(formData.year),
      type,
      remaining_balance: remainingBalance,
      notes: formData.notes,
    });

    resetForm();
    setIsAddDialogOpen(false);
    toast.success('Payment recorded successfully');
  };

  const resetForm = () => {
    setFormData({
      tenant_id: '',
      amount: '',
      payment_date: '',
      month: '',
      year: new Date().getFullYear().toString(),
      notes: '',
    });
  };

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalPending = payments
    .filter(p => p.type === 'partial')
    .reduce((sum, p) => sum + p.remaining_balance, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="mb-2">Payment Tracking</h1>
          <p className="text-muted-foreground">Track and manage rent payments</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Record Payment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record New Payment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="tenant_id">Tenant *</Label>
                <Select value={formData.tenant_id} onValueChange={(value) => {
                  const tenant = tenants.find(t => t.id === value);
                  setFormData({
                    ...formData,
                    tenant_id: value,
                    amount: tenant ? tenant.monthly_rent.toString() : ''
                  });
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select tenant" />
                  </SelectTrigger>
                  <SelectContent>
                    {tenants.filter(t => t.status === 'active').map(tenant => {
                      const property = properties.find(p => p.id === tenant.property_id);
                      return (
                        <SelectItem key={tenant.id} value={tenant.id}>
                          {tenant.name} - {property?.name} (₹{tenant.monthly_rent})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="month">Month *</Label>
                  <Select value={formData.month} onValueChange={(value) => setFormData({ ...formData, month: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select month" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map(month => (
                        <SelectItem key={month} value={month}>{month}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="year">Year *</Label>
                  <Input
                    id="year"
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="amount">Amount (₹) *</Label>
                <Input
                  id="amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="Enter payment amount"
                />
                {formData.tenant_id && formData.amount && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {parseFloat(formData.amount) >= (tenants.find(t => t.id === formData.tenant_id)?.monthly_rent || 0)
                      ? '✓ Full payment'
                      : `⚠ Partial payment - Balance: ₹${((tenants.find(t => t.id === formData.tenant_id)?.monthly_rent || 0) - parseFloat(formData.amount)).toLocaleString()}`}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="payment_date">Payment Date *</Label>
                <Input
                  id="payment_date"
                  type="date"
                  value={formData.payment_date}
                  onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Add any additional notes..."
                  rows={3}
                />
              </div>
              <Button onClick={handleAdd} className="w-full">Record Payment</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Collected</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalCollected.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{payments.length} total payments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalPending.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {payments.filter(p => p.type === 'partial').length} partial payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{payments
                .filter(p => p.month === months[new Date().getMonth()] && p.year === new Date().getFullYear())
                .reduce((sum, p) => sum + p.amount, 0)
                .toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Current month collections</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Month/Year</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.slice().reverse().map(payment => {
                  const tenant = tenants.find(t => t.id === payment.tenant_id);
                  const property = properties.find(p => p.id === payment.property_id);
                  return (
                    <TableRow key={payment.id}>
                      <TableCell>{payment.payment_date}</TableCell>
                      <TableCell>{tenant?.name || 'Unknown'}</TableCell>
                      <TableCell>{property?.name || 'Unknown'}</TableCell>
                      <TableCell>{payment.month} {payment.year}</TableCell>
                      <TableCell>₹{payment.amount.toLocaleString()}</TableCell>
                      <TableCell>
                        {payment.type === 'full' ? (
                          <Badge variant="default">Full Payment</Badge>
                        ) : (
                          <Badge variant="secondary">Partial</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {payment.remaining_balance > 0 ? (
                          <span className="text-orange-600">₹{payment.remaining_balance.toLocaleString()}</span>
                        ) : (
                          <span className="text-green-600">₹0</span>
                        )}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{payment.notes || '-'}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {payments.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No payment records yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
