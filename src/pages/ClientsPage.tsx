import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useClients } from '../hooks/useClients';
import { useInvoices } from '../hooks/useInvoices';
import { ClientCard } from '../components/clients/ClientCard';
import { ClientForm } from '../components/clients/ClientForm';
import { Modal } from '../components/shared/Modal';
import { ConfirmDialog } from '../components/shared/ConfirmDialog';
import { EmptyState } from '../components/shared/EmptyState';
import { TopBar } from '../components/layout/TopBar';
import { PageBackground } from '../components/layout/PageBackground';
import { PaginationControls } from '../components/shared/PaginationControls';
import type { Client } from '../types/client';
import type { ClientFormValues } from '../schemas/clientSchema';
import clientsBg from '../assets/clients-bg.jpg';

const PAGE_SIZE = 12;

export function ClientsPage() {
  const { clients, loading, error, addClient, updateClient, deleteClient, refetch } = useClients();
  const { invoices } = useInvoices();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Client | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleAddClient(data: ClientFormValues) {
    await addClient(data);
    toast.success('Client added');
    setModalOpen(false);
  }

  async function handleEditClient(data: ClientFormValues) {
    if (!editTarget) return;
    await updateClient(editTarget.id, data);
    toast.success('Client updated');
    setEditTarget(null);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteClient(deleteTarget.id);
      toast.success('Client deleted');
    } catch {
      toast.error('Failed to delete client');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  const deleteHasInvoices = deleteTarget && invoices.some((i) => i.clientId === deleteTarget.id);
  const filteredClients = clients.filter((client) =>
    [client.companyName, client.contactName, client.email, client.phone]
      .some((value) => value?.toLowerCase().includes(search.trim().toLowerCase()))
  );
  const pageCount = Math.ceil(filteredClients.length / PAGE_SIZE);
  const pageIndex = Math.min(currentPage, Math.max(pageCount - 1, 0));
  const visibleClients = filteredClients.slice(pageIndex * PAGE_SIZE, (pageIndex + 1) * PAGE_SIZE);

  return (
    <PageBackground image={clientsBg} position="center 40%">
      <TopBar
        title="Clients"
        subtitle={`${filteredClients.length} ${filteredClients.length === 1 ? 'client' : 'clients'}`}
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-lime text-brand-dark text-sm font-medium rounded-lg hover:bg-lime-dark transition-colors"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Add Client</span>
            <span className="sm:hidden">Add</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="relative mb-6 max-w-xl">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" aria-hidden="true" />
          <label htmlFor="client-search" className="sr-only">Search clients</label>
          <input
            id="client-search"
            value={search}
            onChange={(event) => { setSearch(event.target.value); setCurrentPage(0); }}
            placeholder="Search by company, contact, email, or phone..."
            className="input-field pl-10 text-sm"
          />
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3].map((n) => (
              <div key={n} className="bg-brand-card border border-brand-border rounded-xl p-5 animate-pulse">
                <div className="h-4 bg-brand-border rounded w-2/3 mb-3" />
                <div className="h-3 bg-brand-border rounded w-1/2 mb-4" />
                <div className="h-3 bg-brand-border rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-800 bg-red-950/30 p-6 text-center" role="alert">
            <p className="text-red-200">Clients could not be loaded.</p>
            <button type="button" onClick={() => void refetch()} className="mt-3 rounded-lg border border-red-700 px-4 py-2 text-sm text-red-100 hover:bg-red-900/40">
              Retry
            </button>
          </div>
        ) : filteredClients.length === 0 ? (
          <EmptyState
            icon={<Users size={28} />}
            title={search ? 'No matching clients' : 'No clients yet'}
            description={search ? 'Try another company, contact, email, or phone.' : 'Save client details to quickly populate invoices.'}
            action={
              !search ? <button onClick={() => setModalOpen(true)} className="px-4 py-2.5 bg-lime text-brand-dark text-sm font-medium rounded-lg hover:bg-lime-dark transition-colors">
                Add Client
              </button> : undefined
            }
          />
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleClients.map((client, i) => (
                <motion.div key={client.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ delay: i * 0.05, duration: 0.3 }}>
                  <ClientCard client={client} invoices={invoices} onEdit={setEditTarget} onDelete={setDeleteTarget} />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
        {!loading && !error && filteredClients.length > 0 && (
          <PaginationControls
            currentPage={pageIndex}
            totalPages={pageCount}
            totalElements={filteredClients.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Client" size="lg">
        <ClientForm onSubmit={handleAddClient} onCancel={() => setModalOpen(false)} />
      </Modal>

      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Client" size="lg">
        {editTarget && (
          <ClientForm defaultValues={editTarget} onSubmit={handleEditClient} onCancel={() => setEditTarget(null)} submitLabel="Save Changes" />
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Client"
        description={
          deleteHasInvoices
            ? `${deleteTarget?.companyName} has existing invoices. Deleting won't remove those invoices. Continue?`
            : `Delete ${deleteTarget?.companyName}? This cannot be undone.`
        }
        confirmLabel="Delete"
        loading={deleting}
      />
    </PageBackground>
  );
}
