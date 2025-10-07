import { useState, useEffect, useRef } from 'react';
import { Calculator, FileText, DollarSign, Plus, Trash2, Download, Upload, Settings, Save, Copy, CheckCircle, AlertTriangle, RotateCcw, Clock, User, Building, Mail, Phone, MapPin, Calendar, Percent,Eye,PieChart, Hash } from 'lucide-react';

const InvoiceCalculator = () => {
  const [state, setState] = useState({
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [
      {
        id: 1,
        description: 'Product/Service',
        quantity: 1,
        price: 0,
        taxRate: 0
      }
    ],
    seller: {
      name: 'Your Company Name',
      email: 'billing@yourcompany.com',
      phone: '+1 (555) 123-4567',
      address: '123 Business St, City, State 12345'
    },
    buyer: {
      name: 'Client Name',
      email: 'client@example.com',
      phone: '+1 (555) 987-6543',
      address: '456 Client Ave, City, State 67890'
    },
    notes: 'Thank you for your business!',
    terms: 'Payment due within 30 days',
    currency: 'USD',
    taxInclusive: false,
    calculations: null,
    isCalculating: false,
    error: null,
    viewMode: 'items', // 'items', 'preview', 'breakdown'
    history: [],
    currentInvoice: null
  });

  const [settings, setSettings] = useState({
    theme: 'blue',
    autoCalculate: true,
    saveToHistory: true,
    defaultTaxRate: 0,
    currency: 'USD',
    numbering: 'auto',
    terms: 'Payment due within 30 days',
    notes: 'Thank you for your business!'
  });

  const [presets, setPresets] = useState([
    {
      id: 1,
      name: 'Web Development',
      data: {
        items: [
          { id: 1, description: 'Website Design', quantity: 1, price: 2500, taxRate: 10 },
          { id: 2, description: 'Frontend Development', quantity: 1, price: 3500, taxRate: 10 },
          { id: 3, description: 'Backend Development', quantity: 1, price: 4500, taxRate: 10 }
        ],
        seller: {
          name: 'WebDev Solutions Inc.',
          email: 'billing@webdevsolutions.com',
          phone: '+1 (555) 123-4567',
          address: '123 Tech Street, San Francisco, CA 94105'
        }
      }
    },
    {
      id: 2,
      name: 'Consulting Services',
      data: {
        items: [
          { id: 1, description: 'Strategy Consultation', quantity: 10, price: 150, taxRate: 8 },
          { id: 2, description: 'Implementation Support', quantity: 5, price: 200, taxRate: 8 }
        ],
        seller: {
          name: 'Business Consultants LLC',
          email: 'invoices@businessconsultants.com',
          phone: '+1 (555) 234-5678',
          address: '456 Business Ave, New York, NY 10001'
        }
      }
    },
    {
      id: 3,
      name: 'Product Sales',
      data: {
        items: [
          { id: 1, description: 'Premium Widget', quantity: 2, price: 299, taxRate: 7.5 },
          { id: 2, description: 'Standard Widget', quantity: 5, price: 149, taxRate: 7.5 },
          { id: 3, description: 'Shipping & Handling', quantity: 1, price: 25, taxRate: 0 }
        ],
        seller: {
          name: 'Widgets Unlimited',
          email: 'sales@widgetsunlimited.com',
          phone: '+1 (555) 345-6789',
          address: '789 Commerce Blvd, Chicago, IL 60601'
        }
      }
    }
  ]);

  const [activeTab, setActiveTab] = useState('calculator');
  const invoiceNumberRef = useRef(null);

  // Initialize from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('invoiceCalculatorHistory');
    const savedSettings = localStorage.getItem('invoiceCalculatorSettings');
    const savedPresets = localStorage.getItem('invoiceCalculatorPresets');
    
    if (savedHistory) setState(prev => ({ ...prev, history: JSON.parse(savedHistory) }));
    if (savedSettings) setSettings(JSON.parse(savedSettings));
    if (savedPresets) setPresets(JSON.parse(savedPresets));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('invoiceCalculatorHistory', JSON.stringify(state.history));
    localStorage.setItem('invoiceCalculatorSettings', JSON.stringify(settings));
    localStorage.setItem('invoiceCalculatorPresets', JSON.stringify(presets));
  }, [state.history, settings, presets]);

  // Auto-calculate when items change
  useEffect(() => {
    if (settings.autoCalculate && state.items.length > 0) {
      calculateInvoice();
    }
  }, [
    state.items,
    state.taxInclusive,
    settings.autoCalculate
  ]);

  // Validate inputs
  const validateInputs = () => {
    const errors = [];

    if (!state.invoiceNumber.trim()) {
      errors.push('Invoice number is required');
    }

    if (!state.issueDate) {
      errors.push('Issue date is required');
    }

    if (!state.dueDate) {
      errors.push('Due date is required');
    }

    if (state.items.length === 0) {
      errors.push('At least one item is required');
    }

    for (let i = 0; i < state.items.length; i++) {
      const item = state.items[i];
      if (!item.description.trim()) {
        errors.push(`Item ${i + 1}: Description is required`);
      }
      if (item.quantity <= 0) {
        errors.push(`Item ${i + 1}: Quantity must be greater than 0`);
      }
      if (item.price < 0) {
        errors.push(`Item ${i + 1}: Price cannot be negative`);
      }
      if (item.taxRate < 0) {
        errors.push(`Item ${i + 1}: Tax rate cannot be negative`);
      }
    }

    if (!state.seller.name.trim()) {
      errors.push('Seller name is required');
    }

    if (!state.buyer.name.trim()) {
      errors.push('Buyer name is required');
    }

    if (errors.length > 0) {
      return { isValid: false, errors };
    }

    return { isValid: true, errors: [] };
  };

  // Calculate invoice totals
  const calculateInvoice = () => {
    const validation = validateInputs();
    if (!validation.isValid) {
      setState(prev => ({
        ...prev,
        error: validation.errors[0],
        calculations: null
      }));
      return;
    }

    setState(prev => ({ ...prev, isCalculating: true, error: null }));

    // Simulate calculation delay
    setTimeout(() => {
      try {
        let subtotal = 0;
        let totalTax = 0;
        let itemCalculations = [];

        // Calculate each item
        state.items.forEach(item => {
          const itemSubtotal = item.quantity * item.price;
          const itemTax = state.taxInclusive 
            ? itemSubtotal - (itemSubtotal / (1 + item.taxRate / 100))
            : itemSubtotal * (item.taxRate / 100);
          
          const itemTotal = state.taxInclusive 
            ? itemSubtotal
            : itemSubtotal + itemTax;

          subtotal += itemSubtotal;
          totalTax += itemTax;

          itemCalculations.push({
            ...item,
            subtotal: itemSubtotal,
            tax: itemTax,
            total: itemTotal
          });
        });

        const grandTotal = subtotal + totalTax;

        const calculations = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          invoiceNumber: state.invoiceNumber,
          issueDate: state.issueDate,
          dueDate: state.dueDate,
          items: itemCalculations,
          totals: {
            subtotal: subtotal,
            tax: totalTax,
            grandTotal: grandTotal
          },
          summary: {
            itemCount: state.items.length,
            taxableItems: state.items.filter(item => item.taxRate > 0).length,
            taxInclusive: state.taxInclusive
          }
        };

        setState(prev => ({
          ...prev,
          calculations: calculations,
          isCalculating: false,
          history: settings.saveToHistory ? [calculations, ...prev.history.slice(0, 49)] : prev.history
        }));
      } catch (error) {
        setState(prev => ({
          ...prev,
          error: 'Failed to calculate invoice',
          calculations: null,
          isCalculating: false
        }));
      }
    }, 300);
  };

  // Add new item
  const addItem = () => {
    const newItem = {
      id: Date.now(),
      description: '',
      quantity: 1,
      price: 0,
      taxRate: settings.defaultTaxRate
    };

    setState(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  };

  // Update item
  const updateItem = (id, field, value) => {
    setState(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  // Remove item
  const removeItem = (id) => {
    setState(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  // Update seller/buyer info
  const updateContact = (type, field, value) => {
    setState(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: value
      }
    }));
  };

  // Generate invoice number
  const generateInvoiceNumber = () => {
    const newNumber = `INV-${Date.now().toString().slice(-6)}`;
    setState(prev => ({ ...prev, invoiceNumber: newNumber }));
  };

  // Handle file upload (invoice data)
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = JSON.parse(e.target.result);
        if (content.items) {
          setState(prev => ({
            ...prev,
            ...content,
            items: content.items.map(item => ({
              ...item,
              id: item.id || Date.now() + Math.random()
            }))
          }));
        }
      } catch (error) {
        setState(prev => ({
          ...prev,
          error: 'Invalid file format'
        }));
      }
    };
    reader.readAsText(file);
  };

  // Download invoice as JSON
  const downloadInvoice = () => {
    if (!state.calculations) return;

    const invoiceData = {
      invoice: state.calculations,
      seller: state.seller,
      buyer: state.buyer,
      notes: state.notes,
      terms: state.terms,
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(invoiceData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${state.invoiceNumber}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download as PDF (placeholder)
  const downloadPDF = () => {
    if (!state.calculations) return;
    
    // In a real implementation, this would generate a PDF
    alert('PDF generation would be implemented here. For now, use JSON download.');
  };

  // Copy invoice to clipboard
  const copyToClipboard = () => {
    if (!state.calculations) return;

    const text = `Invoice ${state.invoiceNumber} | Total: ${formatCurrency(state.calculations.totals.grandTotal)} | Due: ${state.dueDate}`;
    navigator.clipboard.writeText(text).then(() => {
      // Show success feedback
      const button = document.querySelector('.copy-button');
      if (button) {
        const originalHTML = button.innerHTML;
        button.innerHTML = '<CheckCircle size={16} /> Copied!';
        setTimeout(() => {
          button.innerHTML = originalHTML;
        }, 2000);
      }
    });
  };

  // Clear invoice
  const clearInvoice = () => {
    setState(prev => ({
      ...prev,
      items: [{ id: Date.now(), description: '', quantity: 1, price: 0, taxRate: settings.defaultTaxRate }],
      calculations: null,
      error: null,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }));
  };

  // Clear history
  const clearHistory = () => {
    setState(prev => ({ ...prev, history: [] }));
  };

  // Load preset
  const loadPreset = (preset) => {
    setState(prev => ({
      ...prev,
      ...preset.data,
      items: preset.data.items.map(item => ({
        ...item,
        id: Date.now() + Math.random()
      }))
    }));
    setActiveTab('calculator');
  };

  // Save current as preset
  const saveAsPreset = () => {
    const name = prompt('Enter preset name:');
    if (!name || !state.items.length) return;

    const newPreset = {
      id: Date.now(),
      name,
      data: {
        items: state.items,
        seller: state.seller
      }
    };

    setPresets(prev => [newPreset, ...prev]);
  };

  // Remove preset
  const removePreset = (id) => {
    setPresets(prev => prev.filter(preset => preset.id !== id));
  };

  // Update settings
  const updateSettings = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  // Get theme colors
  const getThemeColors = () => {
    const themes = {
      blue: { primary: 'blue', bg: 'blue', text: 'blue' },
      green: { primary: 'green', bg: 'green', text: 'green' },
      purple: { primary: 'purple', bg: 'purple', text: 'purple' },
      orange: { primary: 'orange', bg: 'orange', text: 'orange' }
    };
    return themes[settings.theme] || themes.blue;
  };

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: state.currency
    }).format(value);
  };

  const theme = getThemeColors();
  const hasCalculations = state.calculations && !state.error;

  return (
    <div className="max-w-7xl mx-auto bg-white p-8 rounded-xl shadow-2xl">
      <div className="flex items-center gap-3 mb-8">
        <FileText className={`text-${theme.primary}-600`} size={32} />
        <h2 className="text-3xl font-bold text-gray-800">Invoice Calculator</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Navigation */}
          <div className="bg-white border-2 border-gray-200 rounded-xl">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800">Navigation</h3>
            </div>
            <div className="p-2">
              {[
                { id: 'calculator', name: 'Calculator', icon: Calculator },
                { id: 'history', name: 'History', icon: Clock },
                { id: 'presets', name: 'Presets', icon: Save },
                { id: 'settings', name: 'Settings', icon: Settings }
              ].map(item => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition flex items-center gap-2 ${
                      activeTab === item.id 
                        ? `bg-${theme.primary}-100 text-${theme.primary}-800` 
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <IconComponent size={16} />
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className={`bg-${theme.primary}-50 p-4 rounded-xl`}>
            <h3 className="font-semibold text-gray-800 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button
                onClick={calculateInvoice}
                disabled={state.items.length === 0 || state.isCalculating}
                className="w-full px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:opacity-50"
              >
                <Calculator size={16} />
                Calculate Invoice
              </button>
              <button
                onClick={downloadInvoice}
                disabled={!hasCalculations}
                className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
              >
                <Download size={16} />
                Download JSON
              </button>
              <button
                onClick={clearInvoice}
                className="w-full px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
              >
                <Trash2 size={16} />
                Clear Invoice
              </button>
            </div>
          </div>

          {/* View Mode Selector */}
          <div className="bg-white border-2 border-gray-200 rounded-xl">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800">View Mode</h3>
            </div>
            <div className="p-4">
              <div className="space-y-2">
                {[
                  { mode: 'items', icon: FileText, label: 'Items' },
                  { mode: 'preview', icon: Eye, label: 'Preview' },
                  { mode: 'breakdown', icon: PieChart, label: 'Breakdown' }
                ].map(view => {
                  const IconComponent = view.icon;
                  return (
                    <button
                      key={view.mode}
                      onClick={() => setState(prev => ({ ...prev, viewMode: view.mode }))}
                      className={`w-full px-3 py-2 rounded-lg transition flex items-center gap-2 ${
                        state.viewMode === view.mode 
                          ? `bg-${theme.primary}-100 text-${theme.primary}-800 border-2 border-${theme.primary}-300` 
                          : 'bg-gray-100 hover:bg-gray-200 border-2 border-transparent'
                      }`}
                    >
                      <IconComponent size={16} />
                      {view.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div className="bg-white border-2 border-gray-200 rounded-xl">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800">Import Invoice</h3>
            </div>
            <div className="p-4">
              <label className="w-full px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2 cursor-pointer text-center justify-center">
                <Upload size={16} />
                Import JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <div className="text-xs text-gray-500 mt-2 text-center">
                Supports JSON files
              </div>
            </div>
          </div>

          {/* Invoice Summary */}
          {hasCalculations && (
            <div className="bg-white border-2 border-gray-200 rounded-xl">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-800">Invoice Summary</h3>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Items:</span>
                  <span className="font-bold text-gray-800">
                    {state.calculations.summary.itemCount}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-bold text-gray-800">
                    {formatCurrency(state.calculations.totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Tax:</span>
                  <span className="font-bold text-gray-800">
                    {formatCurrency(state.calculations.totals.tax)}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t border-gray-200 pt-2">
                  <span className="text-gray-800 font-semibold">Total:</span>
                  <span className="font-bold text-green-600">
                    {formatCurrency(state.calculations.totals.grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* Calculator Tab */}
          {activeTab === 'calculator' && (
            <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
              {/* Invoice Header */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Invoice Number *
                  </label>
                  <div className="flex gap-2">
                    <input
                      ref={invoiceNumberRef}
                      type="text"
                      value={state.invoiceNumber}
                      onChange={(e) => setState(prev => ({ ...prev, invoiceNumber: e.target.value }))}
                      className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      placeholder="INV-0001"
                    />
                    <button
                      onClick={generateInvoiceNumber}
                      className="px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                    >
                      <Hash size={16} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Issue Date *
                  </label>
                  <input
                    type="date"
                    value={state.issueDate}
                    onChange={(e) => setState(prev => ({ ...prev, issueDate: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    value={state.dueDate}
                    onChange={(e) => setState(prev => ({ ...prev, dueDate: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Seller & Buyer Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Seller Information */}
                <div className="border-2 border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Building size={16} />
                    Seller Information
                  </h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={state.seller.name}
                      onChange={(e) => updateContact('seller', 'name', e.target.value)}
                      placeholder="Company Name"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="email"
                      value={state.seller.email}
                      onChange={(e) => updateContact('seller', 'email', e.target.value)}
                      placeholder="Email"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={state.seller.phone}
                      onChange={(e) => updateContact('seller', 'phone', e.target.value)}
                      placeholder="Phone"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                    />
                    <textarea
                      value={state.seller.address}
                      onChange={(e) => updateContact('seller', 'address', e.target.value)}
                      placeholder="Address"
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Buyer Information */}
                <div className="border-2 border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <User size={16} />
                    Buyer Information
                  </h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={state.buyer.name}
                      onChange={(e) => updateContact('buyer', 'name', e.target.value)}
                      placeholder="Client Name"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="email"
                      value={state.buyer.email}
                      onChange={(e) => updateContact('buyer', 'email', e.target.value)}
                      placeholder="Email"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={state.buyer.phone}
                      onChange={(e) => updateContact('buyer', 'phone', e.target.value)}
                      placeholder="Phone"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                    />
                    <textarea
                      value={state.buyer.address}
                      onChange={(e) => updateContact('buyer', 'address', e.target.value)}
                      placeholder="Address"
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-800">Invoice Items</h3>
                  <button
                    onClick={addItem}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Add Item
                  </button>
                </div>

                <div className="space-y-4">
                  {state.items.map((item, index) => (
                    <div key={item.id} className="border-2 border-gray-200 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                        <div className="md:col-span-5">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description
                          </label>
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                            placeholder="Item description"
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Quantity
                          </label>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value))}
                            min="0"
                            step="1"
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Price
                          </label>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                            <input
                              type="number"
                              value={item.price}
                              onChange={(e) => updateItem(item.id, 'price', parseFloat(e.target.value))}
                              min="0"
                              step="0.01"
                              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tax Rate (%)
                          </label>
                          <div className="relative">
                            <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                            <input
                              type="number"
                              value={item.taxRate}
                              onChange={(e) => updateItem(item.id, 'taxRate', parseFloat(e.target.value))}
                              min="0"
                              max="100"
                              step="0.1"
                              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="md:col-span-1">
                          <button
                            onClick={() => removeItem(item.id)}
                            className="w-full p-2 bg-red-600 text-white rounded hover:bg-red-700 transition flex items-center justify-center"
                            disabled={state.items.length === 1}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tax Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={state.taxInclusive}
                      onChange={(e) => setState(prev => ({ ...prev, taxInclusive: e.target.checked }))}
                      className="rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Prices include tax</span>
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Currency
                  </label>
                  <select
                    value={state.currency}
                    onChange={(e) => setState(prev => ({ ...prev, currency: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="JPY">JPY (¥)</option>
                    <option value="CAD">CAD (C$)</option>
                  </select>
                </div>
              </div>

              {/* Notes & Terms */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={state.notes}
                    onChange={(e) => setState(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Terms & Conditions
                  </label>
                  <textarea
                    value={state.terms}
                    onChange={(e) => setState(prev => ({ ...prev, terms: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none resize-none"
                  />
                </div>
              </div>

              {/* Error Display */}
              {state.error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={20} className="text-red-600" />
                    <span className="text-red-800 font-medium">{state.error}</span>
                  </div>
                </div>
              )}

              {/* Calculate Button */}
              <div className="flex justify-center">
                <button
                  onClick={calculateInvoice}
                  disabled={state.items.length === 0 || state.isCalculating}
                  className={`px-8 py-3 bg-${theme.primary}-600 text-white rounded-lg hover:bg-${theme.primary}-700 transition font-semibold flex items-center gap-2 disabled:opacity-50`}
                >
                  {state.isCalculating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Calculating...
                    </>
                  ) : (
                    <>
                      <Calculator size={20} />
                      Calculate Invoice
                    </>
                  )}
                </button>
              </div>

              {/* Results Display */}
              {hasCalculations && (
                <div className="mt-6 space-y-6">
                  {/* Results Header */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">Invoice Calculation Results</h3>
                        <p className="text-gray-600">
                          Calculated at {new Date(state.calculations.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={copyToClipboard}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 copy-button"
                        >
                          <Copy size={16} />
                          Copy Summary
                        </button>
                        <button
                          onClick={downloadInvoice}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                        >
                          <Download size={16} />
                          Download JSON
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Items View */}
                  {state.viewMode === 'items' && (
                    <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-800">Description</th>
                            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-800">Qty</th>
                            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-800">Price</th>
                            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-800">Tax</th>
                            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-800">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {state.calculations.items.map((item, index) => (
                            <tr key={item.id}>
                              <td className="px-4 py-3 text-sm text-gray-800">{item.description}</td>
                              <td className="px-4 py-3 text-sm text-gray-800 text-right">{item.quantity}</td>
                              <td className="px-4 py-3 text-sm text-gray-800 text-right">{formatCurrency(item.price)}</td>
                              <td className="px-4 py-3 text-sm text-gray-800 text-right">{formatCurrency(item.tax)}</td>
                              <td className="px-4 py-3 text-sm font-semibold text-gray-800 text-right">{formatCurrency(item.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-gray-50">
                          <tr>
                            <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-gray-800 text-right">Subtotal:</td>
                            <td className="px-4 py-3 text-sm font-semibold text-gray-800 text-right">{formatCurrency(state.calculations.totals.subtotal)}</td>
                          </tr>
                          <tr>
                            <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-gray-800 text-right">Tax:</td>
                            <td className="px-4 py-3 text-sm font-semibold text-gray-800 text-right">{formatCurrency(state.calculations.totals.tax)}</td>
                          </tr>
                          <tr>
                            <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-gray-800 text-right border-t">Grand Total:</td>
                            <td className="px-4 py-3 text-sm font-bold text-green-600 text-right border-t">{formatCurrency(state.calculations.totals.grandTotal)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}

                  {/* Preview View */}
                  {state.viewMode === 'preview' && (
                    <div className="border-2 border-gray-200 rounded-lg p-6 bg-white">
                      <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">INVOICE</h2>
                        <p className="text-gray-600">#{state.calculations.invoiceNumber}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-6 mb-6">
                        <div>
                          <h3 className="font-semibold text-gray-800 mb-2">From:</h3>
                          <p className="text-gray-600">{state.seller.name}</p>
                          <p className="text-gray-600">{state.seller.address}</p>
                          <p className="text-gray-600">{state.seller.email}</p>
                          <p className="text-gray-600">{state.seller.phone}</p>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800 mb-2">To:</h3>
                          <p className="text-gray-600">{state.buyer.name}</p>
                          <p className="text-gray-600">{state.buyer.address}</p>
                          <p className="text-gray-600">{state.buyer.email}</p>
                          <p className="text-gray-600">{state.buyer.phone}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6 mb-6">
                        <div>
                          <p><strong>Issue Date:</strong> {state.calculations.issueDate}</p>
                        </div>
                        <div>
                          <p><strong>Due Date:</strong> {state.calculations.dueDate}</p>
                        </div>
                      </div>

                      <div className="border-t border-b border-gray-200 py-4 mb-4">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-gray-800">Total Amount Due:</span>
                          <span className="text-2xl font-bold text-green-600">{formatCurrency(state.calculations.totals.grandTotal)}</span>
                        </div>
                      </div>

                      {state.notes && (
                        <div className="mb-4">
                          <p className="text-gray-600">{state.notes}</p>
                        </div>
                      )}

                      {state.terms && (
                        <div>
                          <p className="text-sm text-gray-500">{state.terms}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Breakdown View */}
                  {state.viewMode === 'breakdown' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 text-center">
                        <div className="text-sm text-gray-600 mb-1">Subtotal</div>
                        <div className="text-2xl font-bold text-gray-800">
                          {formatCurrency(state.calculations.totals.subtotal)}
                        </div>
                      </div>
                      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 text-center">
                        <div className="text-sm text-gray-600 mb-1">Total Tax</div>
                        <div className="text-2xl font-bold text-blue-600">
                          {formatCurrency(state.calculations.totals.tax)}
                        </div>
                      </div>
                      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 text-center">
                        <div className="text-sm text-gray-600 mb-1">Grand Total</div>
                        <div className="text-2xl font-bold text-green-600">
                          {formatCurrency(state.calculations.totals.grandTotal)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* No Results State */}
              {!hasCalculations && !state.error && !state.isCalculating && (
                <div className="text-center py-12 text-gray-500">
                  <FileText size={48} className="mx-auto mb-4 opacity-50" />
                  <div className="text-lg font-semibold mb-2">No Invoice Calculated</div>
                  <div>Add items and calculate to see invoice results</div>
                </div>
              )}
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-800">Invoice History</h3>
                <button
                  onClick={clearHistory}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
                >
                  <Trash2 size={16} />
                  Clear History
                </button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {state.history.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300 transition"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <div className="font-mono font-semibold text-gray-800">{invoice.invoiceNumber}</div>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">
                          {formatCurrency(invoice.totals.grandTotal)}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(invoice.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setState(prev => ({
                            ...prev,
                            invoiceNumber: invoice.invoiceNumber,
                            issueDate: invoice.issueDate,
                            dueDate: invoice.dueDate,
                            items: invoice.items,
                            calculations: invoice
                          }));
                          setActiveTab('calculator');
                        }}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Use Again
                      </button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-gray-600 mb-1">Items:</div>
                        <div className="font-semibold text-gray-800">
                          {invoice.summary.itemCount}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-600 mb-1">Subtotal:</div>
                        <div className="font-semibold text-gray-800">
                          {formatCurrency(invoice.totals.subtotal)}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-600 mb-1">Tax:</div>
                        <div className="font-semibold text-gray-800">
                          {formatCurrency(invoice.totals.tax)}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-600 mb-1">Total:</div>
                        <div className="font-semibold text-green-600">
                          {formatCurrency(invoice.totals.grandTotal)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {state.history.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Clock size={48} className="mx-auto mb-4 opacity-50" />
                    <div>No invoice history yet</div>
                    <div className="text-sm">Your invoice calculations will appear here</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Presets Tab */}
          {activeTab === 'presets' && (
            <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-800">Invoice Presets</h3>
                <button
                  onClick={saveAsPreset}
                  disabled={state.items.length === 0}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
                >
                  <Save size={16} />
                  Save Current as Preset
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    className="border-2 border-gray-200 rounded-lg p-4 hover:border-gray-300 transition"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-semibold text-gray-800">{preset.name}</h4>
                      <button
                        onClick={() => removePreset(preset.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="space-y-2 mb-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Items:</span>
                        <span className="font-semibold">{preset.data.items.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sample Item:</span>
                        <span className="font-semibold truncate ml-2">{preset.data.items[0]?.description}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => loadPreset(preset)}
                      className="w-full px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm"
                    >
                      Load Preset
                    </button>
                  </div>
                ))}
                
                {presets.length === 0 && (
                  <div className="col-span-3 text-center py-12 text-gray-500">
                    <Save size={48} className="mx-auto mb-4 opacity-50" />
                    <div>No presets saved yet</div>
                    <div className="text-sm">Save your frequent invoice templates as presets</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Settings className="text-gray-600" />
                Settings
              </h3>
              
              <div className="space-y-8">
                {/* Theme Selection */}
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">Theme Color</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {['blue', 'green', 'purple', 'orange'].map(color => (
                      <button
                        key={color}
                        onClick={() => updateSettings('theme', color)}
                        className={`p-4 rounded-lg border-2 transition ${
                          settings.theme === color 
                            ? `border-${color}-500 bg-${color}-100` 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-full bg-${color}-500 mx-auto`}></div>
                        <div className="text-sm mt-2 capitalize">{color}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Calculation Settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">Auto Calculate</h4>
                    <button
                      onClick={() => updateSettings('autoCalculate', !settings.autoCalculate)}
                      className={`w-full px-4 py-3 rounded-lg transition flex items-center gap-2 ${
                        settings.autoCalculate 
                          ? `bg-${theme.primary}-100 text-${theme.primary}-800 border-2 border-${theme.primary}-300` 
                          : 'bg-gray-100 hover:bg-gray-200 border-2 border-transparent'
                      }`}
                    >
                      <Zap size={16} />
                      Auto Calculate {settings.autoCalculate ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">Save to History</h4>
                    <button
                      onClick={() => updateSettings('saveToHistory', !settings.saveToHistory)}
                      className={`w-full px-4 py-3 rounded-lg transition flex items-center gap-2 ${
                        settings.saveToHistory 
                          ? `bg-${theme.primary}-100 text-${theme.primary}-800 border-2 border-${theme.primary}-300` 
                          : 'bg-gray-100 hover:bg-gray-200 border-2 border-transparent'
                      }`}
                    >
                      <Save size={16} />
                      Save History {settings.saveToHistory ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </div>

                {/* Default Settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">Default Tax Rate (%)</h4>
                    <input
                      type="number"
                      value={settings.defaultTaxRate}
                      onChange={(e) => updateSettings('defaultTaxRate', parseFloat(e.target.value))}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">Default Currency</h4>
                    <select
                      value={settings.currency}
                      onChange={(e) => updateSettings('currency', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                      <option value="CAD">CAD (C$)</option>
                    </select>
                  </div>
                </div>

                {/* Invoice Information */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="font-semibold text-gray-800 mb-4">About Invoice Calculation</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>
                      <strong>Invoice Calculation</strong> helps you create professional invoices with 
                      accurate tax calculations, itemized lists, and proper formatting.
                    </p>
                    <p>
                      <strong>Key Features:</strong> Support for multiple items, individual tax rates, 
                      tax-inclusive or tax-exclusive pricing, and professional invoice preview.
                    </p>
                    <p>
                      <strong>Common Uses:</strong> Freelance work, small business invoicing, 
                      service providers, product sales, and contract work.
                    </p>
                    <p>
                      <strong>Tax Calculation:</strong> Choose between tax-inclusive (prices include tax) 
                      or tax-exclusive (tax added to subtotal) based on your business requirements.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Features Section */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="text-center p-4">
          <FileText className="mx-auto text-blue-600 mb-2" size={32} />
          <div className="font-semibold text-gray-800">Professional Invoices</div>
          <div className="text-sm text-gray-600">Itemized with tax calculations</div>
        </div>
        <div className="text-center p-4">
          <Calculator className="mx-auto text-green-600 mb-2" size={32} />
          <div className="font-semibold text-gray-800">Auto Calculation</div>
          <div className="text-sm text-gray-600">Real-time totals & tax</div>
        </div>
        <div className="text-center p-4">
          <User className="mx-auto text-yellow-600 mb-2" size={32} />
          <div className="font-semibold text-gray-800">Contact Management</div>
          <div className="text-sm text-gray-600">Seller & buyer details</div>
        </div>
        <div className="text-center p-4">
          <Save className="mx-auto text-purple-600 mb-2" size={32} />
          <div className="font-semibold text-gray-800">Templates & History</div>
          <div className="text-sm text-gray-600">Presets & past invoices</div>
        </div>
      </div>

      {/* Usage Tips */}
      <div className="mt-8 p-6 bg-blue-50 rounded-lg">
        <h4 className="font-bold text-blue-900 mb-2">💡 Invoice Calculator Tips:</h4>
        <ul className="space-y-1 text-sm text-blue-800">
          <li>• Use <strong>different view modes</strong> to see item lists, professional preview, or financial breakdown</li>
          <li>• Enable <strong>auto-calculate</strong> for real-time updates as you modify items and quantities</li>
          <li>• Set <strong>individual tax rates</strong> for different items or services</li>
          <li>• Choose between <strong>tax-inclusive or tax-exclusive</strong> pricing based on your business model</li>
          <li>• Save <strong>frequent invoice templates</strong> as presets for different clients or project types</li>
          <li>• Perfect for <strong>freelancers, small businesses, and service providers</strong></li>
          <li>• Include <strong>professional details</strong> like terms, notes, and contact information</li>
        </ul>
      </div>
    </div>
  );
};

export default InvoiceCalculator;