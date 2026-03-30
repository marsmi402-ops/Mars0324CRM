import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Customer, Interaction } from '../types';
import { 
  Users, 
  Plus, 
  Search, 
  LogOut, 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  MessageSquare,
  ChevronRight,
  Loader2,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

export function Dashboard() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showInteractionModal, setShowInteractionModal] = useState(false);

  // Form states
  const [newCustomer, setNewCustomer] = useState({ name: '', company: '', email: '', phone: '', address: '' });
  const [newInteraction, setNewInteraction] = useState({ type: 'visit' as Interaction['type'], notes: '', date: format(new Date(), 'yyyy-MM-dd') });

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (selectedCustomer) {
      fetchInteractions(selectedCustomer.id);
    }
  }, [selectedCustomer]);

  const fetchCustomers = async () => {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setCustomers(data || []);
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInteractions = async (customerId: string) => {
    try {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .eq('customer_id', customerId)
        .order('date', { ascending: false });
      if (error) throw error;
      setInteractions(data || []);
    } catch (err) {
      console.error('Error fetching interactions:', err);
    }
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('customers').insert([{ ...newCustomer, user_id: user.id }]);
      if (error) throw error;
      
      setShowAddModal(false);
      setNewCustomer({ name: '', company: '', email: '', phone: '', address: '' });
      fetchCustomers();
    } catch (err) {
      console.error('Error adding customer:', err);
    }
  };

  const handleAddInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('interactions').insert([{ 
        ...newInteraction, 
        customer_id: selectedCustomer.id,
        user_id: user.id 
      }]);
      if (error) throw error;

      setShowInteractionModal(false);
      setNewInteraction({ type: 'visit', notes: '', date: format(new Date(), 'yyyy-MM-dd') });
      fetchInteractions(selectedCustomer.id);
    } catch (err) {
      console.error('Error adding interaction:', err);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-bg flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-border flex flex-col">
        <div className="p-6 border-bottom border-border">
          <div className="flex items-center gap-2 text-accent font-bold text-xl">
            <TrendingUp className="w-6 h-6" />
            <span>CRM Pro</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-2 bg-accent/10 text-accent rounded-lg font-medium">
            <Users className="w-5 h-5" />
            Customers
          </button>
        </nav>

        <div className="p-4 border-t border-border">
          <button 
            onClick={() => supabase.auth.signOut()}
            className="w-full flex items-center gap-3 px-4 py-2 text-muted hover:text-ink hover:bg-bg rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-border flex items-center justify-between px-8">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search customers or companies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-bg border border-border rounded-lg text-sm focus:ring-2 focus:ring-accent outline-none"
            />
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-accent text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Customer
          </button>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Customer List */}
          <div className="w-1/3 border-r border-border bg-white overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
              </div>
            ) : filteredCustomers.length === 0 ? (
              <div className="p-8 text-center text-muted">
                No customers found.
              </div>
            ) : (
              filteredCustomers.map(customer => (
                <button
                  key={customer.id}
                  onClick={() => setSelectedCustomer(customer)}
                  className={cn(
                    "w-full p-4 text-left border-b border-border hover:bg-bg transition-colors flex items-center justify-between group",
                    selectedCustomer?.id === customer.id && "bg-accent/5 border-l-4 border-l-accent"
                  )}
                >
                  <div>
                    <h3 className="font-semibold text-ink">{customer.name}</h3>
                    <p className="text-sm text-muted flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      {customer.company}
                    </p>
                  </div>
                  <ChevronRight className={cn(
                    "w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity",
                    selectedCustomer?.id === customer.id && "opacity-100 text-accent"
                  )} />
                </button>
              ))
            )}
          </div>

          {/* Detail View */}
          <div className="flex-1 bg-bg overflow-y-auto p-8">
            <AnimatePresence mode="wait">
              {selectedCustomer ? (
                <motion.div
                  key={selectedCustomer.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="max-w-4xl mx-auto space-y-8"
                >
                  {/* Customer Info Card */}
                  <div className="bg-white rounded-2xl p-8 border border-border shadow-sm">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h2 className="text-3xl font-bold text-ink mb-1">{selectedCustomer.name}</h2>
                        <p className="text-lg text-muted flex items-center gap-2">
                          <Building2 className="w-5 h-5" />
                          {selectedCustomer.company}
                        </p>
                      </div>
                      <button 
                        onClick={() => setShowInteractionModal(true)}
                        className="bg-accent/10 text-accent px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-accent/20 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Log Interaction
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="flex items-center gap-3 text-muted">
                        <Mail className="w-5 h-5" />
                        <span>{selectedCustomer.email}</span>
                      </div>
                      <div className="flex items-center gap-3 text-muted">
                        <Phone className="w-5 h-5" />
                        <span>{selectedCustomer.phone}</span>
                      </div>
                      <div className="flex items-center gap-3 text-muted col-span-2">
                        <MapPin className="w-5 h-5" />
                        <span>{selectedCustomer.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* Journey Timeline */}
                  <div>
                    <h3 className="text-xl font-bold text-ink mb-6 flex items-center gap-2">
                      <Calendar className="w-6 h-6 text-accent" />
                      Customer Journey
                    </h3>
                    
                    <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                      {interactions.length === 0 ? (
                        <div className="bg-white p-8 rounded-xl border border-border text-center text-muted">
                          No interactions recorded yet.
                        </div>
                      ) : (
                        interactions.map((interaction, idx) => (
                          <motion.div
                            key={interaction.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="relative pl-12"
                          >
                            <div className="absolute left-2 top-2 w-4 h-4 rounded-full bg-accent border-4 border-white shadow-sm" />
                            <div className="bg-white p-6 rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow">
                              <div className="flex justify-between items-start mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-accent bg-accent/10 px-2 py-1 rounded">
                                  {interaction.type}
                                </span>
                                <span className="text-sm text-muted">
                                  {format(new Date(interaction.date), 'MMM d, yyyy')}
                                </span>
                              </div>
                              <p className="text-ink leading-relaxed">
                                {interaction.notes}
                              </p>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted">
                  <Users className="w-16 h-16 mb-4 opacity-20" />
                  <p className="text-lg">Select a customer to view their journey</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-lg p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-6">Add New Customer</h2>
              <form onSubmit={handleAddCustomer} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Full Name</label>
                    <input
                      required
                      value={newCustomer.name}
                      onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                      className="w-full px-4 py-2 bg-bg border border-border rounded-lg outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Company</label>
                    <input
                      required
                      value={newCustomer.company}
                      onChange={e => setNewCustomer({...newCustomer, company: e.target.value})}
                      className="w-full px-4 py-2 bg-bg border border-border rounded-lg outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={newCustomer.email}
                      onChange={e => setNewCustomer({...newCustomer, email: e.target.value})}
                      className="w-full px-4 py-2 bg-bg border border-border rounded-lg outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <input
                      required
                      value={newCustomer.phone}
                      onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                      className="w-full px-4 py-2 bg-bg border border-border rounded-lg outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Address</label>
                    <textarea
                      required
                      value={newCustomer.address}
                      onChange={e => setNewCustomer({...newCustomer, address: e.target.value})}
                      className="w-full px-4 py-2 bg-bg border border-border rounded-lg outline-none focus:ring-2 focus:ring-accent h-24 resize-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-bg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-accent text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                  >
                    Save Customer
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showInteractionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-lg p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-6">Log Interaction</h2>
              <form onSubmit={handleAddInteraction} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Interaction Type</label>
                  <select
                    value={newInteraction.type}
                    onChange={e => setNewInteraction({...newInteraction, type: e.target.value as any})}
                    className="w-full px-4 py-2 bg-bg border border-border rounded-lg outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="visit">Visit</option>
                    <option value="call">Phone Call</option>
                    <option value="email">Email</option>
                    <option value="meeting">Meeting</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={newInteraction.date}
                    onChange={e => setNewInteraction({...newInteraction, date: e.target.value})}
                    className="w-full px-4 py-2 bg-bg border border-border rounded-lg outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Notes</label>
                  <textarea
                    required
                    placeholder="What happened during this interaction?"
                    value={newInteraction.notes}
                    onChange={e => setNewInteraction({...newInteraction, notes: e.target.value})}
                    className="w-full px-4 py-2 bg-bg border border-border rounded-lg outline-none focus:ring-2 focus:ring-accent h-32 resize-none"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowInteractionModal(false)}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-bg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-accent text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                  >
                    Save Log
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
