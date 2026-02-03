import { useState } from 'react';
import { useData } from '@/app/context/DataContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Badge } from '@/app/components/ui/badge';
import { Plus, Pencil, Trash2, User, Mail, Phone, Briefcase, Home, Calendar, Search, FileText } from 'lucide-react';
import { toast } from 'sonner';

export function TenantsPage() {
  const { tenants, addTenant, updateTenant, deleteTenant, properties } = useData();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    aadhaar: '',
    occupation: '',
    property_id: '',
    move_in_date: '',
    move_out_date: '',
    security_deposit: '',
    monthly_rent: '',
    status: 'active' as 'active' | 'inactive',
  });

  const handleAdd = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.property_id || !formData.move_in_date || !formData.monthly_rent) {
      toast.error('Please fill in all required fields');
      return;
    }

    addTenant({
      ...formData,
      security_deposit: parseFloat(formData.security_deposit) || 0,
      monthly_rent: parseFloat(formData.monthly_rent),
    });
    resetForm();
    setIsAddDialogOpen(false);
    toast.success('Tenant added successfully');
  };

  const handleEdit = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.property_id || !formData.move_in_date || !formData.monthly_rent) {
      toast.error('Please fill in all required fields');
      return;
    }

    updateTenant(editingTenant.id, {
      ...formData,
      security_deposit: parseFloat(formData.security_deposit) || 0,
      monthly_rent: parseFloat(formData.monthly_rent),
    });
    setIsEditDialogOpen(false);
    setEditingTenant(null);
    resetForm();
    toast.success('Tenant updated successfully');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this tenant?')) {
      deleteTenant(id);
      toast.success('Tenant deleted successfully');
    }
  };

  const openEditDialog = (tenant: any) => {
    setEditingTenant(tenant);
    setFormData({
      name: tenant.name,
      email: tenant.email,
      phone: tenant.phone,
      aadhaar: tenant.aadhaar,
      occupation: tenant.occupation,
      property_id: tenant.property_id,
      move_in_date: tenant.move_in_date,
      move_out_date: tenant.move_out_date || '',
      security_deposit: tenant.security_deposit.toString(),
      monthly_rent: tenant.monthly_rent.toString(),
      status: tenant.status,
    });
    setIsEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      aadhaar: '',
      occupation: '',
      property_id: '',
      move_in_date: '',
      move_out_date: '',
      security_deposit: '',
      monthly_rent: '',
      status: 'active',
    });
  };

  const filteredTenants = tenants.filter(t =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeTenants = filteredTenants.filter(t => t.status === 'active');
  const inactiveTenants = filteredTenants.filter(t => t.status === 'inactive');

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
          <p className="text-muted-foreground mt-1">Manage tenant details and lease agreements.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Tenant
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Tenant</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      className="pl-9"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Rajesh Kumar"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      className="pl-9"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g., rajesh@email.com"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      className="pl-9"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g., +91 98765 43210"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="aadhaar">Aadhaar Number</Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="aadhaar"
                      className="pl-9"
                      value={formData.aadhaar}
                      onChange={(e) => setFormData({ ...formData, aadhaar: e.target.value })}
                      placeholder="e.g., 1234 5678 9012"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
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
                <div className="space-y-2">
                  <Label htmlFor="occupation">Occupation</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="occupation"
                      className="pl-9"
                      value={formData.occupation}
                      onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                      placeholder="e.g., Software Engineer"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="move_in_date">Move-In Date *</Label>
                  <Input
                    id="move_in_date"
                    type="date"
                    value={formData.move_in_date}
                    onChange={(e) => setFormData({ ...formData, move_in_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthly_rent">Monthly Rent (₹) *</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-muted-foreground">₹</span>
                    <Input
                      id="monthly_rent"
                      type="number"
                      className="pl-8"
                      value={formData.monthly_rent}
                      onChange={(e) => setFormData({ ...formData, monthly_rent: e.target.value })}
                      placeholder="15000"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="security_deposit">Security Deposit (₹)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-muted-foreground">₹</span>
                    <Input
                      id="security_deposit"
                      type="number"
                      className="pl-8"
                      value={formData.security_deposit}
                      onChange={(e) => setFormData({ ...formData, security_deposit: e.target.value })}
                      placeholder="50000"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleAdd} className="w-full mt-4">Add Tenant</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 max-w-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tenants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Active Tenants Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Active Tenants ({activeTenants.length})</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {activeTenants.map(tenant => {
            const property = properties.find(p => p.id === tenant.property_id);
            return (
              <Card key={tenant.id} className="group hover:shadow-md transition-all duration-300 border-muted/60">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold">{tenant.name}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">{tenant.occupation}</CardDescription>
                    </div>
                  </div>
                  <Badge className="bg-green-600 hover:bg-green-700">Active</Badge>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="space-y-2.5 text-sm mb-4">
                    <div className="flex items-center gap-2.5 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span className="text-foreground truncate">{tenant.email}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span className="text-foreground">{tenant.phone}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-muted-foreground">
                      <Home className="h-4 w-4" />
                      <span className="text-foreground truncate">{property?.name || 'No Property Assigned'}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-2 bg-muted/30 rounded-lg mb-4 text-sm border">
                    <div>
                      <p className="text-xs text-muted-foreground">Monthly Rent</p>
                      <p className="font-semibold">₹{tenant.monthly_rent.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Move In</p>
                      <p className="font-medium">{new Date(tenant.move_in_date).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-8"
                      onClick={() => openEditDialog(tenant)}
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                      onClick={() => handleDelete(tenant.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        {activeTenants.length === 0 && (
          <div className="text-center py-10 border rounded-lg border-dashed text-muted-foreground">
            <User className="h-10 w-10 mx-auto mb-2 opacity-20" />
            <p>No active tenants found.</p>
          </div>
        )}
      </div>

      {/* Inactive Tenants Section */}
      {inactiveTenants.length > 0 && (
        <div className="space-y-4 pt-4 border-t">
          <h2 className="text-xl font-semibold tracking-tight text-muted-foreground">Past Tenants ({inactiveTenants.length})</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 opacity-75 grayscale-[0.5] hover:grayscale-0 transition-all">
            {inactiveTenants.map(tenant => {
              const property = properties.find(p => p.id === tenant.property_id);
              return (
                <Card key={tenant.id} className="border-muted/60">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                        <User className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <CardTitle className="text-base font-semibold text-muted-foreground">{tenant.name}</CardTitle>
                        <Badge variant="secondary">Inactive</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Home className="h-4 w-4" />
                        <span>{property?.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Moved Out: {tenant.move_out_date || 'N/A'}</span>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-red-600 hover:text-red-700 h-8"
                      onClick={() => handleDelete(tenant.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                      Delete Record
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Tenant</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone *</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-aadhaar">Aadhaar Number</Label>
                <Input
                  id="edit-aadhaar"
                  value={formData.aadhaar}
                  onChange={(e) => setFormData({ ...formData, aadhaar: e.target.value })}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-property_id">Property *</Label>
                <Select value={formData.property_id} onValueChange={(value) => setFormData({ ...formData, property_id: value })}>
                  <SelectTrigger>
                    <SelectValue />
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
              <div className="space-y-2">
                <Label htmlFor="edit-occupation">Occupation</Label>
                <Input
                  id="edit-occupation"
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-move_in_date">Move-In Date *</Label>
                <Input
                  id="edit-move_in_date"
                  type="date"
                  value={formData.move_in_date}
                  onChange={(e) => setFormData({ ...formData, move_in_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-move_out_date">Move-Out Date</Label>
                <Input
                  id="edit-move_out_date"
                  type="date"
                  value={formData.move_out_date}
                  onChange={(e) => setFormData({ ...formData, move_out_date: e.target.value })}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-security_deposit">Security Deposit (₹)</Label>
                <Input
                  id="edit-security_deposit"
                  type="number"
                  value={formData.security_deposit}
                  onChange={(e) => setFormData({ ...formData, security_deposit: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-monthly_rent">Monthly Rent (₹) *</Label>
                <Input
                  id="edit-monthly_rent"
                  type="number"
                  value={formData.monthly_rent}
                  onChange={(e) => setFormData({ ...formData, monthly_rent: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleEdit} className="w-full mt-4">Update Tenant</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
