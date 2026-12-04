import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [full_name, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { user } = await register(full_name, email, password);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas-light">
      <div className="w-full max-w-md px-6">
        <h1 className="mb-6 font-display text-2xl font-light text-ink">Create Account</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-mute-light mb-1">Full Name</label>
            <input
              type="text"
              required
              value={full_name}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2 rounded-md border border-hairline-light bg-canvas-light text-ink focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-mute-light mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 rounded-md border border-hairline-light bg-canvas-light text-ink focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-mute-light mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-md border border-hairline-light bg-canvas-light text-ink focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
          {error && <p className="text-sm text-warning">{error}</p>}
          <button
            type="submit"
            className="w-full py-2 rounded-full bg-primary text-white font-medium hover:bg-primary-pressed transition-colors"
          >
            Create Account
          </button>
        </form>
        <p className="mt-6 text-sm text-mute-light text-center">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
