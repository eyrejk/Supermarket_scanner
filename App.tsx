
import React, { useState, useMemo, useEffect } from 'react';
import Layout from './components/Layout';
import Scanner from './components/Scanner';
import ItemList from './components/ItemList';
import ManualEntryForm from './components/ManualEntryForm';
import { ShoppingItem, AppView, Currency } from './types';

const App: React.FC = () => {
  const [items, setItems] = useState<ShoppingItem[]>(() => {
    const saved = localStorage.getItem('smart_price_cart');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('smart_price_currency') as Currency;
    return (['GBP', 'EUR', 'USD'].includes(saved)) ? saved : 'GBP';
  });

  const [view, setView] = useState<AppView>('scanner');

  useEffect(() => {
    localStorage.setItem('smart_price_cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('smart_price_currency', currency);
  }, [currency]);

  const total = useMemo(() => {
    return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [items]);

  const handleAddItem = (newItem: Partial<ShoppingItem>) => {
    setItems(prev => {
      const existingIdx = prev.findIndex(i => i.name.toLowerCase() === (newItem.name || '').toLowerCase());
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + (newItem.quantity || 1)
        };
        return updated;
      }
      return [
        {
          id: crypto.randomUUID(),
          name: newItem.name || 'Unknown Item',
          price: newItem.price || 0,
          quantity: newItem.quantity || 1,
          scannedAt: Date.now(),
        },
        ...prev,
      ];
    });
    
    if (view === 'scanner') {
        setView('cart');
    }
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleRemoveItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const renderView = () => {
    switch (view) {
      case 'scanner':
        return <Scanner onItemScanned={handleAddItem} />;
      case 'cart':
        return (
          <ItemList 
            items={items} 
            onUpdateQuantity={handleUpdateQuantity} 
            onRemove={handleRemoveItem} 
            currency={currency}
          />
        );
      case 'manual':
        return <ManualEntryForm onAdd={handleAddItem} currency={currency} />;
      default:
        return null;
    }
  };

  return (
    <Layout 
      activeView={view} 
      onViewChange={setView} 
      total={total} 
      currency={currency} 
      onCurrencyChange={setCurrency}
    >
      {renderView()}
    </Layout>
  );
};

export default App;
