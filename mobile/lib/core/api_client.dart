import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class ApiConfig {
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:8000/api/v1',
  );
  static const String supabaseUrl = String.fromEnvironment('SUPABASE_URL', defaultValue: '');
  static const String supabaseAnonKey = String.fromEnvironment('SUPABASE_ANON_KEY', defaultValue: '');
  static bool get isSupabaseConfigured => supabaseUrl.isNotEmpty && supabaseAnonKey.isNotEmpty;
}

class ApiClient {
  final Dio _dio;
  final FlutterSecureStorage _storage = const FlutterSecureStorage();
  final Map<String, ({DateTime expiresAt, dynamic data})> _cache = {};
  static const Duration _cacheTtl = Duration(seconds: 20);

  void clearCache() => _cache.clear();

  T? _getCached<T>(String key) {
    final entry = _cache[key];
    if (entry != null && entry.expiresAt.isAfter(DateTime.now())) {
      return entry.data as T;
    }
    _cache.remove(key);
    return null;
  }

  void _setCached(String key, dynamic data) {
    _cache[key] = (expiresAt: DateTime.now().add(_cacheTtl), data: data);
  }

  ApiClient()
      : _dio = Dio(
          BaseOptions(
            baseUrl: ApiConfig.baseUrl,
            connectTimeout: const Duration(seconds: 20),
            receiveTimeout: const Duration(seconds: 120),
          ),
        ) {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          String? token;
          if (ApiConfig.isSupabaseConfigured) {
            token = Supabase.instance.client.auth.currentSession?.accessToken;
          }
          token ??= await _storage.read(key: 'access_token');
          if (token != null && token.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
        onError: (error, handler) async {
          if (error.response?.statusCode == 401 &&
              error.requestOptions.extra['retried'] != true &&
              ApiConfig.isSupabaseConfigured) {
            try {
              final refreshed = await Supabase.instance.client.auth.refreshSession();
              final newToken = refreshed.session?.accessToken;
              if (newToken != null && newToken.isNotEmpty) {
                await _storage.write(key: 'access_token', value: newToken);
                final opts = error.requestOptions;
                opts.extra['retried'] = true;
                opts.headers['Authorization'] = 'Bearer $newToken';
                final cloneReq = await _dio.fetch(opts);
                return handler.resolve(cloneReq);
              }
            } catch (_) {
              // Fall through to original 401 error
            }
          }
          handler.next(error);
        },
      ),
    );
  }

  Future<Map<String, dynamic>> getMe() async {
    final cached = _getCached<Map<String, dynamic>>('/users/me');
    if (cached != null) return cached;
    final res = await _dio.get('/users/me');
    final data = Map<String, dynamic>.from(res.data);
    _setCached('/users/me', data);
    return data;
  }

  Future<Map<String, dynamic>> updateMe(Map<String, dynamic> data) async {
    _cache.clear();
    final res = await _dio.patch('/users/me', data: data);
    return Map<String, dynamic>.from(res.data);
  }

  Future<List<Map<String, dynamic>>> getCollections() async {
    final cached = _getCached<List<Map<String, dynamic>>>('/collections');
    if (cached != null) return cached;
    final res = await _dio.get('/collections');
    final data = List<Map<String, dynamic>>.from(res.data);
    _setCached('/collections', data);
    return data;
  }

  Future<List<Map<String, dynamic>>> getFlashcards({String? setId}) async {
    final key = '/flashcards:${setId ?? "all"}';
    final cached = _getCached<List<Map<String, dynamic>>>(key);
    if (cached != null) return cached;
    final res = await _dio.get(
      '/flashcards',
      queryParameters: setId != null ? {'set_id': setId} : null,
    );
    final data = List<Map<String, dynamic>>.from(res.data);
    _setCached(key, data);
    return data;
  }

  Future<List<Map<String, dynamic>>> getDueRevisions() async {
    final cached = _getCached<List<Map<String, dynamic>>>('/revision/due');
    if (cached != null) return cached;
    final res = await _dio.get('/revision/due');
    final data = List<Map<String, dynamic>>.from(res.data);
    _setCached('/revision/due', data);
    return data;
  }

  Future<Map<String, dynamic>> submitReview(String flashcardId, String rating) async {
    _cache.clear();
    final res = await _dio.post(
      '/revision/review',
      data: {'flashcard_id': flashcardId, 'rating': rating},
    );
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> generateFlashcards(FormData formData) async {
    _cache.clear();
    final res = await _dio.post('/flashcards/generate', data: formData);
    return Map<String, dynamic>.from(res.data);
  }

  Future<List<Map<String, dynamic>>> getMemes() async {
    final cached = _getCached<List<Map<String, dynamic>>>('/mememind');
    if (cached != null) return cached;
    final res = await _dio.get('/mememind');
    final data = List<Map<String, dynamic>>.from(res.data);
    _setCached('/mememind', data);
    return data;
  }

  Future<Map<String, dynamic>> generateMeme(String flashcardId) async {
    _cache.clear();
    final res = await _dio.post('/mememind/generate', data: {'flashcard_id': flashcardId});
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> generateQuiz(String setId, int count) async {
    final res = await _dio.post('/quizzes/generate', data: {'set_id': setId, 'count': count});
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> submitQuiz(
    String quizId,
    List<Map<String, dynamic>> answers,
  ) async {
    _cache.clear();
    final res = await _dio.post('/quizzes/$quizId/submit', data: {'answers': answers});
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> generateExamReady(FormData formData) async {
    final res = await _dio.post('/examready/generate', data: formData);
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> getAnalyticsOverview() async {
    final res = await _dio.get('/analytics/overview');
    return Map<String, dynamic>.from(res.data);
  }
}
