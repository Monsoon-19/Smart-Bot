import RegisterForm from '../components/auth/RegisterForm';

const RegisterPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-50 to-primary-50 dark:from-dark-950 dark:to-dark-900 p-4">
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-primary-500 to-violet-600 rounded-2xl mb-4 shadow-xl shadow-primary-500/25">
          <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </div>
        <h1 className="text-3xl font-bold text-dark-900 dark:text-dark-100">Create account</h1>
        <p className="text-dark-500 mt-1">Start chatting with AI today</p>
      </div>
      <div className="card p-8">
        <RegisterForm />
      </div>
    </div>
  </div>
);

export default RegisterPage;
