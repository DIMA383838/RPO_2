import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import { getCards, getKeys, getTerminals, createCard, createKey, createTerminal, authorizeTransaction, createTransaction } from './api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cards, setCards] = useState([]);
  const [keys, setKeys] = useState([]);
  const [terminals, setTerminals] = useState([]);
  const [activeTab, setActiveTab] = useState('cards');

  // Формы для создания
  const [newCard, setNewCard] = useState({ number: '', balance: '', keyValue: '' });
  const [newKey, setNewKey] = useState({ value: '', type: 'A', description: '' });
  const [newTerminal, setNewTerminal] = useState({ serialNumber: '', address: '', name: '' });
  
  // Транзакция
  const [transaction, setTransaction] = useState({ cardNumber: '', price: '', terminalSerialNumber: '' });
  const [authResult, setAuthResult] = useState(null);

  const loadData = async () => {
    try {
      const [cardsRes, keysRes, terminalsRes] = await Promise.all([
        getCards(), getKeys(), getTerminals()
      ]);
      setCards(cardsRes.data.cards || []);
      setKeys(keysRes.data.keys || []);
      setTerminals(terminalsRes.data.terminals || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const handleCreateCard = async (e) => {
    e.preventDefault();
    try {
      await createCard(newCard.number, parseFloat(newCard.balance), newCard.keyValue);
      loadData();
      setNewCard({ number: '', balance: '', keyValue: '' });
    } catch (err) {
      alert('Ошибка: ' + err.response?.data?.message);
    }
  };

  const handleCreateKey = async (e) => {
    e.preventDefault();
    try {
      await createKey(newKey.value, newKey.type, newKey.description);
      loadData();
      setNewKey({ value: '', type: 'A', description: '' });
    } catch (err) {
      alert('Ошибка: ' + err.response?.data?.message);
    }
  };

  const handleCreateTerminal = async (e) => {
    e.preventDefault();
    try {
      await createTerminal(newTerminal.serialNumber, newTerminal.address, newTerminal.name);
      loadData();
      setNewTerminal({ serialNumber: '', address: '', name: '' });
    } catch (err) {
      alert('Ошибка: ' + err.response?.data?.message);
    }
  };

  const handleAuthTransaction = async (e) => {
    e.preventDefault();
    try {
      const response = await authorizeTransaction(
        transaction.cardNumber, 
        parseFloat(transaction.price), 
        transaction.terminalSerialNumber
      );
      setAuthResult(response.data);
      
      // Если авторизована - создаём транзакцию
      if (response.data.authorized) {
        await createTransaction(
          transaction.cardNumber,
          parseFloat(transaction.price),
          transaction.terminalSerialNumber,
          'completed'
        );
        alert('Транзакция успешно создана!');
        loadData(); // обновим баланс карты
      }
    } catch (err) {
      alert('Ошибка: ' + err.response?.data?.message);
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Mifare API Управление</h1>
      <div style={{ marginBottom: 20 }}>
        <button onClick={() => setActiveTab('cards')}>Карты</button>
        <button onClick={() => setActiveTab('keys')}>Ключи</button>
        <button onClick={() => setActiveTab('terminals')}>Терминалы</button>
        <button onClick={() => setActiveTab('transaction')}>Транзакция</button>
        <button onClick={() => { localStorage.removeItem('token'); setIsAuthenticated(false); }}>Выйти</button>
      </div>

      {/* Карты */}
      {activeTab === 'cards' && (
        <div>
          <h2>Создать карту</h2>
          <form onSubmit={handleCreateCard}>
            <input placeholder="Номер карты" value={newCard.number} onChange={(e) => setNewCard({...newCard, number: e.target.value})} />
            <input placeholder="Баланс" type="number" value={newCard.balance} onChange={(e) => setNewCard({...newCard, balance: e.target.value})} />
            <select value={newCard.keyValue} onChange={(e) => setNewCard({...newCard, keyValue: e.target.value})}>
              <option value="">Выберите ключ</option>
              {keys.map(key => <option key={key.id} value={key.value}>{key.value} ({key.type})</option>)}
            </select>
            <button type="submit">Создать</button>
          </form>

          <h2>Список карт</h2>
          <table border="1" cellPadding="8">
            <thead>
              <tr><th>ID</th><th>Номер</th><th>Баланс</th><th>Заблокирована</th><th>Владелец</th><th>Ключ</th></tr>
            </thead>
            <tbody>
              {cards.map(card => (
                <tr key={card.id}>
                  <td>{card.id}</td><td>{card.number}</td><td>{card.balance}</td>
                  <td>{card.is_blocked ? 'Да' : 'Нет'}</td><td>{card.owner_name}</td><td>{card.key_value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Ключи */}
      {activeTab === 'keys' && (
        <div>
          <h2>Создать ключ</h2>
          <form onSubmit={handleCreateKey}>
            <input placeholder="Значение (12 символов)" maxLength="12" value={newKey.value} onChange={(e) => setNewKey({...newKey, value: e.target.value})} />
            <select value={newKey.type} onChange={(e) => setNewKey({...newKey, type: e.target.value})}>
              <option value="A">Тип A</option>
              <option value="B">Тип B</option>
            </select>
            <input placeholder="Описание" value={newKey.description} onChange={(e) => setNewKey({...newKey, description: e.target.value})} />
            <button type="submit">Создать</button>
          </form>

          <h2>Список ключей</h2>
          <table border="1" cellPadding="8">
            <thead><tr><th>ID</th><th>Значение</th><th>Тип</th><th>Описание</th></tr></thead>
            <tbody>
              {keys.map(key => (
                <tr key={key.id}><td>{key.id}</td><td>{key.value}</td><td>{key.type}</td><td>{key.description}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Терминалы */}
      {activeTab === 'terminals' && (
        <div>
          <h2>Создать терминал</h2>
          <form onSubmit={handleCreateTerminal}>
            <input placeholder="Серийный номер" value={newTerminal.serialNumber} onChange={(e) => setNewTerminal({...newTerminal, serialNumber: e.target.value})} />
            <input placeholder="Адрес" value={newTerminal.address} onChange={(e) => setNewTerminal({...newTerminal, address: e.target.value})} />
            <input placeholder="Название" value={newTerminal.name} onChange={(e) => setNewTerminal({...newTerminal, name: e.target.value})} />
            <button type="submit">Создать</button>
          </form>

          <h2>Список терминалов</h2>
          <table border="1" cellPadding="8">
            <thead><tr><th>ID</th><th>Серийный номер</th><th>Адрес</th><th>Название</th></tr></thead>
            <tbody>
              {terminals.map(terminal => (
                <tr key={terminal.id}><td>{terminal.id}</td><td>{terminal.serial_number}</td><td>{terminal.address}</td><td>{terminal.name}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Транзакции */}
      {activeTab === 'transaction' && (
        <div>
          <h2>Проверка и создание транзакции</h2>
          <form onSubmit={handleAuthTransaction}>
            <input placeholder="Номер карты" value={transaction.cardNumber} onChange={(e) => setTransaction({...transaction, cardNumber: e.target.value})} />
            <input placeholder="Сумма" type="number" value={transaction.price} onChange={(e) => setTransaction({...transaction, price: e.target.value})} />
            <input placeholder="Серийный номер терминала" value={transaction.terminalSerialNumber} onChange={(e) => setTransaction({...transaction, terminalSerialNumber: e.target.value})} />
            <button type="submit">Проверить и списать</button>
          </form>
          
          {authResult && (
            <div style={{ marginTop: 20, padding: 10, background: authResult.authorized ? '#d4edda' : '#f8d7da', borderRadius: 5 }}>
              <strong>Результат авторизации:</strong> {authResult.authorized ? '✅ Разрешена' : '❌ Запрещена'}
              <div>{authResult.message}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;