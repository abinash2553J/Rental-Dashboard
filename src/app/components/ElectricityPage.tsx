import { useState } from 'react';
import { useData } from '@/app/context/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Plus, Zap, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export function ElectricityPage() {
  const { electricityBills, properties, addElectricityBill } = useData();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    month: '',
    year: new Date().getFullYear().toString(),
    units: '',
    amount: '',
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleAdd = () => {
    if (!formData.property_id || !formData.month || !formData.year || !formData.units || !formData.amount) {
      toast.error('Please fill in all required fields');
      return;
    }

    addElectricityBill({
      property_id: formData.property_id,
      month: formData.month,
      year: parseInt(formData.year),
      units: parseFloat(formData.units),
      amount: parseFloat(formData.amount),
    });

    resetForm();
    setIsAddDialogOpen(false);
    toast.success('Electricity bill added successfully');
  };

  const resetForm = () => {
    setFormData({
      property_id: '',
      month: '',
      year: new Date().getFullYear().toString(),
      units: '',
      amount: '',
    });
  };

  const totalAmount = electricityBills.reduce((sum, bill) => sum + bill.amount, 0);
  const totalUnits = electricityBills.reduce((sum, bill) => sum + bill.units, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="mb-2">Electricity Bill Tracking</h1>
          <p className="text-muted-foreground">Track monthly electricity consumption and costs</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Bill
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Electricity Bill</DialogTitle>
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
                <Label htmlFor="units">Units (kWh) *</Label>
                <Input
                  id="units"
                  type="number"
                  value={formData.units}
                  onChange={(e) => setFormData({ ...formData, units: e.target.value })}
                  placeholder="e.g., 250"
                />
              </div>
              <div>
                <Label htmlFor="amount">Amount (₹) *</Label>
                <Input
                  id="amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="e.g., 2500"
                />
                {formData.units && formData.amount && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Rate: ₹{(parseFloat(formData.amount) / parseFloat(formData.units)).toFixed(2)} per unit
                  </p>
                )}
              </div>
              <Button onClick={handleAdd} className="w-full">Add Bill</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All time electricity costs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Units</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUnits.toLocaleString()} kWh</div>
            <p className="text-xs text-muted-foreground">Total consumption</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rate</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{totalUnits > 0 ? (totalAmount / totalUnits).toFixed(2) : '0'}
            </div>
            <p className="text-xs text-muted-foreground">Per unit</p>
          </CardContent>
        </Card>
      </div>

      {/* Bills by Property */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {properties.map(property => {
          const propertyBills = electricityBills.filter(b => b.property_id === property.id);
          const propertyTotal = propertyBills.reduce((sum, b) => sum + b.amount, 0);
          const propertyUnits = propertyBills.reduce((sum, b) => sum + b.units, 0);

          if (propertyBills.length === 0) return null;

          return (
            <Card key={property.id}>
              <CardHeader>
                <CardTitle className="text-lg">{property.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{property.address}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Bills:</span>
                    <span>{propertyBills.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Units:</span>
                    <span>{propertyUnits} kWh</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Cost:</span>
                    <span className="font-medium">₹{propertyTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg Rate:</span>
                    <span>₹{(propertyTotal / propertyUnits).toFixed(2)}/unit</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Bills Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Electricity Bills</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Property</TableHead>
                  <TableHead>Month/Year</TableHead>
                  <TableHead>Units (kWh)</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Rate/Unit</TableHead>
                  <TableHead>Date Added</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {electricityBills.slice().reverse().map(bill => {
                  const property = properties.find(p => p.id === bill.property_id);
                  return (
                    <TableRow key={bill.id}>
                      <TableCell>{property?.name || 'Unknown'}</TableCell>
                      <TableCell>{bill.month} {bill.year}</TableCell>
                      <TableCell>{bill.units}</TableCell>
                      <TableCell>₹{bill.amount.toLocaleString()}</TableCell>
                      <TableCell>₹{(bill.amount / bill.units).toFixed(2)}</TableCell>
                      <TableCell>{new Date(bill.created_at || Date.now()).toLocaleDateString()}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {electricityBills.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No electricity bills recorded yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
