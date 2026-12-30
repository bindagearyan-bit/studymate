import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_riverpod/legacy.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../core/api_client.dart';

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

class AuthState {
  final bool isAuthenticated;
  final String? email;
  final String? fullName;

  const AuthState({
    required this.isAuthenticated,
    this.email,
    this.fullName,
  });
}

class AuthNotifier extends StateNotifier<AuthState> {
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  AuthNotifier() : super(const AuthState(isAuthenticated: false)) {
    _init();
  }

  void _init() {
    if (!ApiConfig.isSupabaseConfigured) return;
    final session = Supabase.instance.client.auth.currentSession;
    if (session != null) {
      state = AuthState(
        isAuthenticated: true,
        email: session.user.email,
        fullName: session.user.userMetadata?['full_name'] as String?,
      );
    }
    Supabase.instance.client.auth.onAuthStateChange.listen((data) async {
      final s = data.session;
      if (s != null) {
        await _storage.write(key: 'access_token', value: s.accessToken);
        state = AuthState(
          isAuthenticated: true,
          email: s.user.email,
          fullName: s.user.userMetadata?['full_name'] as String?,
        );
      } else {
        await _storage.delete(key: 'access_token');
        state = const AuthState(isAuthenticated: false);
      }
    });
  }

  Future<void> signIn(String email, String password) async {
    if (!ApiConfig.isSupabaseConfigured) {
      throw Exception('Supabase is not configured. Pass --dart-define=SUPABASE_URL=... and SUPABASE_ANON_KEY=...');
    }
    await Supabase.instance.client.auth.signInWithPassword(email: email, password: password);
  }

  Future<bool> signUp(String email, String password, String fullName) async {
    if (!ApiConfig.isSupabaseConfigured) {
      throw Exception('Supabase is not configured. Pass --dart-define=SUPABASE_URL=... and SUPABASE_ANON_KEY=...');
    }
    final res = await Supabase.instance.client.auth.signUp(
      email: email,
      password: password,
      data: {'full_name': fullName},
    );
    return res.session == null;
  }

  Future<void> signOut() async {
    if (ApiConfig.isSupabaseConfigured) {
      await Supabase.instance.client.auth.signOut();
    }
    await _storage.delete(key: 'access_token');
    state = const AuthState(isAuthenticated: false);
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) => AuthNotifier());
