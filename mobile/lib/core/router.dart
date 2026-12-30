import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/auth_provider.dart';
import '../screens/analytics_screen.dart';
import '../screens/auth_screen.dart';
import '../screens/dashboard_screen.dart';
import '../screens/examready_screen.dart';
import '../screens/generator_screen.dart';
import '../screens/landing_screen.dart';
import '../screens/mememind_screen.dart';
import '../screens/quiz_arena_screen.dart';
import '../screens/study_deck_screen.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final auth = ref.watch(authProvider);

  return GoRouter(
    initialLocation: '/',
    redirect: (context, state) {
      final path = state.uri.path;
      final publicRoutes = {'/', '/auth'};
      if (!auth.isAuthenticated && !publicRoutes.contains(path)) {
        return '/auth';
      }
      return null;
    },
    routes: [
      GoRoute(path: '/', builder: (_, __) => const LandingScreen()),
      GoRoute(path: '/auth', builder: (_, __) => const AuthScreen()),
      GoRoute(path: '/dashboard', builder: (_, __) => const DashboardScreen()),
      GoRoute(path: '/generator', builder: (_, __) => const GeneratorScreen()),
      GoRoute(
        path: '/study',
        builder: (_, state) => StudyDeckScreen(setId: state.uri.queryParameters['set']),
      ),
      GoRoute(path: '/mememind', builder: (_, __) => const MemeMindScreen()),
      GoRoute(path: '/quiz', builder: (_, __) => const QuizArenaScreen()),
      GoRoute(path: '/examready', builder: (_, __) => const ExamReadyScreen()),
      GoRoute(path: '/analytics', builder: (_, __) => const AnalyticsScreen()),
    ],
  );
});
