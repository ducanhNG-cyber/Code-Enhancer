import { Layout } from "@/components/layout/Layout";
import { useDocuments, useCreateDocument, useDeleteDocument } from "@/hooks/use-data";
import { Upload, FileText, FileArchive, Search, Download, Eye, FolderOpen, Trash2, X, FileType } from "lucide-react";
import { useState, useMemo } from "react";
import { Modal } from "@/components/ui/Modal";
import { Document } from "@/lib/types";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: 'all', label: 'All Documents' },
  { id: 'guidelines', label: 'Guidelines' },
  { id: 'assets', label: 'Campaign Assets' },
  { id: 'templates', label: 'Templates' },
];

export default function KnowledgeHub() {
  const { data: documents = [] } = useDocuments();
  const createDocument = useCreateDocument();
  const deleteDocument = useDeleteDocument();

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [viewingDoc, setViewingDoc] = useState<Document | null>(null);
  
  const [formData, setFormData] = useState<Partial<Document>>({
    title: '', category: 'guidelines', type: 'PDF'
  });

  const filteredDocs = useMemo(() => {
    return documents.filter(doc => {
      const matchCat = activeCategory === 'all' || doc.category === activeCategory;
      const matchSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [documents, activeCategory, searchTerm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createDocument.mutate({ ...formData, content: formData.title?.toLowerCase().replace(/\s+/g, '_') + '.' + formData.type?.toLowerCase() } as any, { 
      onSuccess: () => setIsUploadModalOpen(false) 
    });
  };

  const handleDownload = (doc: Document) => {
    const content = [
      `Document: ${doc.title}`,
      `Category: ${doc.category}`,
      `Type: ${doc.type}`,
      `Date: ${format(new Date(doc.date), 'MMMM d, yyyy')}`,
      `File: ${doc.content}`,
      '',
      '--- Document Preview ---',
      '',
      `This is a simulated export of "${doc.title}".`,
      `In a production environment, this would download the actual ${doc.type} file.`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = `${doc.title.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = (doc: Document) => {
    if (window.confirm(`Delete "${doc.title}"? This action cannot be undone.`)) {
      deleteDocument.mutate(doc.id);
      if (viewingDoc?.id === doc.id) setViewingDoc(null);
    }
  };

  const getFileIcon = (type: string) => {
    if (type === 'ZIP' || type === 'RAR') return <FileArchive className="w-10 h-10 text-amber-500" />;
    return <FileText className="w-10 h-10 text-blue-500" />;
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Knowledge Hub</h1>
          <p className="text-muted-foreground mt-1">Centralized storage for assets and guidelines.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search documents..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all w-full sm:w-64"
            />
          </div>
          <button 
            onClick={() => { setFormData({title: '', category: 'guidelines', type: 'PDF'}); setIsUploadModalOpen(true); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-accent text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all whitespace-nowrap"
          >
            <Upload className="w-4 h-4" /> Upload
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Categories */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-4 sticky top-24">
            <h3 className="font-bold font-display text-lg mb-4 flex items-center gap-2 px-2">
              <FolderOpen className="w-5 h-5 text-primary" /> Categories
            </h3>
            <div className="space-y-1">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium",
                    activeCategory === cat.id 
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {cat.label}
                  {cat.id !== 'all' && (
                    <span className="float-right text-xs opacity-70 bg-black/10 dark:bg-white/10 px-2 py-0.5 rounded-full">
                      {documents.filter(d => d.category === cat.id).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Documents Grid */}
        <div className="flex-1">
          {filteredDocs.length === 0 ? (
            <div className="bg-card rounded-2xl border border-border border-dashed p-12 text-center text-muted-foreground">
              <FolderOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <h3 className="text-lg font-bold mb-1">No documents found</h3>
              <p>Try adjusting your search or upload a new file.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredDocs.map(doc => (
                <div key={doc.id} className="bg-card rounded-2xl border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden">
                  <div className="p-6 border-b border-border/50 bg-gradient-to-b from-muted/50 to-transparent flex flex-col items-center justify-center text-center relative h-40">
                    <div className="absolute top-3 right-3 text-xs font-bold px-2 py-1 bg-background border border-border rounded shadow-sm text-muted-foreground">
                      {doc.type}
                    </div>
                    <button
                      onClick={() => handleDelete(doc)}
                      className="absolute top-3 left-3 p-1.5 text-muted-foreground hover:text-destructive bg-background/80 hover:bg-destructive/10 rounded-lg border border-border opacity-0 group-hover:opacity-100 transition-all"
                      title="Delete document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    {getFileIcon(doc.type)}
                    <h4 className="font-bold text-foreground mt-4 line-clamp-1 w-full px-4" title={doc.title}>{doc.title}</h4>
                  </div>
                  <div className="p-4 bg-background">
                    <div className="flex justify-between items-center text-xs text-muted-foreground mb-4 px-2">
                      <span className="capitalize bg-muted px-2 py-1 rounded-md">{doc.category}</span>
                      <span>{format(new Date(doc.date), 'MMM d, yyyy')}</span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setViewingDoc(doc)}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-muted hover:bg-primary hover:text-white rounded-lg transition-colors text-sm font-medium"
                      >
                        <Eye className="w-4 h-4" /> View
                      </button>
                      <button 
                        onClick={() => handleDownload(doc)}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-muted hover:bg-accent hover:text-white rounded-lg transition-colors text-sm font-medium"
                      >
                        <Download className="w-4 h-4" /> Download
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Document View Modal */}
      <Modal isOpen={!!viewingDoc} onClose={() => setViewingDoc(null)} title="Document Preview">
        {viewingDoc && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 bg-muted/40 rounded-xl border border-border">
              <div className="shrink-0">
                {viewingDoc.type === 'ZIP' || viewingDoc.type === 'RAR' 
                  ? <FileArchive className="w-12 h-12 text-amber-500" />
                  : <FileText className="w-12 h-12 text-blue-500" />
                }
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-lg text-foreground truncate">{viewingDoc.title}</h3>
                <p className="text-sm text-muted-foreground mt-0.5">{viewingDoc.content}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-muted/30 rounded-xl p-3 text-center border border-border/50">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Type</p>
                <p className="font-bold text-foreground">{viewingDoc.type}</p>
              </div>
              <div className="bg-muted/30 rounded-xl p-3 text-center border border-border/50">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Category</p>
                <p className="font-bold text-foreground capitalize">{viewingDoc.category}</p>
              </div>
              <div className="bg-muted/30 rounded-xl p-3 text-center border border-border/50">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Uploaded</p>
                <p className="font-bold text-foreground">{format(new Date(viewingDoc.date), 'MMM d')}</p>
              </div>
            </div>

            <div className="bg-muted/20 rounded-xl border border-dashed border-border p-8 text-center">
              <FileType className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
              <p className="text-sm font-medium text-foreground mb-1">Preview not available</p>
              <p className="text-xs text-muted-foreground">This is a locally stored document reference. Download the file to view its full contents.</p>
            </div>

            <div className="flex gap-3 pt-4 border-t border-border/50">
              <button 
                onClick={() => { handleDelete(viewingDoc); setViewingDoc(null); }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-destructive hover:bg-destructive/10 border border-destructive/20 transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
              <button 
                onClick={() => handleDownload(viewingDoc)}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                <Download className="w-4 h-4" /> Download File
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Upload Modal */}
      <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Upload Document">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5">Document Title</label>
            <input 
              required type="text" 
              value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="E.g., Brand Assets 2025"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Category</label>
              <select 
                value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                <option value="guidelines">Guidelines</option>
                <option value="assets">Campaign Assets</option>
                <option value="templates">Templates</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">File Type</label>
              <select 
                value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                <option value="PDF">PDF</option>
                <option value="DOCX">Word (DOCX)</option>
                <option value="ZIP">Archive (ZIP)</option>
                <option value="PNG">Image (PNG)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">File</label>
            <div className="border-2 border-dashed border-border hover:border-primary/50 transition-colors rounded-xl p-8 text-center cursor-pointer bg-muted/20">
              <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">Click to browse or drag and drop</p>
              <p className="text-xs text-muted-foreground">Supported formats: PDF, DOCX, ZIP, PNG</p>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3 border-t border-border/50">
            <button type="button" onClick={() => setIsUploadModalOpen(false)} className="px-5 py-2.5 rounded-xl font-medium hover:bg-muted transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
              Upload File
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
