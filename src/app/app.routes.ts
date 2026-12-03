import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'LógicaPlay | Aprende lógica de programación',
    loadComponent: () => import('./pages/welcome/welcome').then((m) => m.Welcome),
  },
  {
    path: 'login',
    title: 'Iniciar sesión | LógicaPlay',
    loadComponent: () => import('./pages/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'diagnostico',
    title: 'Diagnóstico adaptativo | LógicaPlay',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/diagnostic/diagnostic-intro/diagnostic-intro').then(
        (m) => m.DiagnosticIntro,
      ),
  },
  {
    path: 'diagnostico/test',
    title: 'Test diagnóstico | LógicaPlay',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/diagnostic/diagnostic-test/diagnostic-test').then(
        (m) => m.DiagnosticTest,
      ),
  },
  {
    path: 'diagnostico/resultados',
    title: 'Resultado diagnóstico | LógicaPlay',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/diagnostic/diagnostic-results/diagnostic-results').then(
        (m) => m.DiagnosticResults,
      ),
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/layout/shell/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dashboard | LógicaPlay',
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'perfil',
        title: 'Mi perfil | LógicaPlay',
        loadComponent: () => import('./pages/profile/profile').then((m) => m.Profile),
      },
      {
        path: 'glosario',
        title: 'Glosario | LógicaPlay',
        loadComponent: () => import('./pages/glossary/glossary').then((m) => m.Glossary),
      },
      {
        path: 'clasificacion',
        title: 'Clasificación | LógicaPlay',
        loadComponent: () =>
          import('./pages/leaderboard/leaderboard').then((m) => m.Leaderboard),
      },
      {
        path: 'leccion/:numero',
        title: 'Lección | LógicaPlay',
        loadComponent: () => import('./pages/lesson/lesson').then((m) => m.Lesson),
      },
      {
        path: 'feedback',
        title: 'Retroalimentación | LógicaPlay',
        loadComponent: () => import('./pages/feedback/feedback').then((m) => m.Feedback),
      },
      {
        path: 'victoria/:numero',
        title: '¡Nivel completado! | LógicaPlay',
        loadComponent: () => import('./pages/victory/victory').then((m) => m.Victory),
      },
      {
        path: 'evaluacion-final',
        title: 'Evaluación final | LógicaPlay',
        loadComponent: () =>
          import('./pages/final-evaluation/final-evaluation').then((m) => m.FinalEvaluation),
      },
      {
        path: 'admin',
        title: 'Administración | LógicaPlay',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin),
      },
    ],
  },
  {
    path: 'verificar/:codigo',
    title: 'Verificar certificado | LógicaPlay',
    loadComponent: () =>
      import('./pages/certificate-verify/certificate-verify').then((m) => m.CertificateVerify),
  },
  { path: '**', redirectTo: '' },
];
