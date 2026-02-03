import { useState } from 'react';
import { useData } from '@/app/context/DataContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Badge } from '@/app/components/ui/badge';
import { Plus, Pencil, Trash2, Home, MapPin, Building2, User, Search } from 'lucide-react';
import { toast } from 'sonner';

export function PropertiesPage() {
  const { properties, addProperty, updateProperty, deleteProperty, tenants } = useData();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    floor: '',
    room_number: '',
  });

  const handleAdd = () => {
    if (!formData.name || !formData.address) {
      toast.error('Please fill in all required fields');
      return;
    }

    addProperty(formData);
    setFormData({ name: '', address: '', floor: '', room_number: '' });
    setIsAddDialogOpen(false);
    toast.success('Property added successfully');
  };

  const handleEdit = () => {
    if (!formData.name || !formData.address) {
      toast.error('Please fill in all required fields');
      return;
    }

    updateProperty(editingProperty.id, formData);
    setIsEditDialogOpen(false);
    setEditingProperty(null);
    setFormData({ name: '', address: '', floor: '', room_number: '' });
    toast.success('Property updated successfully');
  };

  const handleDelete = (id: string) => {
    const hasActiveTenants = tenants.some(t => t.property_id === id && t.status === 'active');
    if (hasActiveTenants) {
      toast.error('Cannot delete property with active tenants');
      return;
    }

    if (window.confirm('Are you sure you want to delete this property?')) {
      deleteProperty(id);
      toast.success('Property deleted successfully');
    }
  };

  const openEditDialog = (property: any) => {
    setEditingProperty(property);
    setFormData({
      name: property.name,
      address: property.address,
      floor: property.floor,
      room_number: property.room_number,
    });
    setIsEditDialogOpen(true);
  };

  const filteredProperties = properties.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Properties</h1>
          <p className="text-muted-foreground mt-1">Manage and track your rental units.</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Property
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Property</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Property Name *</Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    className="pl-9"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Sunrise Apartments"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">Address *</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="address"
                    className="pl-9"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="e.g., 123 Main Street, Mumbai"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="floor">Floor</Label>
                  <Input
                    id="floor"
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    placeholder="e.g., 2"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="room_number">Room No</Label>
                  <Input
                    id="room_number"
                    value={formData.room_number}
                    onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                    placeholder="e.g., 201"
                  />
                </div>
              </div>
              <Button onClick={handleAdd} className="w-full mt-2">Add Property</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center gap-2 max-w-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search properties..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Property Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProperties.map(property => {
          const propertyTenants = tenants.filter(t => t.property_id === property.id);
          const activeTenant = propertyTenants.find(t => t.status === 'active');

          return (
            <Card key={property.id} className="group hover:shadow-md transition-all duration-300 border-muted/60">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors ${activeTenant ? 'bg-green-100 text-green-600 dark:bg-green-900/20' : 'bg-orange-100 text-orange-600 dark:bg-orange-900/20'
                    }`}>
                    <Home className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold">{property.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-xs mt-0.5">
                      <MapPin className="h-3 w-3" />
                      {property.address}
                    </CardDescription>
                  </div>
                </div>
                <Badge variant={activeTenant ? "default" : "secondary"} className={activeTenant ? "bg-green-600 hover:bg-green-700" : ""}>
                  {activeTenant ? 'Occupied' : 'Vacant'}
                </Badge>
              </CardHeader>

              <CardContent className="pt-4">
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div className="bg-muted/50 p-2 rounded-md">
                    <p className="text-muted-foreground text-xs">Floor</p>
                    <p className="font-medium">{property.floor || '-'}</p>
                  </div>
                  <div className="bg-muted/50 p-2 rounded-md">
                    <p className="text-muted-foreground text-xs">Room</p>
                    <p className="font-medium">{property.room_number || '-'}</p>
                  </div>
                </div>

                {activeTenant ? (
                  <div className="flex items-center gap-3 p-3 rounded-md bg-primary/5 border border-primary/10 mb-4">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-medium leading-none truncate">{activeTenant.name}</p>
                      <p className="text-xs text-muted-foreground mt-1 truncate">{activeTenant.email}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center p-3 rounded-md bg-muted/30 border border-dashed mb-4 h-[58px]">
                    <p className="text-sm text-muted-foreground">No active tenant</p>
                  </div>
                )}

                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 h-8"
                    onClick={() => openEditDialog(property)}
                  >
                    <Pencil className="h-3.5 w-3.5 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                    onClick={() => handleDelete(property.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredProperties.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Building2 className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <h3 className="text-lg font-semibold">No properties found</h3>
            <p className="text-muted-foreground max-w-sm mt-2 mb-6">
              {searchTerm ? "Try adjusting your search terms." : "Get started by adding your first rental property to the dashboard."}
            </p>
            {!searchTerm && (
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Property
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Property</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Property Name *</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="edit-name"
                  className="pl-9"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-address">Address *</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="edit-address"
                  className="pl-9"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-floor">Floor</Label>
                <Input
                  id="edit-floor"
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-roomNumber">Room No</Label>
                <Input
                  id="edit-room_number"
                  value={formData.room_number}
                  onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                />
              </div>
            </div>
            <Button onClick={handleEdit} className="w-full mt-2">Update Property</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
