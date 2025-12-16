import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import DashboardLayout from './layouts/DashboardLayout';
import StatsCard from './components/dashboard/StatsCard';
import { ShimmerCard } from './components/common/Shimmer';
import StudentList from './features/students/StudentList';
import StudentForm from './features/students/StudentForm';
import ExpenseList from './features/expenses/ExpenseList';
import ExpenseForm from './features/expenses/ExpenseForm';
import ExamList from './features/exams/ExamList';
import ExamForm from './features/exams/ExamForm';
import UnpaidList from './features/payments/UnpaidList';
import SecretaryList from './features/secretaries/SecretaryList';
import SecretaryForm from './features/secretaries/SecretaryForm';
import PackageList from './features/packages/PackageList';
import PackageForm from './features/packages/PackageForm';
import Reports from './features/reports/Reports';
import Settings from './features/settings/Settings';
import CourseList from './features/courses/CourseList';
import { useStats } from './hooks/useStats';
import { useToast } from './contexts/ToastContext';
import { useAuth } from './contexts/AuthContext';
import LoginPage from './pages/Auth/LoginPage';
import styles from './layouts/DashboardLayout.module.css';
import './index.css';

export default function App() {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showExamForm, setShowExamForm] = useState(false);
  const [showSecretaryForm, setShowSecretaryForm] = useState(false);
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const stats = useStats();
  const { showToast } = useToast();
  const { user, loading } = useAuth();

  const handleFormSuccess = () => {
    setRefreshKey(prev => prev + 1);
    showToast('Opération réussie !', 'success');
  };

  const getPageTitle = () => {
    const titles: Record<string, string> = {
      dashboard: 'Tableau de bord',
      students: 'Gestion des Élèves',
      exams: 'Gestion des Examens',
      expenses: 'Gestion des Dépenses',
      payments: 'Suivi des Impayés',
      secretaries: 'Gestion des Secrétaires',
      packages: 'Gestion des Tarifs',
      reports: 'Rapports & Statistiques',
      settings: 'Paramètres',
      courses: 'Supports de Cours',
    };
    return titles[activeNav] || 'Prestige Auto École';
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  const renderContent = () => {
    switch (activeNav) {
      case 'dashboard':
        return (
          <>
            <div className={styles.statsGrid}>
              {stats.loading ? (
                <>
                  <ShimmerCard />
                  <ShimmerCard />
                  <ShimmerCard />
                  <ShimmerCard />
                  <ShimmerCard />
                  <ShimmerCard />
                </>
              ) : (
                <>
                  <StatsCard
                    title="Total Élèves Inscrits"
                    value={stats.totalStudents}
                    subtitle="Tous les élèves actifs"
                    icon="👥"
                    color="blue"
                  />

                  <StatsCard
                    title="Examens Programmés"
                    value={stats.totalExams}
                    subtitle="Ce mois-ci"
                    icon="📝"
                    color="purple"
                  />

                  <StatsCard
                    title="Revenus du Mois"
                    value={formatAmount(stats.monthlyRevenue)}
                    subtitle="Paiements reçus"
                    icon="💰"
                    color="green"
                  />

                  <StatsCard
                    title="Impayés"
                    value={stats.unpaidCount}
                    subtitle="Élèves avec solde restant"
                    icon="⚠️"
                    color="red"
                  />

                  <StatsCard
                    title="Dépenses du Mois"
                    value={formatAmount(stats.monthlyExpenses)}
                    subtitle="Toutes catégories"
                    icon="📊"
                    color="yellow"
                  />

                  <StatsCard
                    title="Taux de Réussite"
                    value={`${stats.successRate}%`}
                    subtitle="Examens réussis"
                    icon="🎯"
                    color="green"
                  />
                </>
              )}
            </div>

            <div style={{
              background: 'var(--color-bg-card)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--spacing-xl)',
              border: '1px solid var(--color-border)'
            }}>
              <h2 style={{ marginBottom: 'var(--spacing-lg)', fontSize: '1.25rem', fontWeight: 700 }}>
                🚀 Bienvenue sur Prestige Auto École
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)' }}>
                Système de gestion complet avec toutes les fonctionnalités :
              </p>
              <ul style={{ color: 'var(--color-text-secondary)', paddingLeft: 'var(--spacing-xl)' }}>
                <li>✅ Inscription et gestion des élèves</li>
                <li>✅ Enregistrement des dépenses</li>
                <li>✅ Programmation des examens</li>
                <li>✅ Suivi des paiements et impayés</li>
                <li>✅ Gestion des secrétaires (Super Admin)</li>
                <li>✅ Rapports et statistiques</li>
                <li>✅ Mode clair/sombre</li>
              </ul>
            </div>
          </>
        );

      case 'students':
        return (
          <>
            <StudentList
              key={refreshKey}
              onAddStudent={() => setShowStudentForm(true)}
            />
            {showStudentForm && (
              <StudentForm
                onClose={() => setShowStudentForm(false)}
                onSuccess={handleFormSuccess}
              />
            )}
          </>
        );

      case 'exams':
        return (
          <>
            <ExamList
              key={refreshKey}
              onAddExam={() => setShowExamForm(true)}
            />
            {showExamForm && (
              <ExamForm
                onClose={() => setShowExamForm(false)}
                onSuccess={handleFormSuccess}
              />
            )}
          </>
        );

      case 'expenses':
        return (
          <>
            <ExpenseList
              key={refreshKey}
              onAddExpense={() => setShowExpenseForm(true)}
            />
            {showExpenseForm && (
              <ExpenseForm
                onClose={() => setShowExpenseForm(false)}
                onSuccess={handleFormSuccess}
              />
            )}
          </>
        );

      case 'payments':
        return <UnpaidList key={refreshKey} />;

      case 'secretaries':
        return (
          <>
            <SecretaryList onAddSecretary={() => setShowSecretaryForm(true)} />
            {showSecretaryForm && (
              <SecretaryForm
                onClose={() => setShowSecretaryForm(false)}
                onSuccess={handleFormSuccess}
              />
            )}
          </>
        );

      case 'reports':
        return <Reports />;

      case 'packages':
        return (
          <>
            <PackageList key={refreshKey} />
            {showPackageForm && (
              <PackageForm
                onClose={() => setShowPackageForm(false)}
                onSuccess={handleFormSuccess}
              />
            )}
          </>
        );

      case 'courses':
        return <CourseList />;

      case 'settings':
        return <Settings />;

      default:
        return <div>Page en construction...</div>;
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: 'var(--color-bg-primary)'
      }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <ErrorBoundary>
      <DashboardLayout
        pageTitle={getPageTitle()}
        activeNav={activeNav}
        onNavigate={setActiveNav}
      >
        {renderContent()}
      </DashboardLayout>
    </ErrorBoundary>
  );
}
