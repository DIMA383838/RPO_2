import React, { useState } from 'react';
import { signIn, signUp } from '../api';

function Login({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      if (isLogin) {
        const response = await signIn(username, password);
        localStorage.setItem('token', response.data.token);
        onLogin();
      } else {
        await signUp(username, password, isAdmin);
        // После регистрации - сразу логиним
        const response = await signIn(username, password);
        localStorage.setItem('token', response.data.token);
        onLogin();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '50px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
      <h2>{isLogin ? 'Вход' : 'Регистрация'}</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Имя пользователя:</label>
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required 
            style={{ width: '100%', margin: '8px 0', padding: 8 }}
          />
        </div>
        <div>
          <label>Пароль:</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={{ width: '100%', margin: '8px 0', padding: 8 }}
          />
        </div>
        {!isLogin && (
          <div>
            <label>
              <input type="checkbox" checked={isAdmin} onChange={(e) => setIsAdmin(e.target.checked)} />
              Администратор
            </label>
          </div>
        )}
        <button type="submit" style={{ marginTop: 16, padding: '8px 16px' }}>
          {isLogin ? 'Войти' : 'Зарегистрироваться'}
        </button>
        <button type="button" onClick={() => setIsLogin(!isLogin)} style={{ marginLeft: 8 }}>
          {isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
        </button>
      </form>
    </div>
  );
}

export default Login;