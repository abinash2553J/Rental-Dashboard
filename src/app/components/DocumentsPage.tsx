import { useState } from 'react';
import { useData } from '@/app/context/DataContext';
import { Card, CardContent } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { FileText, Download, Plus, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function DocumentsPage() {
    const { documents, tenants, properties, addDocument } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    // Form State
    const [file, setFile] = useState<File | null>(null);
    const [docType, setDocType] = useState('other');
    const [selectedTenant, setSelectedTenant] = useState('');
    const [selectedProperty, setSelectedProperty] = useState('');

    const filteredDocuments = documents.filter(doc =>
        doc.file_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleFileUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) {
            toast.error("Please select a file");
            return;
        }

        setIsUploading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
            const filePath = `${fileName}`;

            // 1. Upload to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('documents')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            // 2. Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('documents')
                .getPublicUrl(filePath);

            // 3. Save Metadata to Database
            await addDocument({
                file_name: file.name,
                file_url: publicUrl,
                type: docType as any,
                tenant_id: selectedTenant || undefined, // Allow null/undefined
                property_id: selectedProperty || undefined, // Allow null/undefined
                upload_date: new Date().toISOString()
            });

            setIsOpen(false);
            setFile(null);
            setDocType('other');
            setSelectedTenant('');
            setSelectedProperty('');
            toast.success('Document uploaded successfully');
        } catch (error: any) {
            console.error('Upload error:', error);
            toast.error(error.message || 'Failed to upload document');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
                    <p className="text-muted-foreground mt-1">Manage leases, ID proofs, and other files.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" /> Upload Document
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Upload New Document</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleFileUpload} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label>File</Label>
                                    <Input
                                        type="file"
                                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                                        required
                                        className="cursor-pointer"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Document Type</Label>
                                    <Select value={docType} onValueChange={setDocType}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="agreement">Lease Agreement</SelectItem>
                                            <SelectItem value="id_proof">ID Proof</SelectItem>
                                            <SelectItem value="receipt">Receipt</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Related Tenant (Optional)</Label>
                                        <Select value={selectedTenant} onValueChange={setSelectedTenant}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select Tenant" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {tenants.map(t => (
                                                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Related Property (Optional)</Label>
                                        <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select Property" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {properties.map(p => (
                                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <Button type="submit" className="w-full" disabled={isUploading}>
                                    {isUploading ? 'Uploading...' : 'Upload'}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search documents..."
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <Card className="border-muted/60 shadow-sm">
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Related To</TableHead>
                                <TableHead>Date Uploaded</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredDocuments.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                        No documents found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredDocuments.map((doc) => {
                                    const tenant = tenants.find(t => t.id === doc.tenant_id);
                                    const property = properties.find(p => p.id === doc.property_id);

                                    return (
                                        <TableRow key={doc.id} className="group">
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    <FileText className="h-4 w-4 text-blue-500" />
                                                    {doc.file_name}
                                                </div>
                                            </TableCell>
                                            <TableCell className="capitalize">{doc.type.replace('_', ' ')}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-col text-sm">
                                                    {tenant && <span>Tenant: {tenant.name}</span>}
                                                    {property && <span>Prop: {property.name}</span>}
                                                    {!tenant && !property && <span className="text-muted-foreground">-</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell>{new Date(doc.upload_date).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button variant="ghost" size="icon" asChild>
                                                        <a href={doc.file_url} target="_blank" rel="noopener noreferrer" title="Download">
                                                            <Download className="h-4 w-4" />
                                                        </a>
                                                    </Button>
                                                    {/* <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </Button> */}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
