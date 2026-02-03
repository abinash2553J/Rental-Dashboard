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
import { Plus, TrendingDown, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function ExpensesPage() {
  const { expenses, properties, addExpense, deleteExpense } = useData();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    category: 'maintenance' as 'maintenance' | 'repair' | 'utilities' | 'other',
    description: '',
    amount: '',
    date: '',
  });

  const handleAdd = () => {
    if (!formData.property_id || !formData.category || !formData.description || !formData.amount || !formData.date) {
      toast.error('Please fill in all required fields');
      return;
    }

    addExpense({
      property_id: formData.property_id,
      category: formData.category,
      description: formData.description,
      amount: parseFloat(formData.amount),
      date: formData.date,
    });

    resetForm();
    setIsAddDialogOpen(false);
    toast.success('Expense added successfully');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      deleteExpense(id);
      toast.success('Expense deleted successfully');
    }
  };

  const resetForm = () => {
    setFormData({
      property_id: '',
      category: 'maintenance',
      description: '',
      amount: '',
      date: '',
    });
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const categoryTotals = {
    maintenance: expenses.filter(e => e.category === 'maintenance').reduce((sum, e) => sum + e.amount, 0),
    repair: expenses.filter(e => e.category === 'repair').reduce((sum, e) => sum + e.amount, 0),
    utilities: expenses.filter(e => e.category === 'utilities').reduce((sum, e) => sum + e.amount, 0),
    other: expenses.filter(e => e.category === 'other').reduce((sum, e) => sum + e.amount, 0),
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'maintenance': return 'bg-blue-500';
      case 'repair': return 'bg-orange-500';
      case 'utilities': return 'bg-green-500';
      case 'other': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };



  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="mb-2">Expense Management</h1>
          <p className="text-muted-foreground">Track maintenance and repair expenses</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Expense</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="property_id">Property *</Label>
                <Select value={formData.property_id} onValueChange={(value) => setFormData({ ...formData, property_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select property" />
                  </SelectTrigger>
                  <SelectContent>
                    {properties.map(property => (
                      <SelectItem key={property.id} value={property.id}>
                        {property.name} - {property.address}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="category">Category *</Label>
                <Select value={formData.category} onValueChange={(value: any) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="repair">Repair</SelectItem>
                    <SelectItem value="utilities">Utilities</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., Plumbing repair in kitchen"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount">Amount (₹) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="e.g., 3000"
                  />
                </div>
                <div>
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
              </div>
              <Button onClick={handleAdd} className="w-full">Add Expense</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalExpenses.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{expenses.length} total entries</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
            <div className={`h-3 w-3 rounded-full ${getCategoryColor('maintenance')}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{categoryTotals.maintenance.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {expenses.filter(e => e.category === 'maintenance').length} entries
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Repairs</CardTitle>
            <div className={`h-3 w-3 rounded-full ${getCategoryColor('repair')}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{categoryTotals.repair.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {expenses.filter(e => e.category === 'repair').length} entries
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilities</CardTitle>
            <div className={`h-3 w-3 rounded-full ${getCategoryColor('utilities')}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{categoryTotals.utilities.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {expenses.filter(e => e.category === 'utilities').length} entries
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Expenses by Property */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {properties.map(property => {
          const propertyExpenses = expenses.filter(e => e.property_id === property.id);
          const propertyTotal = propertyExpenses.reduce((sum, e) => sum + e.amount, 0);

          if (propertyExpenses.length === 0) return null;

          return (
            <Card key={property.id}>
              <CardHeader>
                <CardTitle className="text-lg">{property.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{property.address}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Expenses:</span>
                    <span className="font-medium">₹{propertyTotal.toLocaleString()}</span>
                  </div>
                  <div className="space-y-2">
                    {['maintenance', 'repair', 'utilities', 'other'].map(cat => {
                      const catExpenses = propertyExpenses.filter(e => e.category === cat);
                      if (catExpenses.length === 0) return null;
                      const catTotal = catExpenses.reduce((sum, e) => sum + e.amount, 0);
                      return (
                        <div key={cat} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className={`h-2 w-2 rounded-full ${getCategoryColor(cat)}`} />
                            <span className="capitalize">{cat}</span>
                          </div>
                          <span>₹{catTotal.toLocaleString()}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Expenses Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.slice().reverse().map(expense => {
                  const property = properties.find(p => p.id === expense.property_id);
                  return (
                    <TableRow key={expense.id}>
                      <TableCell>{expense.date}</TableCell>
                      <TableCell>{property?.name || 'Unknown'}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {expense.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs">{expense.description}</TableCell>
                      <TableCell className="font-medium">₹{expense.amount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(expense.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {expenses.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No expenses recorded yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
