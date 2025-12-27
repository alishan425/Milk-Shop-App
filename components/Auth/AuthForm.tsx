// import { useState } from 'react';
// import { useRouter } from 'next/router';
// import Link from 'next/link';

// interface AuthFormProps {
//   isLogin: boolean;
//   onClose: () => void;
//   onSwitchType?: () => void;
// }

// export default function AuthForm({ isLogin, onClose, onSwitchType }: AuthFormProps) {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [role, setRole] = useState<'ADMIN' | 'USER'>('USER');
//   const [name, setName] = useState('');
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);
//   const router = useRouter();

// // const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
// //   e.preventDefault();
// //   setLoading(true);
// //   setError('');

// //   try {
// //     const url = isLogin ? '/api/auth/login' : '/api/auth/signup';
    
// //     // FIX: Convert username to email for Firebase
// //     const email = username.includes('@') ? username : `${username}@m-milk-shop.com`;
    
// //     const body = isLogin 
// //       ? { username: email, password }  // Send as email
// //       : { username: email, password, name, role }; // Also for signup

// //     const response = await fetch(url, {
// //       method: 'POST',
// //       headers: { 'Content-Type': 'application/json' },
// //       body: JSON.stringify(body),
// //     });

// //     const data = await response.json();
    
// //     // FIX: Check for data.success instead of response.ok
// //     if (!data.success) {
// //       throw new Error(data.message || 'Something went wrong');
// //     }

// //     if (isLogin) {
// //       // FIX: Store token if using Firebase Auth
// //       if (data.token) {
// //         localStorage.setItem('token', data.token);
// //       }
// //       localStorage.setItem('user', JSON.stringify(data.user));
      
// //       router.push(data.user.role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard');
// //       onClose?.();
// //     } else {
// //       setError('✅ User created successfully! Please login.');
// //       setUsername('');
// //       setPassword('');
// //       setName('');
// //       setRole('USER');
// //       setTimeout(() => onSwitchType?.(), 2000);
// //     }
// //   } catch (err) {
// //     setError(err instanceof Error ? err.message : 'An unknown error occurred');
// //   } finally {
// //     setLoading(false);
// //   }
// // };


// const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//   e.preventDefault();
//   setLoading(true);
//   setError('');

//   try {
//     const url = isLogin ? '/api/auth/login' : '/api/auth/signup';
    
//     // Convert username to email for Firebase
//     const email = username.includes('@') ? username : `${username}@m-milk-shop.com`;
    
//     const body = isLogin 
//       ? { username: email, password }  // Send as email
//       : { username: email, password, name, role }; // Also for signup

//     const response = await fetch(url, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(body),
//     });

//     const data = await response.json();
    
//     // Check for data.success instead of response.ok
//     if (!data.success) {
//       throw new Error(data.message || 'Something went wrong');
//     }

//     if (isLogin) {
//       // Store token if using Firebase Auth
//       if (data.token) {
//         localStorage.setItem('token', data.token);
//       }
//       localStorage.setItem('user', JSON.stringify(data.user));
      
//       // ✅ DEBUG: Add console logs to see what's happening
//       console.log('🔍 LOGIN RESPONSE:', data);
//       console.log('👤 User role:', data.user.role);
//       console.log('🔤 Role type:', typeof data.user.role);
//       console.log('📊 Is role ADMIN?', data.user.role === 'ADMIN');
//       console.log('📊 Is role admin?', data.user.role === 'admin');
//       console.log('📊 Is role Admin?', data.user.role === 'Admin');
      
//       // ✅ FIXED: Better role check (case-insensitive)
//       const userRole = data.user.role?.toString().toUpperCase() || 'USER';
//       console.log('🎯 Normalized role:', userRole);
      
//       if (userRole === 'ADMIN') {
//         console.log('🔄 Redirecting to ADMIN dashboard');
//         router.push('/admin/dashboard');
//       } else {
//         console.log('🔄 Redirecting to USER dashboard');
//         router.push('/user/dashboard');
//       }
      
//       onClose?.();
//     } else {
//       setError('✅ User created successfully! Please login.');
//       setUsername('');
//       setPassword('');
//       setName('');
//       setRole('USER');
//       setTimeout(() => onSwitchType?.(), 2000);
//     }
//   } catch (err) {
//     setError(err instanceof Error ? err.message : 'An unknown error occurred');
//   } finally {
//     setLoading(false);
//   }
// };
//   return (
//     <div className="auth-form-container">
//       <div className="auth-form">
//         <h2>{isLogin ? 'Login' : 'Sign Up'}</h2>
//         {error && <div className={`error-message ${error.includes('✅') ? 'success' : ''}`}>{error}</div>}

//         <form onSubmit={handleSubmit} autoComplete="off">
//           {!isLogin && (
//             <>
//               <div className="form-group">
//                 <label>Full Name</label>
//                 <input
//                   type="text"
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   required
//                   minLength={3}
//                 />
//               </div>

//               <div className="form-group">
//                 <label>Select Role</label>
//                 <div className="role-toggle">
//                   <label className={role === 'USER' ? 'active' : ''}>
//                     <input
//                       type="radio"
//                       name="role"
//                       value="USER"
//                       checked={role === 'USER'}
//                       onChange={() => setRole('USER')}
//                     />
//                     User
//                   </label>
//                   <label className={role === 'ADMIN' ? 'active' : ''}>
//                     <input
//                       type="radio"
//                       name="role"
//                       value="ADMIN"
//                       checked={role === 'ADMIN'}
//                       onChange={() => setRole('ADMIN')}
//                     />
//                     Admin
//                   </label>
//                 </div>
//               </div>
//             </>
//           )}

//           <div className="form-group">
//             <label>Username</label>
//             <input
//               autoComplete="off"
//               type="text"
//               value={username}
//               onChange={(e) => setUsername(e.target.value)}
//               required
//               minLength={3}
//               pattern="[a-zA-Z0-9_]+"
//               title="Only letters, numbers, and underscores allowed"
//             />
//           </div>

//           <div className="form-group">
//             <label>Password</label>
//             <input
//               autoComplete="off"
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//               minLength={5}
//             />
//             {!isLogin && <small>Minimum 5 characters</small>}
//           </div>

//           <button type="submit" disabled={loading} className="submit-button">
//             {loading ? 'Processing...' : isLogin ? 'Login' : 'Sign Up'}
//           </button>
//         </form>

//         <div className="auth-switch">
//           {isLogin ? (
//             <p>
//               Don't have an account?{' '}
//               <button type="button" className="switch-button" onClick={onSwitchType}>
//                 Sign up
//               </button>
//             </p>
//           ) : (
//             <p>
//               Already have an account?{' '}
//               <button type="button" className="switch-button" onClick={onSwitchType}>
//                 Login
//               </button>
//             </p>
//           )}
//         </div>
//       </div>

//       <style jsx>{`
//         .auth-form-container {
//           display: flex;
//           justify-content: center;
//           align-items: flex-start;
//           padding: 1rem;
//           background-color: #f5f7fa;
//           min-height: auto;
//         }
        
//         .auth-form {
//           width: 100%;
//           max-width: 420px;
//           padding: 1.5rem;
//           background: white;
//           border-radius: 12px;
//           box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
//           margin: 1rem 0;
//         }
        
//         h2 {
//           color: #2d3748;
//           font-size: 1.4rem;
//           margin-bottom: 1.2rem;
//           text-align: center;
//         }
        
//         .form-group {
//           margin-bottom: 1rem;
//         }
        
//         label {
//           display: block;
//           margin-bottom: 0.4rem;
//           font-weight: 500;
//           color: #4a5568;
//           font-size: 0.9rem;
//         }
        
//         input {
//           width: 100%;
//           padding: 0.65rem;
//           border: 1px solid #e2e8f0;
//           border-radius: 6px;
//           font-size: 0.95rem;
//           color: #1a202c;
//           background-color: #f8fafc;
//           transition: border-color 0.2s;
//         }
        
//         input:focus {
//           outline: none;
//           border-color: #3182ce;
//           box-shadow: 0 0 0 2px rgba(49, 130, 206, 0.2);
//         }
        
//         .submit-button {
//           width: 100%;
//           padding: 0.7rem;
//           background: #3182ce;
//           color: white;
//           border: none;
//           border-radius: 6px;
//           font-size: 0.95rem;
//           font-weight: 500;
//           cursor: pointer;
//           transition: background-color 0.2s;
//           margin-top: 0.5rem;
//         }
        
//         .submit-button:hover {
//           background: #2c5282;
//         }
        
//         .submit-button:disabled {
//           background: #a0aec0;
//           cursor: not-allowed;
//         }
        
//         .error-message {
//           padding: 0.7rem;
//           margin-bottom: 1rem;
//           border-radius: 6px;
//           font-size: 0.85rem;
//         }
        
//         .error-message:not(.success) {
//           background-color: #fff5f5;
//           color: #e53e3e;
//           border: 1px solid #fed7d7;
//         }
        
//         .error-message.success {
//           background-color: #f0fff4;
//           color: #38a169;
//           border: 1px solid #c6f6d5;
//         }
        
//         .auth-switch {
//           margin-top: 1.2rem;
//           text-align: center;
//           font-size: 0.85rem;
//           color: #4a5568;
//         }
        
//         .switch-button {
//           background: none;
//           border: none;
//           color: #3182ce;
//           font-weight: 500;
//           cursor: pointer;
//           padding: 0;
//           font-size: inherit;
//           text-decoration: underline;
//         }
        
//         .switch-button:hover {
//           color: #2c5282;
//         }
        
//         small {
//           display: block;
//           color: #718096;
//           font-size: 0.75rem;
//           margin-top: 0.2rem;
//         }
        
//         .role-toggle {
//           display: flex;
//           gap: 0.8rem;
//           margin-top: 0.4rem;
//         }
        
//         .role-toggle label {
//           display: flex;
//           align-items: center;
//           gap: 0.4rem;
//           padding: 0.4rem 0.8rem;
//           border-radius: 6px;
//           background: #edf2f7;
//           cursor: pointer;
//           transition: all 0.2s;
//           font-size: 0.85rem;
//         }
        
//         .role-toggle label.active {
//           background: #bee3f8;
//           color: #2b6cb0;
//           font-weight: 600;
//         }
        
//         .role-toggle input {
//           width: auto;
//           margin: 0;
//         }
        
//         @media (max-width: 480px) {
//           .auth-form {
//             padding: 1.2rem;
//           }
          
//           h2 {
//             font-size: 1.25rem;
//             margin-bottom: 1rem;
//           }
          
//           .form-group {
//             margin-bottom: 0.8rem;
//           }
          
//           input {
//             padding: 0.6rem;
//           }
          
//           .submit-button {
//             padding: 0.6rem;
//           }
          
//           .role-toggle {
//             flex-direction: column;
//             gap: 0.4rem;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }






import { useState } from 'react';
import { useRouter } from 'next/router';

interface AuthFormProps {
  isLogin: boolean;
  onClose: () => void;
  onSwitchType?: () => void;
}

export default function AuthForm({ isLogin, onClose, onSwitchType }: AuthFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const url = '/api/auth/login';
      
      // Convert username to email for Firebase
      const email = username.includes('@') ? username : `${username}@m-milk-shop.com`;
      
      const body = { username: email, password };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      
      // Check for data.success instead of response.ok
      if (!data.success) {
        throw new Error(data.message || 'Something went wrong');
      }

      // Store token if using Firebase Auth
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // DEBUG: Add console logs to see what's happening
      console.log('🔍 LOGIN RESPONSE:', data);
      console.log('👤 User role:', data.user.role);
      console.log('🔤 Role type:', typeof data.user.role);
      console.log('📊 Is role ADMIN?', data.user.role === 'ADMIN');
      
      // Better role check (case-insensitive)
      const userRole = data.user.role?.toString().toUpperCase() || 'USER';
      console.log('🎯 Normalized role:', userRole);
      
      if (userRole === 'ADMIN') {
        console.log('🔄 Redirecting to ADMIN dashboard');
        router.push('/admin/dashboard');
      } else {
        console.log('🔄 Redirecting to USER dashboard');
        router.push('/user/dashboard');
      }
      
      onClose?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form-container">
      <div className="auth-form">
        <h2>Login</h2>
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label>Username</label>
            <input
              autoComplete="off"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              pattern="[a-zA-Z0-9_]+"
              title="Only letters, numbers, and underscores allowed"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              autoComplete="off"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={5}
            />
          </div>

          <button type="submit" disabled={loading} className="submit-button">
            {loading ? 'Processing...' : 'Login'}
          </button>
        </form>
      </div>

      <style jsx>{`
        .auth-form-container {
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 1rem;
          background-color: #f5f7fa;
          min-height: auto;
        }
        
        .auth-form {
          width: 100%;
          max-width: 420px;
          padding: 1.5rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          margin: 1rem 0;
        }
        
        h2 {
          color: #2d3748;
          font-size: 1.4rem;
          margin-bottom: 1.2rem;
          text-align: center;
        }
        
        .form-group {
          margin-bottom: 1rem;
        }
        
        label {
          display: block;
          margin-bottom: 0.4rem;
          font-weight: 500;
          color: #4a5568;
          font-size: 0.9rem;
        }
        
        input {
          width: 100%;
          padding: 0.65rem;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          font-size: 0.95rem;
          color: #1a202c;
          background-color: #f8fafc;
          transition: border-color 0.2s;
        }
        
        input:focus {
          outline: none;
          border-color: #3182ce;
          box-shadow: 0 0 0 2px rgba(49, 130, 206, 0.2);
        }
        
        .submit-button {
          width: 100%;
          padding: 0.7rem;
          background: #3182ce;
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 0.95rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
          margin-top: 0.5rem;
        }
        
        .submit-button:hover {
          background: #2c5282;
        }
        
        .submit-button:disabled {
          background: #a0aec0;
          cursor: not-allowed;
        }
        
        .error-message {
          padding: 0.7rem;
          margin-bottom: 1rem;
          border-radius: 6px;
          font-size: 0.85rem;
          background-color: #fff5f5;
          color: #e53e3e;
          border: 1px solid #fed7d7;
        }
        
        @media (max-width: 480px) {
          .auth-form {
            padding: 1.2rem;
          }
          
          h2 {
            font-size: 1.25rem;
            margin-bottom: 1rem;
          }
          
          .form-group {
            margin-bottom: 0.8rem;
          }
          
          input {
            padding: 0.6rem;
          }
          
          .submit-button {
            padding: 0.6rem;
          }
        }
      `}</style>
    </div>
  );
}